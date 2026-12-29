#!/usr/bin/env bash
# Get the latest code and put it live. The site stays open the whole time.
# If the new version does not start, the old one is put back automatically.
# Settings, photos and stats in data/ are never touched.
set -euo pipefail
cd "$(dirname "$0")/.."
git -c credential.helper= pull --ff-only
npm ci --no-audit --no-fund
npm run build
npm run release
PORT="$(grep -E '^PORT=' .env | cut -d= -f2)"; PORT="${PORT:-3041}"
ok() { for i in $(seq 25); do sleep 1; curl -fs -o /dev/null "http://127.0.0.1:$PORT/" && return 0; done; return 1; }
pm2 restart ecosystem.config.js --update-env
if ok; then echo ">>> Update ho gaya."; exit 0; fi
echo ">>> Naya version start nahi hua, purana wapas la rahe hain..."
if [ -d .next-old ]; then rm -rf .next-bad; mv .next-live .next-bad; mv .next-old .next-live; pm2 restart ecosystem.config.js --update-env; ok && echo ">>> Purana version chal raha hai."; fi
exit 1
