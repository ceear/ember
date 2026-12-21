package main

import (
	"net"
	"net/url"
	"regexp"
)

// Only fields also supplied by discovery need overrides. Other settings,
// including icons and the second link, always belong to the dashboard.
type manualFields struct {
	Name, Description, Address, Port, Host bool
}

// Split the same way as the editor, preserving the original path, query,
// fragment, IPv6 brackets and explicit default port.
var linkParts = regexp.MustCompile(`(?i)^(https?://(?:\[[^\]]+\]|[^:/?#@]+))(?::([0-9]+))?([/?#].*)?$`)

func splitLink(raw string) (string, string) {
	p := linkParts.FindStringSubmatch(raw)
	if p == nil {
		return raw, ""
	}
	return p[1] + p[3], p[2]
}

func withPort(raw, port string) string {
	p := linkParts.FindStringSubmatch(raw)
	if p == nil {
		return raw
	}
	if port != "" {
		port = ":" + port
	}
	return p[1] + port + p[3]
}

// A port entered against the prefilled IP should follow future host IP changes.
func hostLink(raw, ip string) bool {
	u, err := url.Parse(raw)
	return ip != "" && err == nil && u.Hostname() == ip && u.Port() != "" && u.Path == "" && u.RawQuery == "" && u.Fragment == ""
}

// Compare against the saved revision, not client flags. Old tabs and API
// clients can save repeatedly without dropping previously protected fields.
func (s *State) trackEdits(previous State) {
	byID := map[string]Service{}
	for _, d := range previous.Services {
		if d.Source != "" {
			byID[d.ID] = d
		}
	}
	for i := range s.Services {
		d := &s.Services[i]
		old, ok := byID[d.ID]
		if !ok || old.Source != d.Source {
			continue
		}
		d.Manual = old.Manual
		f := old.ManualFields
		f.Name = f.Name || old.Name != d.Name
		f.Description = f.Description || old.Description != d.Description
		if old.URL != d.URL {
			before, oldPort := splitLink(old.URL)
			after, newPort := splitLink(d.URL)
			if old.URL == "" {
				f.Address = !hostLink(d.URL, old.HostIP)
				f.Port = true
			} else {
				f.Address = f.Address || before != after
				f.Port = f.Port || oldPort != newPort
			}
		}
		d.ManualFields = f
	}
}

func (d *Service) applyEdits(old Service) {
	f := old.ManualFields
	if old.Manual {
		// Earlier versions marked the entire service when a link was added.
		// Keep uncertain values, but allow old discovery defaults to advance.
		f.Name = f.Name || (old.Name != d.Name && old.Name != d.fallbackName)
		f.Description = f.Description || (old.Description != d.Description && (d.Image == nil || old.Description != d.Image.Name))
		f.Host = old.Host != d.Host
		if old.URL != "" && old.URL != d.URL && !f.Address && !f.Port {
			f.Address = !hostLink(old.URL, old.HostIP)
			f.Port = true
		}
	}
	d.ManualFields = f
	if f.Name {
		d.Name = old.Name
	}
	if f.Description {
		d.Description = old.Description
	}
	if f.Host {
		d.Host = old.Host
	}
	if !f.Address && !f.Port {
		return
	}
	if d.URL == "" {
		d.URL = old.URL
		if !f.Address && hostLink(old.URL, old.HostIP) && d.HostIP != "" && old.HostIP != d.HostIP {
			u, _ := url.Parse(old.URL)
			d.URL = u.Scheme + "://" + net.JoinHostPort(d.HostIP, u.Port())
		}
	} else {
		base, port := splitLink(d.URL)
		prior, priorPort := splitLink(old.URL)
		if f.Address {
			base = prior
		}
		if f.Port {
			port = priorPort
		}
		d.URL = withPort(base, port)
	}
	if d.URL != "" {
		d.SuggestedURL = ""
		d.NoWeb = false
	}
}
