import { uploadBase } from './safe';
import type { Focus } from './types';

// Where the face is in a photo. x, y = middle of the face (0 to 1), z = face width compared to the photo width,
// r = photo width / height. Used by the site (cropping) and the admin panel (preview), so both always match.
const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), b);
export const NO_FACE: Focus = { x: 0.5, y: 0.3, z: 0, r: 0.75 };

export const focusOf = (all: Record<string, Focus>, src: string): Focus => all[uploadBase(src)] || NO_FACE;

/** Square cut with the face in the middle, in parts of the photo width: left, top, side */
export function squareCut(f: Focus) {
  const h = 1 / f.r, side = Math.min(f.z ? f.z * 2.2 : 1, 1, h);
  return { x: clamp(f.x - side / 2, 0, 1 - side), y: clamp(f.y * h + side * 0.05 - side / 2, 0, h - side), side };
}

/** Tall 4:5 cut for the album cards: face in the upper part, close enough to be seen well. px = photo width: a small photo is cut less, so it stays sharp */
export function tallCut(f: Focus, px = 0) {
  const h = 1 / f.r, w = Math.min(f.z ? Math.max(f.z * 3.2, 0.6, px ? 680 / px : 0) : 1, 1, h / 1.25), tall = w * 1.25;
  return { x: clamp(f.x - w / 2, 0, 1 - w), y: clamp(f.y * h - tall * 0.38, 0, h - tall), w, h: tall };
}

const p3 = (v: number) => String(Math.round(clamp(v, 0, 0.999) * 1000)).padStart(3, '0');
/** Goes into the file name of the cut photo, so a new face position is always a new address (never an old cached photo) */
export const cutKey = (f: Focus, kind: 's' | 't' = 's') => `${kind}${p3(f.x)}${p3(f.y)}${p3(f.z)}`;

/** CSS object-position that keeps the face in view in a box of shape c (width / height); the face middle sits at height t */
export function facePosition(f: Focus, c: number, t = 0.36) {
  const at = (centre: number, size: number, goal: number) => (size <= 1.001 ? 50 : Math.round(clamp((centre * size - goal) / (size - 1), 0, 1) * 100));
  return `${at(f.x, Math.max(f.r / c, 1), 0.5)}% ${at(f.y, Math.max(c / f.r, 1), t)}%`;
}
