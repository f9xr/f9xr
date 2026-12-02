/**
 * Capture live screenshots for every project and network site.
 *
 * Usage:
 *   npx playwright install chromium   # once per machine / CI
 *   node scripts/screenshots.mjs
 *   node scripts/screenshots.mjs --only=boredpup
 *
 * Output: src/assets/screenshots/{slug}-{desktop,mobile}.png
 * A failed capture keeps the previous image and never fails the build.
 */
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const root = process.cwd();
const projectsDir = path.join(root, 'src/content/projects');
const networkDir = path.join(root, 'src/content/network');
const outDir = path.join(root, 'src/assets/screenshots');

const onlyArg = process.argv.find((arg) => arg.startsWith('--only='));
const only = onlyArg ? onlyArg.split('=')[1] : null;

const frontmatter = (source, key) => {
  const match = source.match(new RegExp(`^${key}:\\s*(?:"([^"]*)"|'([^']*)'|([^\\n]*))$`, 'm'));
  return (match?.[1] ?? match?.[2] ?? match?.[3] ?? '').trim();
};

const collect = () => {
  const entries = [];

  for (const file of fs.readdirSync(projectsDir).filter((name) => name.endsWith('.mdx'))) {
    const source = fs.readFileSync(path.join(projectsDir, file), 'utf8');
    const slug = file.replace(/\.mdx$/, '');
    entries.push({
      slug,
      title: frontmatter(source, 'title') || slug,
      url: frontmatter(source, 'url'),
      desktop: frontmatter(source, 'screenshotDesktop'),
      mobile: frontmatter(source, 'screenshotMobile'),
    });
  }

  for (const file of fs.readdirSync(networkDir).filter((name) => name.endsWith('.json'))) {
    const data = JSON.parse(fs.readFileSync(path.join(networkDir, file), 'utf8'));
    entries.push({
      slug: file.replace(/\.json$/, ''),
      title: data.name || file,
      url: data.url,
      desktop: data.screenshotDesktop,
      mobile: data.screenshotMobile,
    });
  }

  const seen = new Set();
  return entries.filter((entry) => {
    if (!entry.url?.startsWith('http') || !entry.desktop || !entry.mobile) return false;
    if (only && entry.slug !== only) return false;
    if (seen.has(entry.desktop)) return false;
    seen.add(entry.desktop);
    return true;
  });
};

const settle = async (page) => {
  await page.waitForTimeout(800);
  await page
    .evaluate(() => {
      const dismiss = [
        'button:has-text("Accept")',
        'button:has-text("I agree")',
        'button:has-text("Got it")',
        '[aria-label="Close"]',
      ];
      for (const label of dismiss) {
        const button = document.querySelector(label);
        if (button instanceof HTMLElement) button.click();
      }
      window.scrollTo(0, document.body.scrollHeight);
    })
    .catch(() => {});
  await page.waitForTimeout(600);
  await page.evaluate(() => window.scrollTo(0, 0)).catch(() => {});
  await page.waitForTimeout(300);
};

const capture = async (browser, entry, viewport, output) => {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  try {
    await page.goto(entry.url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await settle(page);
    await page.screenshot({ path: path.join(outDir, output), type: 'png', animations: 'disabled' });
    return true;
  } finally {
    await context.close();
  }
};

const entries = collect();
if (!entries.length) {
  console.log('No screenshot entries matched. Nothing to do.');
  process.exit(0);
}
fs.mkdirSync(outDir, { recursive: true });

let browser;
try {
  browser = await chromium.launch();
} catch (error) {
  console.error('Could not launch Chromium. Run `npx playwright install chromium` first.');
  console.error(error.message);
  process.exit(1);
}

const failures = [];
for (const entry of entries) {
  for (const [viewport, output] of [
    [{ width: 1440, height: 900 }, entry.desktop],
    [{ width: 390, height: 844 }, entry.mobile],
  ]) {
    let ok = false;
    for (let attempt = 1; attempt <= 2 && !ok; attempt += 1) {
      try {
        ok = await capture(browser, entry, viewport, output);
      } catch (error) {
        if (attempt === 2) {
          console.warn(`  WARN ${entry.slug} (${viewport.width}px): ${error.message}`);
        }
      }
    }
    if (!ok) failures.push(`${entry.slug} ${viewport.width}px`);
    else console.log(`  OK   ${entry.slug} ${viewport.width}px -> ${output}`);
  }
}

await browser.close();

console.log(
  `Screenshots: ${entries.length * 2 - failures.length} captured, ${failures.length} failed (previous images kept).`,
);
if (failures.length) console.log(`Failed: ${failures.join(', ')}`);
