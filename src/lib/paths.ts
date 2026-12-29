import path from 'node:path';
import fs from 'node:fs';

// Everything the admin saves lives here (settings, photos, stats). Survives updates.
export const DATA_DIR = process.env.DATA_DIR || path.join(/*turbopackIgnore: true*/ process.cwd(), 'data');
export const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
export const CACHE_DIR = path.join(DATA_DIR, 'cache');
export const WWW_DIR = path.join(DATA_DIR, 'www'); // ready-made public pages, served straight by nginx
for (const d of [DATA_DIR, UPLOAD_DIR, CACHE_DIR, WWW_DIR]) fs.mkdirSync(d, { recursive: true });

// First run: copy the starting photos (seed/) into uploads. Never overwrites anything.
try {
  const seed = path.join(DATA_DIR, '..', 'seed');
  for (const f of fs.readdirSync(seed)) {
    const to = path.join(UPLOAD_DIR, f);
    if (/^[a-z0-9]+\.webp$/.test(f) && !fs.existsSync(to)) fs.copyFileSync(path.join(seed, f), to);
  }
} catch {}

let n = 0;
// Write to a temp file, force it to disk, then swap: a crash or power cut never leaves a half-written file.
export function atomicWrite(file: string, data: string | Uint8Array, mode?: number, sync = true) {
  const tmp = `${file}.${process.pid}.${Date.now()}.${n++}.tmp`;
  const fd = fs.openSync(tmp, 'w', mode ?? 0o644);
  try { fs.writeFileSync(fd, data); if (sync) fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
  fs.renameSync(tmp, file);
}
export function readJson<T>(file: string, fallback: T): T {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')) as T; } catch { return fallback; }
}
