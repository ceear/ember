package main

import (
	"crypto/rand"
	"encoding/json"
	"errors"
	"fmt"
	"maps"
	"net"
	"net/http"
	"net/url"
	"os"
	"regexp"
	"sort"
	"strings"
	"time"
)

// Only the summary crosses the API boundary. Credentials and file paths stay server-side.
type scanStatus struct {
	Environments     []environmentStatus
	Attempt, Success int64
	Count            int
	Failed           bool
}
type hostSummary struct {
	Setup                            bool
	MutualTLS                        bool
	Kind                             string
	Overrides                        map[string]string
	Name, Endpoint, Address, Version string
	Minutes                          int
	File                             bool
	Expires                          int64
	scanStatus
}
type connection struct {
	Setup, RequireTLS bool
	Host
	Minutes int
	Version string
	Status  scanStatus
}

func (c connection) summary() hostSummary {
	out := hostSummary{Setup: c.Setup, MutualTLS: c.Cert != "" || c.RequireTLS, Kind: c.Kind, Overrides: c.Overrides, Name: c.Name, Endpoint: c.Endpoint, Address: c.Address, Version: c.Version, Minutes: c.Minutes, File: !c.inline, scanStatus: c.Status}
	if cfg, e := hostTLS(c.Host); e == nil && len(cfg.Certificates) > 0 && cfg.Certificates[0].Leaf != nil {
		out.Expires = cfg.Certificates[0].Leaf.NotAfter.Unix()
	}
	return out
}

func (a *Server) connections() (map[string]connection, error) {
	hosts := map[string]connection{}
	raw, err := os.ReadFile("hosts.json")
	if err == nil {
		var files []Host
		if json.Unmarshal(raw, &files) != nil {
			return nil, errors.New("invalid hosts.json")
		}
		for _, h := range files {
			if _, exists := hosts[h.Name]; exists {
				return nil, errors.New("duplicate host")
			}
			hosts[h.Name] = connection{Host: h, Minutes: 5}
		}
	} else if !os.IsNotExist(err) {
		return nil, err
	}
	rows, err := a.db.Query("SELECT name,config FROM docker_hosts")
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	for rows.Next() {
		var name, config string
		if err = rows.Scan(&name, &config); err != nil {
			return nil, err
		}
		var c connection
		if json.Unmarshal([]byte(config), &c) != nil {
			return nil, errors.New("invalid host record")
		}
		if _, exists := hosts[name]; exists {
			return nil, errors.New("duplicate host")
		}
		c.inline = true
		hosts[name] = c
	}
	if err = rows.Err(); err != nil {
		return nil, err
	}
	for name, c := range hosts {
		var status string
		if a.db.QueryRow("SELECT status FROM scan_status WHERE name=?", name).Scan(&status) == nil {
			if err = json.Unmarshal([]byte(status), &c.Status); err != nil {
				return nil, err
			}
			hosts[name] = c
		}
	}
	return hosts, nil
}

var hostName = regexp.MustCompile("^[a-zA-Z0-9][a-zA-Z0-9_. -]{0,62}$")
var dnsName = regexp.MustCompile("^[a-zA-Z0-9][a-zA-Z0-9.-]*$")

func validConnection(c connection) bool {
	u, e := url.Parse(c.Endpoint)
	if e != nil || (c.Endpoint != socketEndpoint && ((u.Scheme != "https" && u.Scheme != "http") || u.Hostname() == "" || (u.Path != "" && c.Kind != "arcane"))) || u.User != nil || u.RawQuery != "" || u.ForceQuery || u.Fragment != "" {
		return false
	}
	if !hostName.MatchString(c.Name) || (c.Kind != "arcane" && hostIP(c.Address) == "") {
		return false
	}
	switch c.Minutes {
	case 0, 1, 5, 15, 30, 60:
	default:
		return false
	}
	if c.Kind == "arcane" {
		for id, addr := range c.Overrides {
			if !dnsName.MatchString(id) || hostIP(addr) == "" {
				return false
			}
		}
		return u.Scheme != "unix" && c.CA == "" && c.Cert == "" && c.Key == "" && (c.Setup || c.APIKey != "") && len(c.APIKey) <= 4096 && !strings.ContainsAny(c.APIKey, "\r\n ")
	}
	if c.Kind != "" || c.APIKey != "" || len(c.Overrides) > 0 {
		return false
	}
	if c.CA == "" && c.Cert == "" && c.Key == "" {
		return true
	}
	if u.Scheme != "https" || c.CA == "" || c.Cert == "" || c.Key == "" || !c.inline {
		return false
	}
	_, e = hostTLS(c.Host)
	return e == nil
}

