// The dashboard state never contains Docker credentials.
Object.assign(de, {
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
  "Add a Docker proxy to discover services.":
    "Füge einen Docker-Proxy hinzu, um Dienste zu erkennen.",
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
  "Check the name, address, HTTPS endpoint and all three certificate files.":
    "Name, Adresse, HTTPS-Endpunkt und alle drei Zertifikatsdateien prüfen.",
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
      400: "Check the name, address, HTTPS endpoint and all three certificate files.",
      403: "Session expired. Sign in again.",
      409: "Duplicate or changed host. Refresh the host list.",
      423: "A scan is running. Please retry shortly.",
      500: "Check hosts.json for duplicate names or invalid entries.",
      426: "Use HTTPS or localhost to upload certificates.",
    }[err.message] || "Connection failed",
  );

function hostCard(h) {
  const status = h.Failed
    ? "Scan failed"
    : h.Success
      ? "Connected"
      : "Never scanned";
  const last = h.Success ? hostDate(h.Success) : "—";
  return (
    '<article class="box hostCard"><div class="row"><strong>' +
    esc(h.Name) +
    '</strong><span class="hostStatus ' +
    (h.Failed ? "failed" : h.Success ? "ok" : "") +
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
        t("Add a Docker proxy to discover services.") +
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
function hostEditor(h) {
  const files = [
    ["CA", "CA certificate", "ca.crt"],
    ["Cert", "Client certificate", "client.crt"],
    ["Key", "Client key", "client.key"],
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
            ([key, label, example]) =>
              "<label>" +
              t(label) +
              " · " +
              example +
              '<input type="file" name="' +
              key +
              '" accept=".pem,.crt,.key"></label>',
          )
          .join("") +
        "</div><small>" +
        t(
          h
            ? "Leave all three fields empty to keep the current certificates."
            : "Select the three PEM files from the client directory.",
        ) +
        "</small>";
  modal(
    h ? "Edit host" : "Add host",
    '<div class="fields">' +
      input("Name", h?.Name, "text", true) +
      "<small>" +
      t("Use a stable name. It cannot be changed later.") +
      "</small>" +
      input("Proxy endpoint", h?.Endpoint, "url", true) +
      input("Service address", h?.Address, "text", true) +
      selector +
      '</div><div class="box"><strong>mTLS</strong>' +
      upload +
      '</div><div class="row">' +
      btn("Test connection", "outline testHost") +
      (h ? btn("Delete", "removeHost") : "") +
      '</div><p role="status" class="hostNote"></p>',
    () => send("save"),
  );
  const f = form.elements,
    feedback = $(".hostNote");
  f.Name.readOnly = !!h;
  f.Name.placeholder = "node-a";
  f["Proxy endpoint"].placeholder = "https://192.0.2.11:2376";
  f["Service address"].placeholder = "192.0.2.11";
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
    const body = {
      Name: f.Name.value.trim(),
      Version: h?.Version || "",
      Endpoint: f["Proxy endpoint"].value.trim(),
      Address: f["Service address"].value.trim(),
      Minutes: Number(f.Minutes.value),
    };
    form.inert = true;
    feedback.textContent = t("Checking…");
    try {
      if (action !== "delete") {
        if (!window.demo && !secure && !h) throw Error("426");
        if (
          !body.Name ||
          !body.Address ||
          !body.Endpoint.startsWith("https://") ||
          !validURL(body.Endpoint)
        )
          throw Error("400");
        if (!window.demo && secure) {
          const selected = files
            .map(([key]) => [key, f[key].files[0]])
            .filter(([, file]) => file);
          if ((selected.length || !h) && selected.length !== 3)
            throw Error("400");
          for (const [key, file] of selected) {
            if (file.size > 65536 || !file.size) throw Error("400");
            body[key] = await file.text();
          }
        }
      }
      const response = await request("hosts/" + action, body);
      if (!feedback.isConnected || !dialog.open) return;
      if (action === "test") {
        const status = await response.json();
        feedback.textContent =
          t("Connection successful") +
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
      feedback.textContent = hostError(err);
    } finally {
      form.inert = false;
    }
  }
}
