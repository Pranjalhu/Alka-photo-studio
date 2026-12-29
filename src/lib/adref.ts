import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DATA_DIR, atomicWrite, readJson } from './paths';
import { getSettings } from './settings';
import { today } from './stats';

// Purchase tracking (Meta Conversions API).
// 1) The page gives each visit a ref code and saves the ad-click details here (/api/ref).
// 2) The code rides along in the Telegram start link (…?start=plan_5-r<code>).
// 3) When the bot gets a payment it calls /api/meta/purchase with the code + amount,
//    and we send a "Purchase" event to Meta. The Meta token never leaves this server.
// Nothing personal is stored or sent: no names, phones or plan names.

export const REF_DIR = path.join(DATA_DIR, 'refs');
fs.mkdirSync(REF_DIR, { recursive: true });
const LOG_FILE = path.join(DATA_DIR, 'capi-log.jsonl');
const MAX_AGE_MS = 95 * 86400_000;
export const REF_OK = /^[a-z0-9]{8}$/;

export type AdRef = { t: number; ip: string; ua: string; fbc: string; fbp: string; url: string };

const clip = (v: unknown, n: number) => (typeof v === 'string' ? v.slice(0, n) : '');
const FBC_OK = /^fb\.[0-9]\.[0-9]{10,14}\.[A-Za-z0-9_\-.]{10,500}$/;
const FBP_OK = /^fb\.[0-9]\.[0-9]{10,14}\.[0-9]{5,25}$/;

// One folder per day (refs/2026-12-29/<code>.json): old days are removed as whole folders,
// so this stays fast even after years of heavy ad traffic.
const DAY_OK = /^\d{4}-\d{2}-\d{2}$/;
const days = () => fs.readdirSync(REF_DIR).filter((d) => DAY_OK.test(d)).sort().reverse();
function findRef(code: string): string {
  for (const d of days()) { const p = path.join(REF_DIR, d, `${code}.json`); if (fs.existsSync(p)) return p; }
  return '';
}
let cleaned = '';
function cleanupDaily() {
  const d = today();
  if (cleaned === d) return;
  cleaned = d;
  const oldest = new Date(Date.now() - MAX_AGE_MS).toISOString().slice(0, 10);
  for (const x of days()) if (x < oldest) fs.rm(path.join(REF_DIR, x), { recursive: true, force: true }, () => {});
}

export function saveRef(code: string, raw: Record<string, unknown>, ip: string, ua: string): boolean {
  if (!REF_OK.test(code)) return false;
  const fbc = clip(raw.fbc, 600), fbp = clip(raw.fbp, 80);
  let url = clip(raw.url, 500);
  try { const u = new URL(url); url = u.origin + u.pathname; } catch { url = ''; }
  const dir = path.join(REF_DIR, today()), file = path.join(dir, `${code}.json`);
  const old = readJson<AdRef | null>(file, null);
  const ref: AdRef = {
    t: old?.t || Date.now(),
    ip: (old?.ip || ip).slice(0, 64),
    ua: (old?.ua || ua).slice(0, 400),
    fbc: old?.fbc || (FBC_OK.test(fbc) ? fbc : ''),
    fbp: old?.fbp || (FBP_OK.test(fbp) ? fbp : ''),
    url: old?.url || url,
  };
  fs.mkdirSync(dir, { recursive: true });
  atomicWrite(file, JSON.stringify(ref), undefined, false);
  cleanupDaily();
  return true;
}

export function getRef(code: string): AdRef | null {
  if (!REF_OK.test(code)) return null;
  const file = findRef(code);
  const r = file ? readJson<AdRef | null>(file, null) : null;
  if (!r || Date.now() - r.t > MAX_AGE_MS) return null;
  return r;
}

export function secretOk(given: string | null): boolean {
  const want = process.env.META_CAPI_SECRET || '';
  if (want.length < 24 || !given) return false;
  const a = Buffer.from(given), b = Buffer.from(want);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function logLine(o: Record<string, unknown>) {
  try {
    // keep the log small: start a new file at 5 MB, keep one old one
    try { if (fs.statSync(LOG_FILE).size > 5e6) fs.renameSync(LOG_FILE, LOG_FILE + '.old'); } catch {}
    fs.appendFileSync(LOG_FILE, JSON.stringify({ at: new Date().toISOString(), ...o }) + '\n'); } catch {}
}

export type PurchaseIn = { ref: string; order_id: string; value: number; currency: string; uid: string };

export async function sendPurchase(p: PurchaseIn, ref: AdRef): Promise<{ ok: boolean; status: number; body: string }> {
  const token = process.env.META_CAPI_TOKEN || '';
  const pixel = getSettings().tracking.pixelId;
  if (!token || !pixel) return { ok: false, status: 503, body: 'Meta token or pixel id not set' };
  const ver = process.env.META_GRAPH_VERSION || 'v24.0';
  const base = process.env.META_GRAPH_URL || 'https://graph.facebook.com';
  const user_data: Record<string, unknown> = { client_user_agent: ref.ua || undefined, client_ip_address: ref.ip || undefined };
  if (ref.fbc) user_data.fbc = ref.fbc;
  if (ref.fbp) user_data.fbp = ref.fbp;
  if (/^[a-f0-9]{64}$/.test(p.uid)) user_data.external_id = [p.uid];
  const event = {
    event_name: 'Purchase',
    event_time: Math.floor(Date.now() / 1000),
    // order number is hashed so no plan code / order format reaches Meta (still unique per order)
    event_id: 'o_' + crypto.createHash('sha256').update(`alka:${p.order_id}`).digest('hex').slice(0, 32),
    action_source: 'website',
    event_source_url: ref.url || process.env.SITE_URL || undefined,
    user_data,
    custom_data: { value: p.value, currency: p.currency },
  };
  const payload: Record<string, unknown> = { data: [event], access_token: token };
  if (process.env.META_TEST_EVENT_CODE) payload.test_event_code = process.env.META_TEST_EVENT_CODE;
  let status = 0, body = '';
  try {
    const r = await fetch(`${base}/${ver}/${pixel}/events`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15_000),
    });
    status = r.status; body = (await r.text()).slice(0, 400);
  } catch (e) {
    status = 599; body = String((e as Error)?.message || e).slice(0, 200);
  }
  const ok = status >= 200 && status < 300;
  logLine({ order: crypto.createHash('sha256').update(`alka:${p.order_id}`).digest('hex').slice(0, 12), value: p.value, ok, status, fbc: !!ref.fbc, fbp: !!ref.fbp, resp: ok ? body : body.replace(token, '***') });
  return { ok, status, body };
}
