package main

import (
	"crypto/rand"
	"crypto/sha256"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"regexp"
	"sort"
	"strings"
	"time"
)

// Allowlist portable connection settings. Do not serialize Host, connection,
// hostSummary or any database tables directly into a backup.
type backupConnection struct {
	Name, Kind, Endpoint, Address string
	Overrides                     map[string]string `json:",omitempty"`
	Minutes                       int
	MutualTLS                     bool
}
type backupFile struct {
	Format      string
	Version     string
	Created     time.Time
	Dashboard   State
	Connections []backupConnection
}

const backupFormat = "ember-dashboard-v1"
const backupLimit = 8 << 20

func (b backupConnection) profile() connection {
	c := connection{Host: Host{Name: b.Name, Kind: b.Kind, Endpoint: b.Endpoint, Address: b.Address, Overrides: b.Overrides, inline: true}, Minutes: b.Minutes}
	c.Setup = true
	c.RequireTLS = b.MutualTLS
	return c
}

func (b backupFile) valid() bool {
	if (b.Format != backupFormat && b.Format != "satama-dashboard-v1") || b.Created.IsZero() || b.Version == "" || b.Connections == nil || !b.Dashboard.valid() {
		return false
	}
	raw, _ := json.Marshal(b.Dashboard)
	if len(raw) >= (4<<20)-1024 {
		return false
	}
	seen := map[string]bool{}
	for _, p := range b.Connections {
		c := p.profile()
		if seen[p.Name] || !validConnection(c) || (p.MutualTLS && (p.Kind != "" || !strings.HasPrefix(p.Endpoint, "https://"))) {
			return false
		}
		seen[p.Name] = true
	}
	return true
}

var secretParam = regexp.MustCompile("(?i)(^|[-_.])(token|access_token|auth|apikey|api_key|api-key|key|password|passwd|secret|signature|jwt|bearer|session|code|sig)$")

// Dashboard links can contain tokens even though connection secrets live
// elsewhere. Drop recognizable authentication parameters, retain normal routes.
func portableLink(raw string) string {
	if !strings.ContainsAny(raw, "?#@") {
		return raw
	}
	u, err := url.Parse(raw)
	if err != nil {
		return raw
	}
	changed := u.User != nil
	u.User = nil
	query := u.Query()
	for name := range query {
		if secretParam.MatchString(name) {
			query.Del(name)
			changed = true
		}
	}
	if changed {
		u.RawQuery = query.Encode()
	}
	if strings.Contains(u.Fragment, "=") {
		for _, part := range strings.FieldsFunc(u.Fragment, func(c rune) bool { return c == '?' || c == '&' }) {
			key, _, _ := strings.Cut(part, "=")
			if secretParam.MatchString(key) {
				u.Fragment = ""
				changed = true
				break
			}
		}
	}
	if !changed {
		return raw
	}
	return u.String()
}

func portableDashboard(s State) State {
	s.Revision = 0
	for i := range s.Services {
		d := &s.Services[i]
		d.URL = portableLink(d.URL)
		d.ExtraURL = portableLink(d.ExtraURL)
		d.Icon = portableLink(d.Icon)
		d.SuggestedURL = portableLink(d.SuggestedURL)
		if d.Image != nil {
			d.Image.Website = portableLink(d.Image.Website)
			d.Image.Docs = portableLink(d.Image.Docs)
			d.Image.Source = portableLink(d.Image.Source)
		}
	}
	for _, v := range s.Views {
		for id, link := range v.Links {
			v.Links[id] = portableLink(link)
		}
	}
	return s
}

func snapshot(s State, hosts map[string]connection) backupFile {
	b := backupFile{Format: backupFormat, Version: version, Created: time.Now().UTC(), Dashboard: portableDashboard(s), Connections: []backupConnection{}}
	for _, c := range hosts {
		if c.inline {
			b.Connections = append(b.Connections, backupConnection{Name: c.Name, Kind: c.Kind, Endpoint: c.Endpoint, Address: c.Address, Minutes: c.Minutes, Overrides: c.Overrides, MutualTLS: c.Cert != "" || c.RequireTLS})
		}
	}
	sort.Slice(b.Connections, func(i, j int) bool { return b.Connections[i].Name < b.Connections[j].Name })
	return b
}

