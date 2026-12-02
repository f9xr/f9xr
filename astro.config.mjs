import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';
import { SITE } from './src/config/site.ts';

const closedGuestPostPages = [
  '/write-for-us/backlink-generator/',
  '/write-for-us/word-counter/',
  '/write-for-us/seo-codebase-auditor/',
];

export default defineConfig({
  site: SITE.url,
  trailingSlash: 'always',
  integrations: [
    mdx(),
    sitemap({
      filter: (page) =>
        !page.includes('/dev/') &&
        !page.includes('/thanks/') &&
        !closedGuestPostPages.some((closed) => page.includes(closed)),
      changefreq: 'weekly',
      priority: 0.7,
      serialize(item) {
        if (item.url === `${SITE.url}/`) item.priority = 1.0;
        if (item.url.includes('/write-for-us/')) item.priority = 0.9;
        return item;
      },
    }),
  ],
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover',
  },
  build: {
    inlineStylesheets: 'auto',
  },
  markdown: {
    shikiConfig: {
      theme: 'github-dark',
    },
  },
});
