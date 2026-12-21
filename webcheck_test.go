package main

import (
	"context"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestWebEndpoint(t *testing.T) {
	for _, code := range []int{200, 302, 401, 403, 405} {
		server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			if r.Method != "HEAD" || r.URL.Path != "/" || r.Header.Get("X-Api-Key") != "" {
				t.Error("unexpected probe")
			}
			w.Header().Set("Location", "/other")
			w.WriteHeader(code)
		}))
		if got := webEndpoint(t.Context(), strings.TrimPrefix(server.URL, "http://")); got != server.URL {
			t.Errorf("%d: %s", code, got)
		}
		server.Close()
	}
}

func TestWebDiscovery(t *testing.T) {
	h := Host{Name: "lab", Address: "192.168.1.10"}
	var c Container
	c.Names = []string{"/test"}
	c.Ports = append(c.Ports, struct {
		IP, Type                string
		PublicPort, PrivatePort int
	}{Type: "tcp", PublicPort: 12345, PrivatePort: 12345})
	items := []Service{candidate(h, c), candidate(h, Container{Names: []string{"/no-port"}})}
	batches := []inventory{{h, items}}
	checkWebServices(batches, func(context.Context, string) string { return "" })
	if !items[0].NoWeb || items[1].NoWeb {
		t.Fatal("incorrect filtering")
	}
	s := initial()
	merge(&s, h, items)
	s.Services[0].KeepPending = true
	merge(&s, h, items)
	if s.Services[0].NoWeb {
		t.Fatal("restore lost")
	}
	checkWebServices(batches, func(_ context.Context, addr string) string { return "https://" + addr })
	if items[0].NoWeb || items[0].URL != "https://192.168.1.10:12345" {
		t.Fatal("failed to recover")
	}
}
