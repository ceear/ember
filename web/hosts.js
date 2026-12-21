// The dashboard state never contains Docker credentials.
function validHostIP(raw) {
  const s = (raw || "").trim();
  if (/^([0-9]{1,3}\.){3}[0-9]{1,3}$/.test(s)) {
    return (
      s.split(".").every((n) => String(Number(n)) === n && Number(n) < 256) &&
      !s.startsWith("127.") &&
      s !== "0.0.0.0"
    );
  }
  if (!s.includes(":") || !/^[a-f0-9:.]+$/i.test(s)) return false;
  try {
    return !["[::]", "[::1]"].includes(new URL("http://[" + s + "]").hostname);
  } catch {
    return false;
  }
}
Object.assign(de, {
  "Review connection": "Verbindung prüfen",
  "Set host IP": "Host-IP eintragen",
  "Enter a Docker host IP, not a hostname.":
    "Bitte die IP-Adresse des Docker-Hosts eingeben.",
  "Test to list hosts. Enter each missing LAN IP, then save and scan.":
    "Verbindung testen, fehlende LAN-IPs ergänzen, speichern und scannen.",
  "Manager URL": "Manager-URL",
  "API key": "API-Schlüssel",
  "Use a key with container list access. HTTP sends the key unencrypted.":
    "Einen Schlüssel mit Leserechten für Container verwenden. HTTP überträgt den Schlüssel unverschlüsselt.",
  "Leave blank to keep the key for this URL.":
    "Leer lassen, um den Schlüssel für diese URL zu behalten.",

  "Some hosts unavailable": "Einige Hosts nicht erreichbar",
  "No accessible hosts": "Keine zugänglichen Hosts",
  "Check the manager URL, API key and permissions.":
    "Manager-URL, API-Schlüssel und Berechtigungen prüfen.",
  Connection: "Verbindung",
  Advanced: "Erweitert",
  "Add connection": "Verbindung hinzufügen",
  "Edit connection": "Verbindung bearbeiten",
  "Endpoint URL": "Endpunkt-URL",
  "Docker socket (local)": "Docker-Socket (lokal)",
  "Discover all hosts through one manager":
    "Alle Hosts über einen Manager erkennen",
  "Connect to Tecnativa or a Docker daemon":
    "Mit Tecnativa oder einem Docker-Daemon verbinden",
  "Use the mounted Docker socket": "Eingebundenen Docker-Socket verwenden",
  "Client certificates (optional)": "Client-Zertifikate (optional)",
  "HTTP is unencrypted. Use a restricted proxy such as Tecnativa.":
    "HTTP ist unverschlüsselt. Verwende einen eingeschränkten Proxy wie Tecnativa.",
  "TLS uses trusted server certificates. For mTLS, add your client credentials below.":
    "TLS verwendet vertrauenswürdige Serverzertifikate. Für mTLS unten die Zugangsdaten ergänzen.",
  "Use the bundled Tecnativa proxy with the discovery profile.":
    "Für den mitgelieferten Tecnativa-Proxy das Profil discovery verwenden.",
  "No connections yet": "Noch keine Verbindungen",
  "Add a connection to discover services.":
    "Füge eine Verbindung hinzu, um Dienste zu erkennen.",
  "Requires the socket mount. This gives Ember full control of the Docker host.":
    "Erfordert den eingebundenen Socket. Ember erhält volle Kontrolle über den Docker-Host.",
  "Scan now": "Jetzt scannen",
  "Scan all": "Alle scannen",
  "Scan failed": "Scan fehlgeschlagen",
  "Last success": "Zuletzt erfolgreich",
  "Never scanned": "Noch kein Scan",
  "Test connection": "Verbindung testen",
  "Connection successful": "Verbindung erfolgreich",
  "Service address": "Dienstadresse",

  "Scan interval": "Scanintervall",
  "Manual only": "Nur manuell",
  "Client certificate": "Client-Zertifikat",
  "Client key": "Client-Schlüssel",
  "CA certificate": "CA-Zertifikat",
  "Simulated hosts only. Use fictional addresses.":
    "Nur Simulation. Bitte fiktive Adressen verwenden.",
  "File managed": "Dateikonfiguration",
  Containers: "Container",
  Connected: "Verbunden",
  "Remove connection?": "Verbindung entfernen?",
  "Discovered services and placements will be kept.":
    "Erkannte Dienste und Platzierungen bleiben erhalten.",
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
  const status = h.Setup ? "Review connection" : h.Failed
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
    (h.Setup || h.Failed || partial ? "failed" : h.Success ? "ok" : "") +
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
          esc(validHostIP(e.Address) ? e.Address : t("Set host IP")) +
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
    (h.Setup ? "" : btn("Scan now", "outline runScan")) +
    (h.File
      ? "<small>" + t("File managed") + "</small>"
      : btn("Edit", "changeHost")) +
    "</div></article>"
  );
}

