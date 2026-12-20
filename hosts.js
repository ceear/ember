// The dashboard state never contains Docker credentials.
Object.assign(de, {
  "Manager URL": "Manager-URL",
  "API key": "API-Schlüssel",
  "Use a key with container list access. HTTP sends the key unencrypted.":
    "Einen Schlüssel mit Leserechten für Container verwenden. HTTP überträgt den Schlüssel unverschlüsselt.",
  "Leave blank to keep the key for this URL.":
    "Leer lassen, um den Schlüssel für diese URL zu behalten.",
  "Test to check host addresses. Override only if needed.":
    "Zum Prüfen der Hostadressen die Verbindung testen. Adressen nur bei Bedarf ändern.",
  "Some hosts unavailable": "Einige Hosts nicht erreichbar",
  "No accessible hosts": "Keine zugänglichen Hosts",
  "Check the manager URL, API key and permissions.":
    "Manager-URL, API-Schlüssel und Berechtigungen prüfen.",
  Connection: "Verbindung",
  Advanced: "Erweitert",
  "Tecnativa · Local": "Tecnativa · Lokal",
  "Tecnativa · Remote": "Tecnativa · Entfernt",
  "Docker socket · Local": "Docker-Socket · Lokal",
  "Use the bundled discovery profile. No port or credentials needed.":
    "Mit dem Compose-Profil discovery. Keine Portfreigabe oder Zugangsdaten nötig.",
  "Enter the Docker host IP or hostname. Only use a VPN or restricted network. No login or encryption on port 2375.":
    "IP oder Hostname des Docker-Hosts eingeben. Nur im VPN oder geschützten Netz verwenden. Port 2375 bietet weder Anmeldung noch Verschlüsselung.",
  "Requires the socket mount. This gives Ember full control of the Docker host.":
    "Erfordert den eingebundenen Socket. Ember erhält volle Kontrolle über den Docker-Host.",
  "For a Docker daemon already configured with client certificates.":
    "Für Docker-Hosts, die bereits Client-Zertifikate verwenden.",

  "Docker hosts": "Docker-Hosts",
  "Add host": "Host hinzufügen",
  "Edit host": "Host bearbeiten",
  "Scan now": "Jetzt scannen",
  "Scan all": "Alle scannen",
  "Scan failed": "Scan fehlgeschlagen",
  "Last success": "Zuletzt erfolgreich",
  "Never scanned": "Noch kein Scan",
  "Test connection": "Verbindung testen",
  "Connection successful": "Verbindung erfolgreich",
  "Service address": "Dienstadresse",
  "Proxy endpoint": "Proxy-Endpunkt",
  "Scan interval": "Scanintervall",
  "Manual only": "Nur manuell",
  "Client certificate": "Client-Zertifikat",
  "Client key": "Client-Schlüssel",
  "CA certificate": "CA-Zertifikat",
  "No hosts configured": "Keine Hosts eingerichtet",
  "Add your first Docker host to discover services.":
    "Füge einen Docker-Host hinzu, um Dienste zu erkennen.",
  "Simulated hosts only. Use fictional addresses.":
    "Nur Simulation. Bitte fiktive Adressen verwenden.",
  "File managed": "Dateikonfiguration",
  Containers: "Container",
  Connected: "Verbunden",
  "Remove host? Discovered services and placements will be kept.":
    "Host entfernen? Erkannte Dienste und Platzierungen bleiben erhalten.",
  "Leave all three fields empty to keep the current certificates.":
    "Alle drei Felder leer lassen, um die bisherigen Zertifikate zu behalten.",
  "Select the three PEM files from the client directory.":
    "Die drei PEM-Dateien aus dem Client-Verzeichnis auswählen.",
  "A scan is running. Please retry shortly.":
    "Ein Scan läuft. Bitte gleich erneut versuchen.",
  "Check the host name, address and connection settings.":
    "Name, Adresse und Verbindungseinstellungen prüfen.",
  "Duplicate or changed host. Refresh the host list.":
    "Doppelter oder geänderter Host. Hostliste aktualisieren.",
  "Use HTTPS or localhost to upload certificates.":
    "Für Zertifikatsuploads HTTPS oder localhost verwenden.",
  "Checking…": "Prüfe …",
  "Scanning…": "Scanne …",
  Refresh: "Aktualisieren",
  "Session expired. Sign in again.":
    "Sitzung abgelaufen. Bitte erneut anmelden.",
  "Check hosts.json for duplicate names or invalid entries.":
    "hosts.json auf doppelte Namen oder ungültige Einträge prüfen.",
  "Use a stable name. It cannot be changed later.":
    "Einen dauerhaften Namen wählen. Er lässt sich später nicht ändern.",
  "Client certificate expires": "Client-Zertifikat gültig bis",
  "Credentials are simulated in this demo.":
    "Zugangsdaten werden in dieser Demo simuliert.",
  Back: "Zurück",
  "Saved. Scan now to update the inventory.":
    "Gespeichert. Jetzt scannen, um das Inventar zu aktualisieren.",
});
const intervals = [0, 1, 5, 15, 30, 60];
const hostDate = (seconds) =>
  new Date(seconds * 1000).toLocaleString(lang, {
    dateStyle: "medium",
    timeStyle: "short",
  });
