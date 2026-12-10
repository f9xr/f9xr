/**
 * SEO information consistency audit.
 * Runs against the built `dist/` output and fails when facts drift.
 *
 * Usage: node scripts/audit-seo.mjs
 * Exit code: 0 = pass (warnings allowed), 1 = errors.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const dist = path.join(root, 'dist');
const reportDir = path.join(root, 'reports');

const errors = [];
const warnings = [];
const fail = (page, message) => errors.push({ page, message });
const warn = (page, message) => warnings.push({ page, message });

const decode = (value = '') =>
  value
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)));

const walk = (dir) =>
  fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) =>
      entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)],
    );

const readConfig = () => {
  const source = fs.readFileSync(path.join(root, 'src/config/site.ts'), 'utf8');
  const pick = (key) => (source.match(new RegExp(`${key}:\\s*'([^']*)'`)) || [])[1];
  const socialsStart = source.indexOf('socials: [');
  const socialsEnd = source.indexOf('],', socialsStart);
  const socialsBlock = socialsStart >= 0 ? source.slice(socialsStart, socialsEnd) : '';
  const socialUrls = [...socialsBlock.matchAll(/url:\s*'([^']+)'/g)].map((m) => m[1]);
  return {
    name: pick('name'),
    email: pick('email'),
    phoneDisplay: pick('phoneDisplay'),
    phoneHref: pick('phoneHref'),
    url: pick('url'),
    agencyUrl: pick('agencyUrl'),
    socialUrls,
  };
};

const config = readConfig();

const attrs = (tag) => {
  const out = {};
  for (const match of tag.matchAll(/([a-zA-Z:-]+)="([^"]*)"/g)) {
    out[match[1].toLowerCase()] = decode(match[2]);
  }
  return out;
};

const parsePage = (file) => {
  const html = fs.readFileSync(file, 'utf8');
  const relative = file.split(path.sep).join('/').replace(`${dist}/`, '');
  const metas = [...html.matchAll(/<meta\b[^>]*>/g)].map((m) => attrs(m[0]));
  const links = [...html.matchAll(/<link\b[^>]*>/g)].map((m) => attrs(m[0]));
  const findMeta = (name, property = name) =>
    metas.find((meta) => meta.name === name || meta.property === property);
  return {
    html,
    relative,
    title: decode((html.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || ''),
    description: findMeta('description')?.content || '',
    canonical: links.find((link) => link.rel === 'canonical')?.href || '',
    hreflang: links.filter((link) => link.rel === 'alternate' && link.hreflang).map((link) => link),
    robots: findMeta('robots')?.content || '',
    ogTitle: findMeta('og:title', 'og:title')?.content || '',
    ogDescription: findMeta('og:description', 'og:description')?.content || '',
    ogUrl: findMeta('og:url', 'og:url')?.content || '',
    ogImage: findMeta('og:image', 'og:image')?.content || '',
    twitter: {
      card: findMeta('twitter:card')?.content || '',
      title: findMeta('twitter:title')?.content || '',
      description: findMeta('twitter:description')?.content || '',
      image: findMeta('twitter:image')?.content || '',
    },
    h1Count: (html.match(/<h1\b/g) || []).length,
    jsonLd: [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(
      (m) => m[1],
    ),
    images: [...html.matchAll(/<img\b[^>]*>/g)].map((m) => attrs(m[0])),
    emails: [...new Set(html.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) || [])],
    tels: [...new Set([...html.matchAll(/href="tel:([^"]+)"/g)].map((m) => m[1]))],
    isNoindex: /noindex/i.test(findMeta('robots')?.content || ''),
    htmlText: html,
  };
};

if (!fs.existsSync(dist)) {
  console.error('dist/ not found. Run `npm run build` first.');
  process.exit(1);
}

const files = walk(dist).filter((file) => file.endsWith('.html'));
const pages = files.map((file) => ({ file, ...parsePage(file) }));
const byUrl = new Map(pages.map((page) => [page.canonical, page]));

const assetExists = (absoluteUrl) => {
  try {
    const parsed = new URL(absoluteUrl);
    if (parsed.origin !== new URL(config.url).origin) return false;
    const assetPath = path.join(dist, decodeURIComponent(parsed.pathname));
    return fs.existsSync(assetPath) && fs.statSync(assetPath).isFile();
  } catch {
    return false;
  }
};

const sitemapFile = path.join(dist, 'sitemap-0.xml');
const sitemapUrls = new Set();
if (fs.existsSync(sitemapFile)) {
  const xml = fs.readFileSync(sitemapFile, 'utf8');
  for (const match of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) sitemapUrls.add(match[1].trim());
} else {
  fail('sitemap-0.xml', 'Sitemap file is missing from dist/.');
}

const checkPage = (page) => {
  const where = page.canonical || page.relative;
  const titleLength = page.title.length;
  const descriptionLength = page.description.length;

  if (!page.title) fail(where, 'Missing <title>.');
  else {
    if (titleLength < 30 || titleLength > 70) {
      fail(where, `Title is ${titleLength} chars (allowed 30-70).`);
    } else if (titleLength < 50 || titleLength > 60) {
      warn(where, `Title is ${titleLength} chars (ideal 50-60).`);
    }
    if (!page.title.includes(config.name)) {
      warn(where, `Title does not include the brand name "${config.name}".`);
    }
  }

  if (!page.description) fail(where, 'Missing meta description.');
  else if (descriptionLength < 70 || descriptionLength > 200) {
    fail(where, `Meta description is ${descriptionLength} chars (allowed 70-200).`);
  } else if (descriptionLength < 140 || descriptionLength > 160) {
    warn(where, `Meta description is ${descriptionLength} chars (ideal 140-160).`);
  }

  if (page.h1Count !== 1) fail(where, `Expected exactly one <h1>, found ${page.h1Count}.`);

  if (!page.canonical) fail(where, 'Missing canonical link.');
  else if (!page.canonical.startsWith('http')) {
    fail(where, 'Canonical is not absolute.');
  } else {
    if (new URL(page.canonical).origin !== new URL(config.url).origin) {
      fail(where, 'Canonical points to another host.');
    }
    if (!page.canonical.endsWith('/')) fail(where, 'Canonical violates the trailing-slash policy.');
  }

  if (!page.robots) warn(where, 'Missing robots meta tag.');

  if (!page.ogTitle) fail(where, 'Missing og:title.');
  else if (page.ogTitle !== page.title) fail(where, 'og:title does not match <title>.');
  if (!page.ogDescription) fail(where, 'Missing og:description.');
  else if (page.ogDescription !== page.description) {
    fail(where, 'og:description does not match the meta description.');
  }
  if (!page.ogUrl) fail(where, 'Missing og:url.');
  else if (page.ogUrl !== page.canonical) fail(where, 'og:url does not match the canonical URL.');
  if (!page.ogImage) fail(where, 'Missing og:image.');
  else if (!assetExists(page.ogImage)) fail(where, `og:image file not found: ${page.ogImage}`);

  if (page.twitter.card !== 'summary_large_image') fail(where, 'Missing or wrong twitter:card.');
  if (!page.twitter.title) fail(where, 'Missing twitter:title.');
  else if (page.twitter.title !== page.title) fail(where, 'twitter:title does not match <title>.');
  if (!page.twitter.description) fail(where, 'Missing twitter:description.');
  else if (page.twitter.description !== page.description) {
    fail(where, 'twitter:description does not match the meta description.');
  }
  if (!page.twitter.image) fail(where, 'Missing twitter:image.');
  else if (!assetExists(page.twitter.image)) {
    fail(where, `twitter:image file not found: ${page.twitter.image}`);
  }

  const langs = page.hreflang.map((link) => link.hreflang).sort();
  if (langs.length && langs.join(',') !== 'en,x-default') {
    fail(where, `hreflang must be exactly en + x-default, found: ${langs.join(', ')}`);
  }

  for (const image of page.images) {
    if (!('alt' in image)) fail(where, `<img> without alt: ${image.src || '(no src)'}`);
    if (!image.width || !image.height) {
      fail(where, `<img> without width/height: ${image.src || '(no src)'}`);
    }
  }

  for (const email of page.emails) {
    if (email !== config.email)
      fail(where, `Hard-coded email "${email}" (expected ${config.email}).`);
  }
  for (const tel of page.tels) {
    if (tel.replace(/[\s-]/g, '') !== config.phoneHref.replace(/[\s-]/g, '')) {
      fail(where, `Hard-coded phone link "${tel}" (expected ${config.phoneHref}).`);
    }
  }
  if (/twitter\.com|x\.com/i.test(page.html)) fail(where, 'Page still references X/Twitter.');

  for (const socialUrl of config.socialUrls) {
    if (!page.html.includes(socialUrl)) {
      warn(where, `Social profile missing from page: ${socialUrl}`);
    }
  }

  for (const raw of page.jsonLd) {
    let data;
    try {
      data = JSON.parse(raw);
    } catch (error) {
      fail(where, `Invalid JSON-LD: ${error.message}`);
      continue;
    }
    const stack = [data];
    while (stack.length) {
      const node = stack.pop();
      if (!node || typeof node !== 'object') continue;
      if (Array.isArray(node)) {
        stack.push(...node);
        continue;
      }
      if (node['@type'] === 'Organization') {
        if (node.name !== config.name)
          fail(where, 'JSON-LD Organization name differs from config.');
        if (node.email !== config.email)
          fail(where, 'JSON-LD Organization email differs from config.');
        if (node.telephone !== config.phoneHref && node.telephone !== config.phoneDisplay) {
          fail(where, 'JSON-LD Organization telephone differs from config.');
        }
        for (const url of node.sameAs || []) {
          if (url !== config.agencyUrl && !config.socialUrls.includes(url)) {
            fail(where, `JSON-LD sameAs is not in the config: ${url}`);
          }
        }
      }
      if (node['@type'] === 'BreadcrumbList' && !Array.isArray(node.itemListElement)) {
        fail(where, 'BreadcrumbList has no itemListElement array.');
      }
      for (const value of Object.values(node)) {
        if (value && typeof value === 'object') stack.push(value);
      }
    }
  }

  if (page.isNoindex) {
    if (sitemapUrls.has(page.canonical)) fail(where, 'noindex page is present in the sitemap.');
  } else if (!sitemapUrls.has(page.canonical)) {
    fail(where, 'Indexable page is missing from the sitemap.');
  }
};

for (const page of pages) checkPage(page);

const robotsFile = path.join(dist, 'robots.txt');
if (!fs.existsSync(robotsFile)) fail('robots.txt', 'Missing from dist/.');
else {
  const robots = fs.readFileSync(robotsFile, 'utf8');

  // Group directives by user-agent so a blocked bot (Disallow: /) is not
  // mistaken for a site-wide block. Only the wildcard group applies to all.
  const groups = [];
  let group = null;
  for (const rawLine of robots.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, '').trim();
    if (!line || !line.includes(':')) continue;
    const separator = line.indexOf(':');
    const key = line.slice(0, separator).trim().toLowerCase();
    const value = line.slice(separator + 1).trim();
    if (key === 'user-agent') {
      if (!group || group.rules.length > 0) {
        group = { agents: [], rules: [] };
        groups.push(group);
      }
      group.agents.push(value.toLowerCase());
    } else if ((key === 'allow' || key === 'disallow') && group) {
      group.rules.push({ key, value });
    }
  }

  const wildcardGroups = groups.filter((item) => item.agents.includes('*'));
  const wildcardAllowsRoot = wildcardGroups.some((item) =>
    item.rules.some((rule) => rule.key === 'allow' && rule.value === '/'),
  );
  const wildcardBlocksRoot = wildcardGroups.some((item) =>
    item.rules.some((rule) => rule.key === 'disallow' && rule.value === '/'),
  );

  if (!wildcardAllowsRoot) fail('robots.txt', 'Does not explicitly Allow: / for *.');
  if (wildcardBlocksRoot) fail('robots.txt', 'Blocks the whole site for *.');
  if (!robots.includes(`Sitemap: ${config.url}/sitemap-index.xml`)) {
    fail('robots.txt', 'Missing or wrong Sitemap directive.');
  }
}

const sitemapIndex = path.join(dist, 'sitemap-index.xml');
if (!fs.existsSync(sitemapIndex)) fail('sitemap-index.xml', 'Missing from dist/.');
else if (!fs.readFileSync(sitemapIndex, 'utf8').includes('sitemap-0.xml')) {
  fail('sitemap-index.xml', 'Does not reference sitemap-0.xml.');
}

for (const url of sitemapUrls) {
  if (!byUrl.has(url)) fail('sitemap-0.xml', `Sitemap URL has no built page: ${url}`);
}

fs.mkdirSync(reportDir, { recursive: true });
const lines = [
  '# SEO consistency audit',
  '',
  `- Pages checked: ${pages.length}`,
  `- Sitemap URLs: ${sitemapUrls.size}`,
  `- Errors: ${errors.length}`,
  `- Warnings: ${warnings.length}`,
  '',
];
if (errors.length) {
  lines.push('## Errors', '');
  for (const item of errors) lines.push(`- **${item.page}** — ${item.message}`);
  lines.push('');
}
if (warnings.length) {
  lines.push('## Warnings', '');
  for (const item of warnings) lines.push(`- ${item.page} — ${item.message}`);
  lines.push('');
}
fs.writeFileSync(path.join(reportDir, 'seo-audit.md'), lines.join('\n'));

console.log(
  `SEO audit: ${pages.length} pages, ${errors.length} errors, ${warnings.length} warnings.`,
);
for (const item of errors) console.error(`  ERROR ${item.page}: ${item.message}`);
for (const item of warnings) console.warn(`  WARN  ${item.page}: ${item.message}`);
console.log(`Report: reports/seo-audit.md`);

if (errors.length) process.exit(1);
