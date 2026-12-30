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
 * name is "photo" (whole) or "photo-f123456789" (square cut around the face) or "photo-p123456789" (tall cut).
 * "photo-x" (only with 720) is the whole photo 1080 px wide, for the big front photo. Only the cut set in the admin panel is made,
 * so nobody can fill the disk by asking for others.
 */
export function smallCopy(w: number, name: string, fmt: 'avif' | 'webp'): Promise<string | null> {
  const out = path.join(CACHE_DIR, `${w}-${name}.${fmt}`);
  if (fs.existsSync(out)) return Promise.resolve(out);
  const running = jobs.get(out);
  if (running) return running;
  const [base, cut] = name.split('-');
  const f = getSettings().focus[base] || NO_FACE;
  const big = cut === 'x';
  if (big && w !== 720) return Promise.resolve(null);
  const src = cut && !big && cut !== cutKey(f, cut[0] === 'p' ? 'p' : 'f') ? undefined : source(base);
  if (!src) return Promise.resolve(null);
  const job = queue.tail.then(async () => {
    let im = sharp(src, { limitInputPixels: 80e6 });
    if (cut && !big) {
      const m = await im.metadata(), W = m.width, H = m.height, g = { ...f, r: W / H };
      const sq = squareCut(g), c = cut[0] === 'p' ? tallCut(g) : { x: sq.x, y: sq.y, w: sq.side, h: sq.side };
      const width = Math.max(1, Math.min(Math.round(c.w * W), W)), height = Math.max(1, Math.min(Math.round(c.h * W), H));
      im = im.extract({ left: Math.min(Math.round(c.x * W), W - width), top: Math.min(Math.round(c.y * W), H - height), width, height });
    }
    im = im.resize({ width: big ? 1080 : w, withoutEnlargement: true });
    atomicWrite(out, await (fmt === 'avif' ? im.avif({ quality: 52, effort: 4 }) : im.webp({ quality: 76, effort: 5 })).toBuffer(), undefined, false);
    return out;
  }).catch((e) => { console.error('photo copy failed', path.basename(out), (e as Error).message); return null; }).finally(() => jobs.delete(out));
  queue.tail = job;
  jobs.set(out, job);
  return job;
}

/** Address part of the face cut of a photo: f = square, p = tall */
export const cutName = (s: Settings, src: string, kind: 'f' | 'p' = 'f') => { const b = uploadBase(src); return b ? `${b}-${cutKey(focusOf(s.focus, src), kind)}` : ''; };
export const HERO_W = [480, 720, 1080];
export const ALBUM_W = [360, 480, 720];

// Prepare every size of every photo in use right after a save/start, so no visitor ever waits for it.
export async function warmImages(s: Settings) {
  const want = new Set<string>(), add = (name: string, widths: number[]) => { if (name) for (const w of widths) want.add(`${w} ${name}`); };
  s.top.photos.forEach((p) => { const b = uploadBase(p); if (b) { add(b, [720, 480]); add(b + '-x', [720]); } });
  for (const a of allAlbums(s)) a.images.forEach((p) => add(cutName(s, p, 'p'), ALBUM_W));
  add(uploadBase(s.bottomCta.photo), [480, 720]);
  add(cutName(s, s.brand.logo), [240]);
  for (const x of want) { const [w, name] = x.split(' '); for (const f of ['avif', 'webp'] as const) await smallCopy(Number(w), name, f); }
}
export const validWidth = (w: number) => (IMG_WIDTHS as readonly number[]).includes(w);
