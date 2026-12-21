package main

import (
	"encoding/json"
	"testing"
)

func TestEditFields(t *testing.T) {
	before := Service{ID: "a", Source: "lab/demo", Name: "App", Description: "Before", URL: "http://10.0.0.1:8000", HostIP: "10.0.0.1"}
	fresh := Service{Source: before.Source, Name: "App 2", Description: "After", URL: "https://10.0.0.2:8443", HostIP: "10.0.0.2"}
	for _, tt := range []struct {
		name                     string
		edit                     func(*Service)
		title, description, link string
	}{
		{"name", func(d *Service) { d.Name = "My app" }, "My app", "After", fresh.URL},
		{"empty description", func(d *Service) { d.Description = "" }, "App 2", "", fresh.URL},
		{"only address", func(d *Service) { d.URL = "https://[fd00::1]:8000/path?q=1#hi" }, "App 2", "After", "https://[fd00::1]:8443/path?q=1#hi"},
		{"only port", func(d *Service) { d.URL = "http://10.0.0.1:8123" }, "App 2", "After", "https://10.0.0.2:8123"},
		{"remove port", func(d *Service) { d.URL = "http://10.0.0.1" }, "App 2", "After", "https://10.0.0.2"},
		{"full URL", func(d *Service) { d.URL = "https://example.org:443/path" }, "App 2", "After", "https://example.org:443/path"},
	} {
		t.Run(tt.name, func(t *testing.T) {
			old := State{Services: []Service{before}}
			s := State{Services: []Service{before}}
			tt.edit(&s.Services[0])
			s.trackEdits(old)
			raw, _ := json.Marshal(s)
			var saved State
			if err := json.Unmarshal(raw, &saved); err != nil {
				t.Fatal(err)
			}
			// Subsequent saves from a tab that hasn't seen the new flags must preserve them.
			s.Services[0].ManualFields = manualFields{}
			s.trackEdits(saved)
			for range 2 {
				merge(&s, Host{Name: "lab"}, []Service{fresh})
			}
			got := s.Services[0]
			if got.Name != tt.title || got.Description != tt.description || got.URL != tt.link || got.HostIP != fresh.HostIP {
				t.Fatal(got)
			}
		})
	}
}

func TestLegacyLinkEdit(t *testing.T) {
	h := Host{Name: "lab", Address: "10.0.0.1"}
	c := Container{Names: []string{"/app"}, Image: "sample/app", Labels: map[string]string{"org.label-schema.name": "Pretty App", "org.label-schema.description": "Details"}}
	old := Service{ID: "old", Name: "app", Description: c.Image, HostIP: h.Address, Host: h.Name, Source: "lab/app", Manual: true, URL: "http://10.0.0.1:1880"}
	s := State{Services: []Service{old}}
	merge(&s, h, []Service{candidate(h, c)})
	got := s.Services[0]
	if got.Manual || got.ManualFields != (manualFields{Port: true}) || got.Name != "Pretty App" || got.Description != "Details" || got.URL != old.URL {
		t.Fatal(got)
	}
	h.Address = "10.0.0.2"
	merge(&s, h, []Service{candidate(h, c)})
	if s.Services[0].URL != "http://10.0.0.2:1880" {
		t.Fatal(s.Services[0])
	}
}

func TestAddLinkOnly(t *testing.T) {
	old := Service{ID: "old", Name: "app", Source: "lab/app", HostIP: "10.0.0.1"}
	for _, link := range []string{"http://10.0.0.1:1880", "https://example.org/app"} {
		s := State{Services: []Service{old}}
		s.Services[0].URL = link
		s.trackEdits(State{Services: []Service{old}})
		next := Service{Source: old.Source, Name: "New", Description: "Details", HostIP: old.HostIP, NoWeb: true}
		merge(&s, Host{Name: "lab"}, []Service{next})
		if d := s.Services[0]; d.URL != link || d.Name != "New" || d.Description != "Details" || d.NoWeb {
			t.Fatal(d)
		}
	}
}
