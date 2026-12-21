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

func webEndpoint(ctx context.Context, addr string) string {
	schemes := []string{"http://", "https://"}
	var fallback string
	for _, scheme := range schemes {
		link := scheme + addr
		req, err := http.NewRequestWithContext(ctx, http.MethodHead, link, nil)
		if err != nil {
			continue
		}
		res, err := webClient.Do(req)
		if err != nil {
			continue
		}
		res.Body.Close()
		// A TLS listener may answer plaintext requests with HTTP 400.
		if res.StatusCode == http.StatusBadRequest && scheme == "http://" {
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
				if d.catalogImage != "" || d.DirectIP {
					d.SuggestedURL = ""
					for _, addr := range d.webTargets {
						if link := probe(ctx, addr); link != "" {
							if d.SuggestedURL != "" {
								d.SuggestedURL = ""
								break
							}
							d.SuggestedURL = link
							if !d.DirectIP {
								break
							}
						}
					}
					return
				}
				var links []string
				for _, addr := range d.webTargets {
					if link := probe(ctx, addr); link != "" {
						links = append(links, link)
					}
				}
				d.NoWeb = len(links) == 0
				if len(links) == 1 {
					d.URL = links[0]
				}
				if len(links) > 1 {
					// Prefer a known web mapping if it responded.
					preferred := d.URL
					d.URL = ""
					for _, link := range links {
						if link == preferred {
							d.URL = link
						}
					}
				}
			})
		}
	}
	wg.Wait()
}
