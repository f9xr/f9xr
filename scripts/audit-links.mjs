/**
 * Internal and external link audit against the built `dist/` output.
 *
 * Usage:
 *   node scripts/audit-links.mjs              # internal links + orphan check
 *   node scripts/audit-links.mjs --external   # also check outbound URLs
 *
 * Exit code: 0 = pass, 1 = errors. External bot-blocks are warnings.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const dist = path.join(root, 'dist');
const reportDir = path.join(root, 'reports');
const checkExternal = process.argv.includes('--external') || process.env.AUDIT_EXTERNAL === '1';

const errors = [];
const warnings = [];
const fail = (page, message) => errors.push({ page, message });
const warn = (page, message) => warnings.push({ page, message });

const walk = (dir) =>
  fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) =>
      entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)],
    );

const readConfig = () => {
  const source = fs.readFileSync(path.join(root, 'src/config/site.ts'), 'utf8');
  const pick = (key) => (source.match(new RegExp(`${key}:\\s*'([^']*)'`)) || [])[1];
  return { name: pick('name'), url: pick('url') };
};
const config = readConfig();
const siteOrigin = new URL(config.url).origin;

const attrs = (tag) => {
  const out = {};
  for (const match of tag.matchAll(/([a-zA-Z:-]+)="([^"]*)"/g)) {
    out[match[1].toLowerCase()] = match[2].replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'");
  }
  return out;
};

const pageFor = (file) => {
  const html = fs.readFileSync(file, 'utf8');
  const canonical = (html.match(/<link rel="canonical" href="([^"]*)"/) || [])[1] || '';
  const pathname = canonical ? new URL(canonical).pathname : null;
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  const anchors = [...html.matchAll(/<a\b[^>]*>/g)].map((m) => attrs(m[0]));
  const noindex = /noindex/i.test((html.match(/name="robots" content="([^"]*)"/) || [])[1] || '');
  return {
    file,
    relative: file.split(path.sep).join('/').replace(`${dist}/`, ''),
    html,
    pathname,
    ids,
    anchors,
    noindex,
  };
};

if (!fs.existsSync(dist)) {
  console.error('dist/ not found. Run `npm run build` first.');
  process.exit(1);
}

const pages = walk(dist)
  .filter((file) => file.endsWith('.html'))
  .map(pageFor);
const pagesByPath = new Map(
  pages.filter((page) => page.pathname).map((page) => [page.pathname, page]),
);

const fileExists = (pathname) => {
  const decoded = decodeURIComponent(pathname);
  const target = path.join(dist, decoded);
  if (fs.existsSync(target) && fs.statSync(target).isFile()) return true;
  if (decoded.endsWith('/')) {
    return fs.existsSync(path.join(dist, decoded, 'index.html'));
  }
  return fs.existsSync(`${target}.html`);
};

const inbound = new Map();
const externalLinks = new Map();

const isInternal = (href) =>
  href.startsWith('/') || href.startsWith('./') || href.startsWith('../') || href.startsWith('#');

const recordExternal = (page, href, anchor) => {
  let url;
  try {
    url = new URL(href);
  } catch {
    fail(page.pathname, `Malformed external URL: ${href}`);
    return;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
  if (/twitter\.com|x\.com$/i.test(url.hostname) || /(^|\.)x\.com$/i.test(url.hostname)) {
    fail(page.pathname, `X/Twitter link found: ${href}`);
  }
  const rel = (anchor.rel || '').toLowerCase();
  if (!rel.includes('noopener') && !rel.includes('sponsored')) {
    fail(page.pathname, `External link missing rel="noopener|sponsored": ${href}`);
  }
  const key = url.href;
  if (!externalLinks.has(key)) externalLinks.set(key, { url: key, pages: new Set() });
  externalLinks.get(key).pages.add(page.pathname);
};

const checkInternal = (page, href) => {
  if (!page.pathname) return;
  let url;
  try {
    url = new URL(href, `${siteOrigin}${page.pathname}`);
  } catch {
    fail(page.pathname, `Malformed href: ${href}`);
    return;
  }
  if (url.origin !== siteOrigin) {
    recordExternal(page, href, { rel: '' });
    return;
  }
  const targetPath = url.pathname;
  const hash = url.hash.slice(1);

  if (targetPath !== page.pathname) {
    if (!fileExists(targetPath)) {
      fail(page.pathname, `Broken internal link: ${href}`);
      return;
    }
    const target = pagesByPath.get(targetPath);
    if (target) {
      if (!inbound.has(targetPath)) inbound.set(targetPath, new Set());
      inbound.get(targetPath).add(page.pathname);
    }
  }

  if (hash && targetPath === page.pathname) {
    if (!page.ids.has(hash)) fail(page.pathname, `Missing #${hash} anchor on page.`);
  } else if (hash) {
    const target = pagesByPath.get(targetPath);
    if (target && !target.ids.has(hash)) {
      fail(page.pathname, `Missing #${hash} anchor in ${targetPath}`);
    }
  }
};

for (const page of pages) {
  for (const anchor of page.anchors) {
    const href = (anchor.href || '').trim();
    if (
      !href ||
      href.startsWith('mailto:') ||
      href.startsWith('tel:') ||
      href.startsWith('javascript:')
    ) {
      continue;
    }
    if (href.startsWith('//')) {
      recordExternal(page, `https:${href}`, anchor);
      continue;
    }
    if (isInternal(href)) {
      if (href.startsWith('/') && !href.startsWith('//')) {
        if (/\/(?:index)?\.html(?:$|[?#])/.test(href)) {
          fail(page.pathname, `Internal link exposes a file path: ${href}`);
        }
        const pathOnly = href.split(/[?#]/)[0];
        if (pathOnly && !pathOnly.endsWith('/') && !path.extname(pathOnly)) {
          fail(page.pathname, `Internal link missing trailing slash: ${href}`);
        }
      }
      checkInternal(page, href);
    } else {
      recordExternal(page, href, anchor);
    }
  }
}

for (const page of pages) {
  if (!page.pathname || page.noindex || page.pathname === '/') continue;
  if (page.pathname.startsWith('/dev/')) continue;
  const sources = [...(inbound.get(page.pathname) || [])].filter(
    (source) => source !== page.pathname,
  );
  if (!sources.length) fail(page.pathname, 'Orphan page: no inbound internal links.');
}

const allowlist = ['linkedin.com', 'facebook.com', 'instagram.com', 'youtube.com', 'pinterest.com'];
const isAllowlisted = (url) => allowlist.some((host) => new URL(url).hostname.endsWith(host));

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const checkOne = async (url) => {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetch(url, {
        redirect: 'follow',
        signal: AbortSignal.timeout(15000),
        headers: { 'user-agent': 'F9XR link audit (+https://f9xr.is-cool.dev)' },
      });
      if ([401, 403, 405, 429].includes(response.status) && isAllowlisted(url)) {
        return { ok: true, status: response.status, note: 'bot-blocked, allowlisted' };
      }
      const ok = response.ok || (response.status >= 300 && response.status < 400);
      if (ok && response.redirected && response.url && response.url !== url) {
        return { ok, status: response.status, note: `redirected to ${response.url}` };
      }
      return { ok, status: response.status };
    } catch (error) {
      if (attempt === 2) return { ok: false, status: 0, note: error.message };
      await sleep(500 * (attempt + 1));
    }
  }
  return { ok: false, status: 0 };
};

const externalResults = [];
if (checkExternal) {
  const entries = [...externalLinks.values()];
  let index = 0;
  const workers = Array.from({ length: Math.min(4, entries.length) }, async () => {
    while (index < entries.length) {
      const entry = entries[index];
      index += 1;
      const result = await checkOne(entry.url);
      externalResults.push({ ...entry, ...result });
      if (!result.ok) {
        fail('external', `${entry.url} -> ${result.status || result.note || 'failed'}`);
      } else if (result.note) {
        warn('external', `${entry.url} -> ${result.status} (${result.note})`);
      }
      await sleep(150);
    }
  });
  await Promise.all(workers);
}

fs.mkdirSync(reportDir, { recursive: true });
const lines = [
  '# Link audit',
  '',
  `- Pages checked: ${pages.length}`,
  `- Internal links: ${[...inbound.values()].reduce((sum, set) => sum + set.size, 0)}`,
  `- External URLs: ${externalLinks.size}${checkExternal ? ' (checked)' : ' (not checked)'}`,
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
if (checkExternal) {
  lines.push('## External results', '');
  for (const result of externalResults.sort((a, b) => a.url.localeCompare(b.url))) {
    const status = result.status || 'ERR';
    lines.push(`- ${result.ok ? 'OK' : 'FAIL'} ${status} — ${result.url}`);
  }
  lines.push('');
}
fs.writeFileSync(path.join(reportDir, 'link-audit.md'), lines.join('\n'));

console.log(
  `Link audit: ${pages.length} pages, ${errors.length} errors, ${warnings.length} warnings${
    checkExternal ? `, ${externalLinks.size} external URLs checked` : ''
  }.`,
);
for (const item of errors) console.error(`  ERROR ${item.page}: ${item.message}`);
for (const item of warnings) console.warn(`  WARN  ${item.page}: ${item.message}`);
console.log('Report: reports/link-audit.md');

if (errors.length) process.exit(1);
