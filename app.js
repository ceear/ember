const $ = (s) => document.querySelector(s),
  root = $("#ember"),
  dialog = $("dialog"),
  form = $("form"),
  search = $("header input");
const de = {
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
const image = (icon) =>
  window.demo
    ? window.demo.image(icon)
    : '<img alt="" class="' +
      (icon.startsWith("simple/") ? "simple" : "color") +
      '" src="/icons/' +
      esc(icon) +
      '">';
function item(d) {
  return (
    (d.Icon ? image(d.Icon) : '<b class="mark">' + esc(d.Name[0]) + "</b>") +
    "<span>" +
    esc(d.Name) +
    (d.Missing ? " · " + t("Missing") : "") +
    "<small>" +
    esc(d.URL.replace(/^https?:\/\//, "") || d.Host) +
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
  s = await (await request("state")).json();
  if (index > s.Views.length || (!s.Admin && index === s.Views.length))
    index = 0;
  render();
}
async function save() {
  if (busy) return;
  busy = true;
  root.inert = true;
  dialog.close();
  selected = "";
  try {
    await request("state", s, "PUT");
    s.Revision++;
    render();
  } catch {
    alert(t("Could not save. Reloading current data."));
    await load();
  } finally {
    busy = false;
    root.inert = false;
  }
}
function modal(title, html, submit, side = false) {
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
    if (submit) submit(Object.fromEntries(new FormData(form)));
  };
  if (!dialog.open) dialog.showModal();
}
function settings() {
  modal(
    "Settings",
    '<div class="fields box">' +
      ["Language", "Appearance", "Density"]
        .map(
          (key, i) =>
            "<label>" +
            t(key) +
            '<select name="' +
            key +
            '">' +
            [
              ["English", "Deutsch"],
              ["Light", "Dark"],
              ["Modern", "Classic"],
            ][i]
              .map(
                (x, j) =>
                  '<option value="' +
                  j +
                  '" ' +
                  (+[lang === "de", s.Dark, s.Compact][i] === j
                    ? "selected"
                    : "") +
                  ">" +
                  t(x) +
                  "</option>",
              )
              .join("") +
            "</select></label>",
        )
        .join("") +
      "</div>" +
      (s.Admin
        ? btn("New view", "outline newview") +
          btn("Edit view", "rename") +
          btn("Scan Docker", "scan") +
          btn(window.demo ? "Reset demo" : "Sign out", "logout")
        : ""),
    (data) => {
      localStorage.lang = lang = +data.Language ? "de" : "en";
      if (!s.Admin) {
        localStorage.dark = data.Appearance;
        localStorage.compact = data.Density;
        dialog.close();
        render();
        return;
      }
      s.Dark = !!+data.Appearance;
      s.Compact = !!+data.Density;
      save();
    },
    true,
  );
  if (!s.Admin) return;
  $(".logout").onclick = async () => {
    await request("logout", {});
    sessionStorage.clear();
    location.reload();
  };
  $(".scan").hidden = !!window.demo;
  $(".scan").onclick = async () => {
    try {
      const r = await request("scan", {});
      alert(t(await r.text()));
      dialog.close();
      await load();
    } catch {
      alert(t("Connection failed"));
    }
  };
  $(".newview").onclick = () => editView(true);
  $(".rename").hidden = !view();
  $(".rename").onclick = () => editView(false);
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
        index = s.Views.length;
        s.Views.push({
          Name: data.Name,
          Groups: [{ Name: data.Group, Items: [] }],
          Hidden: [],
        });
      } else view().Name = data.Name;
      save();
    },
  );
  if ($(".delete"))
    $(".delete").onclick = () => {
      if (confirm(t("Delete view?"))) {
        s.Views.splice(index, 1);
        index = 0;
        save();
      }
    };
}
function remove(v, id) {
  for (const g of v.Groups) g.Items = g.Items.map((x) => (x === id ? "" : x));
  v.Hidden = v.Hidden.filter((x) => x !== id);
}
function ignore(id, global) {
  if (global) {
    if (
      s.Views.some((v) => includes(v, id)) &&
      !confirm(t("Remove existing placements everywhere?"))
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
  let icon = d.Icon;
  modal(
    d.Name ? "Edit service" : "Add service",
    '<div class="fields">' +
      input("Name", d.Name, "text", true) +
      input("URL", d.URL, "url", true) +
      input("Host", d.Host) +
      input("Description", d.Description) +
      input("Search icons") +
      '</div><div class="icons"></div>' +
      btn("No icon", "clear") +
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
      if (!find(d.ID)) s.Services.push(d);
      for (const k of ["Name", "Host", "URL", "Description"])
        d[k] = data[k].trim();
      d.Icon = icon;
      if (d.Source) d.Manual = true;
      save();
    },
  );
  if ($(".unplace"))
    $(".unplace").onclick = () => {
      remove(view(), d.ID);
      save();
    };
  if ($(".delete"))
    $(".delete").onclick = () => {
      if (confirm(t("Delete service?"))) {
        s.Views.forEach((v) => remove(v, d.ID));
        s.Services = s.Services.filter((x) => x !== d);
        save();
      }
    };
  const field = form.elements["Search icons"],
    box = $(".icons");
  async function draw() {
    catalog ??= await (await fetch("icons.json")).json();
    const term = (field.value || form.elements.Name.value)
      .toLowerCase()
      .replaceAll(" ", "");
    const options = [
      ...new Set([
        icon,
        ...catalog.filter((x) => x.includes(term)).slice(0, 12),
      ]),
    ].filter(Boolean);
    box.innerHTML = options
      .map(
        (x) =>
          '<button type="button" class="' +
          (icon === x ? "picked" : "") +
          '">' +
          image(x) +
          esc(x) +
          "</button>",
      )
      .join("");
    box.querySelectorAll("button").forEach(
      (b, j) =>
        (b.onclick = () => {
          icon = options[j];
          draw();
        }),
    );
  }
  $(".clear").onclick = () => {
    icon = "";
    draw();
  };
  field.oninput = draw;
  field.onfocus = draw;
  if (icon) draw();
}
function collection(filter = 0) {
  const blocked = (d) => d.Ignored || view()?.Hidden.includes(d.ID);
  const entries = s.Services.filter(
    (d) => [view() && pending(d), true, blocked(d)][filter],
  );
  modal(
    "Collection",
    '<div class="switcher">' +
      ["Pending", "All", "Ignored"]
        .map((x, i) => btn(x, i === filter ? "picked" : ""))
        .join("") +
      "</div>" +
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
function group(g) {
  modal(
    g ? "Group" : "New group",
    input("Name", g?.Name, "text", true) +
      (g
        ? btn("←", "left") +
          btn("→", "right") +
          (view().Groups.length > 1 ? btn("Delete", "delete") : "")
        : ""),
    (data) => {
      if (g) g.Name = data.Name;
      else view().Groups.push({ Name: data.Name, Items: [] });
      save();
    },
  );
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
    $(".delete").onclick = () => {
      if (confirm(t("Remove group?"))) {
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
function move(g, k) {
  const id = selected;
  if (g.Items[k] === id) {
    select("");
    return;
  }
  remove(view(), id);
  if (!g.Items[k]) g.Items[k] = id;
  else g.Items.splice(k, 0, id);
  save();
}
function render() {
  select("");
  const admin = s.Admin,
    v = view();
  sessionStorage.view = index;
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
  $("#actions").innerHTML =
    (admin
      ? btn("＋", "add outline") +
        (v ? btn(edit ? "Done" : "Edit", "edit outline") : "")
      : btn("Sign in", "login outline")) + btn("⚙", "settings");
  $(".settings").ariaLabel = t("Settings");
  $(".settings").onclick = settings;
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
            alert(t("Sign-in failed"));
          }
        },
      );
  else {
    $(".add").ariaLabel = t("Add service");
    $(".add").onclick = () => service();
    if (v)
      $(".edit").onclick = () => {
        edit = !edit;
        search.value = "";
        render();
      };
  }
  const tabs = s.Views.map((v) => v.Name);
  if (admin) tabs.push(t("Auto · Hosts"));
  $("nav").innerHTML =
    tabs.map((x, j) => btn(x, j === index ? "active" : "")).join("") +
    (admin ? btn("Collection", "collection") : "");
  document.querySelectorAll("nav button").forEach(
    (b, j) =>
      (b.onclick = () => {
        if (j === tabs.length) return collection(v ? 0 : 1);
        index = j;
        edit = false;
        search.value = "";
        render();
      }),
  );
  const matches = (d) =>
    [d.Name, d.URL, d.Host, d.Description]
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
    el.innerHTML = "<h3>" + esc(g.Name) + "</h3>";
    if (edit) {
      el.querySelector("h3").innerHTML = btn(g.Name + " ✎");
      el.querySelector("button").onclick = () => {
        if (!selected) group(g);
      };
    }
    const items = edit ? [...g.Items, ""] : g.Items;
    items.forEach((id, k) => {
      const d = find(id);
      if ((d && !matches(d)) || (!id && search.value)) return;
      const b = document.createElement(edit ? "button" : d ? "a" : "div");
      b.className = edit ? "svc cell" : "svc";
      b.dataset.pos = k;
      if (d) {
        b.innerHTML = item(d);
        b.title = d.Description || d.URL;
        if (edit) {
          b.dataset.id = id;
          source(b);
          b.onclick = () => {
            if (!selected) service(d);
          };
        } else {
          b.href = d.URL;
          b.target = "_blank";
          b.rel = "noopener noreferrer";
        }
      } else if (edit) b.textContent = "＋ " + t("Free slot");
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
  if (edit) {
    grid.insertAdjacentHTML("beforeend", btn("New group", "outline newgroup"));
    $(".newgroup").onclick = () => group();
  }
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
