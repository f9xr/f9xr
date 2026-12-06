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
