#!/usr/bin/env bash
set -euo pipefail

# X OAuth mock flow. No contacta api.x.com ni requiere credenciales reales.
# Valida el módulo OAuth directamente; el registro de producción permanece
# temporalmente en 410 hasta que se decida reactivarlo.
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

pnpm exec vitest run \
  server/x.oauth.routes.test.ts \
  server/redirects.test.ts
