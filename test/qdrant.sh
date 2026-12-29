#!/usr/bin/env bash
set -euo pipefail

# If the port is occupied, abort before issuing any Qdrant requests.
container=$(docker run -d --rm -p 127.0.0.1:16333:6333 qdrant/qdrant:v1.21.0@sha256:2cbc4543e574deb7df55e41eea0acfe577765ed5c3eebd850e9b6000466aeb23)
trap 'docker stop "$container" >/dev/null' EXIT
curl --fail --silent --retry 30 --retry-delay 1 --retry-all-errors \
  --max-time 3 http://127.0.0.1:16333/readyz >/dev/null
env -u NODE_OPTIONS node scripts/verify-qdrant.mjs node_modules/.canary
