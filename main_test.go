package main

import (
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"testing"
)

func TestStateRules(t *testing.T) {
	s := initial()
	s.Services = []Service{{ID: "a", Name: "App", URL: "https://example.org"}, {ID: "b", Name: "Hidden", URL: "https://example.org"}}
	for _, v := range s.Views {
		v.Groups[0].Items = []string{"a"}
	}
	if !s.valid() {
		t.Fatal("cross-view placement should be valid")
	}
	s.Views[0].Groups[1].Items = []string{"a"}
	if s.valid() {
		t.Fatal("accepted duplicate")
	}
	s.Views[0].Groups[1].Items = []string{}
	s.Views[0].Hidden = []string{"b"}
	s.public()
	if len(s.Services) != 1 || len(s.Views[0].Hidden) > 0 {
		t.Fatal("leaked inventory")
	}
	s.Services[0].URL = "javascript:alert(1)"
	if s.valid() {
		t.Fatal("accepted non-web URL")
	}
}
func TestPersistence(t *testing.T) {
	file := filepath.Join(t.TempDir(), "state.db")
	a := Server{db: openDB(file)}
	s, e := a.load()
	if e != nil {
		t.Fatal(e)
	}
	s.Compact = true
	if !a.store(s) || a.store(s) {
		t.Fatal("revision conflict")
	}
	a.db.Close()
	a.db = openDB(file)
	defer a.db.Close()
	saved, e := a.load()
	if e != nil || !saved.Compact {
		t.Fatal("reopen failed")
	}
	for _, method := range []string{"PUT", "POST"} {
		r := httptest.NewRequest(method, "/api/state", nil)
		r.Header.Set("X-Ember", "1")
		w := httptest.NewRecorder()
		a.api(w, r)
		if w.Code == http.StatusOK {
			t.Fatal("guest write allowed")
		}
	}
}
func TestDiscovery(t *testing.T) {
	h := Host{Name: "demo", Address: "example.org"}
	c := Container{Names: []string{"/test"}, Labels: map[string]string{"traefik.http.routers.app.rule": "Host(`app.example.org`)", "traefik.http.routers.app.tls": "true"}}
	s := initial()
	merge(&s, h, []Service{candidate(h, c)})
	if s.Services[0].URL != "https://app.example.org" {
		t.Fatal(s.Services)
	}
	s.Services[0].Ignored = true
	merge(&s, h, nil)
	if !s.Services[0].Missing {
		t.Fatal("missing status")
	}
	merge(&s, h, []Service{candidate(h, c)})
	if len(s.Services) != 1 || !s.Services[0].Ignored || s.Services[0].Missing {
		t.Fatal("lost ignore status")
	}
}
