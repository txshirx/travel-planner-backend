#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
export API_IMAGE=planner-api:latest STAGE_HOST=localhost CI_EXERCISE=yes
export STAGE_PASSWORD=$(openssl rand -hex 18)
export STAGE_HASH=$(docker run --rm caddy:2-alpine caddy hash-password --plaintext "$STAGE_PASSWORD")
export CSRF_SECRET=$(openssl rand -hex 32)
export POSTGRES_PASSWORD=$(openssl rand -hex 32)
trap 'docker compose down --volumes' EXIT
docker compose up -d --wait postgres redis
docker compose run --rm --no-deps migrate
docker compose up -d --wait --wait-timeout 100
for i in {1..20}; do
 if docker compose exec -T gateway cat /data/caddy/pki/authorities/local/root.crt > "$RUNNER_TEMP/planner.crt"; then break; fi
 sleep 1
done
export CURL_CA_BUNDLE="$RUNNER_TEMP/planner.crt"
bash smoke.sh
