package main

import (
	"context"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"
)

func TestImageLabels(t *testing.T) {
	c := Container{Names: []string{"/test"}, Image: "example/app:latest", Labels: map[string]string{
		"org.label-schema.name": "Legacy", "org.label-schema.description": "Older description",
		"org.label-schema.version": "1.0", "org.label-schema.url": "https://example.org",
		"org.label-schema.vcs-url": "https://example.org/src", "org.opencontainers.image.documentation": "javascript:bad",
	}}
	h := Host{Name: "lab"}
	d := candidate(h, c)
	if d.Name != "Legacy" || d.Description != "Older description" || d.Image.Version != "1.0" || d.Image.Website != "https://example.org" || d.Image.Docs != "" || d.Image.Source != "https://example.org/src" {
		t.Fatal(d)
	}
	c.Labels["org.opencontainers.image.title"] = "New"
	c.Labels["org.opencontainers.image.version"] = "2.0"
	c.Labels["org.opencontainers.image.description"] = "Current"
	fresh := candidate(h, c)
	if fresh.Name != "New" || fresh.Description != "Current" {
		t.Fatal(fresh)
	}
	d.Manual = true
	d.Name = "Custom"
	d.Description = "Mine"
	state := initial()
	state.Services = []Service{d}
	state.Views[0].Groups[0].Items = []string{d.ID}
	merge(&state, h, []Service{fresh})
	got := state.Services[0]
	if got.Name != "Custom" || got.Description != "Mine" || got.Image.Version != "2.0" {
		t.Fatal(got)
	}
	state.public()
	if state.Services[0].Image != nil {
		t.Fatal("image metadata visible to readers")
	}
}

func TestArcaneImagePorts(t *testing.T) {
	digest := "sha256:" + strings.Repeat("a", 64)
	calls := 0
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/api/agents":
			fmt.Fprint(w, `{"data":[{"id":"a","agentHost":{"hostname":"10.1.1.2"}}]}`)
		case "/api/agents/a/containers":
			fmt.Fprintf(w, `{"data":[{"names":["/app"],"state":"running","image":"test/app","imageId":"%s","hostConfig":{"networkMode":"host"}}]}`, digest)
		case "/api/agents/a/images/" + digest:
			calls++
			if r.Header.Get("X-Api-Key") != "sample" {
				t.Error("missing key")
			}
			fmt.Fprint(w, `{"data":{"config":{"exposedPorts":{"1880/tcp":{},"53/udp":{},"65536/tcp":{}}}}}`)
		default:
			w.WriteHeader(404)
		}
	}))
	defer srv.Close()
	h := Host{Kind: "arcane", Name: "lab", Endpoint: srv.URL, APIKey: "sample"}
	batches, _, err := collect(h)
	if err != nil || len(batches) != 1 || len(batches[0].items) != 1 {
		t.Fatal(err)
	}
	batches[0].items = append(batches[0].items, batches[0].items[0])
	checkImagePorts(h, batches, func(_ context.Context, addr string) string {
		if addr != "10.1.1.2:1880" {
			t.Error(addr)
		}
		return "http://" + addr
	})
	catalog := &portCatalog{ports: portIndex{"test/app": {8888}}, next: time.Now().Add(time.Hour)}
	catalogTargets(batches, []*portCatalog{catalog})
	d := &batches[0].items[0]
	if calls != 1 || d.URL != "" || d.SuggestedURL != "http://10.1.1.2:1880" || len(d.webTargets) != 0 {
		t.Fatal(calls, d)
	}
	checkImagePorts(h, batches, func(context.Context, string) string { return "" })
	catalogTargets(batches, []*portCatalog{catalog})
	if len(d.webTargets) != 1 || d.webTargets[0] != "10.1.1.2:8888" {
		t.Fatal(d)
	}
}