type backupCounts struct {
	Services, Views, Groups, Connections int
	OpenEditing                          bool
}

func (b backupFile) counts() backupCounts {
	counts := backupCounts{Services: len(b.Dashboard.Services), Views: len(b.Dashboard.Views), Connections: len(b.Connections), OpenEditing: b.Dashboard.OpenEditing}
	for _, v := range b.Dashboard.Views {
		counts.Groups += len(v.Groups)
	}
	return counts
}

func (a *Server) backupAPI(w http.ResponseWriter, r *http.Request) {
	path := r.Method + " " + r.URL.Path
	if path != "GET /api/backup" && path != "POST /api/backup/preview" && path != "POST /api/backup/restore" {
		w.WriteHeader(404)
		return
	}
	var input backupFile
	if r.Method == "POST" {
		dec := json.NewDecoder(http.MaxBytesReader(w, r.Body, backupLimit))
		dec.DisallowUnknownFields()
		if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF || !input.valid() {
			w.WriteHeader(400)
			return
		}
	}
	a.hostMu.Lock()
	defer a.hostMu.Unlock()
	current, err := a.load()
	if err != nil {
		w.WriteHeader(500)
		return
	}
	hosts, err := a.connections()
	if err != nil {
		w.WriteHeader(500)
		return
	}
	original := snapshot(current, hosts)
	raw, _ := json.Marshal(original)
	if len(raw) > backupLimit || !original.valid() {
		w.WriteHeader(500)
		return
	}
	prefix := "ember-backup"
	logEvent := event{Kind: "system"}
	if r.Method == "POST" {
		// Bind the confirmation to the previewed file and the current revision.
		versions := map[string]string{}
		for name, c := range hosts {
			versions[name] = c.Version
		}
		data, _ := json.Marshal([]any{current.Revision, versions, input})
		token := fmt.Sprintf("%x", sha256.Sum256(data))
		var pending, skipped []string
		var profiles []connection
		for _, p := range input.Connections {
			c := p.profile()
			if old, ok := hosts[p.Name]; ok {
				if !old.inline || old.Endpoint != p.Endpoint || old.Kind != p.Kind || (old.RequireTLS || old.Cert != "") != p.MutualTLS {
					skipped = append(skipped, p.Name)
					continue
				}
				c = old
				c.Address, c.Overrides, c.Minutes = p.Address, p.Overrides, p.Minutes
			}
			if c.Setup {
				pending = append(pending, c.Name)
			}
			profiles = append(profiles, c)
		}
		if path == "POST /api/backup/preview" {
			json.NewEncoder(w).Encode(map[string]any{"Token": token, "Current": original.counts(), "Backup": input.counts(), "Created": input.Created, "Version": input.Version, "Pending": pending, "Skipped": skipped})
			return
		}
		if r.Header.Get("X-Ember-Preview") != token {
			w.WriteHeader(409)
			return
		}
		input.Dashboard.compactGroups()
		input.Dashboard.Revision = current.Revision
		tx, err := a.db.Begin()
		if err != nil {
			w.WriteHeader(500)
			return
		}
		defer tx.Rollback()
		for _, c := range profiles {
			c.Version = rand.Text()
			c.Status = scanStatus{}
			config, _ := json.Marshal(c)
			if _, err = tx.Exec("INSERT OR REPLACE INTO docker_hosts(name,config) VALUES(?,?)", c.Name, string(config)); err != nil {
				w.WriteHeader(500)
				return
			}
			if _, err = tx.Exec("DELETE FROM scan_status WHERE name=?", c.Name); err != nil {
				w.WriteHeader(500)
				return
			}
		}
		if !storeDashboard(tx, input.Dashboard, logEvent.entry("info", "Backup restored", input.Version)) {
			w.WriteHeader(409)
			return
		}
		if tx.Commit() != nil {
			w.WriteHeader(500)
			return
		}
		prefix = "ember-before-restore"
	} else {
		a.record(logEvent.entry("info", "Backup exported", version))
	}
	w.Header().Set("Content-Type", "application/octet-stream")
	w.Header().Set("Content-Disposition", fmt.Sprintf(`attachment; filename="%s-%s.ember"`, prefix, original.Created.Format("20060102-150405")))
	w.Write(raw)
}
