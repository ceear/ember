# Ember

A small, self-hosted dashboard built with Go, SQLite and vanilla JavaScript.
English is the default. Choose German in Settings. Light and dark themes
and compact and regular layouts are available.

## Local development

Run `./scripts/dev.sh` and open http://127.0.0.1:8099. Use
`./scripts/dev.sh password` to display the local password and
`./scripts/dev.sh stop` to stop the stack without deleting data.

Use the local build to test changes that have not yet been released.

### Migrating from Satama

Stop the old stack before copying its entire data directory to a new,
empty location. In the copy, rename `satama.db` to `ember.db` and
rename any matching SQLite sidecars with the same suffixes. Keep the
original data until you have verified the new installation. Use the new
Compose file, change the environment prefix from `SATAMA_` to `EMBER_`,
and point `EMBER_DATA` at the copy. Sign in again after switching.
Existing `.satama` backups and `satama.url` labels remain readable.
New exports use `.ember` and `ember.url` takes precedence.

## Run

Use the prebuilt Linux image for AMD64 or ARM64 with Docker Compose v2.
Download [compose.yaml](https://raw.githubusercontent.com/ceear/ember/main/compose.yaml)
into a directory named `ember` or paste the following minimal stack into
Arcane. The downloadable file also includes the optional Tecnativa profile.

```yaml
services:
  ember:
    image: ${EMBER_IMAGE:-ghcr.io/ceear/ember}:${EMBER_VERSION:-latest}
    environment:
      EMBER_PASSWORD: ${EMBER_PASSWORD:?Set a strong administrator password}
    ports:
      - "8080:8080"
    volumes:
      - ${EMBER_DATA:-ember-data}:/data
    restart: unless-stopped

volumes:
  ember-data:
```

Set `EMBER_PASSWORD` in your stack environment or create a local `.env`
file next to `compose.yaml`. Choose your own password of at least 12 characters.

```dotenv
EMBER_PASSWORD=replace-with-a-long-random-secret
```

```sh
docker compose up -d
```

Open http://localhost:8080 and select **Sign in**. Keep the port on a
trusted network. Public viewers can see placed services and their links.
Use HTTPS for login where available. To discover services via Arcane,
follow [Docker discovery](#docker-discovery). No socket mount is required.

By default, editing requires sign-in. An administrator can set **Settings
→ General → Sign-in to edit** to **Optional** on a trusted network.
Anyone with access can then see the full service inventory and change the
dashboard. To restore **Required**, sign in from Settings. Managing
connections, triggering scans and changing editing access still require
an administrator session.

## Store data on the Docker host

The [current Compose file](compose.yaml)
uses the named volume `ember-data` by default. To use a host directory, set
`EMBER_DATA=/opt/ember/data` in Arcane's stack environment or your local
`.env`. Use an absolute path on the Docker host that runs Ember. This can be
a different machine from Arcane Manager. Choose local storage that supports
SQLite file locking.

For a **fresh installation** on standard Linux Docker, create the directory
on that machine before deploying. The image runs as UID/GID 65532.

```sh
sudo install -d -m 0700 -o 65532 -g 65532 /opt/ember/data
```

With rootless Docker or user namespace remapping, use the host IDs
mapped to container UID/GID 65532 instead. The directory must be writable
by the container user. Keep it private.

If you use an existing Ember stack with a fixed volume,
replace the old `ember-data:/data` line with
`${EMBER_DATA:-ember-data}:/data` first. You can also use a fixed path
directly in the service:

```yaml
    volumes:
      - /opt/ember/data:/data
```

Mount the entire directory so SQLite can create journal files alongside
the database. The database and shared settings use the same file.

| Location | Contents |
| --- | --- |
| `/data/ember.db` | Services, views, placements, layouts, shared theme and density, connections, credentials and scan status |
| `/data/cache/` | Downloaded icons, recreated on demand |
| `/data/hosts.json` | Optional file-managed connections, read-only in the UI |
| Stack environment | `EMBER_PASSWORD`, image version and mount path |
| Browser | Language, startup and last view, guest appearance preferences |

### Move an existing named volume to a bind mount

An empty directory starts a new dashboard. Migrate before changing the mount.
Run these Bash commands on standard Linux Docker in the existing Compose
project **with the original
volume still configured**. Use a new, empty destination. With Arcane, stop
the existing Ember container and use `docker cp CONTAINER:/data/. ...` with
its actual name or ID in place of `docker compose cp`.

```bash
(
set -eo pipefail
sudo mkdir -p /opt/ember
sudo mkdir -m 0700 /opt/ember/data
docker compose stop ember
docker compose cp ember:/data/. - | sudo tar -x -C /opt/ember/data
sudo test -s /opt/ember/data/ember.db
sudo chown -R 65532:65532 /opt/ember/data
)
```

Now configure the bind mount, then redeploy the stack or run
`docker compose up -d --no-deps ember`. Check the existing views and
connections. Keep the old volume until verified. To revert, restore the
previous mount and redeploy. Changes made after the copy are independent.
Keep any separately mounted configuration and certificates in place.
Protect the database, stack secrets and backups.

## Releases and updates

[Releases](https://github.com/ceear/ember/releases) include versioned images,
checksums and a Compose file. The default `latest` follows stable releases.
To pin a specific version, set `EMBER_VERSION=v0.1.0` in your stack or `.env`.

Open **Settings → Updates** as an administrator. **Check for updates**
contacts the GitHub Releases API from your browser only when clicked.
Review the release notes before upgrading. No automatic restart occurs.

Keep the same Compose project name and the same data mount. Before
updating, back up SQLite in the project directory:

```sh
docker compose stop ember
docker compose cp ember:/data/ember.db "./ember-$(date +%Y%m%d-%H%M%S).db"
docker compose start ember
```

Protect this file. It can contain your Arcane key and client credentials.
Never commit backups. If you pinned a version, change `EMBER_VERSION` first.
In Arcane, pull the image and redeploy the stack. With Compose, run:

```sh
docker compose pull ember
docker compose up -d --no-deps ember
```

If you previously built from source, replace `build: .` with the image line
above before updating. Keep existing override files and volume mounts.
To roll back, set `EMBER_VERSION` to the previous tag and repeat the commands.
If a release changed the database format, restore the matching backup
with Ember stopped and preserve file ownership (UID/GID 65532).
Never use `docker compose down -v` during an update.

### Install from a release archive

If registry access is unavailable, download `SHA256SUMS` and the matching
`ember-v0.1.0-linux-amd64.tar.gz` or `ember-v0.1.0-linux-arm64.tar.gz`
from the same release. In the download directory, run (AMD64 example):

```sh
sha256sum --ignore-missing -c SHA256SUMS
docker load -i ember-v0.1.0-linux-amd64.tar.gz
```

Set `EMBER_IMAGE=ember` and `EMBER_VERSION=v0.1.0` in `.env`, then run
`docker compose up -d --pull never ember`. For offline updates, load the
new archive, change the version and run the same command again.

### Local development on macOS

Start Docker Desktop or another Compose-compatible Docker runtime.
In your Git checkout, run:

```sh
./scripts/dev.sh
./scripts/dev.sh password
```

Open http://127.0.0.1:8099 and sign in with the generated local password.
The development stack uses an independent SQLite volume. The password
stays under the Git metadata directory, outside the build context.

Reload the browser after editing files under `web/`. For Go changes,
repeat `./scripts/dev.sh`. Use `./scripts/dev.sh logs` for logs and
`./scripts/dev.sh stop` to stop without deleting data. Do not mount
production data. Configure Arcane with a separate read-only key in
Settings if the manager is reachable from the Mac's Docker network.

### Build from source

Clone this repository and run `docker build -t ember:dev .` followed by
`EMBER_IMAGE=ember EMBER_VERSION=dev docker compose up -d --pull never ember`.
For local development, set EMBER_PASSWORD in the environment and run
`go test ./...` and `go run .` with Go 1.25.5+, CGO and a C compiler.
EMBER_ADDR defaults to :8080.

## Use

- Right-click a service card or a pending item as an admin to edit it
  directly. Shift-right-click keeps the browser menu available.
  The search box and action buttons stay visible while scrolling.
- **Remove from view** removes just the current placement. Use **Ignore
  everywhere** in the collection to hide discovered services. **Delete
  from Ember** is available only for manually created services and removes
  their entries and links from all views.
- Use **+ → Add new service** or **+ → Add new view**. Drag pending items into a group or tap an item
  and then its destination. Drag a pending or placed service to **Ignore here**
  to hide it in this view, or **Ignore everywhere** to hide it in all views.
  Removing existing placements everywhere requires confirmation.
  Restore items from **Collection → Ignored**.
- Each manual view has independent groups, service order and exclusions. Edit mode
  supports moving services and reordering groups.
  Auto · Hosts is a computed admin view.
- **Show host on dashboard** displays the host in small uppercase letters
  below the service name and above its links.
- Ember suggests an icon from the service name, preferring Simple Icons
  and then selfh.st. Without a match, the browser tries the service favicon,
  then the second URL's favicon, then the service initial. Automatic icons
  follow changes to the name and addresses. A manual choice, including **No icon**, survives
  rescans. Choose **Automatic** to follow the service name again.
  Click the icon beside the name to search all three catalogs or select
  **Custom URL**. Opening the picker also checks the primary and optional
  second address for a favicon. The browser tries `/favicon.ico`,
  `/icons/favicon.ico`, `/favicon.png`, `/favicon.svg`, `/apple-touch-icon.png`
  and `/icons/apple-touch-icon.png` in order.
  Only loadable images appear. Selecting one saves its URL as a manual icon.
- Search filters the current view. An icon search checks the bundled
  catalog. The server downloads icons on demand from jsDelivr and caches them.
  Catalog sources are Simple Icons 16.0.0, selfh.st/icons and
  [Pictogrammers Material Design Icons 7.4.47](https://pictogrammers.com/docs/general/license/).
  Paste a Home Assistant name such as `mdi:home-assistant` into icon search,
  then select a result or press Enter. Custom icon URLs are loaded directly
  by each viewer's browser. Use trusted HTTPS images without private tokens.
- **Collection** groups two or more containers from the same Compose project
  and Docker host. Standalone entries show the host beside the service name.
  Search by project name to see related services. Pending cards for
  multi-container projects show a stack icon in the project's color.
  Hover or focus to see the project and host. Select the icon to open
  the collection filtered to that project on that host.
  In **Collection**, choose **Ignore here**, **Ignore everywhere**, or
  **Add** and a destination group. Ember asks for a link only when missing. Right-click a service to edit it, or use
  **Edit → Edit groups** and select the service. Appearance, density and language take
  effect immediately.
  Logos belong to their respective owners. Check each mark's license before use.

## Settings

On desktop, use the category list on the left. On small screens, choose
a category and use **Back** to return one level.

- **General** sets the language and startup view for this browser.
  Choose **Last opened** to resume where you left off.
- **Appearance** changes the color mode and service density immediately.
- **Docker connections** is available to administrators. Select **Add connection**
  to choose **Arcane Manager**, **Docker API** or **Docker socket (local)**.
  Existing connections keep their names and settings.

### Backup & restore

Sign in as an administrator and choose **Settings → Backup & restore**.
**Download backup** creates one versioned `.ember` file. No schedule,
server-side archive or additional volume is required.

The file contains dashboard services, links, icon choices, manual field
overrides, views, placements, layouts, shared settings and UI-managed
connection profiles. It excludes the activity log, API keys, certificates,
private keys, sessions, cache, browser preferences and external files
such as `hosts.json`. The admin password stays in the stack environment.
The file is unencrypted. Keep it private. Avoid secrets in free text or
links. Ember removes common authentication query parameters, but cannot
identify arbitrary secrets embedded in user content.

Choose **Select backup** to review a file. Confirming replaces the
dashboard and downloads a safety copy of the previous dashboard. Matching
connections keep their local credentials. Other local connections and the
activity log remain in place. Imported connections stay paused until you
review and save them in **Docker connections**. Re-enter any required
API key or client certificates there. Restore only trusted files.
If the dashboard changes after preview, select the file again.

### Activity log

Sign in and open **Settings → Activity log**. Filter by severity or source,
or search by service, host or event. Each scan occupies one row. Expand it
to inspect the full run without leaving the filtered list. The latest 5,000 events are kept in the local database. Access requires
an administrator session even when dashboard editing is open.

The log records Ember startup and graceful shutdown, connection changes,
manual and scheduled scans, unavailable agents and dashboard changes.
Container transitions are observed at scan time. Restarts between scans
may go unnoticed. Links are logged without paths or queries. Descriptions
and connection credentials are excluded.

## Per-view layout

Open **Edit → Edit view**. Select Auto or 1–8 columns, an independent
mobile setting (Auto, 1 or 2), row height, alignment, width and spacing.
Changes apply immediately to the current view, including Auto · Hosts.
The preview shows the column count that fits the current screen.

In manual views, expand **Group widths** to let a group span several columns.
The services inside the group fill those columns in their existing order.
Narrow screens temporarily limit spans and column counts. **Reset layout**
restores default dimensions without moving or deleting services.

### Arrange services

Drag a service directly in any manual view with editing access. Dashed
outlines appear while dragging. The other services slide aside to preview
the new position. The highlighted gap disappears when you cancel.
Use the top or bottom half of a service in a single column,
or its left or right half in a multi-column group. Drop on a group heading
to append, including in an empty group. Use **Edit → Edit groups** to
create, rename, resize or reorder groups.
Moving or removing a service closes the gap automatically. The remaining
services keep their relative order. Changes affect only this view.

### Add a second address

In the service editor, use **URL / IP** and **Port** for the
primary address. The optional **URL** field adds a second clickable link
below it. Both addresses apply to every view and are visible to LAN readers
when the service is placed. Use HTTP or HTTPS links without credentials.

## Docker discovery

### Already using Arcane Manager?

One manager connection covers all enabled agents your key can access.
Run `docker compose up -d` without the discovery profile. No
additional proxy, Docker socket mount or agent setup is needed.

1. In Arcane, create a dedicated API key with `containers:list` on the
   environments you want to import. Use a global grant if you also want
   new hosts to appear automatically.
2. In Ember, open **Settings → Docker connections → Add connection → Arcane Manager**.
   Enter the manager URL reachable from Ember (e.g. `https://arcane.example.org`)
   and paste the key. Use HTTPS for both apps when possible. HTTP transmits
   the key in clear text. Ember stores it in SQLite, so protect backups.
3. Select **Test connection**. Check the detected hosts and container counts.
   Ember can use an agent's private tunnel address (`agentHost.publicIp`)
   when no other host IP is available and no other agent shares that address.
   Check these addresses if you use a proxy or NAT. A manual LAN IP takes priority.
   Ember does not use manager or agent hostnames as generated port links.
   After editing host IPs, save and scan again.
4. Choose **Save → Scan now**. Review new services in the dashboard.
   Subsequent scans run every five minutes by default. Offline agents keep
   their existing inventory while other agents update.

Ember sends read-only requests with `X-Api-Key` to the manager. It lists
[agents](https://github.com/getarcaneapp/arcane/blob/v3.4.1/backend/internal/environment/module.go)
and their [containers](https://github.com/getarcaneapp/arcane/blob/v3.4.1/backend/internal/container/module.go),
including hidden and internal containers. If `/api/agents` returns 404,
Ember tries the older `/api/environments` route. Use the final URL without
redirects. Enter the key again when changing the manager URL.

Avoid importing the same host through both Arcane and a direct connection.
Each source has its own inventory. Removing a source keeps existing entries.

### Same machine as Ember without Arcane

Use the bundled [Tecnativa Docker Socket Proxy](https://github.com/Tecnativa/docker-socket-proxy).
No certificates, extra configuration files or published Docker API ports.
Use Docker Engine with API 1.47 support (27.2 or newer) and Compose v2.

1. From the directory containing the full Compose file, set the Ember password as described
   under [Run](#run), then start both containers:

   ```sh
   docker compose --profile discovery up -d
   ```

2. Sign in and open **Settings → Docker connections → Add connection → Docker API**.
   Keep the default **Endpoint URL** `http://socket-proxy:2375`. Check **Docker host IP**. It should be the
   LAN IP browsers use to reach the Docker machine, without a port.
   Change it if you opened Ember via localhost or a separate reverse proxy.
3. Choose **Test connection**, **Save**, then **Scan now**. Open
   **Auto · Hosts** or drag the new services from **Pending** into a group.

The [complete Compose file](compose.yaml) already includes this service:

```yaml
services:
  socket-proxy:
    image: tecnativa/docker-socket-proxy:latest
    profiles: [discovery]
    environment:
      CONTAINERS: "1"
      POST: "0"
      EVENTS: "0"
      PING: "0"
      VERSION: "0"
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock:ro
    restart: unless-stopped
```

**How access works.** By default the Ember password protects dashboard editing.
Tecnativa has no login or TLS. Ember reaches `http://socket-proxy:2375`
on the Compose network. Only attach trusted containers to that network.
Ember requests `GET /v1.47/containers/json?all=1`. Tecnativa blocks writes
but `CONTAINERS=1` also permits other container reads such as logs and
inspect. Those can contain secrets. Never publish 2375 to the internet.

### Another Docker machine

On each **other** machine, save this as `compose.yaml` in a new directory
or use [compose.proxy.yaml](compose.proxy.yaml) with `-f compose.proxy.yaml`.

```yaml
services:
  socket-proxy:
    image: tecnativa/docker-socket-proxy:latest
    environment:
      CONTAINERS: "1"
      POST: "0"
      EVENTS: "0"
      PING: "0"
      VERSION: "0"
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock:ro
    ports:
      - "${PROXY_IP:?Set the host VPN or restricted LAN address}:2375:2375"
    restart: unless-stopped
```

Bind to a private VPN address or a restricted LAN interface. Replace
the example IP with the remote machine's address. Allow only the Ember
machine to access TCP 2375 using a VPN ACL or Docker-aware firewall.
Binding an IP alone does not restrict which clients can connect.

```sh
echo 'PROXY_IP=192.0.2.12' > .env
docker compose up -d
```

In **Docker connections**, choose **Add connection → Docker API**.
Enter a unique name such as `NAS` and set **Endpoint URL** to
`http://192.0.2.12:2375`. The **Docker host IP** is filled from the URL.
Change it if your browser reaches services at a different IP.
Test, save and scan. No Docker daemon TCP listener is required.

### Prefer no proxy?

- **Local socket** — use the [socket override](compose.socket.yaml)
  on Linux instead of the discovery profile. Then choose
  **Add connection → Docker socket (local)**. The kernel checks the socket group. No
  separate credentials are needed. Direct socket access effectively
  grants full host control, even with a read-only bind mount.

  ```sh
  SOCKET_GID=$(stat -c '%g' /var/run/docker.sock) \
    docker compose -f compose.yaml -f compose.socket.yaml up -d
  ```

- **Remote Docker API** — if you already use
  [Docker mutual TLS](https://docs.docker.com/engine/security/protect-access/),
  choose **Add connection → Docker API**. Enter the full **Endpoint URL**
  such as `https://docker.example.org:2376`. HTTPS verifies the server
  using trusted roots by default. For mTLS, expand **Client certificates**
  and select the CA certificate, client certificate
  and client key in PEM format over HTTPS or localhost. Uploaded keys are
  stored in SQLite without application-level encryption. Protect backups.
  Never expose an unauthenticated Docker daemon over TCP.

### Everyday use

- Set **Scan interval** in the connection editor. The default is five minutes.
  **Manual only** disables scheduled scans. Use **Scan all** to refresh
  all hosts. A failed scan keeps the previous inventory.
- Host names identify services across scans. Removing a connection leaves
  existing services and placements intact. Use **Edit** to change connection
  details. Changing the endpoint requires re-entering any client credentials.
- Ember reads OCI labels, simple Traefik Host rules and common published
  web ports. For a Zoraxy domain or an ambiguous port, add the following
  to your application's Compose service and recreate that service:

  ```yaml
  labels:
    ember.url: "https://photos.example.org"
  ```

- During scans, Ember sends HTTP HEAD requests to published TCP ports
  on private Docker host IPs, trying HTTPS if needed. Redirects and login
  challenges count as responses. Ember does not follow redirects or send
  credentials. HTTPS uses the server's trusted certificates. Explicit
  links, Traefik routes and manual links are not probed as URLs.
  Services with no web response appear under **Ignored** and are checked
  again on later scans. **Restore** overrides this filter. Existing
  placements stay intact. Services without an IP or published TCP port
  remain available for manual linking.
- The editor and Collection info pop-up show the image reference,
  version and unique links to the website, documentation and source
  when available. Ember reads OCI labels first, then legacy Label Schema
  fields. Versions come from the image publisher. No registry login or
  image download is needed.
- Names, descriptions, addresses and ports are protected independently
  after editing. A port entered against the detected IP follows changes
  to that IP. Unchanged fields continue to refresh. Older whole-service
  overrides are migrated on the next successful scan using recognized
  defaults. Ambiguous changes are preserved.
- For eligible Arcane services without a port, Ember first checks TCP
  ports declared by the installed image on the host or direct container
  address. Missing image permissions or zero responses allow the
  catalog fallback. Multiple responses require a manual choice.
- Running containers using host networking without published ports or
  explicit routes can use catalog web ports. Ember downloads the
  [LinuxServer image catalog](https://api.linuxserver.io/api/v1/images?include_config=true)
  and [Runtipi app store](https://github.com/runtipi/runtipi-appstore)
  in bulk and caches the parsed indexes in memory for 24 hours. Matching
  uses the image repository locally. No container names or addresses are
  sent to the catalogs. Ember checks the internal web port on the private
  Docker host IP. Another app on the same host may answer on that port.
- When Docker or Arcane confirms a macvlan or ipvlan network, Ember
  checks internal TCP ports on the container’s private address. If no
  ports are listed, it tries image and catalog suggestions. For Zoraxy it checks
  the management port 8000, skipping the proxy listeners. Multiple
  possible addresses or responding ports leave the choice to you.
- Pending includes all eligible unassigned services in a manual view.
  The dashboard shows up to 20 matching cards. When you place or ignore
  one, the next matching service moves up automatically. Open **Collection** to
  search the full list. The toolbar badge counts all pending services
  in this view. Drag or select a pending card to show the floating
  ignore targets. Drag a card into a group or select **Add** in
  Collection. A single responding address is used immediately when you add
  the service. If the address is missing or ambiguous, the service editor
  opens at the missing field. Enter the port or a full URL and choose
  **Save and add** to place the service at the selected position. Home Assistant often uses HTTP port
  8123 with host networking, where Docker may report no published ports.
  Explicit links and Traefik routes can use domains. Manually entered
  URLs survive rescans.
- If a test fails, check `docker compose --profile discovery logs socket-proxy`,
  the selected mode and network access. The [Docker API matrix](https://docs.docker.com/reference/api/engine/)
  lists compatible engine versions.
- Optional file-managed hosts still work with [hosts.example.json](hosts.example.json)
  and [compose.discovery.yaml](compose.discovery.yaml). File entries appear
  read-only in Settings. Avoid duplicate names across both sources.
- The GitHub Pages demo simulates connections. It never contacts Docker or Arcane and has no API key field.

## GitHub Pages

Every push to `main` builds and deploys the [Ember demo](https://ceear.github.io/ember/)
through the [Publish Ember demo workflow](.github/workflows/pages.yml).
You can also run the workflow manually on `main`. GitHub Pages uses GitHub
Actions as its publishing source. The two standalone settings previews
are preserved from a fixed revision of the old `gh-pages` branch.

To preview the dashboard locally, run `python3 demo/build.py /tmp/ember-pages`
and `python3 -m http.server 8098 --bind 127.0.0.1 --directory /tmp/ember-pages`.

This static UI demo uses fictional
services, local browser storage and CDN icons. It has no server, passwords,
Docker access or synchronization with a real installation. Use **Reset demo**
to start over. Do not enter private data.

## Early development

SQLite stores a revision-checked dashboard document. Stale edits are rejected.
Freeform tile resizing and registry metadata remain future work.
