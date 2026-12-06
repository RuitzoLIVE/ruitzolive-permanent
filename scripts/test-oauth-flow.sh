#!/usr/bin/env bash
set -euo pipefail

# Deterministic OAuth smoke suite. It never contacts an OAuth provider and does
# not require client secrets: provider HTTP responses are mocked in Vitest.
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

pnpm exec vitest run \
  server/oauth.flow.test.ts \
  server/redirects.test.ts \
  server/oauth.manus.success.test.ts \
  server/google.oauth.routes.test.ts \
  server/google.oauth.test.ts \
  server/discord.oauth.routes.test.ts \
  server/discord.oauth.success.test.ts \
  server/twitch.oauth.test.ts \
  server/twitch.oauth.success.test.ts \
  server/x.oauth.routes.test.ts \
  server/spotify.oauth.success.test.ts
