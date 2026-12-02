#!/usr/bin/env bash
set -euo pipefail

hotel_script_dir="$(CDPATH= cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
hotel_project_dir="$(CDPATH= cd -- "$hotel_script_dir/../.." && pwd)"
hotel_deploy_dir="$hotel_project_dir/hotel-back/deploy"
if [[ -f "$hotel_project_dir/docker-compose.yml" ]]; then
  hotel_deploy_dir="$hotel_project_dir"
fi
if [[ ! -f "$hotel_deploy_dir/docker-compose.yml" ]]; then
  echo "Clone hotel-back beside hotel-front and configure hotel-back/deploy first." >&2
  exit 1
fi
hotel_compose=(docker compose --project-directory "$hotel_deploy_dir" --env-file "$hotel_deploy_dir/.env" -f "$hotel_deploy_dir/docker-compose.yml")

"${hotel_compose[@]}" up -d --wait mysql redis
"${hotel_compose[@]}" build backend frontend
"${hotel_compose[@]}" up -d --no-deps --no-build --force-recreate --wait backend frontend
"${hotel_compose[@]}" exec -T frontend node scripts/verify-persian-calendar.mjs --url http://127.0.0.1:3000/
"${hotel_compose[@]}" port frontend 3000
