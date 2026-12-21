package main

import (
	"context"
	"crypto/rand"
	"crypto/tls"
	"crypto/x509"
	"encoding/json"
	"fmt"
	"io"

	"net"
	"net/http"
	"net/url"
	"os"
	"path"
	"regexp"
	"slices"
	"strconv"
	"strings"
	"time"
)

type Host struct {
	Kind, APIKey                           string
	Overrides                              map[string]string
	Name, Endpoint, Address, CA, Cert, Key string
	inline                                 bool
}
type dockerNetwork struct{ ID, Driver string }
type Container struct {
	NetworkSettings struct {
		Networks map[string]struct{ NetworkID, IPAddress, GlobalIPv6Address string }
	}
	HostConfig     struct{ NetworkMode string }
	State          string
	Names          []string
	Image, ImageID string
	Labels         map[string]string
	Ports          []struct {
		IP, Type                string
		PublicPort, PrivatePort int
	}
}

var domain = regexp.MustCompile("Host[(][\x60\x22]([a-zA-Z0-9.-]+)[\x60\x22][)]")

func needsNetworks(containers []Container) bool {
	for _, c := range containers {
		for _, ep := range c.NetworkSettings.Networks {
			if ep.NetworkID != "" {
				return true
			}
		}
	}
	return false
}

func directNetworks(networks []dockerNetwork) map[string]bool {
	ids := map[string]bool{}
	for _, n := range networks {
		if n.ID != "" && (n.Driver == "macvlan" || n.Driver == "ipvlan") {
			ids[n.ID] = true
		}
	}
	return ids
}

func candidate(h Host, c Container) Service {
	return networkCandidate(h, c, nil)
}

