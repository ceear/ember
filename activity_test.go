package main

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

func TestActivityLog(t *testing.T) {
	path := filepath.Join(t.TempDir(), "events.db")
	a := Server{db: openDB(path), sessions: map[string]time.Time{"admin": time.Now().Add(time.Hour)}}
	s, _ := a.load()
	s.OpenEditing = true
	prev := Service{ID: "test", Name: "app", Description: "secret-text", URL: "https://example.org/private?token=secret"}
	latest := prev
	latest.Name = "App UI"
	latest.URL = "http://example.org:8080/path?auth=secret"
	latest.Description = "new-secret"
	latest.RuntimeState = "running"
	prev.RuntimeState = "exited"
	events := serviceEvents(event{Kind: "scan", Run: "one"}, []Service{prev}, []Service{latest})
	if !a.store(s, events...) || a.store(s, events...) {
		t.Fatal("unexpected revision result")
	}
	a.db.Close()
	a.db = openDB(path)
	defer a.db.Close()
	read := func(query string, admin bool) []event {
		t.Helper()
		r := httptest.NewRequest("GET", "/api/activity?"+query, nil)
		w := httptest.NewRecorder()
		if admin {
			r.AddCookie(&http.Cookie{Name: "ember", Value: "admin"})
		}
		a.api(w, r)
		if !admin {
			if w.Code != 403 {
				t.Fatal("guest could read logs")
			}
			return nil
		}
		var entries []event
		if w.Code != 200 || strings.Contains(w.Body.String(), "secret") || json.Unmarshal(w.Body.Bytes(), &entries) != nil {
			t.Fatal("invalid log response", w.Code)
		}
		return entries
	}
	read("", false)
	if got := read("run=one&kind=scan&level=info&q=RENAMED", true); len(got) != 1 || got[0].Detail != "app → App UI" {
		t.Fatal(got)
	}
	if len(read("", true)) != 4 {
		t.Fatal("incorrect number of changes")
	}
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { w.WriteHeader(403) }))
	defer server.Close()
	c := connection{Host: Host{Kind: "arcane", Name: "test", Endpoint: server.URL, APIKey: "secret"}}
	if !a.scanHost(c, false).Failed {
		t.Fatal("expected failure")
	}
	if got := read("level=error", true); len(got) != 1 || !strings.Contains(got[0].Detail, "HTTP 403") {
		t.Fatal(got)
	}
	a.record(event{Kind: "scan", Run: "one"}.entry("warn", "Scan with warnings", ""))
	a.record(event{Kind: "system"}.entry("info", "Ember started", "dev"))
	if got := read("overview=1&q=renamed", true); len(got) != 1 || got[0].Action != "Scan with warnings" {
		t.Fatal("filter must return the entire matching scan", got)
	}
	if got := read("overview=1", true); len(got) != 3 || got[0].Run != "" || got[1].Run != "one" {
		t.Fatal("expected system event and two scan summaries", got)
	}
	if got := read("overview=1&before=7", true); len(got) != 1 || got[0].Action != "Scan failed" {
		t.Fatal("older pages must not repeat scans", got)
	}
	a.record(make([]event, activityLimit+1)...)
	var count int
	if err := a.db.QueryRow("SELECT count(*) FROM activity").Scan(&count); err != nil || count != activityLimit {
		t.Fatal(count, err)
	}
}
