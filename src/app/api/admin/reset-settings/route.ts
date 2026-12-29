import type { NextRequest } from 'next/server';
import { adminGuard, json } from '@/lib/http';
import { resetSettings } from '@/lib/settings';
import { publish } from '@/lib/site/publish';

export const dynamic = 'force-dynamic';
export async function POST(req: NextRequest) {
  const deny = await adminGuard(req); if (deny) return deny;
  const s = resetSettings();
  publish(); // public pages rebuilt right away with the new content
  return json(s);
}
