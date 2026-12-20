package main

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	"net/url"
	"strings"
	"sync"
	"time"
)

type environment struct {
	ID, Name, APIURL                       string
	Enabled, Connected, LocalDockerEnabled *bool
	AgentHost                              struct{ Hostname string }
}

type environmentStatus struct {
	ID, Name, Address string
	Count             int
	Failed            bool
}

type inventory struct {
	host  Host
	items []Service
}

func validAddress(s string) bool { return dnsName.MatchString(s) || net.ParseIP(s) != nil }

func (e environment) address(h Host) string {
	if s := h.Overrides[e.ID]; s != "" {
		return s
	}
	candidates := []string{e.AgentHost.Hostname}
	if u, err := url.Parse(e.APIURL); err == nil && (u.Scheme == "http" || u.Scheme == "https") {
		candidates = append(candidates, u.Hostname())
	}
	if e.ID == "0" {
		if u, err := url.Parse(h.Endpoint); err == nil {
			candidates = append(candidates, u.Hostname())
		}
	}
	for _, s := range append(candidates, e.Name) {
		if validAddress(s) && s != "localhost" && !net.ParseIP(s).IsLoopback() {
			return s
		}
	}
	return ""
}

var missingRoute = errors.New("Arcane route not found")
var managerClient = &http.Client{Timeout: 6 * time.Second, CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}

func arcaneList[T any](ctx context.Context, h Host, path string) ([]T, error) {
	var rows []T
	for page := 0; page < 100; page++ {
		target := strings.TrimSuffix(h.Endpoint, "/api") + "/api/" + path + fmt.Sprintf("?start=%d&limit=100", len(rows))
		if strings.HasSuffix(path, "/containers") {
			target += "&includeInternal=true&includeHidden=true"
		}
		req, err := http.NewRequestWithContext(ctx, "GET", target, nil)
		if err != nil {
			return nil, err
		}
		req.Header.Set("X-Api-Key", h.APIKey)
		res, err := managerClient.Do(req)
		if err != nil {
			return nil, err
		}
		if res.StatusCode != 200 {
			res.Body.Close()
			if res.StatusCode == 404 && page == 0 {
				return nil, missingRoute
			}
			return nil, fmt.Errorf("Arcane HTTP %d", res.StatusCode)
		}
		var result struct {
			Success    *bool
			Data       []T
			Pagination struct {
				TotalItems  int
				HasNextPage bool
			}
		}
		err = json.NewDecoder(io.LimitReader(res.Body, 16<<20)).Decode(&result)
		res.Body.Close()
		if err != nil || result.Data == nil || result.Success != nil && !*result.Success {
			return nil, errors.New("invalid Arcane response")
		}
		rows = append(rows, result.Data...)
		if !result.Pagination.HasNextPage && len(rows) >= result.Pagination.TotalItems {
			return rows, nil
		}
		if len(result.Data) == 0 {
			break
		}
	}
	return nil, errors.New("incomplete Arcane response")
}

func collect(h Host) ([]inventory, scanStatus, error) {
	if h.Kind != "arcane" {
		items, err := discover(h)
		return []inventory{{h, items}}, scanStatus{Count: len(items)}, err
	}
	ctx, cancel := context.WithTimeout(context.Background(), 14*time.Second)
	defer cancel()
	root := "agents"
	envs, err := arcaneList[environment](ctx, h, root)
	if errors.Is(err, missingRoute) {
		root = "environments"
		envs, err = arcaneList[environment](ctx, h, root)
	}
	if err != nil {
		return nil, scanStatus{}, err
	}
	var status scanStatus
	seen := map[string]bool{}
	for _, e := range envs {
		if !dnsName.MatchString(e.ID) || seen[e.ID] {
			return nil, status, errors.New("invalid Arcane environment")
		}
		seen[e.ID] = true
		if e.Enabled != nil && !*e.Enabled || e.ID == "0" && e.LocalDockerEnabled != nil && !*e.LocalDockerEnabled {
			continue
		}
		if e.Name == "" {
			e.Name = e.ID
		}
		status.Environments = append(status.Environments, environmentStatus{ID: e.ID, Name: e.Name, Address: e.address(h), Failed: e.Connected != nil && !*e.Connected && e.ID != "0"})
	}
	// Isolate each agent. Only complete snapshots may mark services missing.
	batches := make([]inventory, len(status.Environments))
	slots := make(chan struct{}, 4)
	var wg sync.WaitGroup
	for i := range status.Environments {
		s := &status.Environments[i]
		if s.Failed {
			continue
		}
		slots <- struct{}{}
		wg.Go(func() {
			defer func() { <-slots }()
			s.Failed = true
			containers, err := arcaneList[Container](ctx, h, root+"/"+s.ID+"/containers")
			if err != nil {
				return
			}
			node := Host{Name: "arcane:" + h.Name + "/" + s.ID, Address: s.Address}
			var items []Service
			for _, c := range containers {
				if len(c.Names) == 0 || c.Names[0] == "" {
					return
				}
				d := candidate(node, c)
				d.Host = s.Name
				items = append(items, d)
			}
			batches[i] = inventory{node, items}
			s.Count = len(items)
			s.Failed = false
		})
	}
	wg.Wait()
	var complete []inventory
	for i, s := range status.Environments {
		if !s.Failed {
			complete = append(complete, batches[i])
			status.Count += s.Count
		}
	}
	status.Failed = len(complete) == 0
	return complete, status, nil
}
