package main

import (
	"context"
	"crypto/sha256"
	"errors"
	"log"
	"net"
	"net/http"
	"net/url"
	"sync"
	"syscall"
	"time"
)

// Check the web listener without sending paths, query tokens or credentials.
// Validate resolved IPs at dial time, including on subsequent DNS lookups.
var listenerClient = func() *http.Client {
	client := *webClient
	transport := webClient.Transport.(*http.Transport).Clone()
	dialer := &net.Dialer{Control: func(_, addr string, _ syscall.RawConn) error {
		host, _, err := net.SplitHostPort(addr)
		if err != nil || !net.ParseIP(host).IsGlobalUnicast() {
			return errors.New("invalid web check address")
		}
		return nil
	}}
	transport.DialContext = dialer.DialContext
	client.Transport = transport
	return &client
}()

func responds(ctx context.Context, raw string) bool {
	if !webURL(raw) {
		return false
	}
	u, _ := url.Parse(raw)
	return webStatus(ctx, listenerClient, u.Scheme+"://"+u.Host) > 0
}

type webStamp struct {
	First, Checked, Seen int64
	Stale                bool
}

func targetKey(d Service) []byte {
	hash := sha256.Sum256([]byte(d.URL + "\x00" + d.ExtraURL))
	return hash[:]
}

func (w webStamp) staleAt(now time.Time) bool {
	return now.Unix()-max(w.First, w.Seen) > 3600
}

func (a *Server) lastSeen(s State) (map[string]webStamp, error) {
	out := make(map[string]webStamp)
	targets := make(map[string]string)
	for _, d := range s.Services {
		if !d.Ignored && !d.NoWeb && (d.URL != "" || d.ExtraURL != "") {
			targets[d.ID] = string(targetKey(d))
		}
	}
	rows, err := a.db.Query("SELECT id,target,first_check,checked,seen FROM last_seen")
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	for rows.Next() {
		var id, key string
		var stamp webStamp
		if err := rows.Scan(&id, &key, &stamp.First, &stamp.Checked, &stamp.Seen); err != nil {
			return nil, err
		}
		if targets[id] == key {
			stamp.Stale = stamp.staleAt(time.Now())
			out[id] = stamp
		}
	}
	return out, rows.Err()
}

func (a *Server) pollLastSeen(ctx context.Context) {
	tick := time.NewTicker(time.Minute)
	defer tick.Stop()
	for {
		if err := a.checkDue(ctx, time.Now(), responds); err != nil && ctx.Err() == nil {
			log.Print("Web check: ", err)
		}
		select {
		case <-ctx.Done():
			return
		case <-tick.C:
		}
	}
}

func (a *Server) checkDue(ctx context.Context, now time.Time, probe func(context.Context, string) bool) error {
	s, err := a.load()
	if err != nil {
		return err
	}
	stamps, err := a.lastSeen(s)
	if err != nil {
		return err
	}
	var wg sync.WaitGroup
	slots := make(chan struct{}, 4)
	type result struct {
		id  string
		key []byte
		webStamp
	}
	results := make(chan result, len(s.Services))
	for _, d := range s.Services {
		stamp := stamps[d.ID]
		if d.Ignored || d.NoWeb || (d.URL == "" && d.ExtraURL == "") || stamp.Checked != 0 && now.Sub(time.Unix(stamp.Checked, 0)) < 10*time.Minute {
			continue
		}
		if ctx.Err() != nil {
			break
		}
		slots <- struct{}{}
		wg.Go(func() {
			defer func() { <-slots }()
			if stamp.First == 0 {
				stamp.First = now.Unix()
			}
			stamp.Checked = now.Unix()
			if (d.URL != "" && probe(ctx, d.URL)) || (d.ExtraURL != "" && probe(ctx, d.ExtraURL)) {
				stamp.Seen = stamp.Checked
			}
			results <- result{d.ID, targetKey(d), stamp}
		})
	}
	wg.Wait()
	close(results)
	if ctx.Err() != nil {
		return ctx.Err()
	}
	tx, err := a.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()
	if _, err = tx.Exec(`DELETE FROM last_seen WHERE id NOT IN
 (SELECT json_extract(value,'$.ID') FROM dashboard,json_each(dashboard.data,'$.Services'))`); err != nil {
		return err
	}
	for r := range results {
		if _, err = tx.Exec("INSERT OR REPLACE INTO last_seen(id,target,first_check,checked,seen) VALUES(?,?,?,?,?)", r.id, r.key, r.First, r.Checked, r.Seen); err != nil {
			return err
		}
	}
	return tx.Commit()
}
