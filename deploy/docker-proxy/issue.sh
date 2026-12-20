#!/bin/sh
# Generate a distinct trust domain for each proxy. Keep the two bundles separate.
set -eu
umask 077
if [ "$#" -ne 2 ]; then
    echo "Usage: $0 HOST_ID PRIVATE_IPV4" >&2
    exit 2
fi
id=$1
ip=$2
case "$id" in ''|*[!a-zA-Z0-9_-]*) echo "Invalid host ID" >&2; exit 2;; esac
case "$ip" in ''|*[!0-9.]*) echo "Expected an IPv4 address" >&2; exit 2;; esac
base=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
out="$base/bundles/$id"
mkdir -p "$base/bundles"
mkdir "$out"
cd "$out"
mkdir client proxy proxy/tls
cp "$base/compose.yaml" "$base/nginx.conf" proxy/
chmod 644 proxy/nginx.conf
printf 'BIND_IP=%s\n' "$ip" > proxy/.env
tmp=$(mktemp -d)
trap 'rm -f "$tmp/issuer.key" "$tmp/request" "$tmp/extensions"; rmdir "$tmp"' EXIT
openssl req -new -x509 -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 \
    -nodes -days 730 -sha256 -subj "/CN=Ember-$id-CA" \
    -addext "basicConstraints=critical,CA:TRUE,pathlen:0" \
    -addext "keyUsage=critical,keyCertSign,cRLSign" \
    -keyout "$tmp/issuer.key" -out client/ca.crt
cp client/ca.crt proxy/tls/
issue() {
    dest=$1
    purpose=$2
    serial=$3
    openssl req -new -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 \
        -nodes -subj "/CN=Ember-$id-$purpose" -keyout "$dest.key" -out "$tmp/request"
    {
        echo 'basicConstraints=critical,CA:FALSE'
        echo 'keyUsage=critical,digitalSignature'
        echo "extendedKeyUsage=$purpose"
        if [ "$purpose" = serverAuth ]; then echo "subjectAltName=IP:$ip"; fi
    } > "$tmp/extensions"
    openssl x509 -req -in "$tmp/request" -CA client/ca.crt -CAkey "$tmp/issuer.key" \
        -set_serial "$serial" -out "$dest.crt" -days 365 -sha256 -extfile "$tmp/extensions"
}
issue proxy/tls/server serverAuth 1
issue client/client clientAuth 2
openssl verify -CAfile client/ca.crt -purpose sslserver -verify_ip "$ip" proxy/tls/server.crt
openssl verify -CAfile client/ca.crt -purpose sslclient client/client.crt
printf 'Created bundles in %s\n' "$out"
