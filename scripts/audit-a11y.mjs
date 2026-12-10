/**
 * Structural accessibility audit of the built site.
 *
 * Serves dist/ on a scratch port and inspects every page in a real browser, so
 * the checks run against the parsed DOM rather than against regexes over HTML
 * (regexes give false positives: `<button>Submit</button>` is labelled by its
 * text, `alt=""` is a valid decorative image, `<label for>` labels a field).
 *
 * Flags: missing/duplicate h1, skipped heading levels, images without alt,
 * links or buttons with no accessible name, form fields without a label,
 * target="_blank" without rel=noopener, duplicate ids, broken skip link,
 * unnamed landmarks and positive tabindex.
 *
 * Usage: node scripts/audit-a11y.mjs [--strict]
 *   --strict  treat warnings (heading skips) as errors
 * Exit code: 0 = pass, 1 = errors.
 */
/* global document, CSS */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright';

const root = process.cwd();
const dist = path.join(root, 'dist');
const strict = process.argv.includes('--strict');
const reportDir = path.join(root, 'reports');

if (!fs.existsSync(dist)) {
  console.error('dist/ is missing. Run `npm run build` first.');
  process.exit(1);
}

const MIME = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
  '.webmanifest': 'application/manifest+json',
};

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent(req.url.split('?')[0]);
  for (const candidate of [urlPath, path.join(urlPath, 'index.html'), `${urlPath}.html`]) {
    const file = path.join(dist, candidate);
    if (!file.startsWith(dist)) break;
    if (fs.existsSync(file) && fs.statSync(file).isFile()) {
      res.writeHead(200, {
        'Content-Type': MIME[path.extname(file)] ?? 'application/octet-stream',
      });
      fs.createReadStream(file).pipe(res);
      return;
    }
  }
  res.writeHead(404);
  res.end('not found');
});

const urlFor = (file) =>
  '/' +
  path
    .relative(dist, file)
    .split(path.sep)
    .join('/')
    .replace(/index\.html$/, '')
    .replace(/\.html$/, '');

const pages = walk(dist).sort();
const port = await new Promise((resolve) => {
  server.listen(0, () => resolve(server.address().port));
});

const errors = [];
const warnings = [];
const browser = await chromium.launch();
const page = await browser.newPage();

