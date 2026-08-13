#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

if [[ -f .env && "${1:-}" != "--force" ]]; then
  echo ".env already exists. Re-run with --force to overwrite." >&2
  exit 1
fi

rand() { openssl rand -base64 32 | tr -d '\n'; }

cp .env.example .env
set_kv() { # key value
  # portable in-place replace of "KEY=" line
  awk -v k="$1" -v v="$2" 'BEGIN{FS=OFS="="} $1==k{print k"="v; next} {print}' .env > .env.tmp && mv .env.tmp .env
}

set_kv APP_KEYS "$(rand),$(rand)"
set_kv ADMIN_JWT_SECRET "$(rand)"
set_kv API_TOKEN_SALT "$(rand)"
set_kv TRANSFER_TOKEN_SALT "$(rand)"
set_kv JWT_SECRET "$(rand)"
set_kv DATABASE_PASSWORD "$(rand)"

echo "Generated edu-bundle/.env with fresh secrets."
