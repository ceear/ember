const $ = (s) => document.querySelector(s),
  root = $("#ember"),
  dialog = $("dialog"),
  form = $("form"),
  search = $("header input");
const de = {
  "Last seen": "Zuletzt erreichbar",
  "Not checked yet": "Noch nicht geprüft",
  "No response yet": "Noch keine Antwort",
  "Mark after 1 hour without a response": "Nach 1 Stunde ohne Antwort markieren",
  Source: "Quelle",
  Website: "Website",
  Documentation: "Dokumentation",
  "Source code": "Quellcode",
  "Service details": "Dienstinformationen",
  Hostname: "Hostname",
  "Host IP": "Host-IP",
  "Compose project": "Compose-Projekt",
  Manual: "Manuell",
  "Editing access": "Bearbeitungsrechte",
  "Sign-in to edit": "Anmeldung zum Bearbeiten",
  "Applies to all browsers": "Gilt für alle Browser",
  Required: "Erforderlich",
  Optional: "Optional",
  "Allow editing without signing in?": "Bearbeiten ohne Anmeldung erlauben?",
  "Anyone who can reach Ember will see all discovered services and can change or remove dashboard entries. Connection settings still require sign-in.": "Alle mit Zugriff auf Ember sehen sämtliche erkannten Dienste und können Dashboard-Einträge ändern oder entfernen. Die Verbindungseinstellungen bleiben passwortgeschützt.",
  "Allow editing": "Bearbeiten erlauben",
  "Editing access changed. Sign in and try again.": "Keine Bearbeitungsrechte mehr. Bitte anmelden und erneut versuchen.",
  "The dashboard changed. Check the latest view and try again.": "Das Dashboard wurde zwischenzeitlich geändert. Bitte die aktuelle Ansicht prüfen und erneut versuchen.",
  "Invalid dashboard data. Changes were not saved.": "Ungültige Dashboard-Daten. Änderungen wurden nicht gespeichert.",
  "Add new service": "Neuen Dienst anlegen",
  "Add new view": "Neue Ansicht anlegen",
  "Edit groups": "Gruppen bearbeiten",
  Layout: "Raster",
  Columns: "Spalten",
  Column: "Spalte",
  "Mobile columns": "Mobile Spalten",
  "Row height": "Zeilenhöhe",
  Compact: "Kompakt",
  Large: "Groß",
  "Content width": "Inhaltsbreite",
  Limited: "Begrenzt",
  "Full width": "Volle Breite",
  Alignment: "Ausrichtung",
  Centered: "Zentriert",
  Left: "Links",
  "Column gap": "Spaltenabstand",
  "Group gap": "Gruppenabstand",
  "Reset layout": "Raster zurücksetzen",
  "Group widths": "Gruppenbreiten",
  "Rename view": "Ansicht umbenennen",
  "Column span": "Spaltenbreite",
  "Custom URL": "Eigene URL",
  "Choose icon": "Icon auswählen",
  "Selected icon": "Gewähltes Icon",
  "Icon URL": "Icon-URL",
  "Use an HTTP or HTTPS image URL without credentials.":
    "Verwende eine HTTP- oder HTTPS-Bildadresse ohne Zugangsdaten.",
  "Your browser loads this image directly.":
    "Dein Browser lädt das Bild direkt.",
  "No results": "Keine Treffer",
  Continue: "Fortfahren",
  "Please check this field.": "Bitte überprüfe dieses Feld.",
  "Image unavailable": "Bild nicht verfügbar",
  "No pending services": "Keine offenen Dienste",
  "No ignored services": "Keine ignorierten Dienste",
  "Settings apply immediately": "Änderungen werden sofort übernommen",
  "Reset demo": "Demo zurücksetzen",
  Missing: "Verschwunden",
  "Search this view": "Ansicht durchsuchen",
  "Sign in": "Anmelden",
  "Sign out": "Abmelden",
  Password: "Passwort",
  Settings: "Einstellungen",
  Language: "Sprache",
  Appearance: "Darstellung",
  Light: "Hell",
  Dark: "Dunkel",
  Save: "Speichern",
  Cancel: "Abbrechen",
  Edit: "Bearbeiten",
  Done: "Fertig",
  "Add service": "Dienst anlegen",
  "Edit service": "Dienst bearbeiten",
  Description: "Beschreibung",
  "Add description": "Beschreibung hinzufügen",
  "Enter a port or a full URL.": "Port oder vollständige URL eingeben.",
  "Use icon": "Icon übernehmen",
  Delete: "Löschen",
  "Delete from Ember": "Aus Ember löschen",
  "Delete service from Ember?": "Dienst aus Ember löschen?",
  "This removes the service and its links from every view.":
    "Der Dienst und seine Links werden aus allen Ansichten entfernt.",
  "Services stay in the collection.": "Die Dienste bleiben in der Sammlung.",
  Collection: "Sammlung",
  Pending: "Noch zuordnen",
  All: "Alle",
  Ignored: "Ignoriert",
  "No web response": "Keine Web-Antwort",
  Ignore: "Ignorieren",
  "Ignore here": "Hier ignorieren",
  "Ignore everywhere": "Überall ignorieren",
  "Only here": "Nur hier",
  Everywhere: "Überall",
  Restore: "Wiederherstellen",
  "Remove existing placements everywhere?":
    "Vorhandene Platzierungen überall entfernen?",
  "Drag to a group or tap to select": "In eine Gruppe ziehen oder antippen",
  "New view": "Neue Ansicht",
  "New group": "Neue Gruppe",
  Group: "Gruppe",
  Move: "Verschieben",
  "Remove from view": "Aus Ansicht entfernen",
  Unassigned: "Ohne Host",
  "Show host on dashboard": "Host in der Übersicht anzeigen",
  "No matches": "Keine Treffer",
  "No services yet": "Noch keine Dienste",
  "Search icons": "Icons suchen",
  "No icon": "Kein Icon",
  Automatic: "Automatisch",
  "Sign-in failed": "Anmeldung fehlgeschlagen",
  "Could not save. Reloading current data.":
    "Speichern fehlgeschlagen. Daten werden neu geladen.",
  Add: "Hinzufügen",
  Close: "Schließen",
  "Search services": "Dienste suchen",
  "Auto · Hosts": "Auto · Hosts",
  Density: "Dichte",
  "Settings saved": "Einstellungen gespeichert",
  "Remove group?": "Gruppe entfernen?",
  "Delete view?": "Ansicht löschen?",
  "Edit view": "Ansicht bearbeiten",
  "Current view": "Aktuelle Ansicht",
  "Scan Docker": "Docker abfragen",
  "No Docker hosts configured": "Keine Docker-Hosts konfiguriert",

  Port: "Port",
  "Docker host IP": "Docker-Host-IP",
  "Open Collection": "Sammlung öffnen",
  "Clear project filter": "Projektfilter entfernen",
  "Save and add": "Speichern und hinzufügen",

  "More in Collection": "Weitere in der Sammlung",
  "Connection failed": "Verbindung fehlgeschlagen",
};
let lang = localStorage.lang || "en",
  s,
  index = Number(sessionStorage.view || 0),
  edit = false,
  selected = "",
  busy = false;
const iconKey = (name) => name.toLowerCase().replace(/[\s._-]+/g, "");
const suggestions = new Map();
const catalogReady = fetch("icons.json")
  .then((response) => response.json())
  .then((names) => {
    for (const source of ["simple", "selfhst"]) {
      for (const path of names) {
        if (!path.startsWith(source + "/")) continue;
        const key = iconKey(path.split("/")[1]);
        if (!suggestions.has(key)) suggestions.set(key, path);
      }
    }
    return names;
  })
  .catch(() => null);