async function hostsPanel(note = "") {
  settingsPage(
    "docker",
    '<div class="row">' +
      btn("Add connection", "action addHost") +
      "</div>" +
      (window.demo
        ? "<small>" +
          t("Simulated hosts only. Use fictional addresses.") +
          "</small>"
        : "") +
      '<p class="hostNote" role="status">' +
      esc(note || t("Checking…")) +
      '</p><div class="hostList"></div>',
  );
  const list = $(".hostList"),
    hint = $(".hostNote");
  $(".addHost").onclick = addConnection;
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
        t("No connections yet") +
        "</strong><p>" +
        t("Add a connection to discover services.") +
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
      $(".runAll").disabled = hosts.every(h => h.Setup);
      $(".runAll").onclick = () => scan(hosts.filter(h => !h.Setup));
      $(".refreshHosts").onclick = () => hostsPanel();
    }
    list.querySelectorAll(".hostCard").forEach((el, i) => {
      const h = hosts[i];
      if (!h.Setup) el.querySelector(".runScan").onclick = () => scan([h]);
      if (!h.File)
        el.querySelector(".changeHost").onclick = () => hostEditor(h);
    });
  } catch (err) {
    hint.textContent = hostError(err);
  }
}
const localProxy = "http://socket-proxy:2375";
const localSocket = "unix:///var/run/docker.sock";
function addConnection() {
  settingsPage(
    "docker",
    '<div class="sourceList box">' +
      settingsLink(
        "addArcane",
        "arcane",
        "Arcane Manager",
        "Discover all hosts through one manager",
      ) +
      settingsLink(
        "addApi",
        "docker",
        "Docker API",
        "Connect to Tecnativa or a Docker daemon",
      ) +
      settingsLink(
        "addSocket",
        "socket",
        "Docker socket (local)",
        "Use the mounted Docker socket",
      ) +
      "</div>",
    { title: "Add connection", back: () => hostsPanel() },
  );
  $(".addArcane").onclick = () => hostEditor(null, "arcane");
  $(".addApi").onclick = () => hostEditor(null, "api");
  $(".addSocket").onclick = () => hostEditor(null, "socket");
}
function hostEditor(
  h,
  mode = h?.Kind === "arcane"
    ? "arcane"
    : h?.Endpoint === localSocket
      ? "socket"
      : "api",
) {
  const arcane = mode === "arcane",
    api = mode === "api";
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
          h?.MutualTLS && !h.Setup
            ? "Leave all three fields empty to keep the current certificates."
            : "Select the three PEM files from the client directory.",
        ) +
        "</small>";
  const browserIP = location.hostname.replace(/^\[|\]$/g, "");
  const address = window.demo
    ? "192.0.2.11"
    : validHostIP(browserIP)
      ? browserIP
      : "";
  const title = arcane
    ? "Arcane Manager"
    : api
      ? "Docker API"
      : "Docker socket (local)";
  settingsPage(
    "docker",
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
            (h && !h.Setup ? "" : "required") +
            "></label><small>" +
            (h && !h.Setup ? t("Leave blank to keep the key for this URL.") + " " : "") +
            t(
              "Use a key with container list access. HTTP sends the key unencrypted.",
            ) +
            "</small>") +
        selector +
        "<small>" +
        t(
          "Test to list hosts. Enter each missing LAN IP, then save and scan.",
        ) +
        '</small></div><div class="fields agents"></div>'
      : '<div class="fields">' +
        input("Name", h?.Name || "Docker", "text", true) +
        (api
          ? input("Endpoint URL", h?.Endpoint || localProxy, "url", true)
          : "") +
        '<small class="modeHint"></small>' +
        input(
          "Docker host IP",
          h ? (validHostIP(h.Address) ? h.Address : "") : address,
          "text",
          true,
        ) +
        selector +
        "</div>" +
        (api
          ? '<details class="box credentials"><summary>' +
            t(h?.MutualTLS ? "mTLS" : "Client certificates (optional)") +
            "</summary>" +
            upload +
            "</details>"
          : "")) +
      '<div class="row">' +
      btn("Test connection", "outline testHost") +
      (h ? btn("Delete", "removeHost") : "") +
      '</div><p role="status" class="hostNote"></p>',
    {
      title,
      parent: h ? "Docker connections" : "Add connection",
      back: h ? () => hostsPanel() : addConnection,
      submit: () => send("save"),
    },
  );
  const f = form.elements,
    feedback = $(".hostNote"),
    endpoint = f["Endpoint URL"],
    host = f["Docker host IP"];
  f.Name.readOnly = !!h;
  let overrides = Object.fromEntries(
    Object.entries(h?.Overrides || {}).filter(([, ip]) => validHostIP(ip)),
  );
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
          esc(validHostIP(e.Address) ? e.Address : t("Docker host IP")) +
          '"></label>',
      )
      .join("");
  }
  if (arcane) {
    showAgents(h?.Environments);
  } else {
    if (!api)
      $(".modeHint").textContent = t(
        "Requires the socket mount. This gives Ember full control of the Docker host.",
      );
    else {
      let suggested = address;
      function endpointChanged() {
        const value = endpoint.value.trim();
        const tls = /^https:/i.test(value);
        $(".credentials").hidden = !tls;
        $(".modeHint").textContent = t(
          value === localProxy
            ? "Use the bundled Tecnativa proxy with the discovery profile."
            : tls
              ? "TLS uses trusted server certificates. For mTLS, add your client credentials below."
              : "HTTP is unencrypted. Use a restricted proxy such as Tecnativa.",
        );
        feedback.textContent = "";
        if (!h && (host.value === suggested || !host.value)) {
          try {
            suggested =
              value === localProxy
                ? address
                : new URL(value).hostname.replace(/^\[|\]$/g, "");
            if (!validHostIP(suggested)) suggested = "";
            host.value = suggested;
          } catch {}
        }
      }
      endpoint.oninput = endpointChanged;
      endpointChanged();
    }
  }
  $(".bottom button").onclick = () => hostsPanel();
  $(".testHost").onclick = () => send("test");
  if (h)
    $(".removeHost").onclick = async () => {
      if (
        await message(
          t("Remove connection?"),
          "Delete",
          h.Name + " · " + t("Discovered services and placements will be kept."),
        )
      )
        send("delete");
    };
  async function send(action) {
    if (form.inert) return;
    const tls = api && /^https:/i.test(endpoint.value.trim());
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
        if (!arcane && !validHostIP(body.Address)) throw Error("ip");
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
            if (!body.APIKey && (h?.Setup || body.Endpoint !== h?.Endpoint))
              throw Error("400");
          }
          if (agentEndpoint && body.Endpoint !== agentEndpoint) overrides = {};
          else
            for (const el of form.querySelectorAll("[data-agent]")) {
              if (el.value.trim() && !validHostIP(el.value)) throw Error("ip");
              if (el.value.trim())
                overrides[el.dataset.agent] = el.value.trim();
              else delete overrides[el.dataset.agent];
            }
          body.Overrides = overrides;
        } else if (!api) body.Endpoint = localSocket;
        else {
          let url;
          try {
            url = new URL(endpoint.value.trim());
          } catch {
            throw Error("400");
          }
          if (
            !["http:", "https:"].includes(url.protocol) ||
            url.username ||
            url.password ||
            url.pathname !== "/" ||
            url.search ||
            url.hash
          )
            throw Error("400");

          body.Endpoint = url.origin;
        }
        if (tls && !window.demo) {
          if (!secure && h?.MutualTLS && h.Endpoint !== body.Endpoint)
            throw Error("426");
          if (secure) {
            const selected = files
              .map(([key]) => [key, f[key].files[0]])
              .filter(([, file]) => file);
            if (
              (selected.length ||
                (h?.MutualTLS && (h.Setup || h.Endpoint !== body.Endpoint))) &&
              selected.length !== 3
            )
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
        err.message === "ip"
          ? t("Enter a Docker host IP, not a hostname.")
          : arcane && ["400", "502"].includes(err.message)
            ? t("Check the manager URL, API key and permissions.")
            : hostError(err);
    } finally {
      form.inert = false;
    }
  }
}
