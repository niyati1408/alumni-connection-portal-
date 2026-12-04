#!/usr/bin/env bash
# Generates the RSA keypair used to sign/verify JWTs across all services.
# Auth Service holds the private key (signs tokens); every other service only
# ever needs the public key (verifies tokens). Run this once per environment
# before starting the services. Output is gitignored — never commit these keys.
set -euo pipefail

SERVICES=(auth-service api-gateway student-service alumni-service connection-service chat-service community-service event-service notification-service admin-service)
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TMP_DIR="$(mktemp -d)"

openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 -out "$TMP_DIR/private_key.pem"
openssl rsa -pubout -in "$TMP_DIR/private_key.pem" -out "$TMP_DIR/public_key.pem"

for service in "${SERVICES[@]}"; do
  keys_dir="$ROOT_DIR/backend/$service/src/main/resources/keys"
  mkdir -p "$keys_dir"
  if [ "$service" = "auth-service" ]; then
    cp "$TMP_DIR/private_key.pem" "$keys_dir/private_key.pem"
  fi
  cp "$TMP_DIR/public_key.pem" "$keys_dir/public_key.pem"
  echo "Installed key(s) into $keys_dir"
done

rm -rf "$TMP_DIR"
echo "Done. Private key lives only in auth-service; all other services got the public key only."
