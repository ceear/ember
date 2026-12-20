package main

import (
	"crypto/rand"
	"crypto/tls"
	"crypto/x509"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net"
	"net/http"
	"os"
	"regexp"
	"strconv"
	"strings"
	"time"
)

type Host struct{ Name, Endpoint, Address, CA, Cert, Key string }
type Container struct {
	Names  []string
	Image  string
	Labels map[string]string
	Ports  []struct {
		IP, Type                string
		PublicPort, PrivatePort int
	}
}

var domain = regexp.MustCompile("Host[(][\x60\x22]([a-zA-Z0-9.-]+)[\x60\x22][)]")

func candidate(h Host, c Container) Service {
	l := c.Labels
	name := strings.TrimPrefix(c.Names[0], "/")
	source := name
	if project, service := l["com.docker.compose.project"], l["com.docker.compose.service"]; project != "" && service != "" {
		source = project + "/" + service + "/" + l["com.docker.compose.container-number"]
		name = service
	}
	if title := l["org.opencontainers.image.title"]; title != "" {
		name = title
	}
	d := Service{ID: rand.Text(), Name: name, Host: h.Name, Source: h.Name + "/" + source, Description: l["org.opencontainers.image.description"]}
	if d.Description == "" {
		d.Description = c.Image
	}
	if link := l["ember.url"]; webURL(link) {
		d.URL = link
		return d
	}
	routes := map[string]bool{}
	for k, v := range l {
		if strings.HasPrefix(k, "traefik.http.routers.") && strings.HasSuffix(k, ".rule") && l["traefik.enable"] != "false" {
			if m := domain.FindStringSubmatch(v); m != nil {
				scheme := "http"
				prefix := strings.TrimSuffix(k, "rule")
				if l[prefix+"tls"] == "true" || strings.Contains(l[prefix+"entrypoints"], "websecure") || l[prefix+"tls.certresolver"] != "" {
					scheme = "https"
				}
				routes[scheme+"://"+m[1]] = true
			}
		}
	}
	if len(routes) == 0 {
		for _, p := range c.Ports {
			if p.Type != "tcp" || p.PublicPort == 0 || p.IP == "127.0.0.1" || p.IP == "::1" {
				continue
			}
			scheme := "http"
			switch p.PrivatePort {
			case 443, 8443, 9443:
				scheme = "https"
			case 80, 3000, 5000, 8000, 8080, 8096, 8123, 9000, 9090, 2283, 8384, 32400:
			default:
				continue
			}
			routes[scheme+"://"+net.JoinHostPort(h.Address, strconv.Itoa(p.PublicPort))] = true
		}
	}
	if len(routes) == 1 {
		for u := range routes {
			if webURL(u) {
				d.URL = u
			}
		}
	}
	return d
}
func discover(h Host) ([]Service, error) {
	if !strings.HasPrefix(h.Endpoint, "https://") || h.Address == "" || h.Name == "" {
		return nil, fmt.Errorf("invalid Docker host")
	}
	cfg := &tls.Config{MinVersion: tls.VersionTLS12}
	if h.CA != "" {
		b, e := os.ReadFile(h.CA)
		if e != nil {
			return nil, e
		}
		cfg.RootCAs = x509.NewCertPool()
		if !cfg.RootCAs.AppendCertsFromPEM(b) {
			return nil, fmt.Errorf("invalid CA")
		}
	}
	if h.Cert != "" || h.Key != "" {
		pair, e := tls.LoadX509KeyPair(h.Cert, h.Key)
		if e != nil {
			return nil, e
		}
		cfg.Certificates = []tls.Certificate{pair}
	}
	client := http.Client{Timeout: 10 * time.Second, Transport: &http.Transport{TLSClientConfig: cfg, DisableKeepAlives: true}, CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}
	res, e := client.Get(strings.TrimRight(h.Endpoint, "/") + "/containers/json?all=1")
	if e != nil {
		return nil, e
	}
	defer res.Body.Close()
	if res.StatusCode != 200 {
		return nil, fmt.Errorf("Docker HTTP %d", res.StatusCode)
	}
	var containers []Container
	if e = json.NewDecoder(io.LimitReader(res.Body, 16<<20)).Decode(&containers); e != nil {
		return nil, e
	}
	var out []Service
	for _, c := range containers {
		if len(c.Names) > 0 {
			out = append(out, candidate(h, c))
		}
	}
	return out, nil
}
func merge(s *State, h Host, items []Service) {
	found := map[string]bool{}
	for _, d := range items {
		found[d.Source] = true
		exists := false
		for i, old := range s.Services {
			if old.Source != d.Source {
				continue
			}
			exists = true
			d.ID = old.ID
			d.Ignored = old.Ignored
			if old.Manual {
				old.Missing = false
				s.Services[i] = old
			} else {
				if d.URL == "" {
					d.URL = old.URL
				}
				s.Services[i] = d
			}
			break
		}
		if !exists {
			s.Services = append(s.Services, d)
		}
	}
	for i, d := range s.Services {
		if strings.HasPrefix(d.Source, h.Name+"/") && !found[d.Source] {
			s.Services[i].Missing = true
		}
	}
}
func (a *Server) scan() string {
	data, e := os.ReadFile("hosts.json")
	if e != nil {
		return "No Docker hosts configured"
	}
	var hosts []Host
	if json.Unmarshal(data, &hosts) != nil {
		return "Invalid hosts.json"
	}
	var report []string
	for _, h := range hosts {
		items, err := discover(h)
		if err != nil {
			log.Print(err)
			report = append(report, h.Name+": unavailable")
			continue
		}
		s, err := a.load()
		if err != nil {
			return "Database error"
		}
		before, _ := json.Marshal(s)
		merge(&s, h, items)
		after, _ := json.Marshal(s)
		if string(before) != string(after) && (!s.valid() || !a.store(s)) {
			return "Conflict. Retry scan."
		}
		report = append(report, fmt.Sprintf("%s: %d", h.Name, len(items)))
	}
	return strings.Join(report, "\n")
}
func (a *Server) poll() {
	for {
		a.scan()
		time.Sleep(5 * time.Minute)
	}
}
