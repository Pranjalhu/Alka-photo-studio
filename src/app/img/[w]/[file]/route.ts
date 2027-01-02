import fs from 'node:fs/promises';
import { NextResponse } from 'next/server';
import { smallCopy, validWidth } from '@/lib/images';

export const dynamic = 'force-dynamic';

// Fallback only: nginx serves finished copies straight from disk
export async function GET(_: Request, { params }: { params: Promise<{ w: string; file: string }> }) {
  const { w, file } = await params;
  const m = file.match(/^([a-z0-9]{1,60}-(?:w|[st]\d{9})x?)\.(avif|webp)$/);
  const out = m && validWidth(Number(w)) ? await smallCopy(Number(w), m[1], m[2] as 'avif' | 'webp') : null;
  if (!out) return new NextResponse('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
  return new NextResponse(new Uint8Array(await fs.readFile(out)), { headers: { 'Content-Type': `image/${m![2]}`, 'Cache-Control': 'public, max-age=31536000, immutable' } });
}