function suggestIcon(name) {
  const title = name.split(/[.:|–—]\s+|\s+[-(]/, 1)[0];
  return suggestions.get(iconKey(name)) || suggestions.get(iconKey(title)) ||
    suggestions.get(iconKey(title.replace(/ Agent$/i, ""))) || "";
}
const t = (k) => (lang === "de" ? de[k] || k : k);
const esc = (x) =>
  String(x ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
const uid = () =>
  Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");
const btn = (label, cls = "") =>
  '<button type="button" class="' + cls + '">' + esc(t(label)) + "</button>";
const input = (name, value = "", type = "text", required = false, label = name) =>
  "<label>" +
  esc(t(label)) +
  '<input name="' +
  name +
  '" type="' +
  type +
  '" value="' +
  esc(value) +
  '" ' +
  (required ? "required" : "") +
  "></label>";
const view = () => s.Views[index];
const find = (id) => s.Services.find((d) => d.ID === id);
const includes = (v, id) => v.Groups.some((g) => g.Items.includes(id));
const pendingLimit = 20;
const pending = (d) =>
  !d.Ignored && !d.NoWeb &&
  !view()?.Hidden.includes(d.ID) &&
  (view() ? !includes(view(), d.ID) : !d.URL);
function validURL(raw) {
  try {
    const u = new URL(raw);
    return (
      ["https:", "http:"].includes(u.protocol) && !u.username && !u.password
    );
  } catch {
    return false;
  }
}
const image = (icon) =>
  validURL(icon)
    ? '<img alt="" draggable="false" referrerpolicy="no-referrer" src="' + esc(icon) + '">'
    : window.demo
      ? window.demo.image(icon)
      : '<img alt="" class="' +
        (icon.startsWith("simple/") ? "simple" : "color") +
        '" src="/icons/' +
        esc(icon) +
        '">';
function item(d, { collection = false, showHost = false, linked = false } = {}) {
  const icon = d.NoIcon ? "" : d.Icon || suggestIcon(d.Name);
  const detail = d.URL.replace(/^https?:\/\//, "") || d.HostIP || (collection ? "" : d.Host);
  const host = showHost && d.Host ? esc(d.Host) : "";
  const primary = esc(d.Name) +
    (collection && host ? " (" + host + ")" : "") +
    (d.Missing ? " · " + t("Missing") : "") +
    (!collection && host ? '<small class="serviceHost">' + host + "</small>" : "") +
    (detail ? "<small>" + esc(detail) + "</small>" : "");
  const extra = d.ExtraURL
    ? "<small>" + esc(d.ExtraURL.replace(/^https?:\/\//, "")) + "</small>"
    : "";
  const link = (url, text) =>
    '<a href="' + esc(url) + '" title="' + esc(url) +
    '" target="_blank" rel="noopener noreferrer">' + text + "</a>";
  return (
    (icon ? image(icon) : '<b class="mark">' + esc(d.Name[0]) + "</b>") +
    "<span>" +
    (linked ? link(d.URL, primary) + link(d.ExtraURL, extra) : primary + extra) +
    "</span>"
  );
}
async function request(
  path,
  body,
  method = body === undefined ? "GET" : "POST",
) {
  if (window.demo) return window.demo.request(path, body);
  const r = await fetch("/api/" + path, {
    method,
    headers: { "X-Ember": "1", "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw Error(String(r.status));
  return r;
}
const canEdit = () => s.Admin || s.OpenEditing;
let webChecks = {};
function lastSeenText(id) {
  const stamp = webChecks[id];
  if (!stamp) return t("Not checked yet");
  if (!stamp.Seen) return t("No response yet");
  return t("Last seen") + " · " + new Date(stamp.Seen * 1000).toLocaleString(lang);
}
function showCheck(el, d) {
  const stamp = webChecks[d.ID];
  el.classList.toggle("stale", Boolean(stamp?.Stale && !d.HideStale));
  el.title = [el.dataset.baseTitle, stamp && lastSeenText(d.ID)].filter(Boolean).join("\n");
}
async function refreshChecks() {
  if (window.demo || !s || document.hidden) return;
  const state = s, revision = s.Revision;
  try {
    const checks = await (await request("last-seen")).json();
    if (s !== state || revision !== s.Revision) return;
    webChecks = checks;
    document.querySelectorAll("main [data-check-id]").forEach(el => {
      const d = find(el.dataset.checkId);
      if (d) showCheck(el, d);
    });
    document.querySelectorAll("[data-seen-id]").forEach(el => {
      el.textContent = lastSeenText(el.dataset.seenId);
    });
  } catch {
    // Keep the previous display when Ember itself is temporarily unavailable.
  }
}
setInterval(refreshChecks, 60000);
document.addEventListener("visibilitychange", refreshChecks);
async function load() {
  const first = !s;
  s = await (await request("state")).json();
  if (first) {
    await catalogReady;
    const choices = startupChoices();
    const preferred = choices.findIndex(
      ([id]) => id === (localStorage.startup || localStorage.lastView),
    );
    if (preferred >= 0) index = preferred;
  }
  if (index > s.Views.length || (!canEdit() && index === s.Views.length))
    index = 0;
  render();
  refreshChecks();
}
// A backdrop click targets the dialog, as do clicks on its scrollbar.
function backdrop(event) {
  const layer = event.target;
  if (!(layer instanceof HTMLDialogElement) || !layer.open) return null;
  const { left, right, top, bottom } = layer.getBoundingClientRect();
  return event.clientX < left || event.clientX >= right ||
    event.clientY < top || event.clientY >= bottom ? layer : null;
}
let pressedBackdrop = null;
root.addEventListener("pointerdown", (event) => {
  pressedBackdrop = event.isPrimary && event.button === 0 ? backdrop(event) : null;
});
root.addEventListener("pointercancel", () => { pressedBackdrop = null; });
root.addEventListener("click", (event) => {
  const layer = pressedBackdrop;
  pressedBackdrop = null;
  if (layer && backdrop(event) === layer) layer.close();
});
function message(text, action, detail = "") {
  const layer = document.createElement("dialog");
  layer.className = action ? "notice confirm" : "notice";
  layer.setAttribute("aria-label", text);
  layer.innerHTML =
    '<div class="noticeBody"><strong>' + esc(text) + "</strong>" +
    (detail ? "<p>" + esc(detail) + "</p>" : "") +
    '</div><div class="bottom">' +
    (action ? btn("Cancel", "cancel") : "") +
    btn(action || "Close", "action") +
    "</div>";
  root.append(layer);
  return new Promise((resolve) => {
    layer.querySelector(".action").onclick = () => layer.close("ok");
    if (action) layer.querySelector(".cancel").onclick = () => layer.close();
    layer.onclose = () => {
      layer.remove();
      resolve(layer.returnValue === "ok");
    };
    layer.showModal();
  });
}
async function save(keepOpen = false) {
  if (busy) return;
  busy = true;
  root.inert = true;
  if (!keepOpen) dialog.close();
  select("");
  try {
    await request("state", s, "PUT");
    s.Revision++;
    render();
  } catch (error) {
    dialog.close();
    const reason = {
      400: "Invalid dashboard data. Changes were not saved.",
      403: "Editing access changed. Sign in and try again.",
      409: "The dashboard changed. Check the latest view and try again.",
    }[error.message];
    message(t(reason || "Could not save. Reloading current data."));
    await load();
  } finally {
    busy = false;
    root.inert = false;
  }
}
function modal(title, html, submit, side = false, layer = dialog) {
  const form = layer.querySelector("form");
  form.onchange = form.onkeydown = form.onpointerdown = layer.onscroll = null;
  layer.className = side ? "side" : "";
  layer.setAttribute("aria-label", t(title));
  form.innerHTML =
    '<div class="top"><strong>' +
    esc(t(title)) +
    "</strong>" +
    btn("×", "end") +
    '</div><div class="content">' +
    html +
    "</div>" +
    (submit
      ? '<div class="bottom">' +
        btn("Cancel") +
        '<button class="action">' +
        t(title === "Sign in" ? title : "Save") +
        "</button></div>"
      : "");
  form.querySelector(".end").ariaLabel = t("Close");
  form.querySelector(".end").onclick = () => layer.close();
  if (submit) form.querySelector(".bottom button").onclick = () => layer.close();
  form.onsubmit = (e) => {
    e.preventDefault();
    if (!submit) return;
    const invalid = [...form.querySelectorAll("input")].find(
      (el) =>
        !el.disabled &&
        (!el.validity.valid ||
          (el.required && !el.value.trim()) ||
          (el.name === "URL" && el.type === "url" && !validURL(el.value))),
    );
    if (invalid) {
      invalid.focus();
      message(t("Please check this field."));
      return;
    }
    submit(Object.fromEntries(new FormData(form)));
  };
  if (!layer.open) layer.showModal();
  return form;
}
Object.assign(de, {
  General: "Allgemein",
  Preferences: "Persönlich",
  Administration: "Verwaltung",
  "Language and startup view": "Sprache und Startansicht",
  "Theme and dashboard density": "Farbschema und Anzeigedichte",
  "Docker connections": "Docker-Verbindungen",
  "Manage discovery sources and hosts": "Quellen und Hosts verwalten",
  "Startup view": "Startansicht",
  "Last opened": "Zuletzt geöffnet",
  "Used in this browser": "Gilt für diesen Browser",
  "Open this view when Ember starts": "Beim Start von Ember öffnen",
  Interface: "Oberfläche",
  Theme: "Farbschema",
  "Color mode": "Farbmodus",
  "Light by default": "Standardmäßig hell",
  Density: "Dichte",
  Regular: "Normal",
  "Spacing between services": "Abstand zwischen Diensten",
  Close: "Schließen",
  "Reset all demo changes?": "Alle Änderungen in der Demo zurücksetzen?",
});
const settingsIcons = {
  viewGrid: "M3 4h18v16H3zM3 9h18M10 9v11",
  trash: "M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3m-5 4v7m4-7v7",
  backup: "M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",
  activity: "M2 12h5l3-8 4 16 3-8h5",
  updates:
    "M4 10a8 8 0 0 1 14-4l2 3M20 4v5h-5M20 14a8 8 0 0 1-14 4l-2-3M4 20v-5h5",
  general: "M4 6h16M4 12h16M4 18h16M10 4v4M16 10v4M8 16v4",
  appearance:
    "M12 2a10 10 0 0 0 0 20c4 0-1-6 4-6 9 0 7-14-4-14M7 10h.2M10 6h.2M15 7h.2M18 11h.2",
  docker: "M3 3h18v7H3zM3 14h18v7H3zM7 6.5h1M7 17.5h1",
  next: "M9 6l6 6-6 6",
  back: "M15 5l-7 7 7 7",
  logout: "M9 4H4v16h5m-1-8h13m-5-5 5 5-5 5",
  check: "M5 12l5 5L20 7",
  arcane: "M4 20 12 3l8 17-8-4z",
  socket: "M8 3v5m8-5v5M5 8h14v4a7 7 0 0 1-14 0zM12 19v3",
};
function settingIcon(key) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
    settingsIcons[key] +
    '"/></svg>'
  );
}
function settingsLink(cls, icon, title, hint) {
  return (
    '<button type="button" class="settingsLink ' +
    cls +
    '">' +
    settingIcon(icon) +
    "<span>" +
    t(title) +
    "<small>" +
    t(hint) +
    "</small></span>" +
    settingIcon("next") +
    "</button>"
  );
}
function settingsPage(section, html, options = {}) {
  const labels = {
    general: ["General", "Language and startup view"],
    appearance: ["Appearance", "Theme and dashboard density"],
    backup: ["Backup & restore", "Manual backups"],
    activity: ["Activity log", "System diagnostics and changes"],
    updates: ["Updates", "Version and releases"],
    docker: ["Docker connections", "Manage discovery sources and hosts"],
  };
  const link = (key, cls) =>
    settingsLink(cls + (section === key ? " chosen" : ""), key, ...labels[key]);
  const overview =
    '<div class="settingsNav"><b>' +
    t("Preferences") +
    "</b>" +
    link("general", "generalTab") +
    link("appearance", "appearanceTab") +
    (s.Admin
      ? "<b>" +
        t("Administration") +
        "</b>" +
        link("docker", "manageHosts") +
        (window.demo ? "" : link("backup", "backupTab") + link("activity", "activityTab")) +
        link("updates", "updatesTab") +
        btn(window.demo ? "Reset demo" : "Sign out", "logout")
      : s.OpenEditing ? btn("Sign in", "adminLogin outline") : "") +
    "</div>";
  const [title, hint] = labels[section];
  const back = options.back || (() => settings());
  const trail = options.back
    ? btn(options.parent || "Docker connections", "upLevel")
    : "";
  modal(
    "Settings",
    overview +
      '<div class="settingsBody">' +
      trail +
      '<h2 tabindex="-1">' +
      t(options.title || title) +
      "</h2>" +
      (options.title ? "" : "<small>" + t(hint) + "</small>") +
      html +
      "</div>",
    options.submit,
  );
  dialog.className = "settingsDialog" + (options.home ? " overview" : "");
  $(".top").insertAdjacentHTML("afterbegin", btn("Back", "mobileBack"));
  $(".mobileBack").onclick = back;
  if (options.back) {
    $(".upLevel").onclick = back;
    $(".upLevel").insertAdjacentHTML("afterbegin", settingIcon("back"));
  }
  $(".generalTab").onclick = () => settings("general");
  $(".appearanceTab").onclick = () => settings("appearance");
  $(".settingsNav .chosen").setAttribute("aria-current", "page");
  if (s.Admin) {
    if ($(".backupTab")) $(".backupTab").onclick = backupPage;
    if ($(".activityTab")) $(".activityTab").onclick = activityPage;
    $(".updatesTab").onclick = updatesPage;
    $(".manageHosts").onclick = () => hostsPanel();
    $(".logout").insertAdjacentHTML("afterbegin", settingIcon("logout"));
    $(".logout").onclick = async () => {
      if (
        window.demo &&
        !(await message(t("Reset all demo changes?"), "Reset demo"))
      )
        return;
      await request("logout", {});
      sessionStorage.clear();
      location.reload();
    };
  }
  if ($(".adminLogin")) $(".adminLogin").onclick = signIn;
  if (!options.home) $(".settingsBody h2").focus();
}
Object.assign(de, {
  Updates: "Updates",
  "Version and releases": "Version und Veröffentlichungen",
  "Installed version": "Installierte Version",
  "Latest release": "Neueste Version",
  "Check for updates": "Nach Updates suchen",
  "Release notes": "Versionshinweise",
  "Update available": "Update verfügbar",
  "Up to date": "Auf dem neuesten Stand",
  "Checking contacts GitHub from this browser.":
    "Bei der Prüfung kontaktiert dieser Browser GitHub.",
  "Simulated versions only.": "Die Versionsangaben sind simuliert.",
  "Run in your Compose directory. If you pinned a version, update EMBER_VERSION first.":
    "Im Compose-Verzeichnis ausführen. Bei festgelegter Version zuerst EMBER_VERSION ändern.",
  "Update check failed. Try again later.":
    "Prüfung fehlgeschlagen. Bitte später erneut versuchen.",
  "Development build": "Entwicklungsversion",
});
async function updatesPage() {
  settingsPage(
    "updates",
    '<div class="box"><div class="row"><strong class="grow">' +
      t("Installed version") +
      '</strong><span class="installed">…</span></div><div class="row"><strong class="grow">' +
      t("Latest release") +
      '</strong><span class="latest">—</span></div><small>' +
      t(
        window.demo
          ? "Simulated versions only."
          : "Checking contacts GitHub from this browser.",
      ) +
      '</small><p class="updateStatus" role="status"></p><div class="row">' +
      btn("Check for updates", "action checkUpdates") +
      '<a class="releaseLink" href="https://github.com/ceear/ember/releases/latest" target="_blank" rel="noopener noreferrer">' +
      t("Release notes") +
      " ↗</a></div></div><h3>Docker Compose</h3><p>" +
      t(
        "Run in your Compose directory. If you pinned a version, update EMBER_VERSION first.",
      ) +
      '</p><pre class="updateCommand">docker compose pull ember\ndocker compose up -d --no-deps ember</pre>',
  );
  const installed = $(".installed"),
    latest = $(".latest"),
    check = $(".checkUpdates"),
    status = $(".updateStatus");
  check.disabled = true;
  const stable = /^v\d+\.\d+\.\d+$/;
  let current;
  try {
    current = window.demo
      ? "v0.1.0"
      : (await (await request("version")).json()).version;
    installed.textContent = stable.test(current)
      ? current
      : t("Development build");
  } catch {
    installed.textContent = t("Connection failed");
  }
  check.disabled = false;
  check.onclick = async () => {
    check.disabled = true;
    status.textContent = t("Checking…");
    latest.textContent = "—";
    try {
      let tag = "v0.2.0";
      if (!window.demo) {
        const response = await fetch(
          "https://api.github.com/repos/ceear/ember/releases/latest",
          {
            referrerPolicy: "no-referrer",
            credentials: "omit",
            signal: AbortSignal.timeout(10000),
          },
        );
        if (!response.ok) throw Error();
        tag = (await response.json()).tag_name;
      }
      if (!stable.test(tag)) throw Error();
      latest.textContent = tag;
      status.textContent = stable.test(current)
        ? t(
            tag.localeCompare(current, "en", { numeric: true }) > 0
              ? "Update available"
              : "Up to date",
          )
        : "";
    } catch {
      status.textContent = t("Update check failed. Try again later.");
    } finally {
      check.disabled = false;
    }
  };
}

function startupChoices() {
  const choices = s.Views.map((v) => ["name:" + v.Name, v.Name]);
  if (canEdit()) choices.push(["auto", t("Auto · Hosts")]);
  return choices;
}
Object.assign(de, {
  "Activity log": "Aktivitätsprotokoll",
  "System diagnostics and changes": "Systemdiagnose und Änderungen",
  "Search activity": "Protokoll durchsuchen",
  "All levels": "Alle Stufen", "All sources": "Alle Quellen",
  "System": "System", "Scan": "Scan", "Admin": "Admin", "Guest": "Gast",
  "Warning": "Warnung", "Error": "Fehler", "Refresh": "Aktualisieren",
  "Scan details": "Scan-Details", "Event details": "Ereignisdetails",
  "Older entries": "Ältere Einträge", "No matching events": "Keine passenden Ereignisse",
  "Could not load activity": "Protokoll konnte nicht geladen werden",
  "Ember started": "Ember gestartet", "Ember stopping": "Ember wird beendet",
  "Startup failed": "Start fehlgeschlagen", "Shutdown timed out": "Zeitüberschreitung beim Beenden",
  "HTTP server stopped": "HTTP-Server beendet",
  "Scheduled scan": "Automatischer Scan gestartet", "Manual scan": "Manueller Scan gestartet",
  "Scan completed": "Scan abgeschlossen", "Scan failed": "Scan fehlgeschlagen",
  "Scan with warnings": "Scan mit Warnungen", "Environment failed": "Umgebung ausgefallen",
  "Environment scanned": "Umgebung gescannt", "Discovered": "Neu entdeckt",
  "Network information unavailable": "Netzwerkinformationen fehlen",
  "Agent disconnected": "Agent nicht verbunden", "Connection timed out": "Zeitüberschreitung",
  "Connection refused": "Verbindung abgelehnt", "Host unreachable": "Host nicht erreichbar",
  "DNS lookup failed": "DNS-Auflösung fehlgeschlagen", "TLS certificate verification failed": "TLS-Zertifikat ungültig",
  "Connection or response error": "Verbindungsfehler oder ungültige Antwort",
  "No available environments": "Keine erreichbaren Umgebungen",
  "Invalid host configuration": "Ungültige Hostkonfiguration",
  "Invalid dashboard data": "Ungültige Dashboard-Daten",
  "Dashboard write failed": "Speichern fehlgeschlagen",
  "Scan status write failed": "Scanstatus konnte nicht gespeichert werden",
  "Revision conflict or storage error": "Versionskonflikt oder Speicherfehler",
  "Service added": "Dienst hinzugefügt", "Service removed": "Dienst entfernt",
  "Renamed": "Umbenannt", "Rediscovered": "Wiedergefunden",
  "Description changed": "Beschreibung geändert", "Host changed": "Host geändert",
  "IP changed": "IP geändert", "Image version": "Image-Version",
  "Port suggested": "Port vorgeschlagen", "Port suggestion": "Portvorschlag",
  "Container started": "Container gestartet", "Container stopped": "Container gestoppt",
  "Container state": "Containerstatus", "Link detected": "Link erkannt",
  "Link changed": "Link geändert", "Additional URL changed": "Zusätzliche URL geändert",
  "Icon changed": "Icon geändert", "Host display changed": "Hostanzeige geändert",
  "Protected fields": "Geschützte Felder", "Restored": "Wiederhergestellt",
  "Web filter cleared": "Webfilter aufgehoben", "Placement changed": "Zuordnung geändert",
  "Dashboard saved": "Dashboard gespeichert", "Dashboard save failed": "Speichern fehlgeschlagen",
  "Sign-in required": "Anmeldung erforderlich", "Editing opened": "Bearbeitung freigegeben",
  "Connection tested": "Verbindung getestet", "Connection test failed": "Verbindungstest fehlgeschlagen",
  "Connection saved": "Verbindung gespeichert", "Connection removed": "Verbindung entfernt",
});

function activityPage() {
  const options = (key, values) => '<select aria-label="' + t(key) + '">' +
    Object.entries(values).map(([v, label]) => '<option value="' + v + '">' + t(label) + '</option>').join("") + '</select>';
  const levels = { "": "All levels", info: "Info", warn: "Warning", error: "Error" };
  const kinds = { "": "All sources", system: "System", scan: "Scan", edit: "Admin", guest: "Guest" };
  settingsPage("activity",
    '<div class="logTools"><input type="search" aria-label="' + t("Search activity") +
    '" placeholder="' + t("Search activity") + '">' +
    options("All levels", levels) + options("All sources", kinds) +
    '<button type="button" class="logRefresh outline" title="' + t("Refresh") + '" aria-label="' +
    t("Refresh") + '">' + settingIcon("updates") + '</button></div>' +
    '<div class="logItems"></div><small class="logStatus" role="status"></small>' +
    btn("Older entries", "logMore outline"));
  const list = $(".logItems"), status = $(".logStatus"), field = $(".logTools input");
  const [level, kind] = form.querySelectorAll(".logTools select");
  const more = $(".logMore"), body = $(".settingsBody");
  const date = new Intl.DateTimeFormat(lang, { dateStyle: "medium" });
  const time = new Intl.DateTimeFormat(lang, { timeStyle: "medium", hour12: false });
  let cursor = "", generation = 0, timer, lastDate = "", term = "";
  function detailText(e) {
    if (e.Action === "Protected fields") return e.Detail.split(", ").map(t).join(", ");
    if (e.Action === "Environment scanned") return e.Detail + (lang === "de" ? " Container" : " containers");
    if (lang !== "de" || e.Kind !== "scan") return e.Detail;
    return e.Detail.replace(/^(.*?) · /, (_, part) => t(part) + " · ")
      .replace(" containers · ", " Container · ").replace(" events · ", " Ereignisse · ");
  }
  function mark(e) {
    return '<span class="logDot ' + esc(e.Level) + '" role="img" aria-label="' + t(levels[e.Level]) +
      '" title="' + t(levels[e.Level]) + '"></span>';
  }
  function row(e) {
    const day = date.format(e.Time);
    const heading = day === lastDate ? "" : '<div class="logDay">' + day + '</div>';
    lastDate = day;
    const context = [e.Connection, e.Host, e.Service].filter(Boolean).join(" › ");
    const detail = detailText(e);
    const title = esc(t(e.Action));
    const count = e.Run && e.Detail.match(/· (\d+) events ·/)?.[1];
    const badge = Number(count) > 0
      ? '<b class="logCount">' + count + " " + (lang === "de"
          ? (count === "1" ? "Änderung" : "Änderungen")
          : (count === "1" ? "change" : "changes")) + "</b>"
      : "";
    const label = context || detail;
    const meta = [t(kinds[e.Kind]), day, time.format(e.Time)].join(" · ");
    const info = [context, detail].filter(Boolean).map(esc).join(" · ");
    return heading + '<details class="logEntry" data-run="' + esc(e.Run) + '">' +
      '<summary>' + mark(e) + '<time>' + time.format(e.Time) + '</time><strong>' + title +
      '</strong><span class="logContext">' + badge + '<span>' + esc(label) + '</span></span>' + settingIcon("next") + '</summary>' +
      '<div class="logPanel"><div class="logPanelTitle"><b>' + t(e.Run ? "Scan details" : "Event details") +
      '</b><span>' + esc(meta) + '</span></div><div>' + info + '</div>' +
      (e.Run ? '<div class="logEvents"></div>' : "") + '</div></details>';
  }
  function subrow(e) {
    const context = [e.Host, e.Service].filter(Boolean).join(" › ");
    const match = term && [e.Action, e.Host, e.Service, e.Detail].join(" ").toLowerCase().includes(term.toLowerCase());
    const hit = match || (level.value && level.value === e.Level);
    return '<div class="logEvent' + (hit ? ' logHit' : '') + '">' + mark(e) +
      '<div><strong>' + esc(t(e.Action)) + '</strong>' + (context ? " · " + esc(context) : "") +
      (e.Detail ? '<small>' + esc(detailText(e)) + '</small>' : "") + '</div></div>';
  }
  async function expand(entry) {
    const target = entry.querySelector(".logEvents");
    if (!target || target.childElementCount || target.ariaBusy === "true") return;
    target.ariaBusy = "true";
    target.textContent = "…";
    try {
      const events = [];
      let before = "";
      do {
        const params = new URLSearchParams({ run: entry.dataset.run, before });
        const page = await (await request("activity?" + params)).json();
        if (!entry.isConnected) return;
        events.push(...page.slice(0, 100));
        before = page.length > 100 ? page[99].ID : "";
      } while (before);
      const rows = events.reverse().filter(e => !["Scan completed", "Scan failed", "Scan with warnings"].includes(e.Action));
      target.innerHTML = rows.map(subrow).join("") || t("No matching events");
    } catch {
      target.textContent = t("Could not load activity");
    } finally {
      target.ariaBusy = "false";
    }
  }
  list.addEventListener("click", (event) => {
    const entry = event.target.closest("summary")?.parentElement;
    if (entry?.open) {
      // Re-anchor the summary after collapsing a long, scrolled scan.
      const offset = Number(entry.dataset.offset);
      requestAnimationFrame(() => {
        if (!entry.open && entry.isConnected && Number.isFinite(offset))
          body.scrollTop += entry.getBoundingClientRect().top - body.getBoundingClientRect().top - offset;
      });
    }
  });
  list.addEventListener("toggle", (event) => {
    const entry = event.target;
    if (!entry.open) return;
    const top = entry.getBoundingClientRect().top;
    entry.dataset.offset = top - body.getBoundingClientRect().top;
    for (const other of list.querySelectorAll("details[open]")) {
      if (other !== entry) other.open = false;
    }
    const limit = body.getBoundingClientRect().bottom - 165;
    body.scrollTop += entry.getBoundingClientRect().top - Math.min(top, limit);
    expand(entry);
  }, true);
  async function loadLog(append = false) {
    clearTimeout(timer);
    const id = ++generation;
    if (!append) cursor = "";
    more.hidden = true;
    status.textContent = "…";
    const text = field.value.trim();
    const translated = lang === "de" && Object.keys(de).find(key => de[key].toLowerCase() === text.toLowerCase());
    term = translated || text;
    const params = new URLSearchParams({ q: term, level: level.value, kind: kind.value, overview: 1, before: cursor });
    try {
      const events = await (await request("activity?" + params)).json();
      if (id !== generation || !list.isConnected) return;
      if (!append) {
        list.replaceChildren();
        lastDate = "";
      }
      list.insertAdjacentHTML("beforeend", events.slice(0, 100).map(row).join(""));
      more.hidden = events.length <= 100;
      cursor = events[99]?.ID || "";
      status.textContent = list.children.length ? "" : t("No matching events");
    } catch {
      if (id === generation) status.textContent = t("Could not load activity");
    }
  }
  more.onclick = () => loadLog(true);
  $(".logRefresh").onclick = level.onchange = kind.onchange = () => loadLog();
  field.oninput = () => {
    clearTimeout(timer);
    timer = setTimeout(() => { if (list.isConnected) loadLog(); }, 180);
  };
  loadLog();
}
function settings(page = "home") {
  const home = page === "home",
    section = home ? "general" : page;
  const group = (title, key, hint, control) =>
    "<h3>" +
    t(title) +
    '</h3><div class="box prefRow"><span>' +
    t(key) +
    "<small>" +
    t(hint) +
    "</small></span>" +
    control +
    "</div>";
  const dropdown = (key, options, value) =>
    '<select aria-label="' +
    t(key) +
    '" name="' +
    key +
    '">' +
    options
      .map(
        ([id, label]) =>
          '<option value="' +
          esc(id) +
          '" ' +
          (id === value ? "selected" : "") +
          ">" +
          esc(label) +
          "</option>",
      )
      .join("") +
    "</select>";
  const toggle = (key, items, chosen) =>
    '<div class="switcher" role="group" aria-label="' +
    t(key) +
    '">' +
    items
      .map(
        (label, i) =>
          '<button type="button" data-pref="' +
          key +
          '" value="' +
          i +
          '" aria-pressed="' +
          (i === +chosen) +
          '" class="' +
          (i === +chosen ? "picked" : "") +
          '">' +
          t(label) +
          "</button>",
      )
      .join("") +
    "</div>";
  const content =
    section === "general"
      ? group(
          "Interface",
          "Language",
          "Used in this browser",
          dropdown(
            "Language",
            [
              ["en", "English"],
              ["de", "Deutsch"],
            ],
            lang,
          ),
        ) +
        group(
          "Dashboard",
          "Startup view",
          "Open this view when Ember starts",
          dropdown(
            "Startup",
            [["", t("Last opened")], ...startupChoices()],
            localStorage.startup,
          ),
        ) +
        (s.Admin && !window.demo
          ? group(
              "Editing access",
              "Sign-in to edit",
              "Applies to all browsers",
              toggle("OpenEditing", ["Required", "Optional"], !!s.OpenEditing),
            )
          : "")
      : group(
          "Theme",
          "Color mode",
          "Light by default",
          toggle("Dark", ["Light", "Dark"], root.classList.contains("dark")),
        ) +
        group(
          "Dashboard",
          "Density",
          "Spacing between services",
          toggle(
            "Compact",
            ["Regular", "Compact"],
            root.classList.contains("compact"),
          ),
        );
  settingsPage(
    section,
    content +
      '<div class="instant">' +
      settingIcon("check") +
      t("Settings apply immediately") +
      "</div>",
    { home },
  );
  form.onchange = ({ target }) => {
    if (target.name === "Startup") localStorage.startup = target.value;
    if (target.name === "Language") {
      localStorage.lang = lang = target.value;
      render();
      settings("general");
    }
  };
  form.querySelectorAll("[data-pref]").forEach(
    (b) =>
      (b.onclick = async () => {
        const key = b.dataset.pref;
        if (key === "OpenEditing") {
          if (!s.Admin || s.OpenEditing === !!+b.value) return;
          if (+b.value && !(await message(
            t("Allow editing without signing in?"),
            "Allow editing",
            t("Anyone who can reach Ember will see all discovered services and can change or remove dashboard entries. Connection settings still require sign-in."),
          ))) return;
        }
        if (s.Admin) s[key] = !!+b.value;
        else localStorage[key.toLowerCase()] = b.value;
        render();
        for (const option of b.parentElement.children) {
          option.classList.toggle("picked", option === b);
          option.setAttribute("aria-pressed", option === b);
        }
        if (s.Admin) {
          form.inert = true;
          try {
            await save(true);
          } finally {
            form.inert = false;
          }
        }
      }),
  );
}
// Layout changes affect presentation only. The stored service order never depends on screen size.
function layout() {
  return view() ? (view().Layout ??= {}) : (s.AutoLayout ??= {});
}
function dimensions() {
  const l = layout(),
    compact = root.classList.contains("compact");
  return {
    x: l.ColumnGap || (compact ? 10 : 16),
    y: l.GroupGap || (compact ? 20 : 33),
    height: [compact ? 39 : 51, 39, 51, 66][l.Height || 0],
  };
}
function applyGrid() {
  if (!s) return;
  const l = layout(),
    grid = $("main");
  root.classList.toggle("wide", !!l.Full);
  root.classList.toggle("flush", !!l.Left);
  const width = grid.clientWidth;
  const { x, y, height } = dimensions();
  const maxFit = Math.max(1, Math.floor((width + x) / (128 + x)));
  const mobile = width <= 540;
  const auto = width <= 335 ? 1 : width <= 735 ? 2 : width <= 950 ? 3 : 4;
  const count = mobile
    ? l.Mobile || Math.min(l.Columns || 2, auto)
    : Math.min(l.Columns || auto, maxFit);
  grid.style.setProperty("--cols", count);
  grid.style.setProperty(
    "--gap-x",
    Math.min(x, Math.floor(width / count / 4)) + "px",
  );
  grid.style.setProperty("--gap-y", y + "px");
  grid.style.setProperty("--service-height", height + "px");
  for (const el of grid.querySelectorAll("section")) {
    const span = Math.min(count, Number(el.dataset.span) || 1);
    el.style.setProperty("--span", span);
  }
  const mini = form.querySelector(".mini");
  if (mini) {
    mini.style.setProperty("--cols", count);
    mini.style.setProperty("--gap-x", Math.max(3, x / 4) + "px");
    mini.style.setProperty("--gap-y", Math.max(4, y / 4) + "px");
    mini.replaceChildren();
    for (const el of grid.querySelectorAll("section")) {
      const tile = document.createElement("span");
      tile.style.gridColumn = "span " + el.style.getPropertyValue("--span");
      tile.style.height = Math.round(height / 2) + "px";
      mini.append(tile);
    }
    form.querySelector(".actual").textContent =
      count + " " + t(count === 1 ? "Column" : "Columns");
  }
}
new ResizeObserver(applyGrid).observe($("main"));

function selectField(key, label, options, value) {
  return (
    "<label>" +
    esc(t(label)) +
    '<select name="' +
    key +
    '">' +
    options
      .map(
        (option, i) =>
          '<option value="' +
          i +
          '" ' +
          (i === value ? "selected" : "") +
          ">" +
          esc(t(String(option))) +
          "</option>",
      )
      .join("") +
    "</select></label>"
  );
}
function layoutEditor() {
  const v = view(),
    l = layout(),
    { x, y } = dimensions();
  const range = (key, name, value, max) =>
    "<label>" +
    t(name) +
    " <output>" +
    value +
    ' px</output><input type="range" min="4" max="' +
    max +
    '" step="1" name="' +
    key +
    '" value="' +
    value +
    '"></label>';
  const eight = [1, 2, 3, 4, 5, 6, 7, 8];
  modal(
    "Layout",
    '<div class="viewSummary"><strong>' +
      esc(v?.Name || t("Auto · Hosts")) +
      '</strong><small class="actual"></small></div><div class="mini" aria-hidden="true"></div>' +
      '<div class="layoutFields">' +
      selectField("Columns", "Columns", ["Auto", ...eight], l.Columns || 0) +
      selectField("Mobile", "Mobile columns", ["Auto", 1, 2], l.Mobile || 0) +
      selectField(
        "Height",
        "Row height",
        ["Auto", "Compact", "Normal", "Large"],
        l.Height || 0,
      ) +
      selectField(
        "Full",
        "Content width",
        ["Limited", "Full width"],
        +!!l.Full,
      ) +
      selectField("Left", "Alignment", ["Centered", "Left"], +!!l.Left) +
      '</div><div class="layoutFields gaps">' +
      range("ColumnGap", "Column gap", x, 48) +
      range("GroupGap", "Group gap", y, 64) +
      "</div>" +
      (v?.Groups.length
        ? "<details><summary>" +
          t("Group widths") +
          '</summary><div class="layoutFields">' +
          v.Groups.map((g, i) =>
            selectField(
              "span" + i,
              g.Name,
              eight.map((n) => n + " ×"),
              (g.Span || 1) - 1,
            ),
          ).join("") +
          "</div></details>"
        : "") +
      '<div class="layoutFooter"><small>' + t("Settings apply immediately") +
      "</small>" + btn("Reset layout", "resetGrid outline") + "</div>",
  );
  dialog.classList.add("viewDialog", "viewLayoutPage");
  dialog.scrollTop = 0;
  if (v) addViewBackButton(".viewLayout");
  applyGrid();
  const persist = async () => {
    form.inert = true;
    try {
      await save(true);
    } finally {
      form.inert = false;
    }
  };
  function update(el) {
    const key = el.name,
      value = Number(el.value);
    if (key.startsWith("span")) {
      const i = Number(key.slice(4));
      v.Groups[i].Span = value + 1;
      render();
    } else {
      l[key] = ["Full", "Left"].includes(key) ? !!value : value;
      if (el.type === "range")
        el.parentNode.querySelector("output").value = value + " px";
    }
    applyGrid();
  }
  form
    .querySelectorAll("input[type=range]")
    .forEach((el) => (el.oninput = () => update(el)));
  form.onchange = (e) => {
    update(e.target);
    persist();
  };
  $(".resetGrid").onclick = async () => {
    if (v) {
      v.Layout = {};
      v.Groups.forEach((g) => (g.Span = 1));
    } else s.AutoLayout = {};
    await persist();
    if (dialog.open) layoutEditor();
  };
}

Object.assign(de, {
  Rename: "Umbenennen",
  "Reset view": "Ansicht zurücksetzen",
  "Delete view": "Ansicht löschen",
  "Columns, spacing and group widths": "Spalten, Abstände und Gruppenbreiten",
  "Clear assignments or remove groups too": "Zuweisungen aufheben oder auch Gruppen entfernen",
  "Clear assignments": "Zuweisungen aufheben",
  "Clear assignments and groups": "Zuweisungen und Gruppen entfernen",
  "Keep all groups and their widths.": "Alle Gruppen und ihre Breiten bleiben erhalten.",
  "Start with an empty view.": "Mit einer leeren Ansicht beginnen.",
  "Services and other views stay unchanged.": "Dienste und andere Ansichten bleiben unverändert.",
  "Keep at least one view.": "Mindestens eine Ansicht muss erhalten bleiben.",
  "Review reset": "Weiter",
  "Reset view?": "Ansicht zurücksetzen?",
  "Drag to reorder or use Alt + Left / Right": "Zum Verschieben ziehen oder Alt + Links / Rechts drücken",
  group: "Gruppe", groups: "Gruppen", service: "Dienst", services: "Dienste",
});
function viewSummary(v) {
  const count = v.Groups.reduce((n, g) => n + g.Items.length, 0);
  return v.Groups.length + " " + t(v.Groups.length === 1 ? "group" : "groups") +
    " · " + count + " " + t(count === 1 ? "service" : "services");
}
function addViewBackButton(target) {
  $(".top").insertAdjacentHTML("afterbegin",
    '<button type="button" class="backView" aria-label="' + esc(t("Back")) + '">' +
    settingIcon("back") + "</button>");
  const back = $(".backView");
  back.onclick = () => {
    viewMenu();
    $(target).focus();
  };
  back.focus();
}
function viewMenu() {
  const v = view();
  if (!v) return layoutEditor();
  modal("Edit view",
    '<div class="viewSummary"><span><strong>' + esc(v.Name) + "</strong><small>" +
    viewSummary(v) + "</small></span>" + btn("Rename", "renameView outline") + "</div>" +
    settingsLink("viewLayout", "viewGrid", "Layout", "Columns, spacing and group widths") +
    settingsLink("viewReset", "updates", "Reset view", "Clear assignments or remove groups too") +
    settingsLink("deleteView", "trash", "Delete view", s.Views.length > 1 ? "" : "Keep at least one view.")
  );
  dialog.classList.add("viewDialog");
  $(".renameView").onclick = () => editView(false);
  $(".viewLayout").onclick = layoutEditor;
  $(".viewReset").onclick = resetView;
  $(".deleteView").disabled = s.Views.length === 1;
  $(".deleteView").onclick = async () => {
    if (s.Views.length <= 1 || !await message(t("Delete view?"), "Delete view",
      v.Name + " · " + viewSummary(v) + ". " + t("Services stay in the collection."))) return;
    if (localStorage.startup === "name:" + v.Name) localStorage.removeItem("startup");
    s.Views.splice(index, 1);
    index = Math.min(index, s.Views.length - 1);
    search.value = "";
    save();
  };
}
function resetView() {
  const v = view();
  const option = (value, label, hint) =>
    '<label class="resetOption"><input type="radio" name="scope" value="' + value + '"' +
    (value === "items" ? " checked" : "") + '><span>' + t(label) +
    "<small>" + t(hint) + "</small></span></label>";
  modal("Reset view",
    '<div class="viewSummary"><strong>' + esc(v.Name) + "</strong><small>" + viewSummary(v) + "</small></div>" +
    option("items", "Clear assignments", "Keep all groups and their widths.") +
    option("groups", "Clear assignments and groups", "Start with an empty view.") +
    "<small>" + t("Services and other views stay unchanged.") + "</small>",
    async ({ scope }) => {
      const clearGroups = scope === "groups";
      const action = clearGroups ? "Clear assignments and groups" : "Clear assignments";
      if (!await message(t("Reset view?"), "Reset view",
        v.Name + " · " + viewSummary(v) + ". " + t(action) + ". " + t("Services stay in the collection."))) return;
      if (clearGroups) v.Groups = [];
      else for (const g of v.Groups) g.Items = [];
      delete v.Links;
      search.value = "";
      save();
    },
  );
  dialog.classList.add("viewDialog");
  addViewBackButton(".viewReset");
  $(".bottom button").onclick = $(".backView").onclick;
  $(".bottom .action").textContent = t("Review reset");
}
function editView(create) {
  modal(
    create ? "New view" : "Rename view",
    '<div class="fields">' + input("Name", create ? "" : view().Name, "text", true) +
    (create ? input("Group", "", "text", true) : "") + "</div>",
    (data) => {
      if (create) {
        edit = false;
        search.value = "";
        index = s.Views.length;
        s.Views.push({
          Name: data.Name,
          Groups: [{ Name: data.Group, Items: [] }],
          Hidden: [],
        });
      } else {
        if (localStorage.startup === "name:" + view().Name)
          localStorage.startup = "name:" + data.Name;
        view().Name = data.Name;
      }
      save();
    },
  );
  if (!create) $(".bottom button").onclick = viewMenu;
}
function remove(v, id) {
  if (v.Links) delete v.Links[id];
  for (const g of v.Groups) g.Items = g.Items.filter((x) => x !== id);
  v.Hidden = v.Hidden.filter((x) => x !== id);
}
async function ignore(id, global, keepOpen = false) {
  if (global) {
    if (
      s.Views.some((v) => includes(v, id)) &&
      !(await message(
        t("Remove existing placements everywhere?"),
        "Ignore everywhere",
        find(id).Name,
      ))
    )
      return;
    for (const v of s.Views) remove(v, id);
    find(id).Ignored = true;
  } else {
    remove(view(), id);
    view().Hidden.push(id);
  }
  await save(keepOpen);
  return true;
}
// Keep paths, queries, fragments and explicit default ports intact.
function splitServiceURL(raw) {
  const match = raw.match(/^(https?:\/\/(?:\[[^\]]+\]|[^:/?#@]+)):(\d+)([/?#].*)?$/i);
  return match
    ? { address: match[1] + (match[3] || ""), port: match[2] }
    : { address: raw, port: "" };
}
function normalizeAddress(address) {
  let url = address.trim();
  if (validHostIP(url) && url.includes(":")) url = "[" + url + "]";
  if (/^[a-z][\w+.-]*:\/\//i.test(url) && !/^https?:\/\//i.test(url)) return "";
  if (!/^https?:\/\//i.test(url)) url = "http://" + url;
  return /^https?:\/\/[^/?#\\]/i.test(url) && validURL(url) ? url : "";
}
function enableQuickEdit(card, d, returnToCollection) {
  card.oncontextmenu = (event) => {
    if (event.shiftKey || event.pointerType === "touch" || event.target.closest("#originTip")) return;
    event.preventDefault();
    select("");
    const scroll = dialog.scrollTop;
    const back = returnToCollection && (() => returnToCollection(scroll));
    service(d, { back });
  };
}
function imageDetails(image) {
  if (!image?.Name) return "";
  const seen = new Set();
  const links = [
    ["Source code", image.Source, "M8 6l-6 6 6 6m8-12 6 6-6 6M14 4l-4 16"],
    ["Documentation", image.Docs, "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"],
    ["Website", image.Website, "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3q-8 9 0 18 8-9 0-18"],
  ].flatMap(([label, url, path]) => {
    if (!url || !validURL(url)) return [];
    const key = new URL(url).href;
    if (seen.has(key)) return [];
    seen.add(key);
    return ['<a href="' + esc(key) + '" target="_blank" rel="noopener noreferrer" title="' +
      t(label) + '" aria-label="' + t(label) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
      path + '"/></svg></a>'];
  }).reverse().join("");
  return '<div class="imageDetails"><dt>Image</dt><dd><span title="' + esc(image.Name) + '">' +
    esc(image.Name) + "</span>" +
    (image.Version ? '<b title="' + esc(image.Version) + '">' + esc(image.Version) + "</b>" : "") +
    links + "</dd></div>";
}
function sourceName(d) {
  const connection = d.Source?.split("/")[0];
  let source = t("Manual");
  if (connection) {
    const arcane = connection.startsWith("arcane:");
    const type = arcane ? "Arcane" : "Docker";
    const name = (arcane ? connection.slice(7) : connection).trim();
    source = name && name.toLowerCase() !== type.toLowerCase()
      ? type + " · " + name : type;
  }
  return source;
}
function serviceOrigin(d) {
  const details = [["Source", sourceName(d)]];
  if (d.Source) {
    details.push(
      ["Hostname", d.Hostname || d.Host],
      ["Host IP", d.DirectIP ? d.DockerHostIP : d.HostIP],
      ["Compose project", d.Project],
    );
  }
  return '<dl class="serviceOrigin">' + details.map(([key, value]) =>
    "<div><dt>" + t(key) + "</dt><dd>" + esc(value || "—") + "</dd></div>"
  ).join("") + imageDetails(d.Image) + "</dl>";
}
function editorOrigin(d) {
  const summary = [sourceName(d), d.Hostname || d.Host,
    d.DirectIP ? d.DockerHostIP : d.HostIP, d.Project].filter(Boolean).join(" · ");
  return '<details class="originDetails"><summary title="' + esc(summary) + '">' +
    esc(summary) + "</summary>" + serviceOrigin(d) + "</details>";
}
function serviceLink(address, port) {
  const parts = splitServiceURL(normalizeAddress(address));
  const number = parts.port || port;
  if (!parts.address || !number) return parts.address;
  if (!/^\d+$/.test(number) || +number < 1 || +number > 65535) return "";
  return parts.address.replace(/^(https?:\/\/[^/?#]+)/i, "$1:" + Number(number));
}
function service(
  d = { ID: uid(), Icon: "", Name: "", Host: "", URL: "", Description: "" },
  { place, back, adding = false } = {},
) {
  const { address, port } = splitServiceURL(d.URL || d.SuggestedURL || d.HostIP || "");
  const placed = view() && includes(view(), d.ID);
  // Keep the Collection mounted and let the browser handle focus and Escape.
  const editor = back ? document.createElement("dialog") : dialog;
  if (back) {
    const fields = document.createElement("form");
    fields.noValidate = true;
    editor.append(fields);
    root.append(editor);
    editor.onclose = () => editor.remove();
  }
  async function saveEdit() {
    if (back) editor.close();
    if (!back || adding) return save();
    await save(true);
    if (dialog.open) back();
  }
  const picker = iconPicker(d, adding);
  const form = modal(
    adding || !d.Name ? "Add service" : "Edit service",
    '<div class="fields serviceFields"><div class="serviceName">' +
      '<button class="preview" type="button" popovertarget="chooseIcon" aria-label="' +
      t("Choose icon") + '"></button>' + picker.html + input("Name", d.Name, "text", true) +
      "</div>" +
      input("URL", address, "text", adding || !d.Source || !!d.URL, "URL / IP") +
      input("Port", port, "number") +
      (adding ? "<small>" + t("Enter a port or a full URL.") + "</small>" : "") +
      input("ExtraURL", d.ExtraURL || "", "url", false, "URL") +
      (d.Source ? "" : input("Host", d.Host)) +
      (d.Description ? "" : btn("Add description", "addDescription")) +
      '<div class="description"' + (d.Description ? "" : " hidden") + ">" +
      input("Description", d.Description) + "</div>" +
      '<label class="showHost">' + t("Show host on dashboard") +
      '<input type="checkbox" role="switch" name="ShowHost"' +
      (d.ShowHost ? " checked" : "") + "></label>" +
      (window.demo ? "" : '<label class="showHost"><span>' +
        t("Mark after 1 hour without a response") +
        '<small data-seen-id="' + esc(d.ID) + '">' + esc(lastSeenText(d.ID)) +
        '</small></span><input type="checkbox" role="switch" name="MarkStale"' +
        (d.HideStale ? "" : " checked") + "></label>") +
      (d.Source ? editorOrigin(d) : "") + "</div>",
    (data) => {
      const keepLink = !adding && d.Source && data.URL === address && data.Port === port;
      if (adding && !data.Port && validHostIP(data.URL)) {
        form.elements.Port.focus();
        message(t("Enter a port or a full URL."));
        return;
      }
      data.URL = keepLink ? d.URL : serviceLink(data.URL, data.Port);
      if (!keepLink && !validURL(data.URL)) {
        form.elements.URL.focus();
        message(t("Please check this field."));
        return;
      }
      const { automatic, icon } = picker;
      if (
        icon &&
        !validURL(icon) &&
        !/^(mdi|simple|selfhst)\/[a-zA-Z0-9._-]+$/.test(icon)
      ) {
        message(t("Use an HTTP or HTTPS image URL without credentials."));
        return;
      }
      const extra = data.ExtraURL.trim();
      if (extra && (!validURL(extra) || !/^https?:\/\//i.test(extra))) {
        form.elements.ExtraURL.focus();
        message(t("Please check this field."));
        return;
      }
      if (d.URL !== data.URL.trim() || d.ExtraURL !== extra) delete webChecks[d.ID];
      if (!window.demo) d.HideStale = data.MarkStale !== "on";
      d.ExtraURL = extra;
      d.ShowHost = data.ShowHost === "on";
      if (data.URL) delete d.SuggestedURL;
      if (!find(d.ID)) s.Services.push(d);
      for (const k of ["Name", "Host", "URL", "Description"]) {
        if (k === "Host" && d.Source) continue;
        if (d.Source && k !== "URL" && data[k] === form.elements[k].defaultValue.replace(/[\r\n]/g, "")) continue;
        d[k] = data[k].trim();
      }
      d.Icon = automatic ? "" : icon;
      d.NoIcon = !automatic && !icon;
      if (place) {
        if (back) editor.close();
        place();
      } else saveEdit();
    },
    false,
    editor,
  );
  editor.classList.add("serviceEditor");
  editor.scrollTop = 0;
  const bottom = form.querySelector(".bottom");
  if (adding) bottom.querySelector(".action").textContent = t("Save and add");
  bottom.insertAdjacentHTML("afterbegin", '<div class="serviceActions">' +
    (placed ? btn("Remove from view", "unplace") : "") +
    (d.Name && !d.Source ? btn("Delete from Ember", "delete") : "") + "</div>");
  const addDescription = form.querySelector(".addDescription");
  if (addDescription) addDescription.onclick = () => {
    addDescription.hidden = true;
    form.querySelector(".description").hidden = false;
    form.elements.Description.focus();
  };
  picker.mount(form);
  const urlField = form.elements.URL, portField = form.elements.Port;
  portField.min = 1;
  portField.max = 65535;
  urlField.onchange = () => {
    const parts = splitServiceURL(normalizeAddress(urlField.value));
    if (parts.port) {
      urlField.value = parts.address;
      portField.value = parts.port;
    }
  };
  if (form.querySelector(".unplace"))
    form.querySelector(".unplace").onclick = () => {
      remove(view(), d.ID);
      saveEdit();
    };
  if (form.querySelector(".delete"))
    form.querySelector(".delete").onclick = async () => {
      if (await message(
        t("Delete service from Ember?"),
        "Delete",
        d.Name + " · " + t("This removes the service and its links from every view."),
      )) {
        s.Views.forEach((v) => remove(v, d.ID));
        s.Services = s.Services.filter((x) => x !== d);
        saveEdit();
      }
    };
  (adding ? address && !port ? portField : urlField : form.elements.Name).focus();
}
// Share lookups between cards, the editor and its picker. Only the browser
// loads these images. Automatic choices never become manual icon overrides.
const faviconCache = new Map();
function faviconOrigins(urls) {
  return [...new Set(urls.filter(validURL).map(url => new URL(url).origin))];
}
function faviconAt(origin) {
  const cached = faviconCache.get(origin);
  if (cached && cached.until > Date.now()) return cached.result;
  const result = new Promise(resolve => {
    const img = new Image();
    img.referrerPolicy = "no-referrer";
    const paths = [
      "/favicon.ico", "/icons/favicon.ico", "/favicon.png",
      "/favicon.svg", "/apple-touch-icon.png", "/icons/apple-touch-icon.png",
    ];
    function next() {
      if (paths.length) img.src = origin + paths.shift();
      else resolve("");
    }
    img.onload = () => resolve(img.src);
    img.onerror = next;
    next();
  });
  faviconCache.set(origin, { result, until: Date.now() + 60000 });
  return result;
}
async function automaticFavicon(urls, show) {
  for (const origin of faviconOrigins(urls)) {
    const src = await faviconAt(origin);
    if (src) {
      show(src);
      return;
    }
  }
}
function fillServiceIcon(card, d) {
  const initial = card.querySelector(".mark");
  if (!initial || d.NoIcon || d.Icon) return;
  automaticFavicon([d.URL, d.ExtraURL], src => {
    if (!initial.isConnected) return;
    initial.outerHTML = image(src);
  });
}
function loadFavicons(row, urls, choose, selected, update) {
  row.replaceChildren();
  for (const origin of faviconOrigins(urls)) {
    const button = document.createElement("button");
    button.type = "button";
    button.hidden = true;
    button.title = origin;
    row.append(button);
    faviconAt(origin).then(src => {
      if (!row.contains(button)) return;
      if (!src) {
        button.remove();
        update();
        return;
      }
      button.innerHTML = image(src) + "Favicon · " + esc(new URL(origin).host);
      button.hidden = false;
      button.setAttribute("aria-pressed", String(selected === src));
      button.onclick = () => choose(src);
      update();
    });
  }
}
function iconPicker(d, adding) {
  let automatic = !d.Icon && !d.NoIcon;
  let icon = automatic ? suggestIcon(d.Name) : d.Icon || "";
  const html = '<div id="chooseIcon" class="picker" popover="auto" role="group" aria-label="' +
    t("Choose icon") + '"><div class="lookup">' + input("Search icons", "", "search") +
    '<div class="favicons"></div><div class="icons"></div></div>' +
    '<div class="custom" hidden>' + input("Icon URL", "", "url") +
    '<small>' + t("Your browser loads this image directly.") + '</small>' +
    btn("Use icon", "useIcon") + "</div>" +
    '<div class="iconOptions">' + btn("Automatic", "autoIcon") +
    btn("No icon", "clear") + btn("Custom URL", "customIcon") + "</div></div>";
  function mount(form) {
    const f = form.elements, preview = form.querySelector(".preview"), picker = form.querySelector("#chooseIcon"),
      field = f["Search icons"], custom = f["Icon URL"], box = picker.querySelector(".icons"),
      lookup = picker.querySelector(".lookup"), customPane = picker.querySelector(".custom"), toggle = picker.querySelector(".customIcon");
    function addresses() {
      // An unresolved IP alone would show the host's default site.
      const unresolved = (adding || !d.URL) && !f.Port.value && validHostIP(f.URL.value);
      return [unresolved ? "" : serviceLink(f.URL.value, f.Port.value), f.ExtraURL.value.trim()];
    }
    // Only count images still in this result set, even after rapid typing.
    function trackImages(container, waiting) {
      function update() {
        const busy = waiting() || [...container.querySelectorAll("img")].some(img => !img.complete);
        container.setAttribute("aria-busy", String(busy));
      }
      container.addEventListener("load", update, true);
      container.addEventListener("error", update, true);
      return update;
    }
    const updateSearch = trackImages(lookup, () => !!lookup.querySelector(".favicons button[hidden]"));
    let revision = 0, findingPreview = false;
    const updatePreview = trackImages(preview, () => findingPreview);
    function mark() {
      findingPreview = automatic && !icon;
      const current = ++revision;
      const label = validURL(icon) ? t("Custom URL") : icon || t("No icon");
      preview.title = t("Choose icon") + " · " + (automatic ? t("Automatic") + " · " : "") + label;
      const initial = () => { preview.textContent = f.Name.value.trim().slice(0, 1).toUpperCase() || "+"; };
      if (icon) {
        preview.innerHTML = image(icon);
        const img = preview.querySelector("img");
        if (img) img.onerror = () => { if (preview.contains(img)) initial(); };
        else initial();
      } else {
        initial();
        if (automatic) automaticFavicon(addresses(), src => {
          if (current !== revision || !preview.isConnected) return;
          preview.innerHTML = image(src);
          preview.title = t("Choose icon") + " · " + t("Automatic") + " · Favicon";
        }).finally(() => {
          if (current !== revision) return;
          findingPreview = false;
          updatePreview();
        });
      }
      updatePreview();
      picker.querySelector(".autoIcon").setAttribute("aria-pressed", String(automatic));
      picker.querySelector(".clear").setAttribute("aria-pressed", String(!automatic && !icon));
    }
    function choose(value, auto = false) {
      automatic = auto;
      icon = value;
      mark();
      picker.hidePopover();
      preview.focus();
    }
    async function draw() {
      lookup.setAttribute("aria-busy", "true");
      const catalog = await catalogReady;
      if (!picker.matches(":popover-open")) return;
      if (!catalog) {
        box.textContent = t("Connection failed");
        updateSearch();
        return;
      }
      const mdi = /^mdi[:/]/i.test(field.value.trim());
      const term = iconKey(field.value.trim().replace(/^mdi[:/]/i, ""));
      const rank = { simple: 0, selfhst: 1, mdi: 2 };
      const matches = [];
      for (const path of catalog) {
        const [provider, name] = path.split("/");
        if (mdi && provider !== "mdi") continue;
        const key = iconKey(name);
        if (!key.includes(term)) continue;
        const score = !term && path === icon ? -1 : (key === term ? 0 : key.startsWith(term) ? 3 : 6) + rank[provider];
        matches.push({ path, score });
      }
      matches.sort((a, b) => a.score - b.score || a.path.length - b.path.length);
      box.innerHTML = matches.slice(0, term ? 48 : 16).map(({ path }) =>
        '<button type="button" data-icon="' + esc(path) + '" title="' + esc(path) +
        '" aria-label="' + esc(path) + '" aria-pressed="' + (path === icon && !automatic) + '">' +
        image(path) + "</button>").join("") || t("No results");
      box.scrollTop = 0;
      updateSearch();
    }
    function mode(url) {
      lookup.hidden = url;
      customPane.hidden = !url;
      custom.disabled = !url;
      toggle.setAttribute("aria-pressed", String(url));
      if (picker.matches(":popover-open")) (url ? custom : field).focus();
    }
    picker.onbeforetoggle = event => {
      if (event.newState === "closed") {
        custom.disabled = true;
        return;
      }
      field.value = "";
      custom.value = validURL(icon) ? icon : "";
      mode(false);
    };
    picker.ontoggle = () => {
      if (!picker.matches(":popover-open")) return;
      field.focus();
      const rect = preview.getBoundingClientRect();
      picker.style.left = Math.max(8, Math.min(rect.left, innerWidth - picker.offsetWidth - 8)) + "px";
      const height = Math.min(330, innerHeight * 0.94);
      picker.style.top = Math.max(8, Math.min(rect.bottom + 6, innerHeight - height - 8)) + "px";
      loadFavicons(picker.querySelector(".favicons"), addresses(), choose, icon, updateSearch);
      draw();
    };
    custom.disabled = true;
    toggle.onclick = () => mode(customPane.hidden);
    picker.querySelector(".useIcon").onclick = () => {
      if (validURL(custom.value)) choose(custom.value.trim());
      else {
        custom.setCustomValidity(t("Use an HTTP or HTTPS image URL without credentials."));
        custom.reportValidity();
        custom.setCustomValidity("");
      }
    };
    custom.required = true;
    box.onclick = e => {
      const button = e.target.closest("[data-icon]");
      if (button) choose(button.dataset.icon);
    };
    picker.querySelector(".autoIcon").onclick = () => choose(suggestIcon(f.Name.value), true);
    picker.querySelector(".clear").onclick = () => choose("");
    picker.onkeydown = e => {
      if (e.key !== "Enter" || e.target.tagName !== "INPUT") return;
      e.preventDefault();
      (customPane.hidden ? box.querySelector("button") : picker.querySelector(".useIcon"))?.click();
    };
    field.oninput = draw;
    for (const input of [f.URL, f.Port, f.ExtraURL]) {
      input.addEventListener("change", () => { if (automatic && !icon) mark(); });
    }
    f.Name.oninput = () => {
      if (!automatic && icon) return;
      if (automatic) icon = suggestIcon(f.Name.value);
      mark();
    };
    mark();
  }
  return { html, mount, get icon() { return icon; }, get automatic() { return automatic; } };
}
const cross = '<path d="M6 6l12 12M18 6L6 18"/>';
const circled = '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6m0-6l-6 6"/>';
function collectionActions(d) {
  const icon = (shape) =>
    '<svg viewBox="0 0 24 24" aria-hidden="true">' + shape + "</svg>";
  const label = (action) =>
    ' title="' + esc(t(action)) + '" aria-label="' + esc(t(action) + " · " + d.Name) + '"';
  const button = (action, cls, shape) =>
    '<button type="button" class="entryIcon ' + cls + '"' + label(action) + ">" +
    icon(shape) + "</button>";
  const plus = '<path d="M5 12h14M12 5v14"/>';
  return (
    (view() ? button("Ignore here", "ignoreHere", cross) : "") +
    button("Ignore everywhere", "ignoreAll", circled) +
    (view() && !view().Groups.length ? button("New group", "firstGroup", plus) : view()
      ? '<span class="entryIcon addGroup">'  + icon(plus) +
        '<select class="place"' + label("Add") + '>' +
        '<option value="" disabled selected>' + t("Add") + "</option>" +
        view().Groups.map((g, i) =>
          '<option value="' + i + '">' + esc(g.Name) + "</option>",
        ).join("") + "</select></span>"
      : button("Add", "addService", plus))
  );
}
function projectHue(project) {
  const name = project.toLowerCase();
  if (name.includes("immich")) return 143;
  if (name.includes("forgejo")) return 212;
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash % 360;
}
function setProjectTitle(el, d) {
  if (!d.Project) return;
  el.title = [d.Project, el.title].filter(Boolean).join(" · ");
}
function projectKey(d) {
  // The source prefix identifies the Docker connection or Arcane agent.
  const source = d.Source || "";
  const host = source.split("/").slice(0, source.startsWith("arcane:") ? 2 : 1).join("/");
  return JSON.stringify([host, d.Host, d.Project || ""]);
}
function projectLabel(d) {
  return d.Project + (d.Host ? " (" + d.Host + ")" : "");
}
function projectGroups(services) {
  const groups = new Map();
  for (const d of services) {
    const key = projectKey(d);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(d);
  }
  return [...groups.values()].sort(([a], [b]) =>
    Number(!a.Project) - Number(!b.Project) ||
    (a.Project || "").localeCompare(b.Project || "") ||
    a.Host.localeCompare(b.Host),
  );
}
function collectionInfo(rows, entries) {
  const tip = form.querySelector("#originTip");
  let active, timer;
  function hide() {
    clearTimeout(timer);
    active?.removeAttribute("aria-describedby");
    active = null;
    tip.hidden = true;
  }
  function show(button, d) {
    hide();
    if (!button.isConnected || !dialog.open || !button.getClientRects().length) return;
    active = button;
    button.after(tip);
    tip.innerHTML = serviceOrigin(d);
    tip.hidden = false;
    button.setAttribute("aria-describedby", tip.id);
    const rect = button.getBoundingClientRect();
    const bounds = dialog.getBoundingClientRect();
    tip.style.maxWidth = (dialog.clientWidth - 16) + "px";
    const left = rect.left + rect.width / 2 - tip.offsetWidth / 2;
    const below = rect.bottom + 6;
    const top = below + tip.offsetHeight <= bounds.bottom - 8
      ? below : rect.top - tip.offsetHeight - 6;
    tip.style.left = Math.max(bounds.left + 8, Math.min(left, bounds.left + dialog.clientWidth - tip.offsetWidth - 8)) + "px";
    tip.style.top = Math.max(bounds.top + 8, top) + "px";
  }
  function leave() {
    clearTimeout(timer);
    timer = setTimeout(() => { if (!tip.matches(":focus-within")) hide(); }, 180);
  }
  tip.onpointerenter = () => clearTimeout(timer);
  tip.onpointerleave = leave;
  tip.onfocusout = (event) => {
    if (!tip.contains(event.relatedTarget) && event.relatedTarget !== active) hide();
  };
  rows.forEach((row, i) => {
    const button = row.querySelector(".entryInfo");
    const open = () => show(button, entries[i]);
    button.onpointerenter = (event) => {
      if (event.pointerType === "touch") return;
      clearTimeout(timer);
      if (active === button) return;
      hide();
      timer = setTimeout(open, 300);
    };
    button.onpointerleave = leave;
    button.onfocus = () => { if (active !== button && button.matches(":focus-visible")) open(); };
    button.onblur = (event) => {
      if (!tip.contains(event.relatedTarget)) hide();
    };
    button.onclick = () => active === button ? hide() : open();
  });
  form.onpointerdown = (e) => {
    if (!tip.contains(e.target) && !e.target.closest(".entryInfo")) hide();
  };
  form.onkeydown = (e) => {
    if (e.key === "Escape" && active) {
      e.preventDefault();
      if (tip.contains(e.target)) active.focus({ preventScroll: true });
      hide();
    }
  };
  dialog.onscroll = () => { if (active) hide(); };
  return hide;
}
function collection(filter = 0, query = "", scroll = 0, projectScope = null) {
  const blocked = (d) => d.Ignored || d.NoWeb || view()?.Hidden.includes(d.ID);
  const scope = projectScope && projectKey(projectScope);
  const groups = projectGroups(s.Services.filter((d) =>
    (!scope || projectKey(d) === scope) && (filter ? blocked(d) : pending(d)),
  ));
  const entries = groups.flat();
  function projectBlock(group) {
    const project = group[0].Project;
    const grouped = project && group.length > 1;
    const rows = group.map((d) =>
        '<div class="entry"><div class="svc">' +
        item(d, { collection: true, showHost: !grouped }) +
        '</div><div class="entryActions">' +
        '<button type="button" class="entryIcon entryInfo" aria-label="' +
        esc(t("Service details") + " · " + d.Name) +
        '"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/>' +
        '<path d="M12 11v5m0-9v.5"/></svg></button>' +
        (blocked(d)
          ? "<small>" +
            t(d.Ignored ? "Everywhere" : d.NoWeb ? "No web response" : "Only here") +
            "</small>" +
            btn("Restore", "restore")
          : collectionActions(d)) +
        "</div></div>",
      ).join("");
    if (!grouped) return rows;
    return (
      '<div class="projectBlock projectTint" style="--project-hue:' + projectHue(project) +
      '"><div class="projectHeading"><strong>' +
      esc(projectLabel(group[0])) +
      '</strong><span class="projectCount">' + group.length + "</span></div>" +
      rows + "</div>"
    );
  }
  modal(
    "Collection",
    '<div class="switcher">' +
      ["Pending", "Ignored"]
        .map((x, i) => btn(x, i === filter ? "picked" : ""))
        .join("") +
      "</div>" +
      (projectScope
        ? '<button type="button" class="outline clearProject" title="' +
          esc(t("Clear project filter")) + '" aria-label="' +
          esc(t("Clear project filter") + " · " + projectLabel(projectScope)) + '">' +
          esc(projectLabel(projectScope)) + " ×</button>"
        : "") +
      (entries.length
        ? '<div class="fields collectionSearch">' +
          input("Search services", "", "search") +
          "</div>"
        : "") +
      (!entries.length
        ? "<p>" +
          t(filter ? "No ignored services" : "No pending services") +
          "</p>"
        : "") +
      groups.map(projectBlock).join("") +
      '<div id="originTip" role="group" hidden></div>',
    null,
    true,
  );
  dialog.classList.add("collectionDialog");
  document
    .querySelectorAll(".switcher button")
    .forEach((b, j) => (b.onclick = () => collection(j, "", 0, projectScope)));
  const rows = form.querySelectorAll(".entry");
  const hideInfo = collectionInfo(rows, entries);
  const field = form.elements["Search services"];
  if (projectScope)
    $(".clearProject").onclick = () => collection(filter, field?.value || "");
  if (field) {
    const blocks = form.querySelectorAll(".projectBlock");
    field.oninput = () => {
      hideInfo();
      const term = field.value.trim().toLowerCase();
      rows.forEach((row, i) => {
        const d = entries[i];
        row.hidden = ![d.Name, d.Project, d.Host, d.HostIP, d.URL, d.ExtraURL, d.Description]
          .join(" ")
          .toLowerCase()
          .includes(term);
      });
      blocks.forEach((block) => {
        const count = block.querySelectorAll(".entry:not([hidden])").length;
        block.hidden = !count;
        block.querySelector(".projectCount").textContent = count;
      });
    };
    field.value = query;
    field.oninput();
  }
  dialog.scrollTop = scroll;
  rows.forEach((el, j) => {
    const d = entries[j];
    fillServiceIcon(el, d);
    const reopen = position => collection(filter, field.value, position, projectScope);
    const back = () => reopen(dialog.scrollTop);
    enableQuickEdit(el, d, reopen);
    for (const [selector, global] of [[".ignoreHere", false], [".ignoreAll", true]]) {
      const button = el.querySelector(selector);
      if (button) button.onclick = async () => {
        if (await ignore(d.ID, global, true) && dialog.open) back();
      };
    }
    const restore = el.querySelector(".restore");
    if (restore) restore.onclick = async () => {
      d.Ignored = false;
      if (d.NoWeb) {
        d.KeepPending = true;
        d.NoWeb = false;
      }
      if (view()) view().Hidden = view().Hidden.filter((x) => x !== d.ID);
      await save(true);
      if (dialog.open) back();
    };
    const add = el.querySelector(".addService");
    if (add) add.onclick = () => service(d, { adding: true, back });
    const firstGroup = el.querySelector(".firstGroup");
    if (firstGroup) firstGroup.onclick = () => group(null, back);
    const place = el.querySelector(".place");
    if (place) place.onchange = () => {
      const g = view().Groups[Number(place.value)];
      place.value = "";
      move(g, g.Items.length, d.ID, back);
    };
  });
}
function group(g, back) {
  modal(
    g ? "Group" : "New group",
    '<div class="fields">' +
      input("Name", g?.Name, "text", true) +
      selectField(
        "Span",
        "Column span",
        [1, 2, 3, 4, 5, 6, 7, 8],
        (g?.Span || 1) - 1,
      ) +
      "</div>" +
      (g
        ? btn("←", "left") +
          btn("→", "right") +
          (view().Groups.length > 1 ? btn("Delete", "delete") : "")
        : ""),
    (data) => {
      const values = { Name: data.Name, Span: Number(data.Span) + 1 };
      if (g) Object.assign(g, values);
      else view().Groups.push({ ...values, Items: [] });
      if (back) save(true).then(() => { if (dialog.open) back(); });
      else save();
    },
  );
  if (back) $(".bottom button").onclick = back;
  if (!g) return;
  const groups = view().Groups,
    i = groups.indexOf(g);
  for (const [cls, delta] of [
    [".left", -1],
    [".right", 1],
  ]) {
    $(cls).disabled = !groups[i + delta];
    $(cls).onclick = () => {
      groups.splice(i, 1);
      groups.splice(i + delta, 0, g);
      save();
    };
  }
  if ($(".delete"))
    $(".delete").onclick = async () => {
      if (await message(t("Remove group?"), "Delete", g.Name + " · " + t("Services stay in the collection."))) {
        if (view().Links) for (const id of g.Items) delete view().Links[id];
        groups.splice(i, 1);
        save();
      }
    };
}
const dropGap = document.createElement("div");
dropGap.className = "dropGap";
dropGap.setAttribute("aria-hidden", "true");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

// Let the grid place the cards, then animate from their previous screen positions.
function animatePlacement(section, change) {
  if (reducedMotion.matches) return change();
  const cards = [...section.querySelectorAll("[data-pos]:not(.selected)")];
  const before = cards.map((card) => card.getBoundingClientRect());
  for (const card of cards) card.getAnimations().forEach((a) => a.cancel());
  change();
  const after = cards.map((card) => card.getBoundingClientRect());
  cards.forEach((card, i) => {
    const x = before[i].left - after[i].left;
    const y = before[i].top - after[i].top;
    if (x || y) card.animate(
      [{ transform: `translate(${x}px, ${y}px)` }, { transform: "none" }],
      { duration: 165, easing: "cubic-bezier(.2,.8,.2,1)" },
    );
  });
}
function clearInsertion(section = dropGap.parentElement) {
  if (section && section === dropGap.parentElement)
    animatePlacement(section, () => dropGap.remove());
}
function select(id) {
  clearInsertion();
  root.classList.remove("dragging");
  $("main section.over")?.classList.remove("over");
  selected = id;
  const targets = $(".targets");
  targets.hidden = !id;
  targets.querySelectorAll(".over").forEach((el) => el.classList.remove("over"));
  root.classList.toggle("choosing", !!id);
  document
    .querySelectorAll("[data-id]")
    .forEach((b) =>
      b.classList.toggle("selected", b.dataset.id === id && !!id),
    );
}
function source(b) {
  b.draggable = true;
  // Drag the whole service, even when starting on its icon or secondary link.
  b.querySelectorAll("a, img").forEach((el) => (el.draggable = false));
  b.ondragstart = (e) => {
    select(b.dataset.id);
    const placed = b.hasAttribute("data-pos");
    dropGap.style.height = placed ? b.getBoundingClientRect().height + "px" : "";
    root.classList.add("dragging");
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", selected);
  };
  b.ondragend = () => select("");
}
// Hit-test the grid's layout boxes, not the moving pixels. Once the pointer
// is inside the gap, keep the same insertion index until it crosses a card.
function insertion(section, group, e) {
  const horizontal = Number(section.style.getPropertyValue("--span")) > 1;
  const bounds = section.getBoundingClientRect();
  const x = e.clientX - bounds.left, y = e.clientY - bounds.top;
  let position = group.Items.length;
  let nearest = Infinity;
  if (!e.target.closest("h3")) {
    for (const card of section.querySelectorAll("[data-pos], .dropGap")) {
      if (card.classList.contains("selected") && section.contains(dropGap)) continue;
      const dx = x - card.offsetLeft, dy = y - card.offsetTop;
      const distance = Math.max(0, -dx, dx - card.offsetWidth) +
        Math.max(0, -dy, dy - card.offsetHeight);
      if (distance >= nearest) continue;
      nearest = distance;
      if (card === dropGap) {
        position = Number(dropGap.dataset.insert);
      } else {
        const after = horizontal ? dx > card.offsetWidth / 2 : dy > card.offsetHeight / 2;
        position = Number(card.dataset.pos) + Number(after);
      }
    }
  }
  if (dropGap.parentElement !== section || Number(dropGap.dataset.insert) !== position) {
    if (dropGap.parentElement !== section) clearInsertion();
    const next = [...section.querySelectorAll("[data-pos]")].find(
      (card) => Number(card.dataset.pos) >= position,
    );
    dropGap.dataset.insert = position;
    animatePlacement(section, () => section.insertBefore(dropGap, next || null));
  }
  return position;
}
function target(el, apply, group) {
  el.ondragover = (e) => {
    if (!selected) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    el.classList.add("over");
    if (group) insertion(el, group, e);
  };
  el.ondragleave = (e) => {
    if (el.contains(e.relatedTarget)) return;
    el.classList.remove("over");
    clearInsertion(el);
  };
  el.ondrop = (e) => {
    e.preventDefault();
    el.classList.remove("over");
    if (selected) apply(group && insertion(el, group, e));
  };
  el.onclick = (e) => {
    if (selected) {
      e.preventDefault();
      apply(group && Number(e.target.closest("[data-pos]")?.dataset.pos ?? group.Items.length));
    }
  };
}
function move(g, k, id = selected, back) {
  const d = find(id);
  if (!d.URL) {
    select("");
    service(d, { adding: true, place: () => move(g, k, id), back });
    return;
  }
  const origin = view().Groups.find((group) => group.Items.includes(id));
  if (origin) {
    const from = origin.Items.indexOf(id);
    if (origin === g && from < k) k--;
    if (origin === g && from === k) {
      select("");
      return;
    }
    origin.Items.splice(from, 1);
  }
  g.Items.splice(k, 0, id);
  if (dropGap.isConnected) render();
  save();
}
const actions = $("#actions");
const menuIcons = {
  service:
    '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M7 6.5h.2"/>',
  view: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
};
function closeMenu(restore = false) {
  const trigger = actions.querySelector('[aria-expanded="true"]');
  if (!trigger) return;
  trigger.setAttribute("aria-expanded", "false");
  actions.querySelector(".dropdown")?.remove();
  if (restore) trigger.focus();
}
document.addEventListener("pointerdown", (e) => {
  if (!actions.contains(e.target)) closeMenu();
});
document.addEventListener("focusin", (e) => {
  if (!actions.contains(e.target)) closeMenu();
});
actions.addEventListener("keydown", (e) => {
  const menu = actions.querySelector(".dropdown");
  if (!menu) return;
  if (e.key === "Escape") {
    e.preventDefault();
    e.stopPropagation();
    closeMenu(true);
    return;
  }
  const items = [...menu.children];
  const i = items.indexOf(e.target);
  const next = {
    ArrowDown: (i + 1) % items.length,
    ArrowUp: (i + items.length - 1) % items.length,
    Home: 0,
    End: items.length - 1,
  }[e.key];
  if (next !== undefined) {
    e.preventDefault();
    items[next].focus();
  }
});
function dropdown(trigger, choices) {
  trigger.setAttribute("aria-haspopup", "menu");
  trigger.setAttribute("aria-expanded", "false");
  function open(last = false) {
    closeMenu();
    const menu = document.createElement("div");
    menu.className = "dropdown";
    menu.role = "menu";
    menu.ariaLabel = trigger.ariaLabel;
    for (const [label, key, icon, run] of choices) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = key;
      b.role = "menuitem";
      b.tabIndex = -1;
      b.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true">' +
        menuIcons[icon] +
        "</svg>" +
        esc(t(label));
      b.onclick = () => {
        closeMenu(true);
        run();
      };
      menu.append(b);
    }
    trigger.setAttribute("aria-expanded", "true");
    actions.append(menu);
    (last ? menu.lastElementChild : menu.firstElementChild).focus();
  }
  trigger.onclick = () =>
    trigger.getAttribute("aria-expanded") === "true" ? closeMenu(true) : open();
  trigger.onkeydown = (e) => {
    if (["ArrowDown", "ArrowUp"].includes(e.key)) {
      e.preventDefault();
      e.stopPropagation();
      open(e.key === "ArrowUp");
    }
  };
}

function pendingCard(d, grouped) {
  const card = '<button class="svc" data-id="' + esc(d.ID) +
    '"><span class="grip">⠿</span>' + item(d) + "</button>";
  if (!grouped) return card;
  const label = esc(projectLabel(d));
  return '<div class="pendingProject">' + card +
    '<button type="button" class="projectShortcut projectTint" style="--project-hue:' +
    projectHue(d.Project) + '" aria-label="' + esc(t("Open Collection")) + ' · ' + label + '">' +
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2 8l10 5 10-5zM2 12l10 5 10-5M2 16l10 5 10-5"/></svg>' +
    '<span aria-hidden="true">' + label + "</span></button></div>";
}
function signIn() {
  modal(
    "Sign in",
    input("Password", "", "password", true),
    async (data) => {
      try {
        await request("login", data.Password);
        dialog.close();
        await load();
      } catch {
        message(t("Sign-in failed"));
      }
    },
  );
}
// Only manual tabs take part. Move to the hovered tab's position and keep
// the active view by identity, including when another tab crosses it.
function enableViewOrdering(tabs) {
  let from = -1;
  function clear() {
    from = -1;
    for (const tab of tabs) tab.classList.remove("movingView", "beforeView", "afterView");
  }
  async function reorder(start, end) {
    clear();
    if (busy || start === end || end < 0 || end >= tabs.length) return;
    const active = view();
    const [moved] = s.Views.splice(start, 1);
    s.Views.splice(end, 0, moved);
    if (active) index = s.Views.indexOf(active);
    await save();
    $("nav").children[end]?.focus({ preventScroll: true });
  }
  tabs.forEach((tab, i) => {
    tab.draggable = true;
    tab.title = t("Drag to reorder or use Alt + Left / Right");
    tab.ondragstart = e => {
      select("");
      from = i;
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", tab.textContent);
      tab.classList.add("movingView");
    };
    tab.ondragover = e => {
      if (from < 0 || from === i) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      tab.classList.add(from < i ? "afterView" : "beforeView");
    };
    tab.ondragleave = () => tab.classList.remove("beforeView", "afterView");
    tab.ondrop = e => {
      if (from < 0) return;
      e.preventDefault();
      reorder(from, i);
    };
    tab.ondragend = clear;
    tab.onkeydown = e => {
      if (!e.altKey || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
      e.preventDefault();
      reorder(i, i + (e.key === "ArrowLeft" ? -1 : 1));
    };
  });
}
function render() {
  select("");
  const editable = canEdit(),
    v = view();
  sessionStorage.view = index;
  localStorage.lastView = startupChoices()[index][0];
  document.documentElement.lang = lang;
  search.placeholder = t("Search this view");
  search.ariaLabel = search.placeholder;
  root.classList.toggle(
    "dark",
    s.Admin ? s.Dark : Boolean(+(localStorage.dark ?? s.Dark)),
  );
  root.classList.toggle(
    "compact",
    s.Admin ? s.Compact : Boolean(+(localStorage.compact ?? s.Compact)),
  );
  const unassigned = editable ? s.Services.filter(pending) : [];
  const action = (key, label, path, count = 0) =>
    '<button class="tool ' +
    key +
    '" title="' +
    esc(t(label)) +
    '" aria-label="' +
    esc(t(label)) +
    '"><svg viewBox="0 0 24 24" aria-hidden="true">' +
    path +
    "</svg>" +
    (count ? '<span class="collectionCount" aria-hidden="true">' + count + '</span>' : "") +
    "</button>";
  $("#actions").innerHTML =
    (editable
      ? action("collection", "Collection", '<path d="M3 5h6l2 2h10v13H3zM7 12h10M7 16h6"/>', unassigned.length) +
        action("add", "Add", '<path d="M5 12h14M12 5v14"/>') +
        action(
          "edit",
          edit ? "Done" : "Edit",
          edit
            ? '<path d="M4 13l5 5L20 6"/>'
            : '<path d="m16 4 4 4M4 20l5-1L21 7a2 2 0 0 0-4-4L5 15z"/>',
        )
      : btn("Sign in", "login outline")) +
    action(
      "settings",
      "Settings",
      '<circle cx="12" cy="12" r="3"/><path d="M10 2h4l.6 2.6 2 .9 2.4-1.3 2 3.6-2 1.8v4.8l2 1.8-2 3.6-2.4-1.3-2 .9L14 22h-4l-.6-2.6-2-.9L5 19.8l-2-3.6 2-1.8V9.6L3 7.8l2-3.6 2.4 1.3 2-.9Z"/>',
    );
  $(".settings").ariaLabel = t("Settings");
  $(".settings").onclick = () => settings();
  if (!editable) $(".login").onclick = signIn;
  else {
    const trigger = $(".collection");
    trigger.onclick = () => collection(0);
    if (unassigned.length)
      trigger.title = trigger.ariaLabel = t("Collection") + " · " + t("Pending") + " (" + unassigned.length + ")";
    dropdown($(".add"), [
      ["Add new service", "newservice", "service", () => service()],
      ["Add new view", "newview", "view", () => editView(true)],
    ]);
    const toggleGroups = () => {
      edit = !edit;
      search.value = "";
      render();
      $(".edit").focus();
    };
    if (edit) $(".edit").onclick = toggleGroups;
    else
      dropdown($(".edit"), [
        ["Edit view", "rename", "view", viewMenu],
        ...(v ? [["Edit groups", "editgroups", "view", toggleGroups]] : []),
      ]);
  }
  const tabs = s.Views.map((v) => v.Name);
  if (editable) tabs.push(t("Auto · Hosts"));
  $("nav").innerHTML =
    tabs.map((x, j) => btn(x, j === index ? "active" : "")).join("");
  document.querySelectorAll("nav button").forEach(
    (b, j) =>
      (b.onclick = () => {
        index = j;
        edit = false;
        search.value = "";
        render();
      }),
  );
  if (editable && s.Views.length > 1)
    enableViewOrdering([...$("nav").children].slice(0, s.Views.length));
  const matches = (d) =>
    [d.Name, d.Project, d.URL, d.ExtraURL, d.Host, d.HostIP, d.Description]
      .join(" ")
      .toLowerCase()
      .includes(search.value.trim().toLowerCase());
  const open =
    v ? unassigned.filter(matches) : [];

  const shown = open.slice(0, pendingLimit);
  const grouped = new Set(shown.length
    ? projectGroups(s.Services.filter((d) => d.Project))
        .filter((group) => group.length > 1).flat()
    : []);
  const extra = open.length - shown.length;
  const tray = $(".tray");
  tray.hidden = !shown.length;
  tray.innerHTML =
    '<div class="row"><strong>' +
    t("Pending") +
    " · " +
    shown.length +
    (extra ? " / " + open.length : "") +
    "</strong>" +
    (shown.length
      ? "<small>" + t("Drag to a group or tap to select") + "</small>"
      : "") +
    (extra
      ? btn(
          "+" + extra + " " + t("More in Collection") + " →",
          "outline morePending",
        )
      : "") +
    '</div><div class="inbox">' +
    shown.map((d) => pendingCard(d, grouped.has(d))).join("") +
    "</div>";
  const targets = $(".targets");
  targets.innerHTML = editable && v ? [cross, circled].map((shape, i) =>
    '<button type="button"><svg viewBox="0 0 24 24" aria-hidden="true">' +
    shape + "</svg>" + t(i ? "Ignore everywhere" : "Ignore here") + "</button>"
  ).join("") : "";
  targets.querySelectorAll("button").forEach((button, i) => target(button, () => {
    const id = selected;
    select("");
    ignore(id, i === 1);
  }));
  const more = tray.querySelector(".morePending");
  if (more) {
    more.onclick = () => collection();
    more.title = t("Open Collection");
  }

  tray.querySelectorAll("[data-id]").forEach((b) => {
    const d = find(b.dataset.id);
    fillServiceIcon(b, d);
    const shortcut = b.parentElement.matches(".pendingProject")
      ? b.parentElement.querySelector(".projectShortcut")
      : null;
    if (shortcut) {
      shortcut.onclick = () => {
        select("");
        collection(0, "", 0, d);
      };
    } else setProjectTitle(b, d);
    enableQuickEdit(shortcut ? b.parentElement : b, d);
    source(b);
    b.onclick = () => select(selected === b.dataset.id ? "" : b.dataset.id);
  });
  const groups = v
    ? v.Groups
    : [
        ...new Set(
          s.Services.filter((d) => !d.Ignored && !d.NoWeb && d.URL).map((d) => d.Host),
        ),
      ]
        .sort()
        .map((host) => ({
          Name: host || t("Unassigned"),
          Items: s.Services.filter(
            (d) => d.Host === host && !d.Ignored && !d.NoWeb && d.URL,
          )
            .sort((a, b) => a.Name.localeCompare(b.Name))
            .map((d) => d.ID),
        }));
  const grid = $("main");
  grid.replaceChildren();
  for (const g of groups) {
    const el = document.createElement("section");
    el.dataset.span = g.Span || 1;
    el.innerHTML = "<h3>" + esc(g.Name) + "</h3>";
    if (edit && v) {
      el.querySelector("h3").innerHTML = btn(g.Name + " ✎");
      el.querySelector("button").onclick = () => {
        if (!selected) group(g);
      };
    }
    g.Items.forEach((id, k) => {
      const d = find(id);
      if (!d || !matches(d)) return;
      const linked = !edit && Boolean(d.ExtraURL);
      const b = document.createElement(edit ? "button" : linked ? "div" : "a");
      b.className = edit ? "svc cell" : "svc";
      b.dataset.pos = k;
      if (linked) b.classList.add("dualLink");
      b.innerHTML = item(d, { linked, showHost: d.ShowHost });
      fillServiceIcon(b, d);
      b.title = d.Description || d.URL;
      setProjectTitle(b, d);
      b.dataset.checkId = id;
      b.dataset.baseTitle = b.title;
      showCheck(b, d);
      if (editable) enableQuickEdit(b, d);
      if (editable && v) {
        b.dataset.id = id;
        source(b);
      }
      if (edit) {
        b.onclick = () => {
          if (!selected) service(d);
        };
      } else if (!linked) {
        b.href = d.URL;
        b.target = "_blank";
        b.rel = "noopener noreferrer";
      }
      el.append(b);
    });
    if (editable && v) target(el, (position) => move(g, position), g);
    if (!search.value || shown.length || el.querySelector("a, .cell"))
      grid.append(el);
  }
  if (editable && v && (edit || !v.Groups.length)) {
    grid.insertAdjacentHTML("beforeend", btn("New group", "outline newgroup"));
    $(".newgroup").onclick = () => group();
  }
  applyGrid();
  if (!grid.children.length || (!editable && !s.Services.length))
    grid.innerHTML =
      '<div class="empty">' +
      t(search.value ? "No matches" : "No services yet") +
      "</div>";
}
search.oninput = render;
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") select("");
});
load().catch(() => {
  $("main").textContent = t("Connection failed");
});

Object.assign(de, {
  "Backup & restore": "Backup & Restore",
  "Manual backups": "Manuelle Sicherungen",
  "Download backup": "Backup herunterladen",
  "Select backup": "Backup auswählen",
  "Restore backup": "Backup wiederherstellen",
  "Restore preview": "Vorschau",
  "Services, views, settings and connections. No credentials or activity log.": "Dienste, Ansichten, Einstellungen und Verbindungen. Ohne Zugangsdaten und Aktivitätsprotokoll.",
  "Select an Ember file to preview it before restoring.": "Wähle eine Ember-Datei aus, um sie vor der Wiederherstellung zu prüfen.",
  "Keep this file private. It contains internal addresses.": "Die Datei enthält interne Adressen. Bewahre sie vertraulich auf.",
  "The dashboard will be replaced. A safety copy of the current data will download automatically.": "Das Dashboard wird ersetzt. Eine Sicherheitskopie des bisherigen Stands wird automatisch heruntergeladen.",
  "Local credentials, other connections and the activity log are kept.": "Lokale Zugangsdaten, weitere Verbindungen und das Protokoll bleiben erhalten.",
  "Review before scanning": "Vor dem Scannen prüfen",
  "Local connection kept": "Lokale Verbindung beibehalten",
  "This backup allows editing without signing in.": "Dieses Backup erlaubt Bearbeitung ohne Anmeldung.",
  "Backup restored": "Backup wiederhergestellt",
  "Backup exported": "Backup exportiert",
  "Invalid or unsupported backup.": "Ungültiges oder nicht unterstütztes Backup.",
  "The current data changed. Select the file again.": "Die aktuellen Daten haben sich geändert. Bitte die Datei erneut auswählen.",
  "Backup request failed.": "Backup-Anfrage fehlgeschlagen.",
  "Services": "Dienste", "Views": "Ansichten", "Groups": "Gruppen",
  "Connections": "Verbindungen", "Current": "Aktuell",
});

function backupPage() {
  settingsPage("backup",
    '<div class="backupBox"><p>' + t("Services, views, settings and connections. No credentials or activity log.") +
    '</p>' + btn("Download backup", "action exportBackup") +
    '<small>' + t("Keep this file private. It contains internal addresses.") + '</small></div>' +
    '<h3>' + t("Restore backup") + '</h3><div class="backupBox"><p>' +
    t("Select an Ember file to preview it before restoring.") + '</p>' +
    '<input type="file" hidden accept=".ember,.satama" class="backupFile">' +
    btn("Select backup", "outline chooseBackup") + '</div><small role="status" class="backupStatus"></small>');
  const file = $(".backupFile"), note = $(".backupStatus");
  $(".chooseBackup").onclick = () => file.click();
  $(".exportBackup").onclick = () => transfer("");
  file.onchange = () => {
    const chosen = file.files[0];
    file.value = "";
    if (chosen) transfer("/preview", chosen);
  };

  async function transfer(path, body, token) {
    const status = $(".backupStatus");
    if (form.inert || !status) return;
    form.inert = true;
    status.textContent = "…";
    try {
      if (body && body.size > 8 * 1024 * 1024) throw Error("400");
      const headers = { "X-Ember": "1", "Content-Type": "application/json" };
      if (token) headers["X-Ember-Preview"] = token;
      const response = await fetch("/api/backup" + path, { method: body ? "POST" : "GET", headers, body });
      if (!response.ok) throw Error(String(response.status));
      if (path === "/preview") {
        const data = await response.json();
        if (note.isConnected && dialog.open) preview(data, body);
        return;
      }
      const link = document.createElement("a");
      link.download = response.headers.get("Content-Disposition")?.match(/filename="([^"]+)"/)?.[1] || "ember.ember";
      link.href = URL.createObjectURL(await response.blob());
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      status.textContent = t("Backup exported");
      if (token) {
        dialog.close();
        search.value = "";
        edit = false;
        index = 0;
        await load();
        message(t("Backup restored"));
      }
    } catch (error) {
      status.textContent = t({
        400: "Invalid or unsupported backup.", 403: "Session expired. Sign in again.",
        409: "The current data changed. Select the file again.",
      }[error.message] || "Backup request failed.");
    } finally {
      form.inert = false;
    }
  }

  function preview(data, selected) {
    const counts = ["Services", "Views", "Groups", "Connections", "Sign-in to edit"];
    const value = (info, key) => key === "Sign-in to edit" ? t(info.OpenEditing ? "Optional" : "Required") : info[key];
    const warning = (label, names) => names?.length
      ? '<p class="backupWarning">' + t(label) + " · " + esc(names.join(", ")) + "</p>" : "";
    settingsPage("backup",
      '<small>' + esc(new Date(data.Created).toLocaleString(lang)) + " · Ember " + esc(data.Version) + "</small>" +
      '<table class="backupCounts"><thead><tr><th></th><th>' + t("Current") + '</th><th>Backup</th></tr></thead><tbody>' +
      counts.map(key => "<tr><td>" + t(key) + "</td><td>" + value(data.Current, key) + "</td><td>" +
        value(data.Backup, key) + "</td></tr>").join("") + "</tbody></table>" +
      warning("Review before scanning", data.Pending) + warning("Local connection kept", data.Skipped) +
      (data.Backup.OpenEditing ? '<p class="backupWarning">' + t("This backup allows editing without signing in.") + "</p>" : "") +
      "<p>" + t("The dashboard will be replaced. A safety copy of the current data will download automatically.") +
      "</p><small>" + t("Local credentials, other connections and the activity log are kept.") + "</small>" +
      '<small class="backupStatus" role="status"></small><div class="row">' + btn("Cancel", "outline cancelRestore") +
      btn("Restore backup", "action applyBackup") + "</div>",
      { title: "Restore preview", parent: "Backup & restore", back: backupPage });
    $(".cancelRestore").onclick = backupPage;
    $(".applyBackup").onclick = () => transfer("/restore", selected, data.Token);
  }
}
