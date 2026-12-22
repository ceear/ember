# Ember

A self-hosted dashboard for your homelab. Add links by hand or discover web
apps on your Docker hosts. Organize them into groups and views for your
monitoring tools, media apps and other services.

**[Live preview on GitHub Pages](https://ceear.github.io/ember/)** · [Docker setup](#run-with-docker-compose) · [Documentation](docs/README.md)

The preview uses sample data and shows the current `main` branch.
The Docker image follows [stable releases](https://github.com/ceear/ember/releases).

[![Ember dashboard with pending services and groups for monitoring, files and media](docs/dashboard.png)](https://ceear.github.io/ember/)

## Run with Docker Compose

Use Linux containers on AMD64 or ARM64 with Docker Compose v2 or later.
Download the Compose file for the latest release into a new directory.

```sh
mkdir ember && cd ember
curl -fsSLo compose.yaml https://github.com/ceear/ember/releases/latest/download/compose.yaml
```

Create a private `.env` file beside `compose.yaml`. Add one line,
`EMBER_PASSWORD=<password>`, replacing `<password>` with a unique password
of at least 12 characters.

Anyone who can reach port 8080 can see the links in your groups.
Editing requires sign-in by default. Keep Ember on a trusted network and
[use HTTPS for remote sign-in](docs/README.md#access-and-settings).

```sh
docker compose up -d
```

Open [localhost:8080](http://localhost:8080) or your server's address on
port 8080. Select **Sign in**, then **+ → Add new service**. Drag the saved
card from **Pending** into **System**. Ember stores your dashboard in the
`ember-data` volume.

## Optional Docker discovery

On the same host, run `docker compose --profile discovery up -d`.
The bundled socket proxy allows container reads, including logs. Keep it
on the private Compose network.

1. Open **Settings → Docker connections → Add connection → Docker API**.
2. Keep `http://socket-proxy:2375` as the endpoint. Enter the Docker host's
   LAN IP as the service address for your browser.
3. Choose **Test connection**, **Save**, then **Scan now**. Find apps in
   **Pending**. Scans repeat every five minutes by default.

[Connect Arcane Manager](docs/README.md#arcane-manager) · [Connect a remote Docker host](docs/README.md#remote-docker-hosts)
