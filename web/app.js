const $ = (s) => document.querySelector(s),
  root = $("#ember"),
  dialog = $("dialog"),
  form = $("form"),
  search = $("header input");
const de = {
  "Add new service": "Neuen Dienst anlegen",
  "Add new view": "Neue Ansicht anlegen",
  "Edit services": "Dienste bearbeiten",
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
  Delete: "Löschen",
  "Delete service?": "Dienst löschen?",
  Collection: "Sammlung",
  Pending: "Noch zuordnen",
  All: "Alle",
  Ignored: "Ignoriert",
  Ignore: "Ignorieren",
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
  "No matches": "Keine Treffer",
  "No services yet": "Noch keine Dienste",
  "Search icons": "Icons suchen",
  "No icon": "Kein Icon",
  "Sign-in failed": "Anmeldung fehlgeschlagen",
  "Could not save. Reloading current data.":
    "Speichern fehlgeschlagen. Daten werden neu geladen.",
  Add: "Hinzufügen",
  Close: "Schließen",
  "View URL": "Ansichts-URL",
  "Only in": "Nur in",
  "Leave blank to use the default URL.":
    "Leer lassen, um die Standard-URL zu verwenden.",
  "Grid slots": "Rasterplätze",
  "Only empty slots at the end can be removed.":
    "Nur leere Plätze am Ende lassen sich entfernen.",
  "Add blank slots or reduce the number to remove trailing gaps.":
    "Leere Plätze hinzufügen oder die Anzahl reduzieren, um Lücken am Ende zu entfernen.",
  "Choose a service": "Dienst auswählen",
  "Search services": "Dienste suchen",
  "Move here": "Hierher verschieben",
  "Reserve this slot": "Platz freihalten",
  "Remove empty slot": "Leeren Platz entfernen",
  "Free slot": "Freier Platz",
  "Auto · Hosts": "Auto · Hosts",
  Density: "Dichte",
  "Settings saved": "Einstellungen gespeichert",
  "Remove group?": "Gruppe entfernen?",
  "Delete view?": "Ansicht löschen?",
  "Edit view": "Ansicht bearbeiten",
  "Current view": "Aktuelle Ansicht",
  "Scan Docker": "Docker abfragen",
  "No Docker hosts configured": "Keine Docker-Hosts konfiguriert",
  "Inventory only": "Nur Inventar",
  "Connection failed": "Verbindung fehlgeschlagen",
};
let lang = localStorage.lang || "en",
  s,
  index = Number(sessionStorage.view || 0),
  edit = false,
  selected = "",
  busy = false,
  catalog;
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
const input = (name, value = "", type = "text", required = false) =>
  "<label>" +
  esc(t(name)) +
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
const pending = (d) =>
  !d.Ignored &&
  d.URL &&
  !view().Hidden.includes(d.ID) &&
  !includes(view(), d.ID);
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
    ? '<img alt="" referrerpolicy="no-referrer" src="' + esc(icon) + '">'
    : window.demo
      ? window.demo.image(icon)
      : '<img alt="" class="' +
        (icon.startsWith("simple/") ? "simple" : "color") +
        '" src="/icons/' +
        esc(icon) +
        '">';
