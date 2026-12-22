# Ember documentation

[Project home](../README.md) · [Live preview](https://ceear.github.io/ember/) · [Releases](https://github.com/ceear/ember/releases)

Ember is a self-hosted dashboard for links to your applications. A **service**
is one application, a **group** holds related services and a **view** is a
dashboard tab. The same service can appear in several views. **Collection**
holds all services. **Pending** shows services available to add to this view.

This guide covers the `main` branch shown in the live preview. The `latest`
Docker image follows stable releases. See the [release notes](https://github.com/ceear/ember/releases/latest)
for the features in your installed version. For the first stable release,
see the [v0.1.0 guide](https://github.com/ceear/ember/blob/v0.1.0/README.md).
The preview includes the view editor, favicon discovery and dashboard
exports. To run the preview version on your own server,
[build from source](#build-from-source).

| I want to… | Start here |
| --- | --- |
| Install Ember or change its port | [Installation](#installation) |
| Control access and preferences | [Access and settings](#access-and-settings) |
| Organize services and views | [Dashboard](#dashboard) |
| Import containers | [Docker connections](#docker-connections) |
| Understand scan results | [Discovery and web checks](#discovery-and-web-checks) |
| Move or protect my data | [Storage](#storage) · [Backup and restore](#backup-and-restore) |
| Upgrade or check activity | [Updates](#updates) · [Activity log](#activity-log) |
| Run a local build or the demo | [Development](#development) |

## Installation

Use Docker Compose v2 or later with Linux containers on AMD64 or ARM64. The
[release Compose file](https://github.com/ceear/ember/releases/latest/download/compose.yaml) runs Ember on port 8080 with a persistent
volume. Docker discovery is optional.

Before starting, choose who can reach the dashboard. By default, all host
interfaces publish port 8080. Visitors can see grouped services and their
links without signing in. For local access only, change `8080:8080` to
`127.0.0.1:8080:8080` in the Compose file. HTTP sends passwords in clear
text. Use [HTTPS for remote access](#access-and-settings).

1. Download the stack into a new directory.

   ```sh
   mkdir ember && cd ember
   curl -fsSLo compose.yaml https://github.com/ceear/ember/releases/latest/download/compose.yaml
   ```

2. Create a private `.env` file beside `compose.yaml`. Set `EMBER_PASSWORD`
   to a unique password of at least 12 characters. On a Unix shell with
   OpenSSL, these commands generate a password and display it for
   you to copy into a password manager.

   ```sh
   (umask 077 && printf 'EMBER_PASSWORD=%s\n' "$(openssl rand -hex 24)" > .env)
   cat .env
   ```

3. Run `docker compose up -d`. Check the status with `docker compose ps`.
   Open [localhost:8080](http://localhost:8080) on the host or use the
   HTTPS address of your reverse proxy. Select **Sign in**
   and enter the value of `EMBER_PASSWORD`.

For an Arcane stack, paste the [Compose file](../compose.yaml) into the
stack editor, set the variables in its environment and deploy. To import
containers through the manager, follow [Arcane Manager](#arcane-manager).

| Setting | Default | Purpose |
| --- | --- | --- |
| `EMBER_PASSWORD` | Required | Administrator sign-in |
| `EMBER_DATA` | `ember-data` | [Configurable mount](#use-a-host-directory) in the repository Compose file |
| `EMBER_IMAGE` | `ghcr.io/ceear/ember` | Image repository |
| `EMBER_VERSION` | `latest` | Image tag |

The left side of `8080:8080` is the published port. For port 9090, use
`9090:8080`. Apply configuration changes with `docker compose up -d`.
Keep the same project directory and volume for subsequent deployments.

## Access and settings

For remote access, configure your reverse proxy to terminate HTTPS for the
dashboard domain. On a proxy running directly on the same host, forward
requests to `http://127.0.0.1:8080` and use the loopback binding above.
Open the HTTPS domain in the browser. Restrict the dashboard to a trusted
network or require authentication at the proxy to keep links private.

- **Settings → General** sets English or German and the startup view in this
  browser. **Last opened** resumes the most recent view.
- **Settings → Appearance** controls light or dark mode and regular or compact
  spacing. Administrator choices are shared. Guest preferences are local.
- **Settings → General → Sign-in to edit** defaults to **Required**. With
  **Optional**, every visitor can see the full inventory and change the
  dashboard. Sign in through Settings to switch back to **Required**.
- Administrator sign-in controls connections, scans, backups, the activity
  log and editing permissions. Protect the stack environment and database.

## Dashboard

### Add and edit services

Choose **+ → Add new service**, enter a name and a link, then save.
The service appears in **Pending**. Drag it into a group, or select the
card and then the group. You can also use **Collection → Add** and choose
a destination.

Right-click a service on the dashboard, in Pending or in Collection to
edit it. Shift-right-click opens the browser menu. On a touch screen use
**Edit → Edit groups** and select a placed service. Collection keeps its
search and scroll position while the editor is open.

| Field | What appears on the dashboard |
| --- | --- |
| **Name** | The label shared by every view |
| **URL / IP** and **Port** | Primary link. Pasting a full address separates the port automatically. |
| **URL** | Optional second link, for example an HTTPS domain alongside a LAN address |
| **Show host on dashboard** | Host name in small uppercase letters below the service name |

Use HTTP or HTTPS addresses without credentials. Both links are visible
to anyone who can see the service. Discovered services include read-only
source, host, Compose and image details. Expand the source row or hover
over the information icon in Collection.

### Collection and Pending

Collection holds the service inventory. Its badge counts pending entries
for the active view. The dashboard shows up to 20 matching cards and fills
each space as you place or ignore an item. Two or more containers from the
same Compose project and host share a heading. Select the stack icon on
a pending card to open that project in Collection.

| Action | Result |
| --- | --- |
| **Remove from view** | Returns the service to Pending in this view |
| **Ignore here** | Hides the service in this view |
| **Ignore everywhere** | Hides it in all views and asks for confirmation before removing placements |
| **Collection → Ignored → Restore** | Makes the service eligible for placement again |
| **Delete from Ember** | Removes a manually created entry and all its placements |

Dragging a pending or placed service reveals both ignore targets at the
bottom of the window. These actions affect Ember's inventory only.
Containers keep running.

### Views and groups

Create a tab with **+ → Add new view** and name its first group. Drag a tab
onto another to reorder views, or focus it and press **Alt + Left** or
**Alt + Right**. The order is shared. **Auto · Hosts** is the last tab for
editors. It groups services with a URL by host. Globally ignored services
and entries filtered by the web check are hidden.

Open **Edit → Edit groups** to create, rename, resize or reorder groups.
Drag a service within a group or into another group at any time. A gap
shows the insertion point. Drop on a heading to append. Use the upper
or lower half of a card in a single column and the left or right half in
a multi-column group.

**Edit → Edit view** manages the selected manual view.

- **Rename** changes the tab name.
- **Layout** sets desktop and mobile columns, alignment, width, row height
  and spacing. Changes apply immediately. **Group widths** lets individual
  groups span columns. **Reset layout** restores default dimensions and
  keeps placements. For **Auto · Hosts**, **Edit view** opens Layout directly.
- **Reset view → Clear assignments** returns placed services to Pending
  and keeps all groups and their widths.
- **Clear assignments and groups** also removes the groups. Select **New
  group** to create the first group in the empty view.
- **Delete view** removes the tab. At least one manual view must remain.

Resetting keeps the view's layout and ignore choices. Both reset options
and deletion ask for confirmation. Services and other views stay intact.

### Icons

Select the icon beside the service name to search Simple Icons, selfh.st
and Material Design Icons. You can paste an identifier such as
`mdi:home-assistant`. A manual choice, including **No icon**, survives scans.

**Automatic** looks for a name match in Simple Icons, then selfh.st.
The browser then tries the primary and secondary sites' favicons. The
service initial appears when no icon is available. The picker also offers
loadable favicons as manual choices. Ember checks `/favicon.ico`, `/icons/favicon.ico`,
`/favicon.png`, `/favicon.svg`, `/apple-touch-icon.png` and
`/icons/apple-touch-icon.png` in order at each origin.

Each viewer's browser loads favicons and custom image URLs directly.
Use trusted HTTPS URLs without tokens. Ember downloads catalog icons
from jsDelivr on demand and caches them. Catalogs include Simple Icons
16.0.0, selfh.st/icons and [Material Design Icons 7.4.47](https://pictogrammers.com/docs/general/license/).
Check the applicable licenses and trademark terms when using logos.

## Docker connections

Sign in and open **Settings → Docker connections → Add connection**.
Choose one source per Docker host. Each connection maintains its own
inventory. Removing a connection leaves its services and placements intact.

| Where your containers run | Connection |
| --- | --- |
| On the Ember host | [Bundled socket proxy](#local-docker-host) |
| On hosts managed by Arcane | [Arcane Manager](#arcane-manager) |
| On another machine | [Remote Docker hosts](#remote-docker-hosts) |
| On a Linux host with direct socket access | [Local socket](#local-socket) |

### Local Docker host

1. From the directory containing [compose.yaml](../compose.yaml), run
   `docker compose --profile discovery up -d`. The profile starts the
   [Tecnativa socket proxy](https://github.com/Tecnativa/docker-socket-proxy).
2. Open **Settings → Docker connections → Add connection → Docker API**.
   Give the connection a unique name. Keep
   **Endpoint URL** set to `http://socket-proxy:2375`. Ember uses this
   internal address to read container data.
3. Enter the Docker machine's LAN IP in **Docker host IP** (**Service
   address** in v0.1.0). Browsers use this address for application links.
   Enter the IP alone, for example `192.168.1.20`.
4. Select **Test connection**, check the container count, then **Save**
   and **Scan now**. On the **Applications** tab, drag a card from
   **Pending** into **System**. Click its name to open the service.
   For an empty view, create a group with **New group** first.

For a service missing from Pending, search [Collection and Ignored](#collection-and-pending),
review the [web check results](#how-ember-chooses-a-link) and inspect the
[activity log](#activity-log) for the latest scan.

The proxy accepts requests from its Compose network. Keep that network
private and leave port 2375 unpublished. The profile blocks writes and
allows container reads, including logs and inspection data that may contain
secrets. Direct Docker connections require [Engine API v1.47 support](https://docs.docker.com/reference/api/engine/).
Check the proxy with `docker compose --profile discovery logs socket-proxy`.

### Arcane Manager

1. In Arcane, create a dedicated API key with container list access
   (`containers:list`) for the desired environments.
2. Choose **Arcane Manager** in Ember. Enter the final manager URL reachable
   from the Ember container, such as `https://arcane.example.org`, and the key.
   Use HTTPS. HTTP transmits the key in clear text.
3. Select **Test connection** and review the agents, host IPs and container
   counts. Override a host IP when clients reach it at another address.
   Ember can use a unique private tunnel peer IP when other addresses are
   missing. Check addresses behind a proxy or NAT.
4. Choose **Save → Scan now**. One connection covers the enabled agents
   available to the key. An offline agent keeps its previous inventory.

Ember sends read requests with `X-Api-Key` to the manager. It reads agents
and containers, including hidden and internal containers, and can request
network and image metadata when available. It supports the `/api/agents`
and `/api/environments` routes. Changing the manager URL requires the key again.
The standard Ember stack is sufficient for this connection.

### Remote Docker hosts

For a Docker Engine with [mutual TLS](https://docs.docker.com/engine/security/protect-access/),
choose **Docker API** and enter an HTTPS endpoint such as
`https://docker.example.org:2376`. Expand **Client certificates** and select
the CA certificate, client certificate and client key in PEM format.
Upload over HTTPS or localhost. Ember stores uploaded keys in SQLite.
Enter the host's LAN IP, test the connection, save and scan.

For a remote socket proxy, use [compose.proxy.yaml](../compose.proxy.yaml)
on the remote host. The proxy has no authentication or TLS. Restrict access
to the Ember machine with a VPN ACL or Docker-aware firewall before starting
it. Binding an address alone leaves the port accessible to other clients
on that network. Keep the Docker daemon socket private.

1. Download the proxy file into a new directory on the remote host.
2. Set `PROXY_IP` in its `.env` to the host's restricted VPN or LAN address.
3. Run `docker compose -f compose.proxy.yaml up -d`.
4. In Ember choose **Docker API**, give the connection a unique name and
   use `http://<proxy-ip>:2375` as the endpoint. Check the service IP,
   test the connection, save and scan.

### Local socket

Direct access to the Docker socket gives Ember extensive control over the
host, even with a read-only mount. For Linux deployments where that access
is appropriate, download [compose.socket.yaml](../compose.socket.yaml)
beside the main Compose file and run the following command.

```sh
SOCKET_GID=$(stat -c '%g' /var/run/docker.sock) \
  docker compose -f compose.yaml -f compose.socket.yaml up -d
```

Choose **Docker socket (local)**, enter the host IP, test, save and scan.
Use the same override and group ID on subsequent deployments.

### File-managed hosts

Copy [hosts.example.json](../hosts.example.json) to `hosts.json` and set
unique connection names, endpoints and host addresses. Put any referenced
certificates in `certs/`. Download [compose.discovery.yaml](../compose.discovery.yaml)
alongside the main file. For the example's local proxy, run
`docker compose -f compose.yaml -f compose.discovery.yaml --profile discovery up -d`.
File-managed entries appear read-only in Settings and scan every five minutes.

## Discovery and web checks

Set **Scan interval** per connection. The default is five minutes.
**Manual only** disables scheduling. Use **Scan now** for one source or
**Scan all** for all sources. A failed scan keeps the previous inventory.
A successful scan marks containers absent from the source as **Missing**.
Their entries remain available for later scans. Use **Ignore everywhere**
to hide a retired service.

Ember uses the image title as the display name when available. Otherwise,
it capitalizes the first character of the Compose service name or container
name. Scans update existing entries and preserve names you edited manually.

### Last seen

Every ten minutes, the Ember server checks each saved service with a web
address, including pending entries. It skips globally ignored and non-web
services. The check sends a HEAD request to the root of the configured
HTTP or HTTPS address. If that fails, Ember tries the additional URL.
Any HTTP response counts, including a login challenge or an error page.

A thin amber line appears on the left of the dashboard entry after more
than an hour without a response. For a service that has never responded,
the hour starts at its first check. Hover over the entry or open **Edit
service** to see the last successful check in your local time.

If only your browser can reach a service, turn off **Mark after 1 hour
without a response** in its editor. Checks continue for that service.
Ember keeps the latest timestamps in its database and excludes them from
dashboard exports.

### How Ember chooses a link

Ember reads explicit links and simple Traefik host rules. To specify a URL,
set this label on the application service and redeploy it.

```yaml
labels:
  ember.url: "https://photos.example.org"
```

For published TCP ports on private Docker host IPs, Ember sends HTTP HEAD
requests, trying HTTPS when needed. Login challenges and redirects count
as responses. Ember sends no credentials and follows no redirects. HTTPS
uses the server's trusted certificates.

| Scan result | What you see |
| --- | --- |
| One responding address | Adding the service uses that address immediately. |
| Multiple responses or missing connection details | The service stays pending. Enter a port or full URL in the editor and select **Save and add**. |
| Published ports with no web response | Unplaced services appear in **Ignored**. Later scans check again. **Restore** overrides the filter. |

Existing placements stay intact. Changes to name, description, address and
port are protected independently. A port entered against the detected host
IP follows later IP changes. Other fields continue to refresh.

### Host networking and dedicated container IPs

For eligible Arcane services without published ports, Ember checks TCP
ports declared by the installed image. When image data is unavailable or
no port responds, it can look up the image in the [LinuxServer catalog](https://api.linuxserver.io/api/v1/images?include_config=true)
and [Runtipi app store](https://github.com/runtipi/runtipi-appstore).
Ember downloads the catalogs in bulk, caches parsed data for 24 hours and
matches repositories locally. Container names and host addresses stay local.

With host networking, Ember checks candidate ports on the private host IP.
Another application on that host may answer on the same port. Verify the
destination. For Home Assistant, a typical web port is 8123.

When Docker or Arcane identifies a macvlan or ipvlan network, Ember checks
internal TCP ports on the container's private IP. For Zoraxy it uses
management port 8000. Network detection depends on access to network
metadata. The bundled proxy enables container reads only.

Image labels supply names, descriptions, versions and links to the project,
documentation and source code when present. Ember reads OCI and Label Schema
metadata directly from the container inventory.

## Storage

Ember uses Go, SQLite and a browser UI. The default Compose volume is
`ember-data`. Keep the entire `/data` directory on storage that supports
SQLite file locking. Restrict access to the database and backups.

| Location | Contents |
| --- | --- |
| `/data/ember.db` | Services, views, settings, credentials, connection profiles, scan status and activity log |
| `/data/cache/` | Downloaded icons, recreated on demand |
| `/data/hosts.json` | Optional file-managed Docker connections |
| Stack environment | Administrator password, image selection and mount path |
| Browser | Language, startup view, last view and guest appearance |

### Use a host directory

The [repository Compose file](../compose.yaml) supports `EMBER_DATA`.
Check that the volume entry reads `- ${EMBER_DATA:-ember-data}:/data`.
Use an absolute path on the machine running Ember. For a fresh install
on standard Linux Docker, prepare the directory before starting the stack.

```sh
sudo install -d -m 0700 -o 65532 -g 65532 /opt/ember/data
```

Set `EMBER_DATA=/opt/ember/data` in the stack environment or `.env`.
The image runs as UID and GID 65532. With rootless Docker or user namespace
remapping, use the corresponding host IDs. Ember needs write access to
the directory for the database and its journal files.

### Move a named volume to a host directory

Start in the existing Compose directory with the original volume configured.
Use a new, empty destination. These Bash commands stop Ember, copy the data
and check that the database exists.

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

For an Arcane stack, stop Ember in Arcane and use
`docker cp CONTAINER:/data/. -` as the source of the pipeline, with the
actual container name or ID. Keep separately mounted files in place.

Configure the [host directory](#use-a-host-directory), redeploy with
`docker compose up -d --no-deps ember` and check your views and connections.
Keep the original volume until verification is complete. To revert, restore
the previous mount and redeploy. Each copy retains its own changes.

## Backup and restore

There are two ways to keep a copy of Ember's data.

| Purpose | Method | Credentials and activity |
| --- | --- | --- |
| Transfer dashboard configuration | **Settings → Backup & restore → Download backup** | Excluded |
| Recover the complete local database | [Copy the stopped database](#database-copy) | Included |

### Dashboard export

Sign in as an administrator. **Download backup** creates a versioned
`.ember` file on demand. It contains services, links, icon choices, manual
field overrides, views, groups, layouts, shared settings and UI-managed
connection profiles. API keys, certificates, private keys, sessions,
browser preferences, cache, external files and the activity log stay local.

The export is unencrypted. Keep it private. Avoid secrets in free text or
links. Ember removes common authentication query parameters. Arbitrary
secrets in user content can remain in the file.

1. Choose **Select backup** and inspect the preview, including editing access
   and the connections that need setup. Use only a trusted file.
2. Confirm to replace the dashboard. Ember downloads a safety copy of the
   previous dashboard. The activity log and unrelated local connections
   stay in place.
3. Review **Settings → Docker connections**. Matching connections retain
   local credentials when name, endpoint, connection type and mutual TLS
   settings match. File-managed entries and name conflicts are skipped.
   New profiles are paused until you supply any required credentials and
   save them.
4. Scan the connections and verify the service links.

A restore applies to the dashboard version shown in the preview. If someone
edits the dashboard concurrently, select the backup again to review the
current state.

### Database copy

Run this in the Compose directory while Ember is running. It records
the image and version, stops Ember, copies the closed database and checks
the file size before restarting. Store the resulting directory securely.
It contains connection credentials. Keep a separate copy of the stack
environment, external configuration and certificates.

```sh
(
  set -eu
  umask 077
  copy="backup-$(date +%Y%m%d-%H%M%S)"
  mkdir "$copy"
  container=$(docker compose ps -q ember)
  docker inspect --format '{{.Config.Image}} {{index .Config.Labels "org.opencontainers.image.version"}}' "$container" > "$copy/image.txt"
  docker compose stop ember
  test "$(docker inspect --format '{{.State.Running}}' "$container")" = false
  docker compose cp ember:/data/ember.db "$copy/ember.db"
  test -s "$copy/ember.db"
  docker compose start ember
)
```

Check `image.txt` for the tag and version. If copying stops early, check
the destination and run `docker compose start ember` to resume service.

### Restore to a new Docker volume

First make a [database copy](#database-copy) of the current deployment.
Keep the original volume and note the current image settings. Set the
image tag in `.env` to the version recorded alongside the backup you
want to restore. The following steps use the standard Compose project
and the official Ember image.

1. Save this override as `compose.restore.yaml` beside `compose.yaml`.
   Use a new volume name for each recovery.

   ```yaml
   services:
     ember:
       volumes:
         - recovered-data:/data
   volumes:
     recovered-data:
   ```

2. Set `backup` to the saved database file. The command checks for an
   empty destination, writes the database and sets ownership for Ember.

   ```sh
   backup=backup-20260101-120000/ember.db
   test -s "$backup" &&
     docker compose -f compose.yaml -f compose.restore.yaml run --rm -T \
       --no-deps --user 0:0 --entrypoint sh ember -ec '
         test -z "$(ls -A /data)"
         umask 077
         cat > /data/ember.db
         test -s /data/ember.db
         chown 65532:65532 /data /data/ember.db
       ' < "$backup"
   ```

3. After the copy succeeds, switch the service to the recovered volume.

   ```sh
   docker compose -f compose.yaml -f compose.restore.yaml up -d --no-deps ember
   ```

4. Verify the views and connections. Keep both `-f` arguments on subsequent
   Compose commands for this deployment. To switch back, restore the previous
   image settings and run `docker compose -f compose.yaml up -d --no-deps ember`.
   This selects the original mount. Each volume retains its own changes.

## Updates

Open **Settings → Updates → Check for updates** as an administrator.
The browser queries GitHub Releases on request. Review the
[release notes](https://github.com/ceear/ember/releases) and take a
[database copy](#database-copy) before upgrading.

Keep the same project name, data mount and Compose overrides. For a pinned
deployment set `EMBER_VERSION` to the desired release tag in `.env`. In
Arcane, pull the image and redeploy. With Compose, run the following.

```sh
docker compose pull ember
docker compose up -d --no-deps ember
```

To roll back, select the previous tag and repeat the commands. Use the
matching database copy if the schema changed. Keep the volume intact.
`docker compose down -v` removes project volumes.

### Install from a release archive

Download the Compose file, `SHA256SUMS` and the matching Linux AMD64 or
ARM64 archive from the [same release](https://github.com/ceear/ember/releases).
For example, these commands verify and load v0.1.0 on AMD64.

```sh
sha256sum --ignore-missing -c SHA256SUMS
docker load -i ember-v0.1.0-linux-amd64.tar.gz
```

Set `EMBER_IMAGE=ember`, `EMBER_VERSION=v0.1.0` and `EMBER_PASSWORD`
in `.env`, matching the version to your archive. Run
`docker compose up -d --pull never ember`. Repeat with the new archive
and tag for offline updates.

## Activity log

Sign in and open **Settings → Activity log**. Filter by severity or source,
search by host or service, and expand a scan to see individual events.
The database retains the latest 5,000 events.

The log covers startup, graceful shutdown, dashboard changes, connection
changes, manual and scheduled scans, unavailable agents and service updates.
Container state is sampled at scan time. Short restarts can occur between
scans. Logged links omit paths and queries. Descriptions and connection
credentials are excluded.

## Development

### Build from source

Clone the repository into a new directory and build the image.

```sh
git clone https://github.com/ceear/ember.git
cd ember
docker build -t ember:dev .
```

Create a private `.env` in the checkout with `EMBER_PASSWORD` as described
under [Installation](#installation). Add the following two lines to keep
using the local build on subsequent Compose runs.

```dotenv
EMBER_IMAGE=ember
EMBER_VERSION=dev
```

Start the dashboard with `docker compose up -d --pull never ember`.

The Docker build runs the Go tests. For a native build, use Go 1.25.5
or newer, CGO and a C compiler. Export `EMBER_PASSWORD` in the shell,
run `go test ./...` and start the server with `go run .`.
`EMBER_ADDR` defaults to `:8080`. The process stores data in its working directory.

### Local development stack

With a Git checkout and Docker Compose, run `./scripts/dev.sh`. Open
[localhost:8099](http://127.0.0.1:8099) and sign in with the password
printed by `./scripts/dev.sh password`. The development stack uses its own
SQLite volume and stores its generated password in Git's metadata directory.

Reload the browser after editing `web/`. Run `./scripts/dev.sh` again for
Go changes. Use `./scripts/dev.sh logs` to follow logs and
`./scripts/dev.sh stop` to stop the stack while retaining data.

### GitHub Pages

The [live preview](https://ceear.github.io/ember/) uses sample services,
browser storage and simulated Docker connections. Service links are disabled.
Select **DEMO ↻** to reset the sample dashboard. Use fictional data only.

The [Pages workflow](../.github/workflows/pages.yml) publishes each push
to `main`. To serve the static demo locally, run the following from the
repository root and open [localhost:8098](http://127.0.0.1:8098).

```sh
python3 demo/build.py /tmp/ember-pages
python3 -m http.server 8098 --bind 127.0.0.1 --directory /tmp/ember-pages
```
