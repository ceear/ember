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
				w.Write([]byte(`{"success":true,"data":[{"id":"a","name":"First","agentHost":{"hostname":"192.0.2.11"}}],"pagination":{"hasNextPage":true}}`))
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
	h := Host{Kind: "arcane", Name: "Manager", Endpoint: manager.URL + "/api", APIKey: "sample-key", Overrides: map[string]string{"b": "192.0.2.12"}}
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
	if len(s.Services) != 3 || s.Services[0].URL != "http://192.0.2.11:8001" || s.Services[1].URL != "https://192.0.2.12:9001" || s.Services[2].URL != "https://files.example.org" || s.Services[1].Host != "Second" {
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

func TestArcanePrivatePeers(t *testing.T) {
	var envs []environment
	if err := json.Unmarshal([]byte(`[
		{"id":"0","agentHost":{"publicIp":"10.0.0.1"}},
		{"id":"a","agentHost":{"publicIp":"192.168.1.10"}},
		{"id":"b","agentHost":{"publicIp":"10.0.0.2"}},
		{"id":"c","agentHost":{"publicIp":"10.0.0.2"}},
		{"id":"d","agentHost":{"publicIp":"203.0.113.1"}},
		{"id":"e","agentHost":{"publicIp":"127.0.0.1"}},
		{"id":"f","agentHost":{"publicIp":"fd00::42"}},
		{"id":"g","agentHost":{"publicIp":"invalid"}}
	]`), &envs); err != nil {
		t.Fatal(err)
	}
	peers := privatePeers(envs)
	if len(peers) != 2 || peers["a"] != "192.168.1.10" || peers["f"] != "fd00::42" {
		t.Fatal(peers)
	}
}

func TestHostIPWithoutPort(t *testing.T) {
	e := environment{ID: "0", Name: "Example"}
	e.AgentHost.Hostname = "node.example.org"
	manager := Host{Endpoint: "https://manager.example.org"}
	if e.address(manager) != "" {
		t.Fatal("hostname used as host IP")
	}
	manager.Overrides = map[string]string{"0": "192.0.2.12"}
	host := Host{Name: "Lab", Address: e.address(manager)}
	d := candidate(host, Container{Names: []string{"/homeassistant"}})
	if d.URL != "" || d.HostIP != "192.0.2.12" {
		t.Fatal(d)
	}
	s := initial()
	d.URL = "http://192.0.2.12:8123"
	d.Manual = true
	s.Services = append(s.Services, d)
	merge(&s, host, []Service{candidate(host, Container{Names: []string{"/homeassistant"}})})
	if s.Services[0].URL != d.URL {
		t.Fatal("lost manually assigned port")
	}
}
