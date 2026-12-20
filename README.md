# Ember

A small, self-hosted dashboard built with Go, SQLite and vanilla JavaScript.
English is the default. Choose German in Settings. Light and dark themes
and compact and regular layouts are available.

## Run

Use Docker Compose with BuildKit. Set a unique administrator password of
at least 12 characters in a local, untracked `.env` file:

```dotenv
EMBER_PASSWORD=replace-with-a-long-random-secret
```

```sh
docker compose up -d --build
```

Open http://localhost:8080 and select **Sign in**. Keep the port on a
trusted network. Public viewers can see all placed services and their
links. Use an HTTPS reverse proxy for login and set X-Forwarded-Proto to
https. Restrict access and rate-limit login requests at the proxy.
The named volume contains the database and cached icons. Back up
`ember.db` with the service stopped. Never commit credentials or inventory.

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

## Per-view layout

Open **Edit → Edit view**. Select Auto or 1–8 columns, an independent
mobile setting (Auto, 1 or 2), row height, alignment, width and spacing.
Changes apply immediately to the current view, including Auto · Hosts.
The preview shows the column count that fits the current screen.

In manual views, expand **Group widths** to let a group span several columns.
The services inside the group fill those columns in their existing order.
Narrow screens temporarily limit spans and column counts. **Reset layout**
restores default dimensions without moving or deleting services.

## Optional Docker discovery

### Recommended setup

Run one **NGINX Alpine socket proxy per Docker host**, with mutual TLS
(mTLS) between Ember and each proxy. This works independently of Traefik
and Zoraxy. Only the proxy has the local Docker socket. Ember needs just
one request, including stopped containers:

```text
Ember ─── HTTPS + client certificate ───► node-a:2376 ───► local Docker socket
      └── HTTPS + client certificate ───► node-b:2376 ───► local Docker socket
          GET /containers/json?all=1
```

The [NGINX configuration](deploy/docker-proxy/nginx.conf) checks the
client certificate, HTTP method and exact request URI. It forwards a fixed
`GET /v1.47/containers/json?all=1` with no client headers or body. This
avoids granting access to container logs, inspect, exec or other APIs.

**Trust boundary.** A socket mounted with `:ro` can still send write requests.
NGINX enforces the request policy. A compromised proxy with socket access
could control its host. Keep it patched. Container lists can include labels,
commands and other sensitive metadata. Never store secrets in labels.
Bind only to a private interface, restrict TCP 2376 to the Ember host with
a Docker-aware firewall or network ACL, and verify that restriction from
another machine. Docker port publishing may bypass ordinary UFW rules.
Do not expose the port to the internet or enable Docker TCP listeners.

### 1. Prepare the machines

This example assumes Linux, rootful Docker Engine without UID remapping,
Compose v2, SSH, OpenSSL 3 and a user with Docker access. Run commands on
the Ember machine from the repository root unless marked otherwise.
For a fresh installation, clone the repository first:

```sh
git clone https://github.com/ceear/ember.git
cd ember
```

Choose stable addresses and replace **both example IPs** throughout the
instructions and JSON. These are reserved documentation addresses.

| Machine | Example address | Role |
| --- | --- | --- |
| Ember | 192.0.2.10 | Dashboard and discovery client |
| node-a | 192.0.2.11 | Docker host and proxy |
| node-b | 192.0.2.12 | Optional second host and proxy |

On each Docker host, check the socket, free port and supported API range:

```sh
test -S /var/run/docker.sock && stat -c '%A %u:%g' /var/run/docker.sock
docker version --format '{{.Server.MinAPIVersion}} to {{.Server.APIVersion}}'
docker compose version
ss -ltn 'sport = :2376'
```

