import { getPage } from '@/lib/site/publish';
import { html } from '@/lib/site/respond';

export const dynamic = 'force-dynamic';
export const GET = () => html(getPage('index'));