// Docker port forwarding and SSH tunnels may use a bridge address for the
// peer even when the browser is on a loopback origin.
func secureUpload(r *http.Request) bool {
	if r.TLS != nil || r.Header.Get("X-Forwarded-Proto") == "https" {
		return true
	}
	addr, _, _ := net.SplitHostPort(r.RemoteAddr)
	if net.ParseIP(addr).IsLoopback() {
		return true
	}
	origin, e := url.Parse(r.Header.Get("Origin"))
	return e == nil && origin.Scheme == "http" && origin.Host == r.Host && (origin.Hostname() == "localhost" || net.ParseIP(origin.Hostname()).IsLoopback())
}

func (a *Server) hostAPI(w http.ResponseWriter, r *http.Request) {
	if r.Method != "GET" {
		if !a.hostMu.TryLock() {
			w.WriteHeader(423)
			return
		}
		defer a.hostMu.Unlock()
	}
	hosts, err := a.connections()
	if err != nil {
		w.WriteHeader(500)
		return
	}
	if r.Method == "GET" && r.URL.Path == "/api/hosts" {
		list := []hostSummary{}
		for _, c := range hosts {
			list = append(list, c.summary())
		}
		sort.Slice(list, func(i, j int) bool { return list[i].Name < list[j].Name })
		json.NewEncoder(w).Encode(list)
		return
	}
	if r.Method != "POST" {
		w.WriteHeader(405)
		return
	}
	var input struct {
		Host
		Minutes int
		Version string
	}
	if json.NewDecoder(r.Body).Decode(&input) != nil {
		w.WriteHeader(400)
		return
	}
	if input.Key != "" && !secureUpload(r) {
		w.WriteHeader(426)
		return
	}
	old, exists := hosts[input.Name]
	switch r.URL.Path {
	case "/api/hosts/scan", "/api/hosts/delete":
		if !exists {
			w.WriteHeader(404)
			return
		}
		if input.Version != old.Version {
			w.WriteHeader(409)
			return
		}
		if r.URL.Path == "/api/hosts/scan" {
			if old.Setup {
				w.WriteHeader(409)
				return
			}
			result := a.scanHost(old, false)
			json.NewEncoder(w).Encode(result)
			return
		}
		if !old.inline {
			w.WriteHeader(403)
			return
		}
		_, err = a.db.Exec("DELETE FROM docker_hosts WHERE name=?", input.Name)
		if err == nil {
			a.record(event{Kind: "system", Connection: input.Name}.entry("info", "Connection removed", ""))
		}
	case "/api/hosts/save", "/api/hosts/test":
		if exists && (!old.inline || input.Version != old.Version) || !exists && input.Version != "" {
			w.WriteHeader(409)
			return
		}
		c := connection{Host: input.Host, Minutes: input.Minutes, Version: rand.Text()}
		c.inline = true
		c.Endpoint = strings.TrimSuffix(c.Endpoint, "/")
		if exists && c.Kind != old.Kind {
			w.WriteHeader(400)
			return
		}
		if c.Kind == "arcane" && c.APIKey == "" && c.Endpoint == old.Endpoint {
			c.APIKey = old.APIKey
		}
		if strings.HasPrefix(c.Endpoint, "https://") && c.CA == "" && c.Cert == "" && c.Key == "" && exists && c.Endpoint == old.Endpoint {
			c.CA, c.Cert, c.Key = old.CA, old.Cert, old.Key
		}
		if old.RequireTLS && c.Cert == "" {
			w.WriteHeader(400)
			return
		}
		if len(c.Key) > 65536 || len(c.Cert) > 65536 || len(c.CA) > 65536 || !validConnection(c) {
			w.WriteHeader(400)
			return
		}
		if r.URL.Path == "/api/hosts/test" {
			_, result, e := collect(c.Host)
			ev := event{Kind: "system", Connection: c.Name}
			if e != nil || result.Failed {
				a.record(ev.entry("error", "Connection test failed", reason(e)))
			} else {
				a.record(ev.entry("info", "Connection tested", fmt.Sprint(result.Count)))
			}
			if e != nil {
				w.WriteHeader(502)
				return
			}
			json.NewEncoder(w).Encode(result)
			return
		}
		data, _ := json.Marshal(c)
		_, err = a.db.Exec("INSERT OR REPLACE INTO docker_hosts(name,config) VALUES(?,?)", c.Name, string(data))
		if err == nil {
			a.record(event{Kind: "system", Connection: c.Name}.entry("info", "Connection saved", ""))
		}
		if exists && old.Endpoint == c.Endpoint && old.Address == c.Address && old.Cert == c.Cert && old.CA == c.CA && old.APIKey == c.APIKey && maps.Equal(old.Overrides, c.Overrides) && err == nil {
			w.WriteHeader(204)
			return
		}
	default:
		w.WriteHeader(404)
		return
	}
	if err == nil {
		_, err = a.db.Exec("DELETE FROM scan_status WHERE name=?", input.Name)
	}
	if err != nil {
		w.WriteHeader(500)
		return
	}
	w.WriteHeader(204)
}

