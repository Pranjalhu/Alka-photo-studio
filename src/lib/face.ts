import fs from 'node:fs';
import path from 'node:path';
import sharp, { type Sharp } from 'sharp';
import { DATA_DIR } from './paths';
import { single } from './single';
import type { Focus } from './types';

// Finds the main face in an uploaded photo, on this server only (the photo is never sent anywhere).
// Method and model: "pico" by Nenad Markus, MIT licence (seed/face.LICENSE.txt).
interface Model { depth: number; trees: number; codes: Int8Array; preds: Float32Array; thresh: Float32Array }
type Hit = { r: number; c: number; s: number; q: number };

const model = () => single<{ m: Model | null }>('face_model', () => {
  try {
    const b = fs.readFileSync(path.join(DATA_DIR, '..', 'seed', 'face.bin')), depth = b.readInt32LE(8), trees = b.readInt32LE(12), leaves = 2 ** depth;
    const codes = new Int8Array(trees * leaves * 4), preds = new Float32Array(trees * leaves), thresh = new Float32Array(trees);
    let p = 16;
    for (let t = 0; t < trees; t++) {
      for (let i = 4; i < leaves * 4; i++) codes[t * leaves * 4 + i] = b.readInt8(p++);
      for (let i = 0; i < leaves; i++, p += 4) preds[t * leaves + i] = b.readFloatLE(p);
      thresh[t] = b.readFloatLE(p); p += 4;
    }
    return { m: { depth, trees, codes, preds, thresh } };
  } catch (e) { console.error('face model not loaded:', (e as Error).message); return { m: null }; }
}).m;

function score(m: Model, px: Buffer, w: number, r0: number, c0: number, s: number) {
  const r = r0 * 256, c = c0 * 256, n = 2 ** m.depth, k = m.codes;
  let o = 0;
  for (let t = 0; t < m.trees; t++) {
    let i = 1;
    for (let d = 0; d < m.depth; d++) {
      const a = t * n * 4 + i * 4;
      i = 2 * i + (px[((r + k[a] * s) >> 8) * w + ((c + k[a + 1] * s) >> 8)] <= px[((r + k[a + 2] * s) >> 8) * w + ((c + k[a + 3] * s) >> 8)] ? 1 : 0);
    }
    o += m.preds[t * n + i - n];
    if (o <= m.thresh[t]) return -1;
  }
  return o - m.thresh[m.trees - 1];
}

/** Best face: many overlapping hits add up, so stray single hits lose; a bigger face wins over one in the background */
function best(m: Model, px: Buffer, w: number, h: number): Hit | null {
  const hits: Hit[] = [];
  for (let s = Math.max(24, Math.min(w, h) * 0.07); s <= Math.min(w, h) * 0.98; s *= 1.1) {
    const size = Math.floor(s), step = Math.max(1, Math.floor(size * 0.08)), e = (size >> 1) + 1;
    for (let r = e; r <= h - e; r += step) for (let c = e; c <= w - e; c += step) { const q = score(m, px, w, r, c, size); if (q > 0) hits.push({ r, c, s: size, q }); }
  }
  hits.sort((a, b) => b.q - a.q);
  let top: Hit | null = null;
  for (const a of hits.slice(0, 60)) {
    let r = 0, c = 0, s = 0, q = 0;
    for (const b of hits) if (Math.hypot(a.r - b.r, a.c - b.c) < a.s * 0.35 && b.s < a.s * 1.6 && b.s > a.s * 0.62) { r += b.r * b.q; c += b.c * b.q; s += b.s * b.q; q += b.q; }
    const g = { r: r / q, c: c / q, s: s / q, q };
    if (q > 8 && (!top || q * Math.sqrt(g.s) > top.q * Math.sqrt(top.s))) top = g;
  }
  return top;
}

/** Position of the main face; z is 0 when no face was found (the admin can then set it by hand) */
export async function findFace(photo: Buffer | string): Promise<Focus> {
  const grey = async (im: Sharp) => {
    const { data, info } = await im.toColourspace('b-w').raw().toBuffer({ resolveWithObject: true }), n = info.channels as number;
    return { px: n === 1 ? data : Buffer.from(data.filter((_: number, i: number) => i % n === 0)), w: info.width, h: info.height };
  };
  const up = await grey(sharp(photo, { limitInputPixels: 80e6 }).resize({ width: 420, height: 420, fit: 'inside' }).greyscale());
  const none: Focus = { x: 0.5, y: 0.3, z: 0, r: up.w / up.h }, m = model();
  if (!m) return none;
  let win: Hit | null = null;
  for (const a of [0, -22, 22, -40, 40]) { // tilted heads
    const t = a ? await grey(sharp(up.px, { raw: { width: up.w, height: up.h, channels: 1 } }).rotate(a, { background: '#808080' })) : up;
    const f = best(m, t.px, t.w, t.h);
    if (!f) continue;
    if (a) { // back to the upright photo
      const g = (a * Math.PI) / 180, dx = f.c - t.w / 2, dy = f.r - t.h / 2;
      f.c = up.w / 2 + dx * Math.cos(g) + dy * Math.sin(g); f.r = up.h / 2 - dx * Math.sin(g) + dy * Math.cos(g); f.q *= 0.8;
    }
    if (!win || f.q > win.q) win = f;
  }
  if (!win) return none;
  const n = (v: number) => Math.round(Math.min(Math.max(v, 0), 0.999) * 1000) / 1000;
  return { x: n(win.c / up.w), y: n(win.r / up.h), z: n(win.s / up.w), r: Math.round((up.w / up.h) * 1000) / 1000 };
}
