import type { APIRoute } from 'astro';
import { SITE } from '@/config/site';

/**
 * /sitemap.xml — a stable, human-friendly alias for the sitemap index that
 * @astrojs/sitemap generates. Search Console accepts either URL, and robots.txt
 * lists both, so neither a rename nor a config change can break discovery.
 */
export const GET: APIRoute = () => {
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${new URL('/sitemap-0.xml', SITE.url).href}</loc>
  </sitemap>
</sitemapindex>
`;

  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