// A failed scan keeps the previous inventory, count and last successful timestamp.
func (a *Server) scanHost(c connection, scheduled bool) scanStatus {
	start := time.Now()
	base := event{Kind: "scan", Run: rand.Text(), Connection: c.Name}
	trigger := "Manual scan"
	if scheduled {
		trigger = "Scheduled scan"
	}
	a.record(base.entry("info", trigger, ""))
	var changes []event
	failure := "No available environments"
	status := c.Status
	status.Attempt = time.Now().Unix()
	status.Failed = true
	batches, result, err := collect(c.Host)
	if err != nil {
		failure = reason(err)
	}
	if err == nil && result.Failed {
		status.Environments = result.Environments
	}
	if err == nil && !result.Failed {
		checkImagePorts(c.Host, batches, webEndpoint)
		catalogTargets(batches, catalogs)
		checkWebServices(batches, webEndpoint)
		failure = "Dashboard write failed"
		for attempt := 0; attempt < 3; attempt++ {
			s, e := a.load()
			if e != nil {
				break
			}
			before, _ := json.Marshal(s)
			previous := append([]Service(nil), s.Services...)
			for _, b := range batches {
				merge(&s, b.host, b.items)
			}
			after, _ := json.Marshal(s)
			if !s.valid() {
				failure = "Invalid dashboard data"
				break
			}
			changes = serviceEvents(base, previous, s.Services)
			if string(before) == string(after) || a.store(s, changes...) {
				status.Success = time.Now().Unix()
				status.Count = result.Count
				status.Environments = result.Environments
				status.Failed = false
				break
			}
		}
	}
	raw, _ := json.Marshal(status)
	if _, e := a.db.Exec("INSERT OR REPLACE INTO scan_status(name,status) VALUES(?,?)", c.Name, string(raw)); e != nil {
		status.Failed = true
		failure = "Scan status write failed"
	}
	var events []event
	level := "info"
	for _, env := range result.Environments {
		e := base
		e.Host = env.Name
		if env.Failed {
			issue := env.Issue
			if issue == "" {
				issue = "Agent disconnected"
			}
			events = append(events, e.entry("error", "Environment failed", issue))
			level = "warn"
		} else {
			events = append(events, e.entry("info", "Environment scanned", fmt.Sprint(env.Count)))
			if env.Issue != "" {
				events = append(events, e.entry("warn", "Network information unavailable", env.Issue))
				level = "warn"
			}
		}
	}
	elapsed := time.Since(start).Round(time.Millisecond).String()
	if status.Failed {
		events = append(events, base.entry("error", "Scan failed", failure+" · "+elapsed))
	} else {
		action := "Scan completed"
		if level == "warn" {
			action = "Scan with warnings"
		}
		events = append(events, base.entry(level, action, fmt.Sprintf("%d containers · %d events · %s", result.Count, len(changes), elapsed)))
	}
	a.record(events...)
	return status
}
func (a *Server) scan(scheduled bool) string {
	if !a.hostMu.TryLock() {
		return "Scan in progress"
	}
	defer a.hostMu.Unlock()
	hosts, err := a.connections()
	if err != nil {
		a.record(event{Kind: "system"}.entry("error", "Invalid host configuration", ""))
		return "Check Docker host configuration"
	}
	if len(hosts) == 0 {
		return "No Docker hosts configured"
	}
	var report []string
	for _, c := range hosts {
		if c.Setup {
			continue
		}
		if scheduled && (c.Minutes == 0 || time.Now().Unix()-c.Status.Attempt < int64(c.Minutes*60)) {
			continue
		}
		result := a.scanHost(c, scheduled)
		text := c.Name + ": "
		if result.Failed {
			text += "unavailable"
		} else {
			text += fmt.Sprint(result.Count)
		}
		report = append(report, text)
	}
	return strings.Join(report, "\n")
}
func (a *Server) poll() {
	for {
		a.scan(true)
		time.Sleep(15 * time.Second)
	}
}
