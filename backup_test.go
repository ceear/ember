package main

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"
)

func TestBackupRestore(t *testing.T) {
	a := Server{db: openDB(":memory:"), password: "secret-password", sessions: map[string]time.Time{"admin": time.Now().Add(time.Hour)}}
	defer a.db.Close()
	call := func(path string, data []byte, token string, admin bool, code int) []byte {
		t.Helper()
		method := "GET"
		if path != "" {
			method = "POST"
		}
		r := httptest.NewRequest(method, "/api/backup"+path, bytes.NewReader(data))
		r.Header.Set("X-Ember", "1")
		r.Header.Set("X-Ember-Preview", token)
		if admin {
			r.AddCookie(&http.Cookie{Name: "ember", Value: "admin"})
		}
		w := httptest.NewRecorder()
		a.api(w, r)
		if w.Code != code {
			t.Fatalf("%s: got %d want %d", path, w.Code, code)
		}
		if strings.Contains(w.Body.String(), "secret") {
			t.Fatal("sensitive value exported")
		}
		return w.Body.Bytes()
	}
	s := initial()
	s.OpenEditing = true
	s.Services = []Service{{Name: "Example", ID: "one", URL: "https://example.org/app?token=secret-value&view=1", Source: "Lab/app", ManualFields: manualFields{Port: true}}}
	s.Views[0].Groups[0].Items = []string{"", "one"}
	if !a.store(s, event{Kind: "system", Action: "secret activity"}) {
		t.Fatal("seed")
	}
	for _, h := range []Host{
		{Name: "Lab", Kind: "arcane", Endpoint: "https://example.org", APIKey: "secret-api", Overrides: map[string]string{"a": "10.1.1.1"}},
		{Name: "TLS", Endpoint: "https://example.org", Address: "10.1.1.2", Cert: "secret-cert", Key: "secret-key", CA: "secret-ca"},
	} {
		raw, _ := json.Marshal(connection{Host: h, Version: "secret-version", Minutes: 15})
		if _, err := a.db.Exec("INSERT INTO docker_hosts VALUES(?,?)", h.Name, string(raw)); err != nil {
			t.Fatal(err)
		}
	}
	for _, path := range []string{"", "/preview", "/restore"} {
		call(path, nil, "", false, 403)
	}
	data := call("", nil, "", true, 200)
	if !bytes.Contains(data, []byte("ember-dashboard-v1")) {
		t.Fatal("missing Ember format")
	}
	call("/preview", bytes.Replace(data, []byte(backupFormat), []byte("satama-dashboard-v1"), 1), "", true, 200)
	var b backupFile
	if json.Unmarshal(data, &b) != nil || b.Dashboard.Services[0].URL != "https://example.org/app?view=1" || len(b.Connections) != 2 {
		t.Fatal("invalid export")
	}
	for _, raw := range [][]byte{[]byte("{}"), append(bytes.Clone(data), '!'), bytes.Replace(data, []byte(backupFormat), []byte("unknown"), 1), bytes.Replace(data, []byte(`"Kind":"arcane"`), []byte(`"Kind":"arcane","APIKey":"hidden"`), 1)} {
		call("/preview", raw, "", true, 400)
	}
	// Restore an older backup containing reserved positions.
	b.Dashboard.Views[0].Groups[0].Items = []string{"", "one", ""}
	data, _ = json.Marshal(b)
	preview := func() string {
		var result struct{ Token string }
		if json.Unmarshal(call("/preview", data, "", true, 200), &result) != nil || result.Token == "" {
			t.Fatal("preview")
		}
		return result.Token
	}
	token := preview()
	changed, _ := a.load()
	changed.Views[0].Name = "Changed"
	if !a.store(changed) {
		t.Fatal("edit")
	}
	call("/restore", data, token, true, 409)
	if _, err := a.db.Exec("DELETE FROM docker_hosts WHERE name='TLS'"); err != nil {
		t.Fatal(err)
	}
	safety := call("/restore", data, preview(), true, 200)
	var previous backupFile
	if json.Unmarshal(safety, &previous) != nil || previous.Dashboard.Views[0].Name != "Changed" {
		t.Fatal("safety copy")
	}
	restored, _ := a.load()
	if restored.Views[0].Name != "Applications" || !restored.Services[0].ManualFields.Port || len(restored.Views[0].Groups[0].Items) != 1 || restored.Views[0].Groups[0].Items[0] != "one" || restored.Revision != 3 {
		t.Fatal("dashboard not restored")
	}
	hosts, err := a.connections()
	if err != nil || hosts["Lab"].APIKey != "secret-api" || hosts["Lab"].Setup || !hosts["TLS"].Setup || !hosts["TLS"].RequireTLS || hosts["TLS"].Key != "" {
		t.Fatal("credential handling", err)
	}
	var count int
	if err = a.db.QueryRow("SELECT count(*) FROM activity WHERE action IN ('secret activity','Backup restored')").Scan(&count); err != nil || count != 2 {
		t.Fatal("log overwritten")
	}
}
