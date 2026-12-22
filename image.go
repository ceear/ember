package main

import (
	"context"
	"encoding/json"
	"io"
	"net"
	"net/http"
	"regexp"
	"slices"
	"strconv"
	"strings"
	"sync"
	"time"
)

type imageMetadata struct {
	Name    string
	Version string `json:",omitempty"`
	Website string `json:",omitempty"`
	Docs    string `json:",omitempty"`
	Source  string `json:",omitempty"`
}

func imageLabel(labels map[string]string, oci, legacy string) string {
	if value := strings.TrimSpace(labels["org.opencontainers.image."+oci]); value != "" {
		return value
	}
	return strings.TrimSpace(labels["org.label-schema."+legacy])
}

func metadata(c Container) *imageMetadata {
	if c.Image == "" {
		return nil
	}
	link := func(key, legacy string) string {
		value := imageLabel(c.Labels, key, legacy)
		if len(value) <= 2048 && webURL(value) {
			return value
		}
		return ""
	}
	m := &imageMetadata{
		Name: c.Image, Version: imageLabel(c.Labels, "version", "version"),
		Website: link("url", "url"), Docs: link("documentation", "usage"), Source: link("source", "vcs-url"),
	}
	if len(m.Version) > 128 {
		m.Version = ""
	}
	return m
}

var imageDigest = regexp.MustCompile("^sha256:[0-9a-f]{64}$")

// Read only the declared TCP ports of the installed image. Image configuration
// can contain secrets, so never persist the response or log its contents.
func arcaneImagePorts(ctx context.Context, h Host, path string) []int {
	target := strings.TrimSuffix(h.Endpoint, "/api") + "/api/" + path
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, target, nil)
	if err != nil {
		return nil
	}
	req.Header.Set("X-Api-Key", h.APIKey)
	res, err := managerClient.Do(req)
	if err != nil {
		return nil
	}
	defer res.Body.Close()
	var result struct {
		Success *bool
		Data    struct {
			Config struct{ ExposedPorts map[string]json.RawMessage }
		}
	}
	if res.StatusCode != http.StatusOK || json.NewDecoder(io.LimitReader(res.Body, 4<<20)).Decode(&result) != nil || (result.Success != nil && !*result.Success) {
		return nil
	}
	var ports []int
	for key := range result.Data.Config.ExposedPorts {
		raw, ok := strings.CutSuffix(key, "/tcp")
		port, err := strconv.Atoi(raw)
		if ok && err == nil && port > 0 && port <= 65535 && !slices.Contains(ports, port) {
			ports = append(ports, port)
			if len(ports) > 8 {
				return nil
			}
		}
	}
	slices.Sort(ports)
	return ports
}

// Only host and direct networks can use declared ports without a mapping.
// Share one lookup per agent and digest, with a bounded budget for the scan.
func checkImagePorts(h Host, batches []inventory, probe func(context.Context, string) string) {
	byPath := map[string][]*Service{}
	for _, batch := range batches {
		for i := range batch.items {
			d := &batch.items[i]
			if d.imagePath != "" && net.ParseIP(d.HostIP).IsPrivate() {
				byPath[d.imagePath] = append(byPath[d.imagePath], d)
			}
		}
	}
	ctx, cancel := context.WithTimeout(context.Background(), 4*time.Second)
	defer cancel()
	slots := make(chan struct{}, 4)
	var wg sync.WaitGroup
	for path, items := range byPath {
		if ctx.Err() != nil {
			break
		}
		slots <- struct{}{}
		wg.Go(func() {
			defer func() { <-slots }()
			ports := arcaneImagePorts(ctx, h, path)
			for _, d := range items {
				var targets []string
				for _, port := range ports {
					targets = append(targets, net.JoinHostPort(d.HostIP, strconv.Itoa(port)))
				}
				link, unmatched := uniqueWebLink(ctx, targets, probe)
				d.URL = link
				if link == "" && !unmatched {
					// A catalog entry cannot resolve ambiguous image ports.
					d.catalogImage = ""
				}
			}
		})
	}
	wg.Wait()
}
