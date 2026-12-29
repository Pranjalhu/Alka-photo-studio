import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/site/parts';

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api/', '/go/', '/album/'] }, sitemap: `${SITE}/sitemap.xml` };
}