const hostError = (err) =>
  t(
    {
      400: "Check the host name, address and connection settings.",
      403: "Session expired. Sign in again.",
      409: "Duplicate or changed host. Refresh the host list.",
      423: "A scan is running. Please retry shortly.",
      500: "Check hosts.json for duplicate names or invalid entries.",
      426: "Use HTTPS or localhost to upload certificates.",
    }[err.message] || "Connection failed",
  );

function hostCard(h) {
  const partial = h.Environments?.some((e) => e.Failed);
  const status = h.Failed
    ? "Scan failed"
    : partial
      ? "Some hosts unavailable"
      : h.Success
        ? "Connected"
        : "Never scanned";
  const last = h.Success ? hostDate(h.Success) : "—";
  return (
    '<article class="box hostCard"><div class="row"><strong>' +
    esc(h.Name) +
    '</strong><span class="hostStatus ' +
    (h.Failed || partial ? "failed" : h.Success ? "ok" : "") +
    '">' +
    t(status) +
    "</span></div><small>" +
    esc(h.Endpoint) +
    '</small><div class="hostStats"><div><small>' +
    t("Containers") +
    "</small>" +
    (h.Success ? h.Count : "—") +
    "</div><div><small>" +
    t("Scan interval") +
    "</small>" +
    (h.Minutes ? h.Minutes + " min" : t("Manual only")) +
    "</div></div><small>" +
    t("Last success") +
    " · " +
    last +
    "</small>" +
    (h.Environments || [])
      .map(
        (e) =>
          '<div class="row"><span class="grow">' +
          esc(e.Name) +
          "<small>" +
          esc(e.Address) +
          '</small></span><span class="hostStatus ' +
          (e.Failed ? "failed" : "ok") +
          '">' +
          (e.Failed ? t("Scan failed") : e.Count + " " + t("Containers")) +
          "</span></div>",
      )
      .join("") +
    (h.Expires
      ? "<small>" +
        t("Client certificate expires") +
        " · " +
        hostDate(h.Expires) +
        "</small>"
      : "") +
    '<div class="row">' +
    btn("Scan now", "outline runScan") +
    (h.File
      ? "<small>" + t("File managed") + "</small>"
      : btn("Edit", "changeHost")) +
    "</div></article>"
  );
}