The socket group needs read/write access. Leave its permissions intact.
The example uses [Docker API 1.47](https://docs.docker.com/reference/api/engine/)
(Engine 27.2 or newer with 1.47 in its supported range). If needed, adjust
only the upstream version in `deploy/docker-proxy/nginx.conf` before issuing
the bundles. If 2376 is taken, change the published host port and Endpoint
together. Keep the container port at 2376.

### 2. Generate one certificate pair per side and host

On the Ember machine, use the [included helper](deploy/docker-proxy/issue.sh).
For a single host, skip node-b throughout and remove its JSON object.

```sh
./deploy/docker-proxy/issue.sh node-a 192.0.2.11
./deploy/docker-proxy/issue.sh node-b 192.0.2.12
```

Each invocation creates a separate CA and verifies the server IP and
certificate purposes. The temporary CA key is discarded. Existing output
directories are never overwritten. The ignored directory
`deploy/docker-proxy/bundles/node-a/` contains:

- `client/` — CA certificate, client certificate and client key for Ember.
- `proxy/` — Compose file, NGINX config, private bind address in `.env`
  and server credentials in `tls/`. Only this directory goes to node-a.

Copy each proxy bundle over SSH. Replace `admin` with the remote account.
These commands assume a fresh destination directory on each machine.

```sh
scp -rp deploy/docker-proxy/bundles/node-a/proxy admin@192.0.2.11:ember-proxy
scp -rp deploy/docker-proxy/bundles/node-b/proxy admin@192.0.2.12:ember-proxy
```

### 3. Start the proxy on each Docker host

Run the following on **each remote host**. The official image runs NGINX
as UID/GID 65532 with the Docker socket group added at runtime. Grant the
container group read access to the server credentials. Do not copy Ember's
client key to the proxy.

```sh
cd ~/ember-proxy
sudo chgrp -R 65532 tls
chmod 750 tls
chmod 640 tls/*
chmod 644 nginx.conf
printf 'SOCKET_GID=%s\n' "$(stat -c '%g' /var/run/docker.sock)" >> .env
docker compose config --quiet
docker compose run --rm --no-deps --entrypoint nginx discovery -t
docker compose up -d
docker compose ps
```

The generated [proxy Compose template](deploy/docker-proxy/compose.yaml)
is reproduced here. The script supplies `BIND_IP` and copies the matching
[nginx.conf](deploy/docker-proxy/nginx.conf).

```yaml
services:
  discovery:
    image: nginx:stable-alpine
    entrypoint: ["nginx", "-g", "daemon off;"]
    user: "65532:65532"
    group_add:
      - "${SOCKET_GID:?Set the numeric Docker socket group}"
    ports:
      - "${BIND_IP:?Set the private host IPv4 address}:2376:2376"
    volumes:
      - type: bind
        source: ${DOCKER_SOCKET:-/var/run/docker.sock}
        target: /run/docker.sock
        read_only: true
        bind:
          create_host_path: false
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
      - ./tls:/etc/ember:ro
    read_only: true
    tmpfs:
      - /tmp:rw,noexec,nosuid,size=16m,mode=1777
    cap_drop: [ALL]
    security_opt: ["no-new-privileges:true"]
    restart: unless-stopped
```

### 4. Configure the central Ember instance

Choose one method per host. The browser method uses the regular Compose
file. Existing file-managed connections still work alongside it. Each
name must be unique across both sources and stays fixed to preserve
service identities.

#### Option A — Settings → Docker hosts (recommended)

1. Start Ember with the regular [Run](#run) instructions. If the certificate
   bundles are on a different machine, transfer only the relevant
   `client/` directory securely to your administrative workstation.
2. Open Ember over HTTPS or localhost. Set your reverse proxy to overwrite
   `X-Forwarded-Proto` with the actual protocol and block direct access to
   the backend. For a local-only SSH tunnel, forward a free port such as
   `ssh -N -L 18080:127.0.0.1:8080 admin@192.0.2.10` and open
   `http://localhost:18080`.
3. Sign in, open **Settings → Docker hosts → Add host**, and enter:
   - **Name** — `node-a` (stable identifier).
   - **Proxy endpoint** — `https://192.0.2.11:2376` using the certificate IP.
   - **Service address** — `192.0.2.11` or the DNS name your browser can
     reach. This address is used to construct links to published ports.
   - **Scan interval** — manual only, 1, 5, 15, 30 or 60 minutes.
4. Select `ca.crt`, `client.crt` and `client.key` from
   `deploy/docker-proxy/bundles/node-a/client/`. Each file must be PEM
   and at most 64 KiB. Use the unencrypted client key from the helper.
5. Choose **Test connection**. It checks the proxy and shows a count
   without importing services. Choose **Save**, then **Scan now**.
6. Repeat for node-b. Skip option B and continue to step 5.

**Protect the database.** Uploaded credentials are stored in a separate
table inside `ember.db` without application-level encryption. Ember sets
the file mode to 0600. Protect its volume and encrypt backups. Host
management requires an admin session. The API never sends stored key
material back to the browser. For externally managed keys use option B.

To change an interval or address, choose **Edit** and leave all three
file fields empty. To rotate credentials, replace all three files together
after updating the remote proxy and retest. **Delete** stops future scans
and removes the connection. Existing services and placements are kept.
Deleting a record cannot revoke previously issued certificates. Replace
the proxy trust bundle if a key may have leaked.

#### Option B — read-only hosts.json and certificate mounts

On the Ember machine, prepare the read-only credentials and host list.
Adjust the loop for a single host. Keep the host names stable and unique
without slashes. The client credentials are readable by the Ember container
group. Keep the project directory private.

```sh
mkdir -p certs
for host in node-a node-b; do
  cp -R "deploy/docker-proxy/bundles/$host/client" "certs/$host"
done
cp hosts.example.json hosts.json
sudo chgrp -R 65532 certs hosts.json
chmod 750 certs certs/*
chmod 640 certs/*/* hosts.json
```

Edit `hosts.json` using [this template](hosts.example.json). `Endpoint` is
the proxy URL and must match the certificate IP. `Address` is the address
used by browsers to open published service ports. It can be a different
LAN DNS name. All three file paths are **inside** the Ember container.

```json
[
  {
    "Name": "node-a",
    "Endpoint": "https://192.0.2.11:2376",
    "Address": "192.0.2.11",
    "CA": "/certs/node-a/ca.crt",
    "Cert": "/certs/node-a/client.crt",
    "Key": "/certs/node-a/client.key"
  },
  {
    "Name": "node-b",
    "Endpoint": "https://192.0.2.12:2376",
    "Address": "192.0.2.12",
    "CA": "/certs/node-b/ca.crt",
    "Cert": "/certs/node-b/client.crt",
    "Key": "/certs/node-b/client.key"
  }
]
```

Test from the Ember host before starting the application. This command
prints the HTTP status only. Expect **200**. Repeat with node-b's address
and credentials. Without `--cert` and `--key`, NGINX must reject the request.

```sh
curl --noproxy '*' --max-time 10 --silent --show-error --fail \
  --cacert certs/node-a/ca.crt --cert certs/node-a/client.crt \
  --key certs/node-a/client.key -o /dev/null -w '%{http_code}\n' \
  'https://192.0.2.11:2376/containers/json?all=1'
```

Set `EMBER_PASSWORD` in `.env` as described under [Run](#run).
The [discovery override](compose.discovery.yaml) extends the main
[Compose file](compose.yaml) with these mounts:

```yaml
services:
  ember:
    volumes:
      - ./hosts.json:/data/hosts.json:ro
      - ./certs:/certs:ro
```

Use both files for subsequent Compose operations to retain discovery.

```sh
docker compose -f compose.yaml -f compose.discovery.yaml config --quiet
docker compose -f compose.yaml -f compose.discovery.yaml up -d --build
docker compose -f compose.yaml -f compose.discovery.yaml logs --tail=50 ember
```

### 5. Verify the dashboard

Sign in, open **Settings → Docker hosts** and choose **Scan all** or
**Scan now** on one host. Check the last successful scan and container
count. File-managed hosts use a five-minute interval. Browser-managed
hosts use their selected interval. The scheduler checks for due scans
every 15 seconds. Use **Refresh** for current host status and reload
the dashboard after background scans. **Auto · Hosts** groups web services by host. Drag new
services from **Pending** to a group in each manual view or ignore them.
Containers without a recognized URL remain in **Collection → Pending**
with an **Inventory only** label. Edit one to add its URL.

Ember reads container labels including OCI title and description, a simple
Traefik Host rule and common published web ports. For ambiguous ports or a
Zoraxy-managed domain, put an explicit link on the application service:

```yaml
services:
  dashboard:
    image: grafana/grafana:latest
    labels:
      ember.url: "https://grafana.example.org"
```

Recreate that application after changing labels. Manually edited service
fields are preserved. Failed scans retain existing data. The static Pages
demo simulates host management and scans locally. It never accepts
certificate uploads or connects to your Docker hosts.

### Maintenance and troubleshooting

- **Connection refused or timeout:** check `BIND_IP`, routing, published
  port and firewall. On the remote host run `docker compose logs discovery`.
- **Certificate errors or HTTP 400:** check system clocks, the server IP,
  matching host bundle and expiration. Never turn off certificate checks.
  A Docker API version error also returns 400. Check the engine version.
- **403 or 405:** only the exact GET request above is allowed.
- **502 or permission denied:** verify the socket group in `.env` against
  `stat -c '%g' /var/run/docker.sock`. Recreate the proxy after a socket
  replacement. Check UID/GID mappings and SELinux policy where applicable.
- **Adding a file-managed host:** repeat steps 2–4 with a new bundle, append its JSON
  entry and recreate Ember with both Compose files and `--force-recreate`
  to pick up replaced bind-mounted files.
- **Updates:** on each remote host run `docker compose pull` followed by
  `docker compose up -d`. Recheck connectivity after upgrades.
- **File-based rotation:** leaf certificates expire after 365 days. Inspect with
  `openssl x509 -in certs/node-a/client.crt -noout -enddate`. Before expiry,
  after an IP change or after suspected compromise, issue a fresh bundle
  with a new directory ID. Replace the server and client files together,
  keep the JSON host name stable and recreate both containers. Stop the
  affected proxy immediately if a key leaks. Secure or remove redundant
  bundle copies after deployment.

## GitHub Pages

Run `python3 demo/build.py /tmp/ember-pages` and publish that directory
as the root of the gh-pages branch. This static UI demo uses fictional
services, local browser storage and CDN icons. It has no server, passwords,
Docker access or synchronization with a real installation. Use **Reset demo**
to start over. Do not enter private data.

## Early development

SQLite stores a revision-checked dashboard document. Stale edits are rejected.
Advanced free-grid resizing, per-placement URL variants, Zoraxy, registry
metadata and backup management are pending.
