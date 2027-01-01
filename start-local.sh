#!/usr/bin/env sh
set -eu
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1 || ! node -e 'process.exit(Number(process.versions.node.split(".")[0]) >= 24 ? 0 : 1)'; then
  printf '%s\n' 'Please install Node.js 24 or newer.'
  exit 1
fi
[ -f .env ] || cp .env.example .env
printf '%s\n' 'Local default: http://127.0.0.1:3000 . Stop with Ctrl+C.'
exec node --env-file=.env server.mjs
