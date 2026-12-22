// Standalone GitHub Pages fixture. No backend requests or live credentials.
const examples = [
  "Proxmox",
  "Portainer",
  "Docker",
  "Grafana",
  "Netdata",
  "Uptime Kuma",
  "Nextcloud",
  "Immich",
  "Paperless-ngx",
  "Jellyfin",
  "Plex",
  "Home Assistant",
  "ESPHome",
  "Zigbee2MQTT",
  "Pi-hole",
  "WireGuard",
  "Traefik",
  "Gitea",
  "Vaultwarden",
  "Syncthing",
];
const machines = ["NUC", "NAS", "Raspberry Pi", "Gateway"];
const services = examples.map((Name, i) => {
  const slug = Name.toLowerCase().replace(/[^a-z0-9]/g, "");
  return {
    ID: String(i),
    Name,
    Host: machines[
      [0, 0, 0, 0, 0, 2, 1, 1, 1, 1, 1, 2, 2, 2, 3, 3, 3, 0, 0, 1][i]
    ],
    Icon: "simple/" + (slug === "traefik" ? "traefikproxy" : slug),
    URL: "https://" + slug + ".example.org",
    Description: "",
    Ignored: false,
  };
});
services.push({
  ID: "lab",
  Name: "Home Assistant Lab",
  Host: "Lab",
  HostIP: "192.0.2.44",
  URL: "http://192.0.2.44:8123",
  Icon: "",
  Description: "",
  Source: "Lab/home-assistant",
});
function layout(Name, labels, groups) {
  return {
    Name,
    Hidden: [],
    Groups: labels.map((n, j) => ({ Name: n, Items: groups[j].map(String) })),
  };
}
const sample = {
  Admin: true,
  Dark: false,
  Compact: false,
  Revision: 0,
  Services: services,
  Views: [
    layout(
      "Applications",
      [
        "System",
        "Monitoring",
        "Files",
        "Media",
        "Smart home",
        "Network",
        "Development",
        "Security",
      ],
      [
        [0, 1, 2],
        [3, 4],
        [6, 8],
        [9, 10],
        [11, 12, 13],
        [14, 15, 16],
        [17],
        [18],
      ],
    ),
    layout("Hosts", machines, [
      [0, 1, 2, 3, 4, 17, 18],
      [6, 7, 9, 10],
      [5, 11, 12, 13],
      [14, 15, 16],
    ]),
  ],
};
// Both addresses are shared across views.
services[0].ExtraURL = services[0].URL;
services[0].URL = "https://192.0.2.11:8006";
window.demo = {
  request(path, body) {
    if (path.startsWith("hosts")) return simulateHosts(path, body);
    if (path === "logout") localStorage.removeItem("ember.hosts");

    if (path === "logout") localStorage.removeItem("ember.sample");
    if (path === "state" && body)
      localStorage.setItem("ember.sample", JSON.stringify(body));
    const state = JSON.parse(localStorage.getItem("ember.sample")) || sample;
    for (const view of state.Views)
      for (const group of view.Groups) group.Items = group.Items.filter(Boolean);
    return new Response(JSON.stringify(state));
  },
  image(icon) {
    if (!/^(simple|selfhst|mdi)\/[a-zA-Z0-9._-]+$/.test(icon)) return "";
    const [source, slug] = icon.split("/");
    const cdn =
      source === "mdi"
        ? "npm/@mdi/svg@7.4.47/svg/"
        : source === "simple"
          ? "npm/simple-icons@16.0.0/icons/"
          : "gh/selfhst/icons@main/svg/";
    return (
      '<img alt="" class="' +
      source +
      '" src="https://cdn.jsdelivr.net/' +
      cdn +
      slug +
      '.svg">'
    );
  },
};
document.addEventListener("DOMContentLoaded", () => {
  document
    .querySelector(".logo")
    .insertAdjacentHTML("beforeend", "<small>DEMO</small>");
  document.addEventListener(
    "click",
    (e) => {
      if (e.target.closest("a:not(.releaseLink)")) e.preventDefault();
    },
    true,
  );
});
document.addEventListener("DOMContentLoaded", () => {
  const reset = document.createElement("button");
  reset.type = "button";
  reset.className = "outline";
  reset.title = localStorage.lang === "de" ? "Demo zurücksetzen" : "Reset demo";
  reset.textContent = "DEMO ↻";
  reset.ariaLabel = reset.title;
  reset.onclick = () => {
    localStorage.removeItem("ember.sample");
    localStorage.removeItem("ember.hosts");
    sessionStorage.removeItem("view");
    location.reload();
  };
  document.querySelector(".logo small").replaceWith(reset);
});

// No network access or credential fields in the static host manager.
function simulateHosts(path, body) {
  const now = Math.floor(Date.now() / 1000);
  const hosts =
    JSON.parse(localStorage.getItem("ember.hosts") || "null") ??
    machines.slice(0, 2).map((Name, i) => ({
      Name,
      Endpoint: "http://node-" + (i + 1) + ".example.org:2375",
      Address: "192.0.2." + (11 + i),
      Minutes: 5,
      Count: services.filter((d) => d.Host === Name).length,
      Success: now - 120,
      Version: String(i + 1),
    }));
  if (path === "hosts") {
    localStorage.setItem("ember.hosts", JSON.stringify(hosts));
    return Response.json(hosts);
  }
  const { Name, Address, Endpoint, Minutes, Version } = body;
  const i = hosts.findIndex((h) => h.Name === Name);
  if (i >= 0 && hosts[i].Version !== Version) throw Error("409");
  const source = path === "hosts/scan" ? hosts[i] : body;
  const Environments =
    source.Kind === "arcane"
      ? ["Atlas", "Cedar"].map((Name, i) => ({
          Name,
          ID: String(i),
          Address: source.Overrides?.[i] || "192.0.2." + (i + 11),
          Count: 3 + i,
        }))
      : undefined;
  const Count = Environments ? 7 : (hosts[i]?.Count ?? 3);
  if (path === "hosts/test") return Response.json({ Count, Environments });
  if (path === "hosts/scan")
    Object.assign(hosts[i], { Count, Environments, Success: now });
  if (path === "hosts/delete") hosts.splice(i, 1);
  if (path === "hosts/save") {
    const entry = {
      Name,
      Address,
      Endpoint,
      Minutes,
      Kind: body.Kind,
      Overrides: body.Overrides,
      Version: String(Date.now()),
    };
    if (i < 0) hosts.push(entry);
    else Object.assign(hosts[i], entry);
  }
  localStorage.setItem("ember.hosts", JSON.stringify(hosts));
  return Response.json({ Count, Environments, Success: now });
}
