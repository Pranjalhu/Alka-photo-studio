# Alka Photo Studio

Landing page with admin panel for **alkaphotostudio.shop**.

## Pehli baar VPS par lagana

```bash
sudo git clone https://github.com/Pranjalhu/Alka-photo-studio.git /opt/alka-photo-studio
cd /opt/alka-photo-studio && sudo bash deploy/setup.sh
```

Script khatam hone par admin password dikhata hai. Ye apna alag port, pm2 naam (`alka-landing`) aur nginx file leta hai, VPS ki dusri sites ko nahi chhedta. Dobara chalana safe hai.

## Update

```bash
cd /opt/alka-photo-studio && sudo bash deploy/update.sh
```

Naya version start na ho to purana apne aap wapas lag jaata hai. `data/` (settings, photos, stats) kabhi nahi badalta.

## Sale tracking (Meta)

```bash
cd /opt/alka-photo-studio && sudo bash deploy/tracking.sh
```

Meta ka token poochta hai aur bot ko is website se jodta hai. Riya ki tracking waise hi rehti hai. Bot ka code pehle naya hona chahiye.

## Admin

`https://alkaphotostudio.shop/admin` : bot ka link (ek baar mein sab jagah), buttons, photos, albums, text, contact details, Meta Pixel ID, rang, password, live visitors aur stats. Save karte hi site par live.

## Kaise kaam karta hai

- Public pages saada HTML hain (`src/lib/site`), koi framework JS nahi. Admin save karte hi `data/www` mein likhe jaate hain aur nginx unhe seedha disk se deta hai, isliye app band ho tab bhi page khulta hai.
- Photos ki chhoti AVIF/WebP copies pehle se bani rehti hain (`data/cache`).
- Albums side mein slide hote hain. Admin > Albums > "Nayi sliding line jodo" se neeche aur sliding lines jodein (12 tak), har line ki jagah bhi chun sakte hain.
- Photo upload hote hi chehra apne aap mil jaata hai aur gol photo mein beech mein aata hai (`src/lib/face.ts`, isi server par, photo kahin bheji nahi jaati). Galat lage to admin mein "Chehra set" se theek karein.
- React sirf `/admin` mein hai. Database nahi hai, sab `data/` ki files mein hai.
- `data/settings.last-good.json` settings ka backup hai, `settings.json` kharab ho to wahi use hota hai.

## Test

```bash
npm run typecheck
npm run loadtest -- https://alkaphotostudio.shop 200 15   # address, users, seconds
```

`.env` aur `data/` kabhi GitHub par nahi daalne hain.
