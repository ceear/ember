package main

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"testing"
	"time"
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
	s.Services[0].Project = "private-stack"
	s.Services[0].Hostname, s.Services[0].DockerHostIP = "nas.local", "10.1.1.2"
	s.public()
	if len(s.Services) != 1 || len(s.Views[0].Hidden) > 0 || s.Services[0].Project != "" || s.Services[0].Hostname != "" || s.Services[0].DockerHostIP != "" {
		t.Fatal("leaked inventory")
	}
	s.Services[0].URL = "javascript:alert(1)"
	if s.valid() {
		t.Fatal("accepted non-web URL")
	}
}
func TestEmptyView(t *testing.T) {
	a := Server{db: openDB(":memory:")}
	defer a.db.Close()
	s, err := a.load()
	if err != nil {
		t.Fatal(err)
	}
	s.Views[0].Groups = []Group{}
	if !s.valid() || !a.store(s) {
		t.Fatal("cannot save a reset view")
	}
	saved, err := a.load()
	if err != nil || !saved.valid() || len(saved.Views[0].Groups) != 0 {
		t.Fatal("empty view lost on reload")
	}
	saved.Views[0].Groups = nil
	if saved.valid() {
		t.Fatal("missing groups array")
	}
	saved.Views = []View{}
	if saved.valid() {
		t.Fatal("last view removed")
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
func TestComposeProject(t *testing.T) {
	h := Host{Name: "lab"}
	c := Container{Names: []string{"/forgejo-db"}, Labels: map[string]string{
		"com.docker.compose.project": "forgejo",
		"com.docker.compose.service": "db",
	}}
	s := initial()
	d := candidate(h, c)
	if d.Project != "forgejo" || d.Name != "Db" {
		t.Fatal("missing Compose metadata")
	}
	d.Project, d.Manual, d.Name = "", true, "Custom"
	s.Services = append(s.Services, d)
	merge(&s, h, []Service{candidate(h, c)})
	if s.Services[0].Project != "forgejo" || s.Services[0].Name != "Custom" {
		t.Fatal("rescan must refresh project without replacing manual edits")
	}
}

func TestFallbackNameOnRescan(t *testing.T) {
	h := Host{Name: "lab"}
	c := Container{Names: []string{"/bichon"}}
	s := initial()
	s.Services = []Service{{ID: "existing", Source: "lab/bichon", Name: "bichon"}}
	s.Views[0].Groups[0].Items = []string{"existing"}
	merge(&s, h, []Service{candidate(h, c)})
	if len(s.Services) != 1 || s.Services[0].ID != "existing" || s.Services[0].Name != "Bichon" {
		t.Fatal(s.Services)
	}
	s.Services[0].Name = "myMail"
	s.Services[0].ManualFields.Name = true
	merge(&s, h, []Service{candidate(h, c)})
	if s.Services[0].Name != "myMail" {
		t.Fatal("manual name overwritten")
	}
	if got := candidate(h, Container{Names: []string{"/über-Test"}}); got.Name != "Über-Test" {
		t.Fatal(got.Name)
	}
}

func TestSharedAgentTitle(t *testing.T) {
	h := Host{Name: "lab", Address: "192.168.1.10"}
	labels := map[string]string{"org.opencontainers.image.title": "beszel"}
	hub := candidate(h, Container{Names: []string{"/beszel"}, Image: "example/beszel:latest", Labels: labels})
	agent := candidate(h, Container{Names: []string{"/beszel-agent"}, Image: "example/beszel-agent:latest", Labels: labels})
	if hub.Name != "beszel" || agent.Name != "beszel Agent" || hub.Source == agent.Source {
		t.Fatal("shared image title obscured the agent")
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
	s.Services[0].ExtraURL = "https://git.example.org"
	s.Services[0].ShowHost = true
	s.Services[0].HideStale = true
	s.Services[0].Icon = "simple/forgejo"
	merge(&s, h, nil)
	if !s.Services[0].Missing {
		t.Fatal("missing status")
	}
	merge(&s, h, []Service{candidate(h, c)})
	if len(s.Services) != 1 || !s.Services[0].Ignored || s.Services[0].Missing {
		t.Fatal("lost ignore status")
	}
	if s.Services[0].ExtraURL != "https://git.example.org" {
		t.Fatal("lost secondary URL")
	}
	if !s.Services[0].ShowHost || !s.Services[0].HideStale {
		t.Fatal("lost host display preference")
	}
	if s.Services[0].Icon != "simple/forgejo" || s.Services[0].Manual {
		t.Fatal("icon override should survive discovery without freezing the service")
	}
	s.Services[0].Icon, s.Services[0].NoIcon = "", true
	merge(&s, h, []Service{candidate(h, c)})
	if !s.Services[0].NoIcon {
		t.Fatal("lost explicit no-icon choice")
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

func TestLegacyViewLinks(t *testing.T) {
	a := Server{db: openDB(":memory:")}
	defer a.db.Close()
	s := initial()
	s.Services = []Service{{ID: "a", Name: "App", URL: "https://app.example.org"}, {ID: "b", Name: "Other", URL: "https://other.example.org"}}
	for _, v := range s.Views {
		v.Groups[0].Items = []string{"", "a", "", "b", ""}
	}
	s.Views[0].Links = map[string]string{"a": "http://192.0.2.10:8080"}
	if !s.valid() || !a.store(s) {
		t.Fatal("valid override rejected")
	}
	saved, err := a.load()
	if err != nil {
		t.Fatal(err)
	}
	for _, v := range saved.Views {
		items := v.Groups[0].Items
		if len(items) != 2 || items[0] != "a" || items[1] != "b" {
			t.Fatalf("unexpected service order: %v", items)
		}
	}
	saved.public()
	if len(saved.Views[0].Links) != 0 || saved.Services[0].ExtraURL != "http://192.0.2.10:8080" || saved.Views[1].Links["a"] != "" || saved.Services[0].URL != "https://app.example.org" {
		t.Fatal("lost placement or default URL")
	}
	for _, bad := range []string{"javascript:alert(1)", "https://admin:secret@example.org"} {
		saved.Services[0].ExtraURL = bad
		if saved.valid() {
			t.Fatal("invalid secondary URL accepted")
		}
	}
	s.Views[0].Hidden = []string{"b"}
	for _, links := range []map[string]string{{"missing": "https://example.org"}, {"b": "https://example.org"}, {"a": "javascript:alert(1)"}, {"a": "https://admin:secret@example.org"}} {
		s.Views[0].Links = links
		if s.valid() {
			t.Fatal("invalid override accepted")
		}
	}
}

func TestOpenEditing(t *testing.T) {
	a := Server{db: openDB(":memory:"), sessions: map[string]time.Time{"test": time.Now().Add(time.Hour)}}
	defer a.db.Close()
	call := func(method, path string, admin bool, body State, code int) []byte {
		t.Helper()
		raw, _ := json.Marshal(body)
		r := httptest.NewRequest(method, "/api/"+path, bytes.NewReader(raw))
		r.Header.Set("X-Ember", "1")
		if admin {
			r.AddCookie(&http.Cookie{Name: "ember", Value: "test"})
		}
		w := httptest.NewRecorder()
		a.api(w, r)
		if w.Code != code {
			t.Fatalf("%s %s got %d want %d", method, path, w.Code, code)
		}
		return w.Body.Bytes()
	}
	state, _ := a.load()
	state.Services = []Service{{ID: "pending", Source: "lab/app", Name: "App"}}
	state.OpenEditing = true
	call("PUT", "state", false, state, 403)
	call("PUT", "state", true, state, 200)
	var guest struct {
		State
		Admin bool
	}
	if json.Unmarshal(call("GET", "state", false, State{}, 200), &guest) != nil || guest.Admin || !guest.OpenEditing || len(guest.Services) != 1 {
		t.Fatal("expected inventory with editing rights only")
	}
	call("GET", "hosts", false, State{}, 403)
	call("POST", "scan", false, State{}, 403)
	guest.Views[0].Name = "Updated"
	call("PUT", "state", false, guest.State, 200)
	call("PUT", "state", false, guest.State, 409)
	state, _ = a.load()
	state.OpenEditing = false
	call("PUT", "state", false, state, 403)
	call("PUT", "state", true, state, 200)
	call("PUT", "state", false, guest.State, 403)
	if json.Unmarshal(call("GET", "state", false, State{}, 200), &guest) != nil || guest.OpenEditing || len(guest.Services) != 0 {
		t.Fatal("expected public dashboard after closing editing")
	}
}
