package main

import (
	"context"
	"net/http"
	"sync"
	"time"
)

// Check published TCP mappings or catalog web ports on private Docker hosts.
// Never forward credentials, use a proxy or follow a redirect.
var webClient = &http.Client{
	Transport:     &http.Transport{DisableKeepAlives: true, MaxResponseHeaderBytes: 64 << 10},
	Timeout:       1500 * time.Millisecond,
	CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse },
}

func webStatus(ctx context.Context, client *http.Client, link string) int {
	req, err := http.NewRequestWithContext(ctx, http.MethodHead, link, nil)
	if err != nil {
		return 0
	}
	res, err := client.Do(req)
	if err != nil {
		return 0
	}
	res.Body.Close()
	return res.StatusCode
}

func webEndpoint(ctx context.Context, addr string) string {
	schemes := []string{"http://", "https://"}
	var fallback string
	for _, scheme := range schemes {
		link := scheme + addr
		status := webStatus(ctx, webClient, link)
		if status == 0 {
			continue
		}
		// A TLS listener may answer plaintext requests with HTTP 400.
		if status == http.StatusBadRequest && scheme == "http://" {
			fallback = link
			continue
		}
		return link
	}
	return fallback
}

func checkWebServices(batches []inventory, probe func(context.Context, string) string) {
	ctx, cancel := context.WithTimeout(context.Background(), 12*time.Second)
	defer cancel()
	slots := make(chan struct{}, 8)
	var wg sync.WaitGroup
	for _, batch := range batches {
		for i := range batch.items {
			d := &batch.items[i]
			if len(d.webTargets) == 0 {
				continue
			}
			slots <- struct{}{}
			wg.Go(func() {
				defer func() { <-slots }()
				link, unmatched := uniqueWebLink(ctx, d.webTargets, probe)
				d.URL = link
				d.NoWeb = unmatched && d.catalogImage == "" && !d.DirectIP
			})
		}
	}
	wg.Wait()
}

// Only a completed check with zero responses permits a catalog fallback
// or filtering a published service as non-web.
func uniqueWebLink(ctx context.Context, targets []string, probe func(context.Context, string) string) (link string, unmatched bool) {
	for _, addr := range targets {
		next := probe(ctx, addr)
		if ctx.Err() != nil {
			return "", false
		}
		if next == "" {
			continue
		}
		if link != "" && link != next {
			return "", false
		}
		link = next
	}
	return link, link == ""
}
