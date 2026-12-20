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

Mount a local JSON array at /data/hosts.json and certificates under /certs
using the commented Compose mounts. Make files readable by UID 65532.
Use unique stable host names without slashes. Example:

```json
[
  {
    "Name": "Lab",
    "Endpoint": "https://proxy.example.org:2376",
    "Address": "server.example.org",
    "CA": "/certs/ca.pem",
    "Cert": "/certs/client.pem",
    "Key": "/certs/client.key"
  }
]
```

Use a dedicated read-only TLS proxy allowing GET /containers/json.
CA and client credentials are optional when using system trust and no mTLS.
Discovery runs every five minutes and on demand in Settings. Reload the page
to see background changes. The first release reads container labels including
OCI title and description, a single simple Traefik Host rule, common published
web ports and the optional ember.url override. Unknown ports stay in inventory.
After manual edits the service fields are preserved. Failed hosts retain data.

## GitHub Pages

Run `python3 demo/build.py /tmp/ember-pages` and publish that directory
as the root of the gh-pages branch. This static UI demo uses fictional
services, local browser storage and CDN icons. It has no server, passwords,
Docker access or synchronization with a real installation. Use **Reset demo**
to start over. Do not enter private data.

## Early development

SQLite stores a revision-checked dashboard document. Stale edits are rejected.
Advanced free-grid resizing, per-placement URL variants, Zoraxy, registry
metadata, browser-based host configuration and backup management are pending.
