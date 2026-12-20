# Ember

A small, self-hosted dashboard built with Go, SQLite and vanilla JavaScript.
English is the default. Choose German in Settings. Light and dark themes
and compact and regular layouts are available.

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

## Store data on the Docker host

Ember v0.1.0 already supports a bind mount. The [current Compose file](compose.yaml)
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

If you use the original v0.1.0 Compose file or an existing Arcane stack,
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

### Build from source

Clone this repository and run `docker build -t ember:dev .` followed by
`EMBER_IMAGE=ember EMBER_VERSION=dev docker compose up -d --pull never ember`.
For local development, set EMBER_PASSWORD in the environment and run
`go test ./...` and `go run .` with Go 1.25.5+, CGO and a C compiler.
EMBER_ADDR defaults to :8080.

## Use

- Use **+ → Add new service** or **+ → Add new view**. Drag pending items into a group or tap an item
  and then its destination. Drop onto **Only here** or **Everywhere**
  to ignore. Restore items from **Collection → Ignored**.
- Each manual view has independent groups, slots and exclusions. Edit mode
  supports moving services, leaving empty slots and reordering groups.
  Auto · Hosts is a computed admin view.
- Search filters the current view. An icon search checks the bundled
  catalog. The server downloads icons on demand from jsDelivr and caches them.
  Catalog sources are Simple Icons 16.0.0, selfh.st/icons and
  [Pictogrammers Material Design Icons 7.4.47](https://pictogrammers.com/docs/general/license/).
  Paste a Home Assistant name such as `mdi:home-assistant` into icon search,
  then select a result or press Enter. Custom icon URLs are loaded directly
  by each viewer's browser. Use trusted HTTPS images without private tokens.
- Collection lists pending and ignored services. Containers without a URL
  are labeled inventory only. To change placed services, choose **Edit → Edit services** and
  select the service in its view. Appearance, density and language take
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

## Per-view layout

Open **Edit → Edit view**. Select Auto or 1–8 columns, an independent
mobile setting (Auto, 1 or 2), row height, alignment, width and spacing.
Changes apply immediately to the current view, including Auto · Hosts.
The preview shows the column count that fits the current screen.

In manual views, expand **Group widths** to let a group span several columns.
The services inside the group fill those columns in their existing order.
Narrow screens temporarily limit spans and column counts. **Reset layout**
restores default dimensions without moving or deleting services.

### Place services in specific slots

Choose **Edit → Edit services** in a manual view. Select a group heading
to set **Grid slots**. For example, a group spanning two columns with
six slots has three rows when both columns fit. Reducing the slot count
only removes empty slots at the end. Move any services out of those
slots first.

- Select **Free slot** to search for a pending service or move one
  already in this view. The extra slot at the end can be reserved.
- Drag a placed service onto another to swap them, or onto an empty
  slot to leave a gap behind. Dropping a pending service on an occupied
  slot inserts it before the existing service.
- Choose **Remove empty slot** to close a gap. Later slots move up.
  Changes affect only this view.

### Use a different link in each view

Choose **Edit → Edit services**, then select a placed service. **URL**
is the shared default. **View URL** overrides it only in the named view.
Leave it empty to use the default again. Both fields accept HTTP or HTTPS
links without credentials. Links in manual views are visible to LAN readers.

For example, set the default to `https://proxmox.example.org` and the
Hosts view override to `https://192.0.2.11:8006`. The service stays a
single inventory record. Moving it within Hosts preserves the override.
Removing it from Hosts clears that override. **Auto · Hosts** always
uses the shared default.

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
   If a hostname is unreachable from your browser, enter the LAN IP or DNS
   name for that host. This only changes generated service links.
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
   Keep the default **Endpoint URL** `http://socket-proxy:2375`. Check **Service address**. It should be the
   LAN IP or name browsers use to reach the Docker machine, without a port.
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

**How access works.** The Ember password protects dashboard editing.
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
`http://192.0.2.12:2375`. The **Service address** is filled from the URL.
Change it if your browser reaches services at a different IP or hostname.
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

- Containers without a known URL stay in **Collection → Pending** as
  inventory-only entries. You can give them a link manually.
- If a test fails, check `docker compose --profile discovery logs socket-proxy`,
  the selected mode and network access. The [Docker API matrix](https://docs.docker.com/reference/api/engine/)
  lists compatible engine versions.
- Optional file-managed hosts still work with [hosts.example.json](hosts.example.json)
  and [compose.discovery.yaml](compose.discovery.yaml). File entries appear
  read-only in Settings. Avoid duplicate names across both sources.
- The GitHub Pages demo simulates connections. It never contacts Docker or Arcane and has no API key field.

## GitHub Pages

Run `python3 demo/build.py /tmp/ember-pages` and publish that directory
as the root of the gh-pages branch. This static UI demo uses fictional
services, local browser storage and CDN icons. It has no server, passwords,
Docker access or synchronization with a real installation. Use **Reset demo**
to start over. Do not enter private data.

## Early development

SQLite stores a revision-checked dashboard document. Stale edits are rejected.
Freeform tile resizing, Zoraxy integration, registry metadata and backup
management are pending.
