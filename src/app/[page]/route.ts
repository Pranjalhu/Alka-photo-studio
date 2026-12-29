import type { NextRequest } from 'next/server';
import { getPage } from '@/lib/site/publish';
import { html } from '@/lib/site/respond';

export const dynamic = 'force-dynamic';
// Policy pages: /privacy-policy, /terms-and-conditions, ...
export async function GET(_: NextRequest, { params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  return html(page === 'index' ? undefined : getPage(page));
}
