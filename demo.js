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
  "NGINX",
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
    Icon: "simple/" + slug,
    URL: "https://" + slug + ".example.org",
    Description: "",
    Ignored: false,
  };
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
window.demo = {
  request(path, body) {
    if (path === "logout") localStorage.removeItem("ember.sample");
    if (path === "state" && body)
      localStorage.setItem("ember.sample", JSON.stringify(body));
    return new Response(
      localStorage.getItem("ember.sample") || JSON.stringify(sample),
    );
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
      if (e.target.closest("a")) e.preventDefault();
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
    sessionStorage.removeItem("view");
    location.reload();
  };
  document.querySelector(".logo small").replaceWith(reset);
});
