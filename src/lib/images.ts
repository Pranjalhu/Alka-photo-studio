import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { UPLOAD_DIR, CACHE_DIR, atomicWrite } from './paths';
import { IMG_WIDTHS, uploadBase } from './safe';
import { single } from './single';
import { getSettings } from './settings';
import { cutKey, focusOf, squareCut, NO_FACE } from './focus';
import type { Settings } from './types';

sharp.concurrency(1); // be gentle with the other sites on this server
sharp.cache(false);
const EXT = ['webp', 'jpg', 'png'];
const jobs = single('img_jobs', () => new Map<string, Promise<string | null>>());
const queue = single('img_queue', () => ({ tail: Promise.resolve() as Promise<unknown> }));

const source = (base: string) => EXT.map((e) => path.join(UPLOAD_DIR, `${base}.${e}`)).find((p) => fs.existsSync(p));

/**
 * Small copy of an uploaded photo: made once (one at a time), then always served from disk.
 * name is "photo" (whole) or "photo-f123456789" (square cut around the face). Only the cut set in the admin panel is made,
 * so nobody can fill the disk by asking for others.
 */
export function smallCopy(w: number, name: string, fmt: 'avif' | 'webp'): Promise<string | null> {
  const out = path.join(CACHE_DIR, `${w}-${name}.${fmt}`);
  if (fs.existsSync(out)) return Promise.resolve(out);
  const running = jobs.get(out);
  if (running) return running;
  const [base, cut] = name.split('-');
  const f = getSettings().focus[base] || NO_FACE;
  const src = cut && cut !== cutKey(f) ? undefined : source(base);
  if (!src) return Promise.resolve(null);
  const job = queue.tail.then(async () => {
    let im = sharp(src, { limitInputPixels: 80e6 });
    if (cut) {
      const m = await im.metadata(), W = m.width, H = m.height, c = squareCut({ ...f, r: W / H });
      const side = Math.max(1, Math.min(Math.round(c.side * W), W, H));
      im = im.extract({ left: Math.min(Math.round(c.x * W), W - side), top: Math.min(Math.round(c.y * W), H - side), width: side, height: side });
    }
    im = im.resize({ width: w, withoutEnlargement: true });
    atomicWrite(out, await (fmt === 'avif' ? im.avif({ quality: 52, effort: 4 }) : im.webp({ quality: 76, effort: 5 })).toBuffer(), undefined, false);
    return out;
  }).catch((e) => { console.error('photo copy failed', path.basename(out), (e as Error).message); return null; }).finally(() => jobs.delete(out));
  queue.tail = job;
  jobs.set(out, job);
  return job;
}

/** Address part of the square face cut of a photo */
export const cutName = (s: Settings, src: string) => { const b = uploadBase(src); return b ? `${b}-${cutKey(focusOf(s.focus, src))}` : ''; };

// Prepare every size of every photo in use right after a save/start, so no visitor ever waits for it.
export async function warmImages(s: Settings) {
  const want = new Set<string>(), add = (name: string, widths: number[]) => { if (name) for (const w of widths) want.add(`${w} ${name}`); };
  s.top.photos.forEach((p) => add(cutName(s, p), [480, 360]));
  add(uploadBase(s.top.photos[0] || ''), [720]); // share preview
  for (const a of s.collages.items) a.images.forEach((p, k) => (k ? add(cutName(s, p), [360, 240]) : add(uploadBase(p), [480, 360, 720])));
  add(uploadBase(s.bottomCta.photo), [480, 720]);
  add(cutName(s, s.brand.logo), [240]);
  for (const x of want) { const [w, name] = x.split(' '); for (const f of ['avif', 'webp'] as const) await smallCopy(Number(w), name, f); }
}
export const validWidth = (w: number) => (IMG_WIDTHS as readonly number[]).includes(w);