for (const file of pages) {
  const url = urlFor(file);
  await page.goto(`http://127.0.0.1:${port}${url}`, { waitUntil: 'domcontentloaded' });

  const result = await page.evaluate(() => {
    const nameOf = (el) => {
      const aria = el.getAttribute('aria-label');
      if (aria && aria.trim()) return aria.trim();
      const by = el.getAttribute('aria-labelledby');
      if (by) {
        const text = by
          .split(/\s+/)
          .map((id) => document.getElementById(id)?.textContent ?? '')
          .join(' ')
          .trim();
        if (text) return text;
      }
      const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (text) return text;
      const img = el.querySelector('img[alt]');
      if (img && img.getAttribute('alt').trim()) return img.getAttribute('alt').trim();
      return '';
    };

    const isLabelled = (el) => {
      if (el.getAttribute('aria-label')?.trim()) return true;
      if (el.getAttribute('aria-labelledby')) return true;
      if (el.closest('label')) return true;
      const id = el.id;
      if (id && document.querySelector(`label[for="${CSS.escape(id)}"]`)) return true;
      const title = el.getAttribute('title');
      return Boolean(title && title.trim());
    };

    const levels = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) =>
      Number(h.tagName[1]),
    );
    const skips = [];
    for (let i = 1; i < levels.length; i += 1) {
      if (levels[i] - levels[i - 1] > 1) skips.push(`h${levels[i - 1]}→h${levels[i]}`);
    }

    const idCounts = new Map();
    for (const el of document.querySelectorAll('[id]')) {
      idCounts.set(el.id, (idCounts.get(el.id) ?? 0) + 1);
    }

    const skipLink = document.querySelector('.skip-link');
    const skipTarget = skipLink ? (skipLink.getAttribute('href') || '').replace('#', '') : '';

    return {
      h1: document.querySelectorAll('h1').length,
      skips,
      unnamedLinks: [...document.querySelectorAll('a[href]')].filter((a) => !nameOf(a)).length,
      unnamedButtons: [...document.querySelectorAll('button')].filter((b) => !nameOf(b)).length,
      unlabelledFields: [
        ...document.querySelectorAll('input:not([type=hidden]), select, textarea'),
      ].filter((f) => !isLabelled(f)).length,
      imagesNoAlt: [...document.querySelectorAll('img')].filter((i) => !i.hasAttribute('alt'))
        .length,
      blankNoRel: [...document.querySelectorAll('a[target="_blank"]')].filter(
        (a) => !/noopener|noreferrer/.test(a.getAttribute('rel') || ''),
      ).length,
      duplicateIds: [...idCounts].filter(([, count]) => count > 1).map(([id]) => id),
      lang: document.documentElement.getAttribute('lang'),
      skipLink: skipLink
        ? skipTarget && document.getElementById(skipTarget)
          ? 'ok'
          : 'broken'
        : 'missing',
      unnamedNavs: [...document.querySelectorAll('nav')].filter(
        (n) => !n.getAttribute('aria-label') && !n.getAttribute('aria-labelledby'),
      ).length,
      positiveTabindex: document.querySelectorAll(
        '[tabindex]:not([tabindex="0"]):not([tabindex="-1"])',
      ).length,
    };
  });

  const fail = (msg) => errors.push({ url, msg });
  const warn = (msg) => warnings.push({ url, msg });

  if (result.h1 !== 1) fail(`${result.h1} <h1> elements (expected exactly 1)`);
  if (result.skips.length) warn(`heading level jumps: ${result.skips.join(', ')}`);
  if (result.unnamedLinks) fail(`${result.unnamedLinks} link(s) without an accessible name`);
  if (result.unnamedButtons) fail(`${result.unnamedButtons} button(s) without an accessible name`);
  if (result.unlabelledFields) fail(`${result.unlabelledFields} form field(s) without a label`);
  if (result.imagesNoAlt) fail(`${result.imagesNoAlt} <img> without an alt attribute`);
  if (result.blankNoRel) fail(`${result.blankNoRel} target="_blank" link(s) missing rel=noopener`);
  if (result.duplicateIds.length) fail(`duplicate ids: ${result.duplicateIds.join(', ')}`);
  if (result.lang !== 'en') fail(`html lang is "${result.lang}"`);
  if (result.skipLink !== 'ok') fail(`skip link is ${result.skipLink}`);
  if (result.unnamedNavs) fail(`${result.unnamedNavs} <nav> landmark(s) without a label`);
  if (result.positiveTabindex)
    fail(`${result.positiveTabindex} element(s) use a positive tabindex`);
}

await browser.close();
server.close();

const pad = (s, n) => String(s).padEnd(n);
console.log('\nAccessibility audit');
console.log('='.repeat(60));
console.log(`pages checked : ${pages.length}`);
console.log(`errors        : ${errors.length}`);
console.log(`warnings      : ${warnings.length}`);
for (const e of errors.slice(0, 30)) console.log(`\n[ERROR] ${pad(e.url, 34)} ${e.msg}`);
if (errors.length > 30) console.log(`\n… ${errors.length - 30} more errors`);
for (const w of warnings.slice(0, 20)) console.log(`\n[WARN ] ${pad(w.url, 34)} ${w.msg}`);
if (warnings.length > 20) console.log(`\n… ${warnings.length - 20} more warnings`);

fs.mkdirSync(reportDir, { recursive: true });
const md = [
  '# Accessibility audit',
  '',
  `Pages checked: ${pages.length}`,
  `Errors: ${errors.length}`,
  `Warnings: ${warnings.length}`,
  '',
  ...(errors.length ? ['## Errors', '', ...errors.map((e) => `- \`${e.url}\` ${e.msg}`), ''] : []),
  ...(warnings.length
    ? ['## Warnings', '', ...warnings.map((w) => `- \`${w.url}\` ${w.msg}`), '']
    : []),
].join('\n');
fs.writeFileSync(path.join(reportDir, 'a11y-audit.md'), md);
console.log('\nReport written: reports/a11y-audit.md');

const failed = errors.length > 0 || (strict && warnings.length > 0);
process.exit(failed ? 1 : 0);