function viewURL(d) {
  const links = view()?.Links;
  return links && Object.hasOwn(links, d.ID) ? links[d.ID] : d.URL;
}
function item(d) {
  return (
    (d.Icon ? image(d.Icon) : '<b class="mark">' + esc(d.Name[0]) + "</b>") +
    "<span>" +
    esc(d.Name) +
    (d.Missing ? " · " + t("Missing") : "") +
    "<small>" +
    esc(viewURL(d).replace(/^https?:\/\//, "") || d.Host) +
    "</small></span>"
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
async function load() {
  const first = !s;
  s = await (await request("state")).json();
  if (first) {
    const choices = startupChoices();
    const preferred = choices.findIndex(
      ([id]) => id === (localStorage.startup || localStorage.lastView),
    );
    if (preferred >= 0) index = preferred;
  }
  if (index > s.Views.length || (!s.Admin && index === s.Views.length))
    index = 0;
  render();
}
function message(text, action) {
  const layer = document.createElement("dialog");
  layer.className = "notice";
  layer.setAttribute("aria-label", text);
  layer.innerHTML =
    '<div class="top"><div class="symbol">i</div><strong>' +
    esc(text) +
    '</strong></div><div class="bottom">' +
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
  selected = "";
  try {
    await request("state", s, "PUT");
    s.Revision++;
    render();
  } catch {
    dialog.close();
    message(t("Could not save. Reloading current data."));
    await load();
  } finally {
    busy = false;
    root.inert = false;
  }
}
function modal(title, html, submit, side = false) {
  form.onchange = null;
  dialog.className = side ? "side" : "";
  form.innerHTML =
    '<div class="top"><div class="symbol">◇</div><strong>' +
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
  $(".top button").onclick = () => dialog.close();
  if (submit) $(".bottom button").onclick = () => dialog.close();
  form.onsubmit = (e) => {
    e.preventDefault();
    if (!submit) return;
    const invalid = [...form.querySelectorAll("input")].find(
      (el) =>
        !el.validity.valid ||
        (el.required && !el.value.trim()) ||
        (el.name === "URL" && !validURL(el.value)),
    );
    if (invalid) {
      invalid.focus();
      message(t("Please check this field."));
      return;
    }
    submit(Object.fromEntries(new FormData(form)));
  };
  if (!dialog.open) dialog.showModal();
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
        link("updates", "updatesTab") +
        btn(window.demo ? "Reset demo" : "Sign out", "logout")
      : "") +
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
  $(".top .symbol").innerHTML = settingIcon("general");
  $(".end").ariaLabel = t("Close");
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
  if (s.Admin) choices.push(["auto", t("Auto · Hosts")]);
  return choices;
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
        )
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
// Layout changes affect presentation only. The stored slot order never depends on screen size.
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
    "Edit view",
    '<div class="row"><strong>' +
      esc(v?.Name || t("Auto · Hosts")) +
      '</strong><small class="actual"></small></div><div class="mini" aria-hidden="true"></div>' +
      "<h3>" +
      t("Layout") +
      '</h3><div class="layoutFields">' +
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
      "</div><small>" +
      t("Settings apply immediately") +
      "</small>" +
      (v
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
      '<div class="row">' +
      btn("Reset layout", "resetGrid outline") +
      (v ? btn("Rename view", "renameView") : "") +
      "</div>",
    null,
    true,
  );
  dialog.classList.add("layoutSide");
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
  if (v) $(".renameView").onclick = () => editView(false);
}

function editView(create) {
  modal(
    create ? "New view" : "Edit view",
    input("Name", create ? "" : view().Name, "text", true) +
      (create
        ? input("Group", "", "text", true)
        : s.Views.length > 1
          ? btn("Delete", "delete")
          : ""),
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
  if ($(".delete"))
    $(".delete").onclick = async () => {
      if (await message(t("Delete view?"), "Delete")) {
        if (localStorage.startup === "name:" + view().Name)
          localStorage.removeItem("startup");
        s.Views.splice(index, 1);
        index = 0;
        save();
      }
    };
}
function remove(v, id) {
  if (v.Links) delete v.Links[id];
  for (const g of v.Groups) g.Items = g.Items.map((x) => (x === id ? "" : x));
  v.Hidden = v.Hidden.filter((x) => x !== id);
}
async function ignore(id, global) {
  if (global) {
    if (
      s.Views.some((v) => includes(v, id)) &&
      !(await message(
        find(id).Name + " · " + t("Remove existing placements everywhere?"),
        "Everywhere",
      ))
    )
      return;
    for (const v of s.Views) remove(v, id);
    find(id).Ignored = true;
  } else {
    remove(view(), id);
    view().Hidden.push(id);
  }
  save();
}
function service(
  d = { ID: uid(), Icon: "", Name: "", Host: "", URL: "", Description: "" },
) {
  const placement = view() && includes(view(), d.ID) ? view() : null;
  let icon = d.Icon;
  modal(
    d.Name ? "Edit service" : "Add service",
    '<div class="fields">' +
      input("Name", d.Name, "text", true) +
      input("URL", d.URL, "url", true) +
      (placement
        ? '<div class="viewLink"><strong>' +
          t("Only in") +
          " · " +
          esc(placement.Name) +
          "</strong>" +
          input("View URL", placement.Links?.[d.ID] || "", "url") +
          "<small>" +
          t("Leave blank to use the default URL.") +
          "</small></div>"
        : "") +
      input("Host", d.Host) +
      input("Description", d.Description) +
      '</div><div class="picker box"><div class="row"><strong>' +
      t("Choose icon") +
      '</strong><div class="preview"></div></div><div class="switcher">' +
      ["Simple Icons", "selfh.st", "MDI", "Custom URL"]
        .map((x) => btn(x))
        .join("") +
      '</div><div class="fields lookup">' +
      input("Search icons") +
      '</div><div class="fields custom">' +
      input("Icon URL", validURL(icon) ? icon : "") +
      "<small>" +
      t("Your browser loads this image directly.") +
      '</small></div><div class="icons"></div>' +
      btn("No icon", "clear") +
      "</div>" +
      (d.Name
        ? btn("Delete", "delete") +
          (view() && includes(view(), d.ID)
            ? btn("Remove from view", "unplace")
            : "")
        : ""),
    (data) => {
      if (!/^https?:\/\//i.test(data.URL)) {
        form.elements.URL.focus();
        return;
      }
      if (
        icon &&
        !validURL(icon) &&
        !/^(mdi|simple|selfhst)\/[a-zA-Z0-9._-]+$/.test(icon)
      ) {
        message(t("Use an HTTP or HTTPS image URL without credentials."));
        return;
      }
      if (placement) {
        const link = data["View URL"].trim();
        if (link && (!validURL(link) || !/^https?:\/\//i.test(link))) {
          form.elements["View URL"].focus();
          message(t("Use an HTTP or HTTPS image URL without credentials."));
          return;
        }
        if (link) placement.Links = { ...placement.Links, [d.ID]: link };
        else if (placement.Links) delete placement.Links[d.ID];
      }
      if (!find(d.ID)) s.Services.push(d);
      for (const k of ["Name", "Host", "URL", "Description"]) {
        const value = data[k].trim();
        if (d.Source && value !== d[k]) d.Manual = true;
        d[k] = value;
      }
      if (d.Source && d.Icon !== icon) d.Manual = true;
      d.Icon = icon;
      save();
    },
  );
  if ($(".unplace"))
    $(".unplace").onclick = () => {
      remove(view(), d.ID);
      save();
    };
  if ($(".delete"))
    $(".delete").onclick = async () => {
      if (await message(t("Delete service?"), "Delete")) {
        s.Views.forEach((v) => remove(v, d.ID));
        s.Services = s.Services.filter((x) => x !== d);
        save();
      }
    };
  const field = form.elements["Search icons"],
    custom = form.elements["Icon URL"],
    box = $(".icons"),
    preview = $(".preview");
  const providers = ["simple", "selfhst", "mdi", "url"];
  let provider = validURL(icon) ? "url" : icon.split("/")[0] || "simple";
  const switches = [...form.querySelectorAll(".switcher button")];
  function mark() {
    preview.innerHTML = icon
      ? image(icon) +
        "<small>" +
        esc(validURL(icon) ? t("Custom URL") : icon.replace("mdi/", "mdi:")) +
        "</small>"
      : "";
    const img = preview.querySelector("img");
    if (img)
      img.onerror = () => {
        preview.textContent = t("Image unavailable");
      };
    box.querySelectorAll("button").forEach((b) => {
      b.classList.toggle("picked", b.dataset.icon === icon);
      b.setAttribute("aria-pressed", String(b.dataset.icon === icon));
    });
  }
  async function draw() {
    const isURL = provider === "url";
    switches.forEach((b, j) =>
      b.classList.toggle("picked", providers[j] === provider),
    );
    $(".lookup").hidden = box.hidden = isURL;
    $(".custom").hidden = !isURL;
    field.placeholder = provider === "mdi" ? "mdi:home-assistant" : "grafana";
    mark();
    if (isURL) return;
    try {
      catalog ??= await (await fetch("icons.json")).json();
    } catch {
      box.textContent = t("Connection failed");
      return;
    }
    if (!box.isConnected) return;
    const term = field.value
      .trim()
      .toLowerCase()
      .replace(/^mdi[:/]/, "")
      .replace(/[ -]/g, "");
    const options = catalog
      .filter(
        (x) =>
          x.startsWith(provider + "/") &&
          x.split("/")[1].toLowerCase().replaceAll("-", "").includes(term),
      )
      .sort((a, b) => a.length - b.length)
      .slice(0, term ? 40 : 10);
    box.innerHTML =
      options
        .map(
          (x) =>
            '<button type="button" data-icon="' +
            esc(x) +
            '">' +
            image(x) +
            esc(x.split("/")[1]) +
            "</button>",
        )
        .join("") || t("No results");
    box.scrollTop = 0;
    mark();
  }
  box.onclick = (e) => {
    const b = e.target.closest("[data-icon]");
    if (b) {
      icon = b.dataset.icon;
      mark();
    }
  };
  switches.forEach(
    (b, j) =>
      (b.onclick = () => {
        provider = providers[j];
        if (provider === "url" && custom.value) icon = custom.value.trim();
        if (
          provider !== "url" &&
          icon === custom.value.trim() &&
          !validURL(icon) &&
          icon
        )
          icon = d.Icon;
        draw();
      }),
  );
  custom.oninput = () => {
    icon = custom.value.trim();
    if (validURL(icon) || !icon) mark();
    else preview.textContent = t("Image unavailable");
  };
  $(".clear").onclick = () => {
    icon = custom.value = "";
    mark();
  };
  field.onkeydown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      box.querySelector("button")?.click();
    }
  };
  field.oninput = () => {
    if (/^mdi[:/]/i.test(field.value)) provider = "mdi";
    draw();
  };
  draw();
}
function collection(filter = 0) {
  const blocked = (d) => d.Ignored || view()?.Hidden.includes(d.ID);
  const entries = s.Services.filter(
    (d) =>
      [(view() && pending(d)) || (!d.URL && !blocked(d)), blocked(d)][filter],
  );
  modal(
    "Collection",
    '<div class="switcher">' +
      ["Pending", "Ignored"]
        .map((x, i) => btn(x, i === filter ? "picked" : ""))
        .join("") +
      "</div>" +
      (!entries.length
        ? "<p>" +
          t(filter ? "No ignored services" : "No pending services") +
          "</p>"
        : "") +
      entries
        .map(
          (d) =>
            '<div class="entry"><button type="button" class="svc">' +
            item(d) +
            "</button>" +
            (blocked(d)
              ? "<small>" +
                t(d.Ignored ? "Everywhere" : "Only here") +
                "</small>" +
                btn("Restore", "restore")
              : view() && pending(d)
                ? "<select>" +
                  view()
                    .Groups.map((g) => "<option>" + esc(g.Name) + "</option>")
                    .join("") +
                  "</select>" +
                  btn("Add", "place")
                : !d.URL
                  ? "<small>" + t("Inventory only") + "</small>"
                  : "") +
            "</div>",
        )
        .join("") +
      btn("Add service", "action create"),
    null,
    true,
  );
  document
    .querySelectorAll(".switcher button")
    .forEach((b, j) => (b.onclick = () => collection(j)));
  $(".create").onclick = () => service();
  document.querySelectorAll(".entry").forEach((el, j) => {
    const d = entries[j];
    el.querySelector(".svc").onclick = () => service(d);
    if (el.querySelector(".restore"))
      el.querySelector(".restore").onclick = () => {
        d.Ignored = false;
        if (view()) view().Hidden = view().Hidden.filter((x) => x !== d.ID);
        save();
      };
    if (el.querySelector(".place"))
      el.querySelector(".place").onclick = () => {
        view().Groups[el.querySelector("select").selectedIndex].Items.push(
          d.ID,
        );
        save();
      };
  });
}
function chooseSlot(g, k) {
  const candidates = s.Services.filter(
    (d) => pending(d) || includes(view(), d.ID),
  );
  const reserved = k < g.Items.length;
  modal(
    "Choose a service",
    '<div class="fields">' +
      input("Search services", "", "search") +
      '</div><div class="slotChoices"></div>' +
      btn(
        reserved ? "Remove empty slot" : "Reserve this slot",
        "outline resizeSlot",
      ),
  );
  const field = form.elements["Search services"],
    list = $(".slotChoices");
  function draw() {
    const term = field.value.trim().toLowerCase();
    const matches = candidates.filter((d) =>
      [d.Name, d.Host, viewURL(d)].join(" ").toLowerCase().includes(term),
    );
    list.innerHTML =
      matches
        .map(
          (d) =>
            '<button type="button" class="svc">' +
            item(d) +
            "<small>" +
            t(pending(d) ? "Add" : "Move here") +
            "</small></button>",
        )
        .join("") || "<p>" + t("No results") + "</p>";
    list
      .querySelectorAll("button")
      .forEach((el, i) => (el.onclick = () => move(g, k, matches[i].ID)));
  }
  field.oninput = draw;
  draw();
  field.focus();
  $(".resizeSlot").onclick = () => {
    if (reserved) g.Items.splice(k, 1);
    else g.Items.push("");
    save();
  };
}
function group(g) {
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
      input("Grid slots", g?.Items.length || 0, "number", true) +
      "<small>" +
      t("Add blank slots or reduce the number to remove trailing gaps.") +
      "</small></div>" +
      (g
        ? btn("←", "left") +
          btn("→", "right") +
          (view().Groups.length > 1 ? btn("Delete", "delete") : "")
        : ""),
    (data) => {
      const count = Number(data["Grid slots"]);
      const Items = g?.Items.slice(0, count) || [];
      if (g?.Items.slice(count).some(Boolean)) {
        message(t("Only empty slots at the end can be removed."));
        return;
      }
      while (Items.length < count) Items.push("");
      const values = { Name: data.Name, Span: Number(data.Span) + 1, Items };
      if (g) Object.assign(g, values);
      else view().Groups.push(values);
      save();
    },
  );
  const slots = form.elements["Grid slots"];
  slots.min = 0;
  slots.max = Math.max(500, g?.Items.length || 0);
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
      if (await message(t("Remove group?"), "Delete")) {
        if (view().Links) for (const id of g.Items) delete view().Links[id];
        groups.splice(i, 1);
        save();
      }
    };
}
function select(id) {
  selected = id;
  root.classList.toggle("choosing", !!id);
  document
    .querySelectorAll("[data-id]")
    .forEach((b) =>
      b.classList.toggle("selected", b.dataset.id === id && !!id),
    );
}
function source(b) {
  b.draggable = true;
  b.ondragstart = (e) => {
    select(b.dataset.id);
    e.dataTransfer.setData("text/plain", selected);
  };
  b.ondragend = () => select("");
}
function target(el, apply) {
  el.ondragover = (e) => {
    if (selected) {
      e.preventDefault();
      el.classList.add("over");
    }
  };
  el.ondragleave = () => el.classList.remove("over");
  el.ondrop = (e) => {
    e.preventDefault();
    el.classList.remove("over");
    if (selected) apply(e.target);
  };
  el.onclick = (e) => {
    if (selected) {
      e.preventDefault();
      apply(e.target);
    }
  };
}
function move(g, k, id = selected) {
  if (g.Items[k] === id) {
    select("");
    return;
  }
  const origin = view().Groups.find((group) => group.Items.includes(id));
  if (origin) {
    origin.Items[origin.Items.indexOf(id)] = g.Items[k] || "";
    g.Items[k] = id;
  } else if (!g.Items[k]) g.Items[k] = id;
  else g.Items.splice(k, 0, id);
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

function render() {
  select("");
  const admin = s.Admin,
    v = view();
  sessionStorage.view = index;
  localStorage.lastView = startupChoices()[index][0];
  document.documentElement.lang = lang;
  search.placeholder = t("Search this view");
  search.ariaLabel = search.placeholder;
  root.classList.toggle(
    "dark",
    admin ? s.Dark : Boolean(+(localStorage.dark ?? s.Dark)),
  );
  root.classList.toggle(
    "compact",
    admin ? s.Compact : Boolean(+(localStorage.compact ?? s.Compact)),
  );
  const action = (key, label, path) =>
    '<button class="tool ' +
    key +
    '" title="' +
    esc(t(label)) +
    '" aria-label="' +
    esc(t(label)) +
    '"><svg viewBox="0 0 24 24" aria-hidden="true">' +
    path +
    "</svg></button>";
  $("#actions").innerHTML =
    (admin
      ? action("add", "Add", '<path d="M5 12h14M12 5v14"/>') +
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
  if (!admin)
    $(".login").onclick = () =>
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
  else {
    dropdown($(".add"), [
      ["Add new service", "newservice", "service", () => service()],
      ["Add new view", "newview", "view", () => editView(true)],
    ]);
    const toggleServices = () => {
      edit = !edit;
      search.value = "";
      render();
      $(".edit").focus();
    };
    if (edit) $(".edit").onclick = toggleServices;
    else
      dropdown($(".edit"), [
        ["Edit view", "rename", "view", layoutEditor],
        ["Edit services", "editservices", "service", toggleServices],
      ]);
  }
  const tabs = s.Views.map((v) => v.Name);
  if (admin) tabs.push(t("Auto · Hosts"));
  $("nav").innerHTML =
    tabs.map((x, j) => btn(x, j === index ? "active" : "")).join("") +
    (admin ? btn("Collection", "collection") : "");
  document.querySelectorAll("nav button").forEach(
    (b, j) =>
      (b.onclick = () => {
        if (j === tabs.length) return collection(0);
        index = j;
        edit = false;
        search.value = "";
        render();
      }),
  );
  const matches = (d) =>
    [d.Name, viewURL(d), d.Host, d.Description]
      .join(" ")
      .toLowerCase()
      .includes(search.value.trim().toLowerCase());
  const open =
    admin && v ? s.Services.filter((d) => pending(d) && matches(d)) : [];
  const tray = $(".tray");
  tray.hidden = !open.length;
  tray.innerHTML =
    '<div class="row"><strong>' +
    t("Pending") +
    " · " +
    open.length +
    "</strong><small>" +
    t("Drag to a group or tap to select") +
    '</small></div><div class="inbox">' +
    open
      .map(
        (d) =>
          '<button class="svc" data-id="' +
          esc(d.ID) +
          '"><span class="grip">⠿</span>' +
          item(d) +
          "</button>",
      )
      .join("") +
    '</div><div class="targets">' +
    t("Ignore") +
    btn("Only here") +
    btn("Everywhere") +
    "</div>";
  tray.querySelectorAll("[data-id]").forEach((b) => {
    source(b);
    b.onclick = () => select(selected === b.dataset.id ? "" : b.dataset.id);
  });
  tray
    .querySelectorAll(".targets button")
    .forEach((b, j) => target(b, () => ignore(selected, j === 1)));
  const groups = v
    ? v.Groups
    : [
        ...new Set(
          s.Services.filter((d) => !d.Ignored && d.URL).map((d) => d.Host),
        ),
      ]
        .sort()
        .map((host) => ({
          Name: host || t("Unassigned"),
          Items: s.Services.filter(
            (d) => d.Host === host && !d.Ignored && d.URL,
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
    const items = edit && v ? [...g.Items, ""] : g.Items;
    items.forEach((id, k) => {
      const d = find(id);
      if ((d && !matches(d)) || (!id && search.value)) return;
      const b = document.createElement(edit ? "button" : d ? "a" : "div");
      b.className = edit ? "svc cell" : "svc";
      b.dataset.pos = k;
      if (d) {
        b.innerHTML = item(d);
        b.title = d.Description || viewURL(d);
        if (edit) {
          b.dataset.id = id;
          if (v) source(b);
          b.onclick = () => {
            if (!selected) service(d);
          };
        } else {
          b.href = viewURL(d);
          b.target = "_blank";
          b.rel = "noopener noreferrer";
        }
      } else if (edit) {
        b.textContent = "＋ " + t("Free slot");
        b.classList.add("freeSlot");
        b.onclick = () => {
          if (!selected) chooseSlot(g, k);
        };
      }
      el.append(b);
    });
    if (admin && v)
      target(el, (node) =>
        move(
          g,
          Number(node.closest("[data-pos]")?.dataset.pos ?? g.Items.length),
        ),
      );
    if (!search.value || el.querySelector("a, .cell")) grid.append(el);
  }
  if (edit && v) {
    grid.insertAdjacentHTML("beforeend", btn("New group", "outline newgroup"));
    $(".newgroup").onclick = () => group();
  }
  applyGrid();
  if (!grid.children.length || (!admin && !s.Services.length))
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
