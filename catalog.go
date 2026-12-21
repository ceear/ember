package main

import (
	"archive/tar"
	"compress/gzip"
	"encoding/json"
	"io"
	"net"
	"net/http"
	"slices"
	"strconv"
	"strings"
	"sync"
	"time"
)

// Catalogs are fetched in bulk. No image name or host information is sent.
type portIndex map[string][]int

func imageRepository(ref string) string {
	ref, _, _ = strings.Cut(ref, "@")
	if i := strings.LastIndex(ref, ":"); i > strings.LastIndex(ref, "/") {
		ref = ref[:i]
	}
	ref = strings.TrimPrefix(ref, "docker.io/")
	switch ref {
	case "homeassistant/home-assistant":
		return "ghcr.io/home-assistant/home-assistant"
	}
	for _, prefix := range []string{"lscr.io/linuxserver/", "ghcr.io/linuxserver/"} {
		if strings.HasPrefix(ref, prefix) {
			return "linuxserver/" + strings.TrimPrefix(ref, prefix)
		}
	}
	return ref
}

func (p portIndex) add(image string, port int) {
	key := imageRepository(image)
	if key != "" && port > 0 && port <= 65535 && !slices.Contains(p[key], port) && len(p[key]) < 3 {
		p[key] = append(p[key], port)
	}
}

func linuxServerPorts(r io.Reader) (portIndex, error) {
	var catalog struct {
		Data struct {
			Repositories struct {
				Linuxserver []struct {
					Name       string
					Deprecated bool
					Config     struct {
						Ports []struct{ Internal, Desc string }
					}
				}
			}
		}
	}
	if err := json.NewDecoder(io.LimitReader(r, 4<<20)).Decode(&catalog); err != nil {
		return nil, err
	}
	p := portIndex{}
	for _, app := range catalog.Data.Repositories.Linuxserver {
		if app.Deprecated {
			continue
		}
		for _, binding := range app.Config.Ports {
			desc := strings.ToLower(binding.Desc)
			if !strings.Contains(desc, "web") && !strings.Contains(desc, "http") {
				continue
			}
			port, err := strconv.Atoi(strings.TrimSuffix(binding.Internal, "/tcp"))
			if err == nil {
				p.add("linuxserver/"+app.Name, port)
			}
		}
	}
	return p, nil
}

func runtipiPorts(r io.Reader) (portIndex, error) {
	gz, err := gzip.NewReader(io.LimitReader(r, 32<<20))
	if err != nil {
		return nil, err
	}
	defer gz.Close()
	archive := tar.NewReader(io.LimitReader(gz, 80<<20))
	p := portIndex{}
	for {
		header, err := archive.Next()
		if err == io.EOF {
			return p, nil
		}
		if err != nil {
			return nil, err
		}
		parts := strings.Split(header.Name, "/")
		if header.Typeflag != tar.TypeReg || len(parts) != 4 || parts[1] != "apps" || parts[3] != "docker-compose.json" || header.Size > 512<<10 {
			continue
		}
		var app struct {
			Services []struct {
				Image        string
				IsMain       bool
				InternalPort json.Number
			}
		}
		if json.NewDecoder(archive).Decode(&app) != nil {
			continue
		}
		for _, svc := range app.Services {
			if svc.IsMain {
				if port, err := strconv.Atoi(string(svc.InternalPort)); err == nil {
					p.add(svc.Image, port)
				}
			}
		}
	}
}

type portCatalog struct {
	endpoint string
	parse    func(io.Reader) (portIndex, error)
	mu       sync.Mutex
	next     time.Time
	ports    portIndex
}

var catalogs = []*portCatalog{
	{endpoint: "https://api.linuxserver.io/api/v1/images?include_config=true", parse: linuxServerPorts},
	{endpoint: "https://codeload.github.com/runtipi/runtipi-appstore/tar.gz/refs/heads/master", parse: runtipiPorts},
}

func (c *portCatalog) load() portIndex {
	c.mu.Lock()
	defer c.mu.Unlock()
	if time.Now().Before(c.next) {
		return c.ports
	}
	c.next = time.Now().Add(15 * time.Minute)
	client := http.Client{Timeout: 10 * time.Second, CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}
	res, err := client.Get(c.endpoint)
	if err != nil {
		return c.ports
	}
	defer res.Body.Close()
	if res.StatusCode != http.StatusOK {
		return c.ports
	}
	ports, err := c.parse(res.Body)
	if err == nil && len(ports) > 0 {
		c.ports = ports
		c.next = time.Now().Add(24 * time.Hour)
	}
	return c.ports
}

func catalogTargets(batches []inventory, sources []*portCatalog) {
	var pending []*Service
	for _, batch := range batches {
		for i := range batch.items {
			d := &batch.items[i]
			if d.catalogImage != "" && d.SuggestedURL == "" {
				pending = append(pending, d)
			}
		}
	}
	if len(pending) == 0 {
		return
	}
	indexes := make([]portIndex, len(sources))
	var wg sync.WaitGroup
	for i, src := range sources {
		wg.Go(func() { indexes[i] = src.load() })
	}
	wg.Wait()
	for _, d := range pending {
		for _, idx := range indexes {
			for _, port := range idx[d.catalogImage] {
				addr := net.JoinHostPort(d.HostIP, strconv.Itoa(port))
				if !slices.Contains(d.webTargets, addr) {
					d.webTargets = append(d.webTargets, addr)
				}
			}
		}
	}
}
