#!/usr/bin/env bash
# Connects the Telegram bot's sales to this website, so Meta learns who bought.
#   sudo bash deploy/tracking.sh
# Asks for the Meta token (hidden while typing). Safe to run again: Enter keeps the old token.
# Riya's tracking stays as it is: this site's address is only added next to it.
set -euo pipefail
APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"
BOT_DIR="${BOT_DIR:-/opt/telegram_business}"
BOT_SERVICE="${BOT_SERVICE:-master-admin-bot}"
NAME=alka-landing
stop() { echo; echo ">>> Ruk gaya: $*"; echo ">>> Kuch nahi badla."; exit 1; }
[ "$(id -u)" = 0 ] || stop "sudo ke saath chalayein: sudo bash deploy/tracking.sh"
cd "$APP_DIR"
[ -f .env ] || stop "Alka ki .env file nahi mili. Pehle deploy/setup.sh chalayein."
[ -f "$BOT_DIR/.env" ] || stop "Bot ki .env file $BOT_DIR me nahi mili."
# An older bot would read two addresses as one and break the first site's tracking
grep -q 'split(",")' "$BOT_DIR/meta_capi.py" 2>/dev/null || stop "Bot ka code purana hai. Pehle bot update karein, phir ye command dobara chalayein."

get() { { grep -E "^[[:space:]]*$2[[:space:]]*=" "$1" || true; } | tail -1 | cut -d= -f2- | sed -E "s/^[[:space:]]+//; s/[[:space:]]+$//; s/^(['\"])(.*)\1$/\2/"; }
put() { # file key value (value comes through the environment, never on the command line)
  K="$2" V="$3" python3 - "$1" <<'PY'
import os, re, sys, tempfile
p, k, v = sys.argv[1], os.environ["K"], os.environ["V"]
st = os.stat(p); out, done = [], False
for line in open(p, encoding="utf-8").read().splitlines():
    if re.match(r"\s*" + re.escape(k) + r"\s*=", line):
        if not done: out.append(f"{k}={v}"); done = True
    else: out.append(line)
if not done: out.append(f"{k}={v}")
fd, t = tempfile.mkstemp(dir=os.path.dirname(os.path.abspath(p)))
with os.fdopen(fd, "w", encoding="utf-8") as f: f.write("\n".join(out) + "\n"); f.flush(); os.fsync(f.fileno())
os.chmod(t, st.st_mode & 0o777); os.chown(t, st.st_uid, st.st_gid); os.replace(t, p)
PY
}

SITE_URL="$(get .env SITE_URL)"; SITE_URL="${SITE_URL:-https://alkaphotostudio.shop}"; MINE="${SITE_URL%/}/api/meta/purchase"
PORT="$(get .env PORT)"; PORT="${PORT:-3041}"
OLD_TOKEN="$(get .env META_CAPI_TOKEN)"
echo "Meta ka token paste karke Enter dabayein (likhte waqt dikhega nahi)."
[ -n "$OLD_TOKEN" ] && echo "Pehle se ek token laga hai. Wahi rakhna ho to sirf Enter dabayein."
TOKEN=""; read -rs TOKEN || true; echo
TOKEN="$(printf %s "$TOKEN" | tr -d '[:space:]')"; TOKEN="${TOKEN:-$OLD_TOKEN}"
[[ "$TOKEN" =~ ^[A-Za-z0-9]{60,}$ ]] || stop "Token sahi nahi lag raha. Events Manager se poora copy karke dobara chalayein."

SECRET="$(get "$BOT_DIR/.env" META_CAPI_SECRET)"; URLS="$(get "$BOT_DIR/.env" META_CAPI_URL)"
NEW_SECRET=""
if [ "${#SECRET}" -lt 24 ]; then SECRET="$(openssl rand -hex 24)"; NEW_SECRET=1; fi
STAMP="$(date +%Y%m%d-%H%M%S)"
cp -p .env "data/env-before-tracking-$STAMP"; chmod 600 "data/env-before-tracking-$STAMP"
cp -p "$BOT_DIR/.env" "$BOT_DIR/.env.bak-$STAMP"; chmod 600 "$BOT_DIR/.env.bak-$STAMP"

put .env META_CAPI_TOKEN "$TOKEN"
put .env META_CAPI_SECRET "$SECRET"
# The bot's sales list still counts only the Riya bot, so it is not shown in this site's admin panel
put .env SALES_API_URL "http://127.0.0.1:9/off"
pm2 restart ecosystem.config.js --update-env >/dev/null
for i in $(seq 30); do curl -fs -o /dev/null "http://127.0.0.1:$PORT/" && break; sleep 1; done

# The right secret with an unknown code must answer 404; anything else means the site is not ready
CODE="$(printf 'header = "x-capi-secret: %s"\n' "$SECRET" | curl -s -K - -o /dev/null -w '%{http_code}' -H 'content-type: application/json' -d '{"ref":"zzzzzzzz","order_id":"setup-check","value":1}' "http://127.0.0.1:$PORT/api/meta/purchase" || true)"
if [ "$CODE" != 404 ]; then
  cp -p "data/env-before-tracking-$STAMP" .env; pm2 restart ecosystem.config.js --update-env >/dev/null || true
  stop "Website ne sahi jawab nahi diya (code $CODE). Purani setting wapas laga di, bot ko chhua nahi."
fi

[ -n "$NEW_SECRET" ] && put "$BOT_DIR/.env" META_CAPI_SECRET "$SECRET"
case ",$(printf %s "$URLS" | tr -d ' ')," in
  *",$MINE,"*) ;;
  *) put "$BOT_DIR/.env" META_CAPI_URL "${URLS:+$URLS,}$MINE" ;;
esac
systemctl restart "$BOT_SERVICE" || { cp -p "$BOT_DIR/.env.bak-$STAMP" "$BOT_DIR/.env"; systemctl restart "$BOT_SERVICE" || true; echo ">>> Bot restart nahi hua, bot ki purani setting wapas laga di."; exit 1; }
sleep 5
systemctl is-active --quiet "$BOT_SERVICE" || { cp -p "$BOT_DIR/.env.bak-$STAMP" "$BOT_DIR/.env"; systemctl restart "$BOT_SERVICE" || true; echo ">>> Bot chalu nahi hua, purani setting wapas laga di."; exit 1; }

# Payments are confirmed by this separate service; it reads the bot code and settings only when it starts
PAY_SERVICE="${PAY_SERVICE:-payment-webhook}"
if systemctl cat "$PAY_SERVICE" >/dev/null 2>&1; then
  systemctl restart "$PAY_SERVICE" || true; sleep 3
  systemctl is-active --quiet "$PAY_SERVICE" || { echo ">>> Payment service ($PAY_SERVICE) chalu nahi hui. Dekhein: journalctl -u $PAY_SERVICE -n 30"; exit 1; }
fi

echo; echo ">>> Tracking jud gayi."
echo ">>> Ab admin > Meta Pixel me Pixel ID daalein, 'Bot link mein sale tracking code jodo' on karein aur Save dabayein."
