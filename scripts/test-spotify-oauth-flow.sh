#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

# Esta suite reemplaza fetch, la base de datos y el SDK de sesión con mocks.
# No contacta accounts.spotify.com, api.spotify.com ni ninguna cuenta externa.
pnpm vitest run \
  server/spotify.oauth.success.test.ts \
  client/src/pages/Login.interaction.test.tsx
