#!/usr/bin/env bash
set -euo pipefail
export VERCEL_ENV=production
port=${PORT:-3187}
export BASE_URL="http://127.0.0.1:$port"
node node_modules/next/dist/bin/next start -H 127.0.0.1 -p "$port" &
server=$!
trap 'kill "$server" 2>/dev/null || true' EXIT
for attempt in {1..60}; do
  kill -0 "$server"
  if curl -fs "$BASE_URL/" > /dev/null; then break; fi
  sleep 1
done
kill -0 "$server"
curl -fsS "$BASE_URL/" > /dev/null
npm run check:links -- "$BASE_URL"
node scripts/verify-football-observed.mjs
npm run check:browser
