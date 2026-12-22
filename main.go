package main

import (
	"context"
	"crypto/rand"
	"crypto/subtle"
	"database/sql"
	"embed"
	"encoding/json"
	"fmt"
	"log"
	"net"
	"net/http"
	"net/url"
	"os"
	"os/signal"
	"slices"
	"strings"
	"sync"
	"syscall"
	"time"

	_ "github.com/mattn/go-sqlite3"
)

//go:embed web/*
var assets embed.FS

var version = "dev"

type Service struct {
	RuntimeState                                   string `json:",omitempty"`
	fallbackName                                   string
	ManualFields                                   manualFields `json:",omitzero"`
	imagePath                                      string
	Image                                          *imageMetadata `json:",omitempty"`
	catalogImage                                   string
	SuggestedURL                                   string `json:",omitempty"`
	webTargets                                     []string
	NoWeb                                          bool   `json:",omitempty"`
	KeepPending                                    bool   `json:",omitempty"`
	NoIcon                                         bool   `json:",omitempty"`
	HideStale                                      bool   `json:",omitempty"`
	ShowHost                                       bool   `json:",omitempty"`
	DirectIP                                       bool   `json:",omitempty"`
	HostIP                                         string `json:",omitempty"`
	DockerHostIP                                   string `json:",omitempty"`
	Hostname                                       string `json:",omitempty"`
	ExtraURL                                       string `json:",omitempty"`
	Project                                        string `json:",omitempty"`
	ID, Name, URL, Host, Description, Icon, Source string
	Ignored, Missing                               bool
	Manual                                         bool `json:",omitempty"` // Legacy whole-service flag, migrated during the next scan.
}

// Zero values preserve the responsive layout of existing dashboards.
type Layout struct {
	Columns, Mobile, Height, ColumnGap, GroupGap int
	Full, Left                                   bool
}

func (l Layout) valid() bool {
	return l.Columns >= 0 && l.Columns <= 8 && l.Mobile >= 0 && l.Mobile <= 2 &&
		l.Height >= 0 && l.Height <= 3 && l.ColumnGap >= 0 && l.ColumnGap <= 48 &&
		l.GroupGap >= 0 && l.GroupGap <= 64
}

type Group struct {
	Span  int
	Name  string
	Items []string
}
type View struct {
	Links  map[string]string `json:",omitempty"`
	Layout Layout
	Name   string
	Groups []Group
	Hidden []string
}
type State struct {
	OpenEditing   bool
	AutoLayout    Layout
	Revision      int
	Services      []Service
	Views         []View
	Dark, Compact bool
}
type Server struct {
	hostMu   sync.Mutex
	db       *sql.DB
	password string
	mu       sync.Mutex
	sessions map[string]time.Time
}

func initial() State {
	newView := func(name string, groups ...string) View {
		v := View{Name: name, Hidden: []string{}}
		for _, group := range groups {
			v.Groups = append(v.Groups, Group{Name: group, Items: []string{}})
		}
		return v
	}
	return State{Services: []Service{}, Views: []View{newView("Applications", "System", "Monitoring", "Files", "Media"), newView("Hosts", "Home lab")}}
}
func webURL(raw string) bool {
	u, e := url.Parse(raw)
	return e == nil && (u.Scheme == "http" || u.Scheme == "https") && u.Hostname() != "" && u.User == nil
}
func (s State) valid() bool {
	if !s.AutoLayout.valid() || len(s.Views) == 0 || s.Services == nil {
		return false
	}
	ids := map[string]bool{}
	for _, d := range s.Services {
		if d.ID == "" || ids[d.ID] || strings.TrimSpace(d.Name) == "" || !(webURL(d.URL) || d.Source != "" && d.URL == "") {
			return false
		}
		if d.ExtraURL != "" && !webURL(d.ExtraURL) {
			return false
		}
		ids[d.ID] = true
	}
	for _, d := range s.Services {
		if d.Ignored {
			delete(ids, d.ID)
		}
	}
	for _, v := range s.Views {
		if !v.Layout.valid() || v.Name == "" || v.Groups == nil || v.Hidden == nil {
			return false
		}
		seen := map[string]bool{}
		claim := func(id string) bool {
			if !ids[id] || seen[id] {
				return false
			}
			seen[id] = true
			return true
		}
		for _, id := range v.Hidden {
			_, linked := v.Links[id]
			if linked || !claim(id) {
				return false
			}
		}
		for _, g := range v.Groups {
			if g.Span < 0 || g.Span > 8 || g.Items == nil || g.Name == "" {
				return false
			}
			for _, id := range g.Items {
				if id != "" && !claim(id) {
					return false
				}
			}
		}
		for id, link := range v.Links {
			if !seen[id] || !webURL(link) {
				return false
			}
		}
	}
	return true
}
func (s *State) public() {
	visible := map[string]bool{}
	for i, v := range s.Views {
		s.Views[i].Hidden = []string{}
		for _, g := range v.Groups {
			for _, id := range g.Items {
				visible[id] = true
			}
		}
	}
	out := []Service{}
	for _, d := range s.Services {
		if visible[d.ID] && !d.Ignored {
			d.Source = ""
			d.RuntimeState = ""
			d.ManualFields = manualFields{}
			d.Manual = false
			d.Image = nil
			d.HostIP = ""
			d.DockerHostIP, d.Hostname = "", ""
			d.DirectIP = false
			d.SuggestedURL = ""
			d.Project = ""
			out = append(out, d)
		}
	}
	s.Services = out
}
func openDB(path string) *sql.DB {
	db, e := sql.Open("sqlite3", path)
	must(e)
	db.SetMaxOpenConns(1)
	_, err := db.Exec(`CREATE TABLE IF NOT EXISTS docker_hosts(name TEXT PRIMARY KEY, config TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS activity(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER, level TEXT, kind TEXT, action TEXT, run TEXT, connection TEXT, host TEXT, service TEXT, detail TEXT);
 CREATE TABLE IF NOT EXISTS last_seen(id TEXT PRIMARY KEY, target BLOB, first_check INTEGER, checked INTEGER, seen INTEGER);
 CREATE TABLE IF NOT EXISTS scan_status(name TEXT PRIMARY KEY, status TEXT NOT NULL);`)
	must(err)
	_, e = db.Exec("CREATE TABLE IF NOT EXISTS dashboard(id INTEGER PRIMARY KEY CHECK(id=1), revision INTEGER NOT NULL, data TEXT NOT NULL CHECK(json_valid(data)))")
	must(e)
	b, _ := json.Marshal(initial())
	_, e = db.Exec("INSERT OR IGNORE INTO dashboard VALUES(1,0,?)", string(b))
	must(e)
	return db
}
func must(e error) {
	if e != nil {
		log.Fatal(e)
	}
}
// Older dashboards and backups used empty IDs to reserve positions.
func (s *State) compactGroups() {
	for _, v := range s.Views {
		for i := range v.Groups {
			g := &v.Groups[i]
			g.Items = slices.DeleteFunc(g.Items, func(id string) bool { return id == "" })
		}
	}
}

