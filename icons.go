package main

import (
	"encoding/json"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"
)

func icons() http.HandlerFunc {
	raw, _ := assets.ReadFile("web/icons.json")
	var names []string
	must(json.Unmarshal(raw, &names))
	allowed := map[string]bool{}
	for _, name := range names {
		allowed[name] = true
	}
	return func(w http.ResponseWriter, r *http.Request) {
		name := strings.TrimPrefix(r.URL.Path, "/icons/")
		if !allowed[name] {
			http.NotFound(w, r)
			return
		}
		file := filepath.Join("cache", name+".svg")
		b, e := os.ReadFile(file)
		if e != nil {
			parts := strings.Split(name, "/")
			base := "https://cdn.jsdelivr.net/npm/simple-icons@16.0.0/icons/"
			if parts[0] == "mdi" {
				base = "https://cdn.jsdelivr.net/npm/@mdi/svg@7.4.47/svg/"
			}
			if parts[0] == "selfhst" {
				base = "https://cdn.jsdelivr.net/gh/selfhst/icons@main/svg/"
			}
			res, err := (&http.Client{Timeout: 8 * time.Second}).Get(base + parts[1] + ".svg")
			if err != nil {
				w.WriteHeader(502)
				return
			}
			defer res.Body.Close()
			b, e = io.ReadAll(io.LimitReader(res.Body, 512<<10))
			if e != nil || res.StatusCode != 200 || !strings.Contains(string(b), "<svg") {
				w.WriteHeader(502)
				return
			}
			os.MkdirAll(filepath.Dir(file), 0700)
			os.WriteFile(file, b, 0600)
		}
		w.Header().Set("Content-Security-Policy", "sandbox; default-src 'none'; style-src 'unsafe-inline'")
		w.Header().Set("Content-Type", "image/svg+xml")
		w.Header().Set("Cache-Control", "public,max-age=86400")
		w.Write(b)
	}
}
