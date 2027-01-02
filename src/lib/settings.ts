import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DATA_DIR, UPLOAD_DIR, atomicWrite } from './paths';
import { uploadBase } from './safe';
import { DEFAULTS } from './defaults';
import type { Settings, Btn, Album, ButtonStyle, Focus, Place } from './types';
import { ICONS } from './icon-data';
import { single } from './single';

const FILE = path.join(DATA_DIR, 'settings.json');
const BACKUP = path.join(DATA_DIR, 'settings.last-good.json');

// ---- Strict clean-up of anything the admin sends (types, lengths, ids) ----
type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Obj) : {});
const str = (v: unknown, d: string, max = 500) => (typeof v === 'string' ? v.slice(0, max) : d);
const bool = (v: unknown, d: boolean) => (typeof v === 'boolean' ? v : d);
const list = <T,>(v: unknown, d: T[], max: number): unknown[] => (Array.isArray(v) ? v : d).slice(0, max);
const icon = (v: unknown, d: string) => (typeof v === 'string' && (v === '' || ICONS[v]) ? v : d);
const color = (v: unknown, d: string) => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : d);
const id = (v: unknown, max: number) => String(v ?? '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, max);
const email = (v: unknown) => { const e = str(v, '', 254).trim(); return /^[^\s@<>"']{1,64}@[^\s@<>"']{1,190}\.[a-z]{2,24}$/i.test(e) ? e : ''; };
// A photo that has a sharper version on the disk ("abc.webp" -> "abchd.webp", from seed/) is always replaced by it
const sharper = (b: string) => (b && fs.existsSync(path.join(UPLOAD_DIR, `${b}hd.webp`)) ? `${b}hd` : '');
const photo = (v: unknown, d = '') => { const u = str(v, d, 1000).trim(), hd = sharper(uploadBase(u)); return hd ? `/uploads/${hd}.webp` : u; };
const photos = (v: unknown, d: string[], max: number) => list(v, d, max).map((p) => photo(p)).filter(Boolean);
function uniq<T extends { id: string }>(items: T[]) {
  const seen = new Set<string>();
  for (const x of items) { let v = x.id || crypto.randomBytes(4).toString('hex'); while (seen.has(v)) v += '-' + crypto.randomBytes(2).toString('hex'); seen.add(v); x.id = v; }
  return items;
}
const PLACES: Place[] = ['top', 'mid', 'end'];
const STYLES: ButtonStyle[] = ['lime', 'teal', 'light'];
const num = (v: unknown, a: number, b: number) => (typeof v === 'number' && v >= a && v <= b ? Math.round(v * 1000) / 1000 : null);
function focus(v: unknown): Record<string, Focus> {
  const out: Record<string, Focus> = {};
  for (const [k, f0] of Object.entries(obj(v)).slice(0, 400)) {
    const f = obj(f0), x = num(f.x, 0, 1), y = num(f.y, 0, 1), z = num(f.z, 0, 1), r = num(f.r, 0.05, 20);
    if (/^[a-z0-9]{1,60}$/.test(k) && x !== null && y !== null && z !== null && r !== null) out[k] = { x, y, z, r };
  }
  return out;
}

/** The sharper version of a photo starts with the same face position */
function faces(all: Record<string, Focus>) {
  for (const k of Object.keys(all)) { const hd = sharper(k); if (hd && !all[hd]) all[hd] = all[k]; }
  return all;
}

// An album without its own link opens the Free Demo link (links.ts)
function album(a0: unknown): Album {
  const a = obj(a0);
  return { id: id(a.id, 12), title: str(a.title, '', 120), badge: str(a.badge, '', 40), text: str(a.text, '', 300), url: str(a.url, '', 1000).trim(), images: list(a.images, [], 3).map((x) => photo(x)) };
}

export function normalize(input: unknown): Settings {
  const s = obj(input), D = DEFAULTS;
  const th = obj(s.theme), br = obj(s.brand), of = obj(s.offer), tp = obj(s.top), co = obj(s.collages), he = obj(s.hero), sv = obj(s.services), sp = obj(s.steps), fq = obj(s.faq), bc = obj(s.bottomCta), pr = obj(s.pricing), ft = obj(s.footer), tr = obj(s.tracking);
  const first = list(co.items, D.collages.items, 30).map(album);
  const sliders = uniq(list(s.sliders, D.sliders, 12).map((x0) => {
    const x = obj(x0);
    return { id: id(x.id, 12), enabled: bool(x.enabled, true), title: str(x.title, '', 60), place: PLACES.includes(x.place as Place) ? (x.place as Place) : 'top', items: list(x.items, [], 30).map(album) };
  }));
  uniq([...first, ...sliders.flatMap((x) => x.items)]); // one album id is never used twice on the page
  return {
    theme: { lime: color(th.lime, D.theme.lime), teal: color(th.teal, D.theme.teal), dark: color(th.dark, D.theme.dark), light: color(th.light, D.theme.light) },
    brand: {
      name: str(br.name, D.brand.name, 80), wordmark: str(br.wordmark, D.brand.wordmark, 24), tagline: str(br.tagline, D.brand.tagline, 40),
      monogram: str(br.monogram, D.brand.monogram, 2), logo: photo(br.logo),
      pageTitle: str(br.pageTitle, D.brand.pageTitle, 120), metaDescription: str(br.metaDescription, D.brand.metaDescription, 300),
    },
    offer: { enabled: bool(of.enabled, true), price: str(of.price, D.offer.price, 12), suffix: str(of.suffix, D.offer.suffix, 40), line: str(of.line, D.offer.line, 60) },
    top: { photos: photos(tp.photos, D.top.photos, 9), label: str(tp.label, D.top.label, 40) || D.top.label, cue: str(tp.cue, D.top.cue, 40) },
    focus: faces({ ...D.focus, ...focus(s.focus) }),
    buttons: uniq(list(s.buttons, D.buttons, 8).map((b0): Btn => {
      const b = obj(b0);
      return { id: id(b.id, 30), enabled: bool(b.enabled, true), label: str(b.label, 'Button', 40), sub: str(b.sub, '', 60), url: str(b.url, '', 1000).trim(), icon: icon(b.icon, 'fas fa-link'), style: STYLES.includes(b.style as ButtonStyle) ? (b.style as ButtonStyle) : 'light' };
    })),
    sticky: bool(s.sticky, true),
    collages: {
      enabled: bool(co.enabled, true), title: str(co.title, D.collages.title, 60), linkLabel: str(co.linkLabel, D.collages.linkLabel, 30) || D.collages.linkLabel,
      items: first,
    },
    sliders,
    hero: { enabled: bool(he.enabled, true), title: str(he.title, D.hero.title, 120), text: str(he.text, D.hero.text, 500) },
    services: { enabled: bool(sv.enabled, true), title: str(sv.title, D.services.title, 80), items: list(sv.items, D.services.items, 12).map((x0) => { const x = obj(x0); return { icon: icon(x.icon, 'fas fa-star'), title: str(x.title, '', 80), text: str(x.text, '', 300) }; }) },
    steps: { enabled: bool(sp.enabled, true), title: str(sp.title, D.steps.title, 80), items: list(sp.items, D.steps.items, 6).map((x0) => { const x = obj(x0); return { title: str(x.title, '', 80), text: str(x.text, '', 300) }; }) },
    faq: { enabled: bool(fq.enabled, true), title: str(fq.title, D.faq.title, 80), items: list(fq.items, D.faq.items, 12).map((x0) => { const x = obj(x0); return { q: str(x.q, '', 160), a: str(x.a, '', 500) }; }) },
    bottomCta: { enabled: bool(bc.enabled, true), title: str(bc.title, D.bottomCta.title, 120), text: str(bc.text, D.bottomCta.text, 300), photo: photo(bc.photo, D.bottomCta.photo) },
    pricing: { min: str(pr.min, D.pricing.min, 12), max: str(pr.max, D.pricing.max, 12) },
    footer: {
      legalName: str(ft.legalName, '', 120), address: str(ft.address, '', 300), phone: str(ft.phone, '', 30), email: email(ft.email),
      supportUrl: str(ft.supportUrl, '', 1000).trim(), grievanceName: str(ft.grievanceName, '', 80), grievanceContact: str(ft.grievanceContact, '', 160),
      supportHours: str(ft.supportHours, D.footer.supportHours, 120), disclaimer: str(ft.disclaimer, D.footer.disclaimer, 500),
    },
    tracking: { pixelId: /^\d{8,20}$/.test(str(tr.pixelId, '', 30).trim()) ? str(tr.pixelId, '', 30).trim() : '', ref: bool(tr.ref, false) },
  };
}

// Jan 2027: albums now start at ₹11. Changes ₹9 to ₹11 in the saved texts once (₹99, ₹199 and ₹9.50 stay), then never again,
// so any price typed in the admin panel later is kept as it is.
const PRICE_DONE = path.join(DATA_DIR, 'price-11.done');
function newPrice(file: string): string {
  const text = fs.readFileSync(file, 'utf8');
  if (fs.existsSync(PRICE_DONE)) return text;
  const next = text.replace(/₹(\s?)9(?![\d]|[.,]\d)/g, (_, gap: string) => `₹${gap}11`);
  JSON.parse(next); // never write a damaged file
  try {
    atomicWrite(path.join(DATA_DIR, 'settings.before-price-11.json'), text);
    atomicWrite(FILE, next); atomicWrite(BACKUP, next); atomicWrite(PRICE_DONE, 'done');
  } catch (e) { console.error('price change not saved', (e as Error).message); }
  return next;
}

// If settings.json is ever damaged (disk full, power cut), the last good copy is used instead of the defaults.
function load(): Settings {
  for (const f of [FILE, BACKUP]) {
    try { return normalize(JSON.parse(newPrice(f))); } catch (e) { if ((e as NodeJS.ErrnoException).code !== 'ENOENT') console.error('settings: cannot read', path.basename(f)); }
  }
  return normalize(DEFAULTS);
}

const st = single('settings', () => ({ settings: load(), version: 1 }));
export const getSettings = (): Settings => st.settings;
export const settingsVersion = () => st.version;
export function saveSettings(next: unknown): Settings {
  const s = normalize(next), text = JSON.stringify(s, null, 1);
  atomicWrite(FILE, text);
  atomicWrite(BACKUP, text);
  st.settings = s; st.version++;
  return s;
}
export const resetSettings = () => saveSettings(DEFAULTS);