func (a *Server) load() (State, error) {
	var s State
	var raw string
	e := a.db.QueryRow("SELECT data FROM dashboard WHERE id=1").Scan(&raw)
	if e == nil {
		e = json.Unmarshal([]byte(raw), &s)
		s.compactGroups()
		// Promote legacy view links without discarding conflicting overrides.
		for i := range s.Views {
			links := s.Views[i].Links
			if len(links) == 0 {
				continue
			}
			for j := range s.Services {
				d := &s.Services[j]
				if link := links[d.ID]; link != "" && webURL(link) {
					if d.ExtraURL == "" && link != d.URL {
						d.ExtraURL = link
					}
					if d.ExtraURL == link || d.URL == link {
						delete(links, d.ID)
					}
				}
			}
		}
	}
	return s, e
}

// Compare revisions to avoid overwriting changes from another tab or discovery.
func (a *Server) store(s State, events ...event) bool {
	tx, err := a.db.Begin()
	if err != nil {
		return false
	}
	defer tx.Rollback()
	return storeDashboard(tx, s, events...) && tx.Commit() == nil
}
func storeDashboard(tx *sql.Tx, s State, events ...event) bool {
	s.Revision++
	b, _ := json.Marshal(s)
	r, e := tx.Exec("UPDATE dashboard SET data=?,revision=? WHERE id=1 AND revision=?", string(b), s.Revision, s.Revision-1)
	if e != nil {
		log.Print(e)
		return false
	}
	n, e := r.RowsAffected()
	if e != nil || n != 1 {
		return false
	}
	if err := writeEvents(tx, events); err != nil {
		log.Print("Activity write failed: ", err)
		return false
	}
	return true
}
func (a *Server) api(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Cache-Control", "no-store")
	w.Header().Set("Content-Type", "application/json")
	if !strings.HasPrefix(r.URL.Path, "/api/backup/") {
		r.Body = http.MaxBytesReader(w, r.Body, 4<<20)
	}
	if r.Method != "GET" && r.Header.Get("X-Ember") != "1" {
		w.WriteHeader(403)
		return
	}
	cookie, _ := r.Cookie("ember")
	a.mu.Lock()
	admin := cookie != nil && time.Now().Before(a.sessions[cookie.Value])
	a.mu.Unlock()
	if strings.HasPrefix(r.URL.Path, "/api/backup") {
		if !admin {
			w.WriteHeader(403)
			return
		}
		a.backupAPI(w, r)
		return
	}
	if strings.HasPrefix(r.URL.Path, "/api/hosts") {
		if !admin {
			w.WriteHeader(403)
			return
		}
		a.hostAPI(w, r)
		return
	}
	switch r.Method + " " + r.URL.Path {
	case "GET /api/activity":
		if !admin {
			w.WriteHeader(403)
			return
		}
		a.activity(w, r)
	case "GET /api/version":
		json.NewEncoder(w).Encode(map[string]string{"version": version})
	case "POST /api/login":
		var password string
		if json.NewDecoder(r.Body).Decode(&password) != nil || subtle.ConstantTimeCompare([]byte(password), []byte(a.password)) != 1 {
			time.Sleep(time.Second)
			w.WriteHeader(401)
			return
		}
		key := rand.Text()
		a.mu.Lock()
		for k, t := range a.sessions {
			if time.Now().After(t) {
				delete(a.sessions, k)
			}
		}
		a.sessions[key] = time.Now().Add(8 * time.Hour)
		a.mu.Unlock()
		http.SetCookie(w, &http.Cookie{Name: "ember", Value: key, Path: "/", HttpOnly: true, SameSite: http.SameSiteStrictMode, Secure: r.TLS != nil || r.Header.Get("X-Forwarded-Proto") == "https"})
	case "POST /api/logout":
		if cookie != nil {
			a.mu.Lock()
			delete(a.sessions, cookie.Value)
			a.mu.Unlock()
		}
	case "GET /api/state", "GET /api/last-seen":
		s, e := a.load()
		if e != nil {
			w.WriteHeader(500)
			return
		}
		if !admin && !s.OpenEditing {
			s.public()
		}
		if r.URL.Path == "/api/last-seen" {
			checks, err := a.lastSeen(s)
			if err != nil {
				w.WriteHeader(500)
				return
			}
			json.NewEncoder(w).Encode(checks)
			return
		}
		json.NewEncoder(w).Encode(struct {
			State
			Admin bool
		}{s, admin})
	case "POST /api/scan":
		if !admin {
			w.WriteHeader(403)
			return
		}
		w.Header().Set("Content-Type", "text/plain")
		fmt.Fprint(w, a.scan(false))
	case "PUT /api/state":
		// Check the stored permission, never a flag supplied by a guest.
		// store compares the revision atomically if access changes mid-request.
		current, err := a.load()
		if err != nil {
			w.WriteHeader(500)
			return
		}
		if !admin && !current.OpenEditing {
			w.WriteHeader(403)
			return
		}
		var s State
		if json.NewDecoder(r.Body).Decode(&s) != nil || !s.valid() {
			a.record(event{Kind: "system"}.entry("warn", "Dashboard save failed", "Invalid dashboard data"))
			w.WriteHeader(400)
			return
		}
		if !admin && !s.OpenEditing {
			w.WriteHeader(403)
			return
		}
		s.compactGroups()
		s.trackEdits(current)
		if s.Revision != current.Revision || !a.store(s, dashboardEvents(current, s, admin)...) {
			a.record(event{Kind: "system"}.entry("warn", "Dashboard save failed", "Revision conflict or storage error"))
			w.WriteHeader(409)
			return
		}
	default:
		w.WriteHeader(404)
	}
}
func main() {
	pass := os.Getenv("EMBER_PASSWORD")
	if len(pass) < 12 {
		log.Fatal("Set EMBER_PASSWORD to at least 12 characters")
	}
	file, e := os.OpenFile("ember.db", os.O_CREATE|os.O_RDWR, 0600)
	must(e)
	must(file.Chmod(0600))
	must(file.Close())
	db := openDB("ember.db")
	a := &Server{db: db, password: pass, sessions: map[string]time.Time{}}
	defer db.Close()
	mux := http.NewServeMux()
	mux.HandleFunc("GET /icons/", icons())
	mux.HandleFunc("/api/", a.api)
	if live := os.Getenv("EMBER_DEV_WEB"); version == "dev" && live != "" {
		mux.Handle("/web/", http.StripPrefix("/web/", http.FileServer(http.Dir(live))))
	} else {
		mux.Handle("/", http.FileServer(http.FS(assets)))
	}
	handler := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Security-Policy", "default-src 'self'; connect-src 'self' https://api.github.com; img-src 'self' data: https: http:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("Referrer-Policy", "no-referrer")
		if r.URL.Path == "/" {
			http.Redirect(w, r, "/web/", 302)
			return
		}
		mux.ServeHTTP(w, r)
	})
	addr := os.Getenv("EMBER_ADDR")
	if addr == "" {
		addr = ":8080"
	}
	system := event{Kind: "system"}
	listener, err := net.Listen("tcp", addr)
	if err != nil {
		a.record(system.entry("error", "Startup failed", "Cannot listen on configured address"))
		log.Fatal(err)
	}
	server := &http.Server{Handler: http.NewCrossOriginProtection().Handler(handler), ReadTimeout: 15 * time.Second, WriteTimeout: 45 * time.Second}
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	a.record(system.entry("info", "Ember started", version))
	fmt.Println("Ember listening on", addr)
	go a.poll()
	go a.pollLastSeen(ctx)
	done := make(chan error, 1)
	go func() { done <- server.Serve(listener) }()
	select {
	case <-ctx.Done():
		a.record(system.entry("info", "Ember stopping", version))
		shutdown, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()
		if err := server.Shutdown(shutdown); err != nil {
			a.record(system.entry("error", "Shutdown timed out", ""))
		}
	case err := <-done:
		a.record(system.entry("error", "HTTP server stopped", reason(err)))
		log.Fatal(err)
	}
}
