#!/usr/bin/env bash
set -u
BASE='https://ws.audioscrobbler.com/2.0/'
for method in user.getinfo user.gettopartists user.gettopalbums user.getrecenttracks; do
  echo "=== $method ==="
  curl -sS -L --max-time 15 \
    -A 'RuitzoLIVE/1.0 (+https://ruitzolive.blogspot.com)' \
    -w '\nHTTP_STATUS=%{http_code}\nCONTENT_TYPE=%{content_type}\nREMOTE_IP=%{remote_ip}\n' \
    --get "$BASE" \
    --data-urlencode "method=$method" \
    --data-urlencode 'user=Ruitzo' \
    --data-urlencode "api_key=${LASTFM_API_KEY:-}" \
    --data-urlencode 'format=json' | head -c 1200
  printf '\n\n'
done
