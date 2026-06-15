#!/usr/bin/env sh
set -eu

ROOT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)"
cd "$ROOT_DIR"

if [ -f .env.production ]; then
  set -a
  . ./.env.production
  set +a
fi

docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
"$ROOT_DIR/scripts/run-migrations.sh"
docker compose -f docker-compose.yml -f docker-compose.prod.yml restart worker
