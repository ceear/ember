#!/usr/bin/env bash
# Exercise the published image in a disposable project with a loopback-only port.
set -euo pipefail
cd "$(dirname "$0")/.."
work=$(mktemp -d "$(dirname "$PWD")/ember-storage.XXXXXXXX")
export EMBER_VERSION="${TEST_VERSION:-v0.1.0}"
export EMBER_IMAGE=ghcr.io/ceear/ember
export EMBER_PASSWORD="$(openssl rand -hex 18)"
unset EMBER_DATA
project="ember-test-$(openssl rand -hex 6)"
sed 's/"8080:8080"/"127.0.0.1::8080"/' compose.yaml > "$work/compose.yaml"
compose() { docker compose --project-name "$project" -f "$work/compose.yaml" "$@"; }
cleanup() {
  unset EMBER_DATA
  compose down -v
  rm -rf -- "$work"
}
trap cleanup EXIT
start() {
  compose up -d --no-deps --force-recreate ember
  url="http://$(compose port ember 8080)/api"
  curl -fsS --retry 5 --retry-connrefused "$url/version"
  curl -fsS -H 'X-Ember: 1' -c "$work/cookies" -d "\"$EMBER_PASSWORD\"" "$url/login"
}
api() { curl -fsS -H 'X-Ember: 1' -b "$work/cookies" "$@"; }
start
api "$url/state" | python3 -c 'import json,sys; s=json.load(sys.stdin); s.update(Dark=True,Compact=True); s["Views"][0]["Name"]="Persistence test"; print(json.dumps(s))' |
  api -X PUT --data-binary @- "$url/state"
api -d '{"Name":"Sample","Endpoint":"http://proxy.example.org:2375","Address":"example.org","Minutes":0}' "$url/hosts/save"
compose stop ember
mkdir "$work/data"
compose cp ember:/data/. - | tar --no-same-owner -x -C "$work/data"
test -s "$work/data/ember.db"
compose down
export EMBER_DATA="$work/data"
# Match the test runner's ownership without requiring root on the host.
sed -i "/^  ember:$/a\    user: \"$(id -u):$(id -g)\"" "$work/compose.yaml"
for round in 1 2; do
  start
  test "$(docker inspect --format '{{(index .Mounts 0).Source}}' "$(compose ps -q ember)")" = "$EMBER_DATA"
  api "$url/state" | python3 -c 'import json,sys; s=json.load(sys.stdin); assert s["Dark"] and s["Compact"] and s["Views"][0]["Name"]=="Persistence test"'
  api "$url/hosts" | python3 -c 'import json,sys; assert json.load(sys.stdin)[0]["Name"]=="Sample"'
  compose down
done
echo 'Named volume migration and bind mount persistence verified.'
