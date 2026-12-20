package main

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync/atomic"
	"testing"
)

func TestArcaneManager(t *testing.T) {
	var partial atomic.Bool
	manager := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method != "GET" || r.Header.Get("X-Api-Key") != "sample-key" {
			t.Error("wrong Arcane authentication")
		}
		switch r.URL.Path {
		case "/api/agents":
			if r.URL.Query().Get("start") == "0" {
				w.Write([]byte(`{"success":true,"data":[{"id":"a","name":"First","agentHost":{"hostname":"one.example.org"}}],"pagination":{"hasNextPage":true}}`))
			} else {
				w.Write([]byte(`{"data":[{"id":"b","name":"Second"},{"id":"0","localDockerEnabled":false}]}`))
			}
		case "/api/agents/a/containers":
			if partial.Load() {
				w.Write([]byte(`{"success":true,"data":[]}`))
				return
			}
			w.Write([]byte(`{"data":[{"names":["/app"],"ports":[{"publicPort":8001,"privatePort":80,"type":"tcp"}]}]}`))
		case "/api/agents/b/containers":
			if partial.Load() {
				w.WriteHeader(403)
				return
			}
			if r.URL.Query().Get("start") == "0" {
				w.Write([]byte(`{"data":[{"names":["/app"],"ports":[{"publicPort":9001,"privatePort":443,"type":"tcp"}]}],"pagination":{"totalItems":2}}`))
			} else {
				w.Write([]byte(`{"data":[{"names":["/files"],"labels":{"ember.url":"https://files.example.org"}}]}`))
			}
		default:
			t.Error(r.URL.Path)
			w.WriteHeader(404)
		}
	}))
	defer manager.Close()
	a := Server{db: openDB(":memory:")}
	defer a.db.Close()
	send := func(route string, payload any, code int) []byte {
		t.Helper()
		buf, _ := json.Marshal(payload)
		method := "POST"
		if payload == nil {
			method = "GET"
		}
		w := httptest.NewRecorder()
		a.hostAPI(w, httptest.NewRequest(method, "/api/hosts"+route, bytes.NewReader(buf)))
		if w.Code != code || strings.Contains(w.Body.String(), "sample-key") {
			t.Fatalf("invalid %s response: %d", route, w.Code)
		}
		return w.Body.Bytes()
	}
	h := Host{Kind: "arcane", Name: "Manager", Endpoint: manager.URL + "/api", APIKey: "sample-key", Overrides: map[string]string{"b": "two.example.org"}}
	send("/test", h, 200)
	if state, _ := a.load(); len(state.Services) != 0 {
		t.Fatal("test imported services")
	}
	send("/save", h, 204)
	var hosts []hostSummary
	if err := json.Unmarshal(send("", nil, 200), &hosts); err != nil || len(hosts) != 1 {
		t.Fatal("missing connection")
	}
	send("/test", hosts[0], 200)
	send("/scan", hosts[0], 200)
	s, _ := a.load()
	if len(s.Services) != 3 || s.Services[0].URL != "http://one.example.org:8001" || s.Services[1].URL != "https://two.example.org:9001" || s.Services[2].URL != "https://files.example.org" || s.Services[1].Host != "Second" {
		t.Fatal(s.Services)
	}
	partial.Store(true)
	var result scanStatus
	if json.Unmarshal(send("/scan", hosts[0], 200), &result) != nil || result.Failed || !result.Environments[1].Failed {
		t.Fatal("partial failure not reported")
	}
	s, _ = a.load()
	if !s.Services[0].Missing || s.Services[1].Missing || s.Services[2].Missing {
		t.Fatal("failed agent affected inventory")
	}
	hosts[0].Endpoint = manager.URL + "/other"
	send("/test", hosts[0], 400)
}

func TestArcaneLegacyAndRedirect(t *testing.T) {
	manager := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/api/agents":
			w.WriteHeader(404)
		case "/api/environments":
			w.Write([]byte(`{"data":[{"id":"1","name":"Example"}]}`))
		case "/api/environments/1/containers":
			http.Redirect(w, r, "/other", 302)
		default:
			t.Error("followed redirect")
		}
	}))
	defer manager.Close()
	_, report, err := collect(Host{Kind: "arcane", Endpoint: manager.URL, APIKey: "sample-key"})
	if err != nil || !report.Failed || len(report.Environments) != 1 {
		t.Fatal(report, err)
	}
}
