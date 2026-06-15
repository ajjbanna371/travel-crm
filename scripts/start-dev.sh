#!/usr/bin/env sh
set -eu

ROOT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)"
cd "$ROOT_DIR"

if [ -f .env.production ]; then
  set -a
  . ./.env.production
  set +a
elif [ -f .env ]; then
  set -a
  . ./.env
  set +a
fi

node --import tsx src/workers/index.ts &
WORKERS_PID="$!"

cleanup() {
  kill "$WORKERS_PID" >/dev/null 2>&1 || true
}

trap cleanup INT TERM EXIT

next dev
