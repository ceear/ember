package main

import (
	"bytes"
	"encoding/json"
	"encoding/pem"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"
)

func TestManagedHost(t *testing.T) {
	upstream := httptest.NewUnstartedServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method != "GET" || r.RequestURI != "/v1.47/containers/json?all=1" {
			t.Errorf("unexpected request %s", r.RequestURI)
		}
		w.Write([]byte(`[{"Names":["/sample"],"Image":"example","Labels":{"ember.url":"https://demo.example.org"}}]`))
	}))
	upstream.Start()
	defer upstream.Close()
	a := Server{db: openDB(":memory:"), sessions: map[string]time.Time{"admin": time.Now().Add(time.Hour)}}
	defer a.db.Close()
	send := func(route string, payload any, admin bool, expected int) string {
		t.Helper()
		data, _ := json.Marshal(payload)
		method := "POST"
		if payload == nil {
			method = "GET"
		}
		r := httptest.NewRequest(method, "https://localhost/api/"+route, bytes.NewReader(data))
		r.Header.Set("X-Ember", "1")
		if admin {
			r.AddCookie(&http.Cookie{Name: "ember", Value: "admin"})
		}
		w := httptest.NewRecorder()
		a.api(w, r)
		if w.Code != expected {
			t.Fatalf("%s: got %d expected %d", route, w.Code, expected)
		}
		if strings.Contains(w.Body.String(), "PRIVATE KEY") || strings.Contains(w.Body.String(), "BEGIN CERTIFICATE") {
			t.Fatal("secret in response")
		}
		return w.Body.String()
	}
	payload := map[string]any{"Name": "sample", "Endpoint": upstream.URL, "Address": "192.0.2.11", "Minutes": 0}
	send("hosts", nil, false, 403)
	send("hosts/save", payload, false, 403)
	send("hosts/test", payload, true, 200)
	send("hosts/save", payload, true, 204)
	send("hosts/save", payload, true, 409)
	a.scan(true)
	if state, _ := a.load(); len(state.Services) != 0 {
		t.Fatal("test or manual-only schedule changed inventory")
	}
	var list []hostSummary
	if e := json.Unmarshal([]byte(send("hosts", nil, true, 200)), &list); e != nil || len(list) != 1 {
		t.Fatal("invalid host list")
	}
	h := list[0]
	send("hosts/scan", h, true, 200)
	state, _ := a.load()
	if len(state.Services) != 1 {
		t.Fatal("missing inventory")
	}
	h.Minutes = 15
	send("hosts/save", h, true, 204)
	if e := json.Unmarshal([]byte(send("hosts", nil, true, 200)), &list); e != nil || list[0].Count != 1 {
		t.Fatal("lost status")
	}
	h = list[0]
	send("hosts/test", h, true, 200)
	upstream.Close()
	var result scanStatus
	if e := json.Unmarshal([]byte(send("hosts/scan", h, true, 200)), &result); e != nil || !result.Failed || result.Count != 1 || result.Success == 0 {
		t.Fatal("lost previous scan")
	}
	send("hosts/delete", h, true, 204)
	if !strings.Contains(send("hosts", nil, true, 200), "[]") {
		t.Fatal("host not removed")
	}
	if state, _ := a.load(); len(state.Services) != 1 || state.Services[0].Missing {
		t.Fatal("inventory lost")
	}
}

func TestUploadTransport(t *testing.T) {
	for _, tc := range []struct {
		target, origin string
		ok             bool
	}{
		{"http://ember.example.org", "http://ember.example.org", false},
		{"https://ember.example.org", "https://ember.example.org", true},
		{"http://localhost:18080", "http://localhost:18080", true},
		{"http://ember.example.org", "http://localhost:18080", false},
	} {
		r := httptest.NewRequest("POST", tc.target, nil)
		r.Header.Set("Origin", tc.origin)
		if secureUpload(r) != tc.ok {
			t.Errorf("unexpected upload policy for %s", tc.target)
		}
	}
}

func TestDockerConnectionModes(t *testing.T) {
	c := connection{Host: Host{Name: "Local", Address: "192.0.2.12", inline: true}}
	for _, endpoint := range []string{"http://socket-proxy:2375", "http://192.0.2.1:2375", "https://docker:2376", socketEndpoint} {
		c.Endpoint = endpoint
		if !validConnection(c) {
			t.Errorf("rejected %s", endpoint)
		}
	}
	for _, endpoint := range []string{"unix:///tmp/other.sock", "http://user:pass@proxy", "http://proxy/other", "file:///etc/hosts"} {
		c.Endpoint = endpoint
		if validConnection(c) {
			t.Errorf("accepted %s", endpoint)
		}
	}
	c.Endpoint = "http://socket-proxy:2375"
	c.Key = "invalid"
	if validConnection(c) {
		t.Fatal("credentials accepted over HTTP")
	}
}

func TestDirectTLS(t *testing.T) {
	upstream := httptest.NewTLSServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.RequestURI != containersPath {
			t.Error("wrong Docker endpoint")
		}
		w.Write([]byte("[]"))
	}))
	defer upstream.Close()
	h := Host{Name: "TLS", Address: "example.org", Endpoint: upstream.URL, inline: true}
	h.CA = string(pem.EncodeToMemory(&pem.Block{Type: "CERTIFICATE", Bytes: upstream.Certificate().Raw}))
	if _, e := discover(h); e != nil {
		t.Fatal(e)
	}
}
