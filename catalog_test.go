package main

import (
	"archive/tar"
	"bytes"
	"compress/gzip"
	"context"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestCatalogPorts(t *testing.T) {
	raw := `{"data":{"repositories":{"linuxserver":[{"name":"example","config":{"ports":[
 {"internal":"8123","external":"8209","desc":"WebUI"},
 {"internal":"1234/udp","desc":"WebUI"},
 {"internal":"9000","desc":"peer port"}]}}]}}}`
	index, err := linuxServerPorts(strings.NewReader(raw))
	if err != nil || len(index["linuxserver/example"]) != 1 || index["linuxserver/example"][0] != 8123 {
		t.Fatal(index, err)
	}
	var buf bytes.Buffer
	gz := gzip.NewWriter(&buf)
	tw := tar.NewWriter(gz)
	app := `{"services":[{"isMain":true,"image":"ghcr.io/home-assistant/home-assistant:latest","internalPort":8123},{"image":"db","internalPort":5432}]}`
	if err := tw.WriteHeader(&tar.Header{Name: "store/apps/demo/docker-compose.json", Size: int64(len(app))}); err != nil {
		t.Fatal(err)
	}
	tw.Write([]byte(app))
	tw.Close()
	gz.Close()
	index, err = runtipiPorts(&buf)
	if err != nil || len(index) != 1 || index[imageRepository("homeassistant/home-assistant:2026@sha256:abc")][0] != 8123 {
		t.Fatal(index, err)
	}
}

func TestCatalogSuggestion(t *testing.T) {
	calls := 0
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		calls++
		if r.RequestURI != "/" || r.Header.Get("X-Api-Key") != "" {
			t.Error("private data in catalog request")
		}
		w.Write([]byte(`{"data":{"repositories":{"linuxserver":[{"name":"homeassistant","config":{"ports":[{"internal":"8123","desc":"WebUI"}]}}]}}}`))
	}))
	defer server.Close()
	catalog := &portCatalog{endpoint: server.URL, parse: linuxServerPorts}
	h := Host{Name: "lab", Address: "192.168.1.10"}
	c := Container{Image: "lscr.io/linuxserver/homeassistant:latest", State: "running", Names: []string{"/ha"}}
	if candidate(h, c).catalogImage != "" {
		t.Fatal("bridge container")
	}
	c.HostConfig.NetworkMode = "host"
	items := []Service{candidate(h, c)}
	batches := []inventory{{h, items}}
	for range 2 {
		catalogTargets(batches, []*portCatalog{catalog})
	}
	if calls != 1 || len(items[0].webTargets) != 1 {
		t.Fatal("cache or deduplication failed")
	}
	checkWebServices(batches, func(_ context.Context, addr string) string { return "https://" + addr })
	d := items[0]
	if d.SuggestedURL != "https://192.168.1.10:8123" || d.URL != "" || d.NoWeb {
		t.Fatal(d)
	}
	checkWebServices(batches, func(context.Context, string) string { return "" })
	if items[0].SuggestedURL != "" || items[0].NoWeb {
		t.Fatal("failed suggestion must stay pending")
	}
	c.Ports = append(c.Ports, struct {
		IP, Type                string
		PublicPort, PrivatePort int
	}{Type: "udp", PublicPort: 123})
	if candidate(h, c).catalogImage != "" {
		t.Fatal("published mapping")
	}
}