func networkCandidate(h Host, c Container, direct map[string]bool) Service {
	l := c.Labels
	name := strings.TrimPrefix(c.Names[0], "/")
	source := name
	if project, service := l["com.docker.compose.project"], l["com.docker.compose.service"]; project != "" && service != "" {
		source = project + "/" + service + "/" + l["com.docker.compose.container-number"]
		name = service
	}
	fallbackName := name
	if title := imageLabel(l, "title", "name"); title != "" {
		name = title
		// Some projects give the dashboard and its agent the same image title.
		if strings.EqualFold(path.Base(imageRepository(c.Image)), title+"-agent") {
			name += " Agent"
		}
	}
	d := Service{RuntimeState: c.State, fallbackName: fallbackName, HostIP: hostIP(h.Address), ID: rand.Text(), Name: name, Host: h.Name, Source: h.Name + "/" + source, Description: imageLabel(l, "description", "description"), Image: metadata(c)}
	for _, ep := range c.NetworkSettings.Networks {
		if !direct[ep.NetworkID] {
			continue
		}
		ip := net.ParseIP(ep.IPAddress)
		if !ip.IsPrivate() {
			ip = net.ParseIP(ep.GlobalIPv6Address)
		}
		addr := ""
		if ip.IsPrivate() {
			addr = ip.String()
		}
		if d.DirectIP && d.HostIP != addr {
			d.HostIP = ""
			break
		}
		d.HostIP, d.DirectIP = addr, true
	}
	if d.DirectIP {
		// HostIP is the service target, which can differ from its Docker host.
		d.DockerHostIP = hostIP(h.Address)
	}
	d.Project = l["com.docker.compose.project"]
	if d.Description == "" {
		d.Description = c.Image
	}
	for _, key := range []string{"ember.url", "satama.url"} {
		if link := l[key]; webURL(link) {
			d.URL = link
			return d
		}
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
	if len(routes) == 0 && d.DirectIP {
		if d.HostIP == "" || c.State != "running" {
			return d
		}
		// The proxy listeners are not the Zoraxy dashboard.
		repo := imageRepository(c.Image)
		if repo == "zoraxydocker/zoraxy" {
			d.webTargets = []string{net.JoinHostPort(d.HostIP, "8000")}
			return d
		}
		for _, p := range c.Ports {
			if p.Type != "tcp" || p.PrivatePort < 1 || p.PrivatePort > 65535 {
				continue
			}
			addr := net.JoinHostPort(d.HostIP, strconv.Itoa(p.PrivatePort))
			if !slices.Contains(d.webTargets, addr) {
				d.webTargets = append(d.webTargets, addr)
			}
			if len(d.webTargets) > 8 {
				d.webTargets = nil
				break
			}
		}
		if len(d.webTargets) == 0 {
			d.catalogImage = repo
		}
		return d
	}
	if len(routes) == 0 && d.HostIP != "" {
		for _, p := range c.Ports {
			if p.Type != "tcp" || p.PublicPort < 1 || p.PublicPort > 65535 || net.ParseIP(p.IP).IsLoopback() {
				continue
			}
			addr := net.JoinHostPort(d.HostIP, strconv.Itoa(p.PublicPort))
			if net.ParseIP(d.HostIP).IsPrivate() && !slices.Contains(d.webTargets, addr) {
				d.webTargets = append(d.webTargets, addr)
			}
			scheme := "http"
			switch p.PrivatePort {
			case 443, 8443, 9443:
				scheme = "https"
			case 80, 3000, 5000, 8000, 8080, 8096, 8123, 9000, 9090, 2283, 8384, 32400:
			default:
				continue
			}
			routes[scheme+"://"+addr] = true
		}
	}
	if len(routes) == 1 {
		for u := range routes {
			if webURL(u) {
				d.URL = u
			}
		}
	}
	// Without a mapping, only host networking puts the application's
	// internal listener directly on the Docker host's address.
	if len(routes) == 0 && c.HostConfig.NetworkMode == "host" && c.State == "running" &&
		net.ParseIP(d.HostIP).IsPrivate() {
		for _, p := range c.Ports {
			if p.PublicPort > 0 {
				return d
			}
		}
		d.catalogImage = imageRepository(c.Image)
	}
	return d
}
func hostTLS(h Host) (*tls.Config, error) {
	if !strings.HasPrefix(h.Endpoint, "https://") || h.Address == "" || h.Name == "" {
		return nil, fmt.Errorf("invalid Docker host")
	}
	cfg := &tls.Config{MinVersion: tls.VersionTLS12}
	if h.CA != "" {
		var e error
		b := []byte(h.CA)
		if !h.inline {
			b, e = os.ReadFile(h.CA)
		}
		if e != nil {
			return nil, e
		}
		cfg.RootCAs = x509.NewCertPool()
		if !cfg.RootCAs.AppendCertsFromPEM(b) {
			return nil, fmt.Errorf("invalid CA")
		}
	}
	if h.Cert != "" || h.Key != "" {
		var pair tls.Certificate
		var e error
		if h.inline {
			pair, e = tls.X509KeyPair([]byte(h.Cert), []byte(h.Key))
		} else {
			pair, e = tls.LoadX509KeyPair(h.Cert, h.Key)
		}
		if e != nil {
			return nil, e
		}
		cfg.Certificates = []tls.Certificate{pair}
	}
	return cfg, nil
}

const socketEndpoint = "unix:///var/run/docker.sock"
const containersPath = "/v1.47/containers/json?all=1"

func discover(h Host) ([]Service, error) {
	endpoint := strings.TrimSuffix(h.Endpoint, "/")
	transport := &http.Transport{DisableKeepAlives: true}
	switch {
	case endpoint == socketEndpoint:
		endpoint = "http://docker"
		transport.DialContext = func(ctx context.Context, _, _ string) (net.Conn, error) {
			return (&net.Dialer{}).DialContext(ctx, "unix", "/var/run/docker.sock")
		}
	case strings.HasPrefix(endpoint, "https://"):
		cfg, err := hostTLS(h)
		if err != nil {
			return nil, err
		}
		transport.TLSClientConfig = cfg
	case strings.HasPrefix(endpoint, "http://"):
	// Tecnativa restricts the API. Network isolation controls who can call it.
	default:
		return nil, fmt.Errorf("unsupported Docker connection")
	}
	client := http.Client{Timeout: 10 * time.Second, Transport: transport, CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}
	res, e := client.Get(endpoint + containersPath)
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
	if containers == nil {
		return nil, fmt.Errorf("empty Docker response")
	}
	var networks []dockerNetwork
	if needsNetworks(containers) {
		if r, err := client.Get(endpoint + "/v1.47/networks"); err == nil {
			defer r.Body.Close()
			if r.StatusCode == http.StatusOK {
				if json.NewDecoder(io.LimitReader(r.Body, 16<<20)).Decode(&networks) != nil {
					networks = nil
				}
			}
		}
	}
	direct := directNetworks(networks)
	var out []Service
	for _, c := range containers {
		if len(c.Names) > 0 {
			out = append(out, networkCandidate(h, c, direct))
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
			d.KeepPending = old.KeepPending
			d.Icon, d.NoIcon = old.Icon, old.NoIcon
			d.ShowHost = old.ShowHost
			d.ExtraURL = old.ExtraURL
			if s.placed(old.ID) && d.NoWeb {
				d.URL = old.URL
			}
			if old.KeepPending || s.placed(old.ID) {
				d.NoWeb = false
			}
			d.applyEdits(old)
			if d.URL == "" && (!d.DirectIP || s.placed(old.ID)) {
				// Preserve existing placements and explicit routes. Unplaced legacy
				// host:port guesses must not bypass the IP-only placement dialog.
				u, err := url.Parse(old.URL)
				if err == nil && (u.Port() == "" || hostIP(u.Hostname()) != "" || s.placed(old.ID)) {
					d.URL = old.URL
				}
			}
			s.Services[i] = d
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

func (s *State) placed(id string) bool {
	for _, v := range s.Views {
		for _, g := range v.Groups {
			if slices.Contains(g.Items, id) {
				return true
			}
		}
	}
	return false
}
