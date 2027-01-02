import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { UPLOAD_DIR, CACHE_DIR, atomicWrite } from './paths';
import { IMG_WIDTHS, uploadBase } from './safe';
import { single } from './single';
import { getSettings } from './settings';
import { cutKey, focusOf, squareCut, tallCut, NO_FACE } from './focus';
import { allAlbums } from './links';
import type { Settings } from './types';

sharp.concurrency(1); // be gentle with the other sites on this server
sharp.cache(false);
const EXT = ['webp', 'jpg', 'png'];
const jobs = single('img_jobs', () => new Map<string, Promise<string | null>>());
const queue = single('img_queue', () => ({ tail: Promise.resolve() as Promise<unknown> }));

const source = (base: string) => EXT.map((e) => path.join(UPLOAD_DIR, `${base}.${e}`)).find((p) => fs.existsSync(p));

/**
 * Small copy of an uploaded photo: made once (one at a time), then always served from disk.
 * name is "photo-w" (whole) or "photo-s123456789" (square cut around the face) or "photo-t123456789" (tall cut).
 * An "x" at the end (only with 720) is the biggest copy: 1080 px wide for a whole photo, 960 px for a cut, for sharp phone screens.
 * Only the cut set in the admin panel is made, so nobody can fill the disk by asking for others.
 */
export function smallCopy(w: number, name: string, fmt: 'avif' | 'webp'): Promise<string | null> {
  const out = path.join(CACHE_DIR, `${w}-${name}.${fmt}`);
  if (fs.existsSync(out)) return Promise.resolve(out);
  const running = jobs.get(out);
  if (running) return running;
  const [base, part = ''] = name.split('-'), big = part.endsWith('x'), cut = big ? part.slice(0, -1) : part, kind = cut[0];
  const f = getSettings().focus[base] || NO_FACE;
  if (big && w !== 720) return Promise.resolve(null);
  const src = cut === 'w' || ((kind === 's' || kind === 't') && cut === cutKey(f, kind)) ? source(base) : undefined;
  if (!src) return Promise.resolve(null);
  const job = queue.tail.then(async () => {
    let im = sharp(src, { limitInputPixels: 80e6 });
    if (kind !== 'w') {
      const m = await im.metadata(), W = m.width, H = m.height, g = { ...f, r: W / H };
      const sq = squareCut(g), c = kind === 't' ? tallCut(g, W) : { x: sq.x, y: sq.y, w: sq.side, h: sq.side };
      const width = Math.max(1, Math.min(Math.round(c.w * W), W)), height = Math.max(1, Math.min(Math.round(c.h * W), H));
      im = im.extract({ left: Math.min(Math.round(c.x * W), W - width), top: Math.min(Math.round(c.y * W), H - height), width, height });
    }
    im = im.resize({ width: big ? (kind === 'w' ? 1080 : 960) : w, withoutEnlargement: true });
    atomicWrite(out, await (fmt === 'avif' ? im.avif({ quality: kind === 'w' ? 62 : 68, effort: 4 }) : im.webp({ quality: kind === 'w' ? 82 : 85, effort: 5, smartSubsample: true })).toBuffer(), undefined, false);
    return out;
  }).catch((e) => { console.error('photo copy failed', path.basename(out), (e as Error).message); return null; }).finally(() => jobs.delete(out));
  queue.tail = job;
  jobs.set(out, job);
  return job;
}

/** Address part of the face cut of a photo: s = square, t = tall */
export const cutName = (s: Settings, src: string, kind: 's' | 't' = 's') => { const b = uploadBase(src); return b ? `${b}-${cutKey(focusOf(s.focus, src), kind)}` : ''; };
export const HERO_W = [480, 720, 1080];
export const ALBUM_W = [480, 720, 960];

// Prepare every size of every photo in use right after a save/start, so no visitor ever waits for it.
export async function warmImages(s: Settings) {
  const want = new Set<string>(), add = (name: string, widths: number[]) => { if (name) for (const w of widths) want.add(`${w} ${name}`); };
  s.top.photos.forEach((p) => { const b = uploadBase(p); if (b) { add(b + '-w', [720, 480]); add(b + '-wx', [720]); } });
  for (const a of allAlbums(s)) a.images.forEach((p) => { const c = cutName(s, p, 't'); if (c) { add(c, [480, 720]); add(c + 'x', [720]); } });
  { const b = uploadBase(s.bottomCta.photo); if (b) add(b + '-w', [480, 720]); }
  add(cutName(s, s.brand.logo), [240]);
  for (const x of want) { const [w, name] = x.split(' '); for (const f of ['avif', 'webp'] as const) await smallCopy(Number(w), name, f); }
}
export const validWidth = (w: number) => (IMG_WIDTHS as readonly number[]).includes(w);
