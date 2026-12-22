package main

import (
	"context"
	"testing"
	"time"
)

func TestLastSeen(t *testing.T) {
	a := Server{db: openDB(":memory:")}
	defer a.db.Close()
	s, err := a.load()
	if err != nil {
		t.Fatal(err)
	}
	s.Services = []Service{{ID: "a", Name: "A", URL: "http://first", ExtraURL: "https://second", HideStale: true}, {ID: "b", Name: "B", URL: "http://missing"}, {ID: "c", URL: "http://ignored", Ignored: true}}
	if !a.store(s) {
		t.Fatal("save")
	}
	start := time.Now().Truncate(time.Second)
	online := true
	calls := 0
	check := func(delta time.Duration) map[string]webStamp {
		t.Helper()
		err := a.checkDue(context.Background(), start.Add(delta), func(_ context.Context, raw string) bool {
			if raw == "https://second" {
				calls++
				return online
			}
			if raw == "http://ignored" {
				t.Error("ignored probe")
			}
			return false
		})
		if err != nil {
			t.Fatal(err)
		}
		got, err := a.lastSeen(s)
		if err != nil {
			t.Fatal(err)
		}
		return got
	}
	got := check(0)
	if len(got) != 2 || got["a"].Seen != start.Unix() || got["b"].Seen != 0 {
		t.Fatal(got)
	}
	online = false
	check(time.Minute)
	if calls != 1 {
		t.Fatal("checked too early")
	}
	got = check(time.Hour)
	for _, w := range got {
		if w.staleAt(start.Add(time.Hour)) || !w.staleAt(start.Add(time.Hour+time.Second)) {
			t.Fatal(w)
		}
	}
	online = true
	if check(2 * time.Hour)["a"].Seen != start.Add(2*time.Hour).Unix() {
		t.Fatal("no recovery")
	}
	current, err := a.load()
	if err != nil || current.Revision != s.Revision+1 {
		t.Fatal("changed revision")
	}
	current.Services[0].URL = "http://changed"
	current.Services = current.Services[:1]
	if filtered, err := a.lastSeen(current); err != nil || len(filtered) != 0 {
		t.Fatal(filtered, err)
	}
}
