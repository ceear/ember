#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
envfile="$(git rev-parse --git-path ember-dev.env)"
if [[ ! -e "$envfile" ]]; then
  (umask 077; printf 'EMBER_PASSWORD=%s\n' "$(openssl rand -hex 18)" > "$envfile")
fi
unset EMBER_PASSWORD
compose() { docker compose --env-file "$envfile" -f compose.dev.yaml "$@"; }
case "${1:-up}" in
  up)
    compose up -d --build
    for attempt in {1..20}; do
      if curl -fsS http://127.0.0.1:8099/api/version >/dev/null 2>&1; then
        echo 'Ember is ready at http://127.0.0.1:8099'
        echo 'Run ./scripts/dev.sh password to show the local admin password.'
        exit 0
      fi
      sleep 1
    done
    compose logs --tail 20 ember
    exit 1 ;;
  password) sed -n 's/^EMBER_PASSWORD=//p' "$envfile" ;;
  logs) compose logs -f ember ;;
  stop) compose down ;;
  *) echo 'Usage: ./scripts/dev.sh [up|password|logs|stop]' >&2; exit 2 ;;
esac
