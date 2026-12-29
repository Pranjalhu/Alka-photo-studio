#!/usr/bin/env bash
# Setup on an Ubuntu VPS. Safe to run again at any time.
#   sudo bash deploy/setup.sh [domain]
# Only this site is touched: own port, own pm2 name, own nginx file. Other sites keep running.
set -euo pipefail
DOMAIN="${1:-alkaphotostudio.shop}"
APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"
NAME=alka-landing
SITE=/etc/nginx/sites-available/$NAME
[ "$(id -u)" = 0 ] || { echo "sudo ke saath chalayein: sudo bash deploy/setup.sh"; exit 1; }
[[ "$DOMAIN" =~ ^[a-z0-9.-]+$ ]] || { echo "Domain sahi nahi hai: $DOMAIN"; exit 1; }
case "$APP_DIR" in /root*|*" "*) echo "Project ko /opt mein rakhein (jaise /opt/alka-photo-studio)"; exit 1;; esac
cd "$APP_DIR"
export DEBIAN_FRONTEND=noninteractive

NODE_MAJOR="$(node -v 2>/dev/null | sed 's/v\([0-9]*\).*/\1/' || true)"
if [ -z "$NODE_MAJOR" ]; then curl -fsSL https://deb.nodesource.com/setup_22.x | bash -; apt-get install -y nodejs; NODE_MAJOR=22; fi
[ "$NODE_MAJOR" -ge 20 ] || { echo "Node.js $NODE_MAJOR purana hai, 20 ya naya chahiye. Dusri sites ke liye khud nahi badla."; exit 1; }
command -v nginx >/dev/null || apt-get install -y nginx
command -v certbot >/dev/null || apt-get install -y certbot python3-certbot-nginx
command -v pm2 >/dev/null || npm i -g pm2

if [ ! -f .env ]; then
  cp .env.example .env; chmod 600 .env
  PW="$(openssl rand -hex 8)"
  sed -i "s/^ADMIN_PASSWORD=.*/ADMIN_PASSWORD=$PW/; s/^SESSION_SECRET=.*/SESSION_SECRET=$(openssl rand -hex 32)/; s#^SITE_URL=.*#SITE_URL=https://$DOMAIN#" .env
  NEW_PW="$PW"
fi
PORT="$(grep -E '^PORT=' .env | cut -d= -f2)"; PORT="${PORT:-3041}"
if ! pm2 describe $NAME >/dev/null 2>&1; then
  while ss -ltn | grep -q ":$PORT "; do PORT=$((PORT+1)); done
  sed -i "s/^PORT=.*/PORT=$PORT/" .env
fi

echo ">>> Packages aur build (2-4 minute)..."
mkdir -p data/uploads data/cache data/www
npm ci --no-audit --no-fund
npm run build
npm run release
chmod 755 "$APP_DIR" data data/uploads data/cache data/www
pm2 startOrRestart ecosystem.config.js --update-env
pm2 save
pm2 startup systemd -u root --hp /root >/dev/null || true
for i in $(seq 30); do curl -fs -o /dev/null "http://127.0.0.1:$PORT/" && break; sleep 1; done
curl -fs -o /dev/null "http://127.0.0.1:$PORT/" || { echo "App start nahi hua. Dekhein: pm2 logs $NAME"; exit 1; }

# SSL certificate (renews by itself through certbot's own timer)
CERT=/etc/letsencrypt/live/$DOMAIN
if [ ! -f "$CERT/fullchain.pem" ]; then
  printf 'server {\n    listen 80;\n    server_name %s www.%s;\n    location / { return 200 "setup"; }\n}\n' "$DOMAIN" "$DOMAIN" > "$SITE"
  ln -sf "$SITE" /etc/nginx/sites-enabled/$NAME
  nginx -t && systemctl reload nginx
  C="certbot certonly --nginx --cert-name $DOMAIN --non-interactive --agree-tos --register-unsafely-without-email"
  $C -d "$DOMAIN" -d "www.$DOMAIN" --deploy-hook "systemctl reload nginx" || $C -d "$DOMAIN" --deploy-hook "systemctl reload nginx" || {
    echo ">>> SSL nahi laga. Domain ka A record is VPS ke IP par hona chahiye. Theek karke yahi command dobara chalayein."; exit 1; }
fi

# nginx: HTTP/2 is written differently in old and new versions
V="$(nginx -v 2>&1 | sed 's/.*nginx\/\([0-9.]*\).*/\1/')"
if [ "$(printf '%s\n1.25.1\n' "$V" | sort -V | head -1)" = 1.25.1 ]; then H2_OLD=""; H2_NEW="http2 on;"; else H2_OLD=" http2"; H2_NEW=""; fi
[ -f "$SITE" ] && cp "$SITE" "/tmp/$NAME.nginx.bak"
sed -e "s#__DOMAIN__#$DOMAIN#g; s#__APP_DIR__#$APP_DIR#g; s#__PORT__#$PORT#g; s#__CERT__#$CERT#g; s#__H2_OLD__#$H2_OLD#g; s#__H2_NEW__#$H2_NEW#g" deploy/nginx.conf > "$SITE"
ln -sf "$SITE" /etc/nginx/sites-enabled/$NAME
# Ubuntu's default (768) is too few for a big ad rush; raise it once (old file kept as nginx.conf.before-alka)
NG=/etc/nginx/nginx.conf
WC="$(sed -n 's/^[[:space:]]*worker_connections[[:space:]]*\([0-9]*\);.*/\1/p' $NG | head -1)"
if [ -n "$WC" ] && [ "$WC" -lt 4096 ]; then
  [ -f $NG.before-alka ] || cp $NG $NG.before-alka
  sed -i 's/^\([[:space:]]*worker_connections[[:space:]]*\)[0-9]*;/\14096;/' $NG
  grep -q worker_rlimit_nofile $NG || sed -i '1i worker_rlimit_nofile 16384;' $NG
  nginx -t 2>/dev/null || cp $NG.before-alka $NG
fi
if nginx -t; then systemctl reload nginx; else cp "/tmp/$NAME.nginx.bak" "$SITE"; echo ">>> nginx config mein dikkat, purani wapas laga di."; exit 1; fi

echo
echo ">>> Ho gaya:  https://$DOMAIN"
echo ">>> Admin:    https://$DOMAIN/admin"
[ -n "${NEW_PW:-}" ] && echo ">>> Admin password: $NEW_PW   (login karke badal lein)"
exit 0
