package main

import (
	"context"
	"crypto/tls"
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"log"
	"net"
	"net/http"
	"net/url"
	"regexp"
	"strconv"
	"strings"
	"syscall"
	"time"
)

// Keep the activity stream separate from the revisioned dashboard. Only
// explicitly selected fields belong here, never raw errors or request bodies.
type event struct {
	ID                                                          int64
	Time                                                        int64
	Level, Kind, Action, Run, Connection, Host, Service, Detail string
}

const activityLimit = 5000

func (e event) entry(level, action, detail string) event {
	e.Level, e.Action, e.Detail = level, action, detail
	return e
}

func (a *Server) record(events ...event) {
	if len(events) == 0 {
		return
	}
	tx, err := a.db.Begin()
	if err == nil {
		defer tx.Rollback()
		err = writeEvents(tx, events)
		if err == nil {
			err = tx.Commit()
		}
	}
	if err != nil {
		log.Print("Could not write activity log: ", err)
	}
}

func writeEvents(tx *sql.Tx, events []event) error {
	if len(events) == 0 {
		return nil
	}
	stmt, err := tx.Prepare("INSERT INTO activity(at,level,kind,action,run,connection,host,service,detail) VALUES(?,?,?,?,?,?,?,?,?)")
	if err != nil {
		return err
	}
	defer stmt.Close()
	now := time.Now().UnixMilli()
	for _, e := range events {
		_, err = stmt.Exec(now, e.Level, e.Kind, e.Action, e.Run, short(e.Connection), short(e.Host), short(e.Service), short(e.Detail))
		if err != nil {
			return err
		}
	}
	_, err = tx.Exec("DELETE FROM activity WHERE id <= (SELECT max(id) FROM activity)-?", activityLimit)
	return err
}

var loggedURL = regexp.MustCompile("(?i)https?://[^[:space:]]+")

func short(value string) string {
	value = loggedURL.ReplaceAllString(value, "[URL]")
	r := []rune(strings.Join(strings.Fields(value), " "))
	if len(r) > 320 {
		return string(r[:320]) + "…"
	}
	return string(r)
}
func (a *Server) activity(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query()
	before, _ := strconv.ParseInt(q.Get("before"), 10, 64)
	const columns = "id,at,level,kind,action,run,connection,host,service,detail"
	query := "SELECT " + columns + " FROM activity WHERE 1=1"
	var args []any
	for _, field := range []string{"level", "kind", "run"} {
		if value := q.Get(field); value != "" {
			query += " AND " + field + " = ?"
			args = append(args, value)
		}
	}
	if term := strings.TrimSpace(q.Get("q")); term != "" {
		query += " AND instr(lower(action||' '||connection||' '||host||' '||service||' '||detail),lower(?))>0"
		args = append(args, term)
	}
	if q.Get("overview") == "1" && q.Get("run") == "" {
		// Match individual events but paginate whole scans. Their most recent
		// event is the summary, even when only a child matched the filter.
		query = "WITH matches AS (" + query + ") SELECT " + columns + ` FROM activity WHERE id IN (
			SELECT id FROM matches WHERE run = ''
			UNION ALL
			SELECT max(id) FROM activity WHERE run IN (SELECT run FROM matches WHERE run != '') GROUP BY run
		)`
	}
	if before > 0 {
		query += " AND id < ?"
		args = append(args, before)
	}
	rows, err := a.db.Query(query+" ORDER BY id DESC LIMIT 101", args...)
	if err != nil {
		w.WriteHeader(500)
		return
	}
	defer rows.Close()
	items := []event{}
	for rows.Next() {
		var e event
		if rows.Scan(&e.ID, &e.Time, &e.Level, &e.Kind, &e.Action, &e.Run, &e.Connection, &e.Host, &e.Service, &e.Detail) != nil {
			w.WriteHeader(500)
			return
		}
		items = append(items, e)
	}
	if rows.Err() != nil {
		w.WriteHeader(500)
		return
	}
	json.NewEncoder(w).Encode(items)
}

var statusError = regexp.MustCompile("^(Arcane|Docker) HTTP [0-9]{3}$")

func reason(err error) string {
	var dns *net.DNSError
	var cert *tls.CertificateVerificationError
	var timeout net.Error
	switch {
	case err == nil:
		return ""
	case errors.Is(err, context.DeadlineExceeded), errors.As(err, &timeout) && timeout.Timeout():
		return "Connection timed out"
	case errors.As(err, &dns):
		return "DNS lookup failed"
	case errors.As(err, &cert):
		return "TLS certificate verification failed"
	case errors.Is(err, syscall.ECONNREFUSED):
		return "Connection refused"
	case errors.Is(err, syscall.EHOSTUNREACH), errors.Is(err, syscall.ENETUNREACH):
		return "Host unreachable"
	case errors.Is(err, missingRoute):
		return "Arcane HTTP 404"
	case statusError.MatchString(err.Error()):
		return err.Error()
	case err.Error() == "incomplete Arcane response", err.Error() == "invalid Arcane response", err.Error() == "invalid Arcane environment":
		return err.Error()
	}
	return "Connection or response error"
}

