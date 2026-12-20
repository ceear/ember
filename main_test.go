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

func TestLayoutPersistence(t *testing.T) {
	a := Server{db: openDB(":memory:")}
	defer a.db.Close()
	s := initial()
	s.Views[0].Layout = Layout{Columns: 2, Mobile: 1, Height: 2, ColumnGap: 16, GroupGap: 24, Full: true, Left: true}
	s.Views[0].Groups[0].Span = 4
	s.AutoLayout.Columns = 6
	if !s.valid() || !a.store(s) {
		t.Fatal("valid layout rejected")
	}
	result, e := a.load()
	if e != nil || result.Views[0].Layout != s.Views[0].Layout || result.Views[0].Groups[0].Span != 4 || result.Views[1].Layout.Columns != 0 || result.AutoLayout.Columns != 6 {
		t.Fatal("layout did not round-trip")
	}
	for _, bad := range []Layout{{Columns: 9}, {Mobile: 3}, {Height: 4}, {ColumnGap: -1}, {GroupGap: 65}} {
		if bad.valid() {
			t.Fatal("accepted invalid layout", bad)
		}
	}
	s.Views[0].Groups[0].Span = 9
	if s.valid() {
		t.Fatal("accepted invalid group span")
	}
}

func TestViewLinks(t *testing.T) {
	a := Server{db: openDB(":memory:")}
	defer a.db.Close()
	s := initial()
	s.Services = []Service{{ID: "a", Name: "App", URL: "https://app.example.org"}, {ID: "b", Name: "Other", URL: "https://other.example.org"}}
	for _, v := range s.Views {
		v.Groups[0].Items = []string{"", "", "a"}
	}
	s.Views[0].Links = map[string]string{"a": "http://192.0.2.10:8080"}
	if !s.valid() || !a.store(s) {
		t.Fatal("valid override rejected")
	}
	saved, err := a.load()
	if err != nil {
		t.Fatal(err)
	}
	saved.public()
	if saved.Views[0].Links["a"] != "http://192.0.2.10:8080" || saved.Views[1].Links["a"] != "" || saved.Services[0].URL != "https://app.example.org" || saved.Views[0].Groups[0].Items[2] != "a" {
		t.Fatal("lost placement or default URL")
	}
	s.Views[0].Hidden = []string{"b"}
	for _, links := range []map[string]string{{"missing": "https://example.org"}, {"b": "https://example.org"}, {"a": "javascript:alert(1)"}, {"a": "https://admin:secret@example.org"}} {
		s.Views[0].Links = links
		if s.valid() {
			t.Fatal("invalid override accepted")
		}
	}
}