async function hostsPanel(note = "") {
  modal(
    "Docker hosts",
    '<div class="row">' +
      btn("Back", "backSettings") +
      btn("Arcane Manager", "outline addArcane") +
      btn("Add host", "action addHost") +
      "</div>" +
      (window.demo
        ? "<small>" +
          t("Simulated hosts only. Use fictional addresses.") +
          "</small>"
        : "") +
      '<p class="hostNote" role="status">' +
      esc(note || t("Checking…")) +
      '</p><div class="hostList"></div>',
    null,
    true,
  );
  const list = $(".hostList"),
    hint = $(".hostNote");
  $(".backSettings").onclick = settings;
  $(".addArcane").onclick = () => hostEditor(null, true);
  $(".addHost").onclick = () => hostEditor();
  try {
    const hosts = await (await request("hosts")).json();
    if (!list.isConnected || !dialog.open) return;
    hint.textContent = note;
    list.innerHTML = hosts.length
      ? '<div class="row">' +
        btn("Scan all", "outline runAll") +
        btn("Refresh", "refreshHosts") +
        "</div>" +
        hosts.map(hostCard).join("")
      : '<div class="box"><strong>' +
        t("No hosts configured") +
        "</strong><p>" +
        t("Add your first Docker host to discover services.") +
        "</p></div>";
    async function scan(targets) {
      const buttons = form.querySelectorAll("button:not(.end)");
      buttons.forEach((b) => (b.disabled = true));
      let result = "";
      try {
        for (const h of targets) {
          hint.textContent = t("Scanning…") + " " + h.Name;
          const status = await (
            await request("hosts/scan", { Name: h.Name, Version: h.Version })
          ).json();
          if (status.Failed) result += h.Name + " · " + t("Scan failed") + " ";
        }
      } catch (err) {
        result += hostError(err);
      } finally {
        buttons.forEach((b) => (b.disabled = false));
        if (list.isConnected && dialog.open) {
          await load();
          hostsPanel(result);
        }
      }
    }
    if (hosts.length) {
      $(".runAll").onclick = () => scan(hosts);
      $(".refreshHosts").onclick = () => hostsPanel();
    }
    list.querySelectorAll(".hostCard").forEach((el, i) => {
      const h = hosts[i];
      el.querySelector(".runScan").onclick = () => scan([h]);
      if (!h.File)
        el.querySelector(".changeHost").onclick = () => hostEditor(h);
    });
  } catch (err) {
    hint.textContent = hostError(err);
  }
}
const localProxy = "http://socket-proxy:2375";
const localSocket = "unix:///var/run/docker.sock";
function connectionMode(endpoint) {
  if (!endpoint || endpoint === localProxy) return "local";
  if (endpoint === localSocket) return "socket";
  return endpoint.startsWith("https://") ? "tls" : "remote";
}
function hostEditor(h, arcane = h?.Kind === "arcane") {
  const methods = [
    [
      "local",
      "Tecnativa · Local",
      "Use the bundled discovery profile. No port or credentials needed.",
    ],
    [
      "remote",
      "Tecnativa · Remote",
      "Enter the Docker host IP or hostname. Only use a VPN or restricted network. No login or encryption on port 2375.",
    ],
    [
      "socket",
      "Docker socket · Local",
      "Requires the socket mount. This gives Ember full control of the Docker host.",
    ],
    [
      "tls",
      "Docker API · mTLS",
      "For a Docker daemon already configured with client certificates.",
    ],
  ];
  const initial = arcane ? "arcane" : connectionMode(h?.Endpoint);
  const files = [
    ["CA", "CA certificate"],
    ["Cert", "Client certificate"],
    ["Key", "Client key"],
  ];
  const secure = window.isSecureContext;
  const selector =
    "<label>" +
    t("Scan interval") +
    '<select name="Minutes">' +
    intervals
      .map(
        (m) =>
          '<option value="' +
          m +
          '" ' +
          (m === (h?.Minutes ?? 5) ? "selected" : "") +
          ">" +
          (m ? m + " min" : t("Manual only")) +
          "</option>",
      )
      .join("") +
    "</select></label>";
  const upload = window.demo
    ? "<small>" + t("Credentials are simulated in this demo.") + "</small>"
    : !secure
      ? "<small>" +
        t("Use HTTPS or localhost to upload certificates.") +
        "</small>"
      : '<div class="fields">' +
        files
          .map(
            ([key, label]) =>
              "<label>" +
              t(label) +
              '<input type="file" name="' +
              key +
              '" accept=".pem,.crt,.key"></label>',
          )
          .join("") +
        "</div><small>" +
        t(
          initial === "tls"
            ? "Leave all three fields empty to keep the current certificates."
            : "Select the three PEM files from the client directory.",
        ) +
        "</small>";
  const server =
    initial === "remote" || initial === "tls" ? new URL(h.Endpoint) : null;
  const address = window.demo
    ? "node.example.org"
    : location.hostname.replace(/^\[|\]$/g, "");
  modal(
    arcane ? "Arcane Manager" : h ? "Edit host" : "Add host",
    (arcane
      ? '<div class="fields">' +
        input("Name", h?.Name || "Arcane", "text", true) +
        input(
          "Manager URL",
          h?.Endpoint || (window.demo ? "https://arcane.example.org" : ""),
          "url",
          true,
        ) +
        (window.demo
          ? "<small>" +
            t("Credentials are simulated in this demo.") +
            "</small>"
          : "<label>" +
            t("API key") +
            '<input type="password" name="APIKey" autocomplete="new-password" ' +
            (h ? "" : "required") +
            "></label><small>" +
            (h ? t("Leave blank to keep the key for this URL.") + " " : "") +
            t(
              "Use a key with container list access. HTTP sends the key unencrypted.",
            ) +
            "</small>") +
        selector +
        "<small>" +
        t("Test to check host addresses. Override only if needed.") +
        '</small></div><div class="fields agents"></div>'
      : '<div class="fields"><label>' +
        t("Connection") +
        '<select name="Mode">' +
        methods
          .map(
            ([key, label]) =>
              '<option value="' +
              key +
              '" ' +
              (key === initial ? "selected" : "") +
              ">" +
              t(label) +
              "</option>",
          )
          .join("") +
        '</select></label><small class="modeHint"></small>' +
        input("Name", h?.Name || "Docker", "text", true) +
        input("Service address", h?.Address || address, "text", true) +
        '</div><details class="hostAdvanced"><summary>' +
        t("Advanced") +
        '</summary><div class="fields">' +
        selector +
        input(
          "Proxy endpoint",
          server &&
            (server.hostname.replace(/^\[|\]$/g, "") !== h.Address ||
              server.port !== (initial === "tls" ? "2376" : "2375"))
            ? server.host
            : "",
        ) +
        '</div></details><div class="box credentials"><strong>mTLS</strong>' +
        upload +
        "</div>") +
      '<div class="row">' +
      btn("Test connection", "outline testHost") +
      (h ? btn("Delete", "removeHost") : "") +
      '</div><p role="status" class="hostNote"></p>',
    () => send("save"),
  );
  const f = form.elements,
    feedback = $(".hostNote"),
    endpoint = f["Proxy endpoint"],
    host = f["Service address"];
  f.Name.readOnly = !!h;
  f.Name.placeholder = "node-a";
  let overrides = { ...h?.Overrides };
  let agentEndpoint = h?.Endpoint;
  function showAgents(rows) {
    $(".agents").innerHTML = (rows || [])
      .map(
        (e) =>
          "<label>" +
          esc(e.Name) +
          " · " +
          (e.Failed ? t("Scan failed") : e.Count + " " + t("Containers")) +
          '<input data-agent="' +
          esc(e.ID) +
          '" value="' +
          esc(overrides[e.ID] || "") +
          '" placeholder="' +
          esc(e.Address || t("Service address")) +
          '"></label>',
      )
      .join("");
  }
  if (arcane) {
    f["Manager URL"].placeholder = "https://arcane.example.org";
    showAgents(h?.Environments);
  } else {
    host.placeholder = "192.0.2.11";
    function showMode() {
      const mode = f.Mode.value;
      $(".modeHint").textContent = t(methods.find((x) => x[0] === mode)[2]);
      $(".credentials").hidden = mode !== "tls";
      endpoint.parentElement.hidden = mode === "local" || mode === "socket";
      endpoint.placeholder =
        mode === "tls" ? "server.example.org:2376" : "server.example.org:2375";
      feedback.textContent = "";
    }
    f.Mode.onchange = () => {
      endpoint.value = f.Mode.value === initial && server ? server.host : "";
      if (!h) {
        const remote = ["remote", "tls"].includes(f.Mode.value);
        if (remote && host.value === address) host.value = "";
        if (!remote && !host.value) host.value = address;
        if (remote && f.Name.value === "Docker") f.Name.value = "";
        if (!remote && !f.Name.value) f.Name.value = "Docker";
      }
      showMode();
    };
    showMode();
  }
  $(".bottom button").onclick = () => hostsPanel();
  $(".testHost").onclick = () => send("test");
  if (h)
    $(".removeHost").onclick = async () => {
      if (
        await message(
          h.Name +
            " · " +
            t("Remove host? Discovered services and placements will be kept."),
          "Delete",
        )
      )
        send("delete");
    };
  async function send(action) {
    if (form.inert) return;
    const mode = initial === "arcane" ? "arcane" : f.Mode.value,
      tls = mode === "tls";
    const body = {
      Name: f.Name.value.trim(),
      Version: h?.Version || "",
      Address: host?.value.trim() || "",
      Minutes: Number(f.Minutes.value),
    };
    form.inert = true;
    feedback.textContent = t("Checking…");
    try {
      if (action !== "delete") {
        if (
          !body.Name ||
          (!arcane && !body.Address) ||
          !/^[a-zA-Z0-9][a-zA-Z0-9._ -]*$/.test(body.Name)
        )
          throw Error("400");
        if (arcane) {
          body.Kind = "arcane";
          body.Endpoint = f["Manager URL"].value.trim().replace(/\/+$/, "");
          let u;
          try {
            u = new URL(body.Endpoint);
          } catch {
            throw Error("400");
          }
          if (
            !["https:", "http:"].includes(u.protocol) ||
            u.username ||
            u.password ||
            u.search ||
            u.hash
          )
            throw Error("400");
          if (!window.demo) {
            body.APIKey = f.APIKey.value.trim();
            if (!body.APIKey && body.Endpoint !== h?.Endpoint)
              throw Error("400");
          }
          if (agentEndpoint && body.Endpoint !== agentEndpoint) overrides = {};
          else
            for (const el of form.querySelectorAll("[data-agent]")) {
              if (el.value.trim())
                overrides[el.dataset.agent] = el.value.trim();
              else delete overrides[el.dataset.agent];
            }
          body.Overrides = overrides;
        } else if (mode === "local") body.Endpoint = localProxy;
        else if (mode === "socket") body.Endpoint = localSocket;
        else {
          const target =
            endpoint.value.trim() ||
            (body.Address.includes(":")
              ? "[" + body.Address + "]"
              : body.Address);
          const scheme = tls ? "https:" : "http:";
          let url;
          try {
            url = new URL(
              target.includes("://") ? target : scheme + "//" + target,
            );
          } catch {
            throw Error("400");
          }
          if (
            url.protocol !== scheme ||
            url.username ||
            url.password ||
            url.pathname !== "/" ||
            url.search ||
            url.hash
          )
            throw Error("400");
          if (!url.port) url.port = tls ? "2376" : "2375";
          body.Endpoint = url.origin;
        }
        if (tls && !window.demo) {
          if (!secure && initial !== "tls") throw Error("426");
          if (secure) {
            const selected = files
              .map(([key]) => [key, f[key].files[0]])
              .filter(([, file]) => file);
            if ((selected.length || initial !== "tls") && selected.length !== 3)
              throw Error("400");
            for (const [key, file] of selected) {
              if (file.size > 65536 || !file.size) throw Error("400");
              body[key] = await file.text();
            }
          }
        }
      }
      const response = await request("hosts/" + action, body);
      if (!feedback.isConnected || !dialog.open) return;
      if (action === "test") {
        const status = await response.json();
        if (arcane) {
          agentEndpoint = body.Endpoint;
          showAgents(status.Environments);
        }
        feedback.textContent =
          t(
            status.Failed
              ? "No accessible hosts"
              : status.Environments?.some((e) => e.Failed)
                ? "Some hosts unavailable"
                : "Connection successful",
          ) +
          " · " +
          status.Count +
          " " +
          t("Containers");
      } else
        hostsPanel(
          action === "save"
            ? t("Saved. Scan now to update the inventory.")
            : "",
        );
    } catch (err) {
      feedback.textContent =
        arcane && ["400", "502"].includes(err.message)
          ? t("Check the manager URL, API key and permissions.")
          : hostError(err);
    } finally {
      form.inert = false;
    }
  }
}