// Omit credentials, paths, query strings and fragments even in admin logs.
func endpointLabel(raw string) string {
	u, err := url.Parse(raw)
	if err != nil || u.Host == "" {
		return "—"
	}
	return u.Scheme + " · " + u.Host
}
func serviceEvents(base event, before, after []Service) []event {
	old := map[string]Service{}
	for _, d := range before {
		old[d.ID] = d
	}
	var events []event
	for _, d := range after {
		e := base
		e.Host, e.Service = d.Host, d.Name
		add := func(action, detail string) { events = append(events, e.entry("info", action, detail)) }
		prev, exists := old[d.ID]
		delete(old, d.ID)
		if !exists {
			action := "Service added"
			if base.Kind == "scan" {
				action = "Discovered"
			}
			add(action, d.Project)
			if d.URL != "" {
				add("Link detected", endpointLabel(d.URL))
			}
			if d.SuggestedURL != "" {
				add("Port suggested", endpointLabel(d.SuggestedURL))
			}
			if d.NoWeb {
				add("No web response", "")
			}
			continue
		}
		change := func(action, from, to string) {
			if from == to {
				return
			}
			if from == "" {
				from = "—"
			}
			if to == "" {
				to = "—"
			}
			add(action, from+" → "+to)
		}
		change("Renamed", prev.Name, d.Name)
		if prev.Description != d.Description {
			add("Description changed", "")
		}
		if prev.URL != d.URL {
			if endpointLabel(prev.URL) == endpointLabel(d.URL) {
				add("Link changed", "")
			} else {
				change("Link changed", endpointLabel(prev.URL), endpointLabel(d.URL))
			}
		}
		if prev.SuggestedURL != d.SuggestedURL {
			change("Port suggestion", endpointLabel(prev.SuggestedURL), endpointLabel(d.SuggestedURL))
		}
		if prev.ExtraURL != d.ExtraURL {
			add("Additional URL changed", "")
		}
		if prev.Icon != d.Icon || prev.NoIcon != d.NoIcon {
			add("Icon changed", "")
		}
		if prev.ShowHost != d.ShowHost {
			add("Host display changed", "")
		}
		change("Host changed", prev.Host, d.Host)
		change("IP changed", prev.HostIP, d.HostIP)
		change("Compose project", prev.Project, d.Project)
		if prev.RuntimeState != "" && d.RuntimeState != "" {
			action := "Container state"
			if d.RuntimeState == "running" {
				action = "Container started"
			} else if d.RuntimeState == "exited" || d.RuntimeState == "dead" {
				action = "Container stopped"
			}
			change(action, prev.RuntimeState, d.RuntimeState)
		}
		if prev.Image != nil && d.Image != nil {
			change("Image version", prev.Image.Version, d.Image.Version)
		}
		if prev.Missing != d.Missing {
			if d.Missing {
				events = append(events, e.entry("warn", "Missing", ""))
			} else {
				add("Rediscovered", "")
			}
		}
		if prev.Ignored != d.Ignored {
			if d.Ignored {
				add("Ignored", "")
			} else {
				add("Restored", "")
			}
		}
		if prev.NoWeb != d.NoWeb {
			if d.NoWeb {
				add("No web response", "")
			} else {
				add("Web filter cleared", "")
			}
		}
		f := d.ManualFields
		if f != prev.ManualFields && f != (manualFields{}) {
			var names []string
			if f.Name {
				names = append(names, "Name")
			}
			if f.Description {
				names = append(names, "Description")
			}
			if f.Address {
				names = append(names, "URL / IP")
			}
			if f.Port {
				names = append(names, "Port")
			}
			if f.Host {
				names = append(names, "Host")
			}
			add("Protected fields", strings.Join(names, ", "))
		}
	}
	for _, d := range old {
		e := base
		e.Host, e.Service = d.Host, d.Name
		events = append(events, e.entry("info", "Service removed", ""))
	}
	return events
}

func dashboardEvents(old, s State, admin bool) []event {
	base := event{Kind: "edit"}
	if !admin {
		base.Kind = "guest"
	}
	events := serviceEvents(base, old.Services, s.Services)
	locations := func(s State) map[string]string {
		result := map[string]string{}
		for _, v := range s.Views {
			for _, g := range v.Groups {
				for i, id := range g.Items {
					if id != "" {
						result[id] += fmt.Sprintf("%s / %s #%d · ", v.Name, g.Name, i+1)
					}
				}
			}
			for _, id := range v.Hidden {
				result[id] += v.Name + " (ignored) · "
			}
		}
		return result
	}
	a, b := locations(old), locations(s)
	for _, d := range s.Services {
		if a[d.ID] != b[d.ID] {
			e := base
			e.Host, e.Service = d.Host, d.Name
			loc := func(v string) string {
				if v == "" {
					return "—"
				}
				return strings.TrimSuffix(v, " · ")
			}
			events = append(events, e.entry("info", "Placement changed", loc(a[d.ID])+" → "+loc(b[d.ID])))
		}
	}
	if old.OpenEditing != s.OpenEditing {
		action := "Sign-in required"
		if s.OpenEditing {
			action = "Editing opened"
		}
		events = append(events, base.entry("info", action, ""))
	}
	if len(events) == 0 {
		events = append(events, base.entry("info", "Dashboard saved", ""))
	}
	return events
}
