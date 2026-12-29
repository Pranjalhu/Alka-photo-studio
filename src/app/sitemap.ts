import type { MetadataRoute } from 'next';
import { POLICIES } from '@/lib/site/policies';
import { SITE } from '@/lib/site/parts';

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${SITE}/`, priority: 1 }, ...POLICIES.map((p) => ({ url: `${SITE}/${p.path}`, priority: 0.3 }))];
}
