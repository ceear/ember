#!/usr/bin/env bash
set -euo pipefail
version=${1:?Pass a version such as v0.1.0}
arch=${2:?Pass amd64 or arm64}
[[ "$version" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ && "$arch" =~ ^(amd64|arm64)$ ]]
image="ember:$version"
docker build --platform "linux/$arch" --build-arg VERSION="$version" -t "$image" .
[[ "$(docker image inspect "$image" --format '{{.Architecture}}')" == "$arch" ]]
container=$(docker run -d --rm -p 127.0.0.1::8080 -e EMBER_PASSWORD="$(openssl rand -hex 24)" "$image")
trap 'docker stop "$container" >/dev/null' EXIT
addr=$(docker port "$container" 8080/tcp)
curl -fsS --retry 5 --retry-connrefused "http://$addr/api/version" | grep -F "$version"
mkdir -p dist
docker save "$image" | gzip -n > "dist/ember-$version-linux-$arch.tar.gz"
