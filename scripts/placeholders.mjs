import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const outDir = path.join(root, 'src', 'assets', 'screenshots');
const publicDir = path.join(root, 'public');

const escapeXml = (value) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

function frontmatter(source, field) {
  const match = source.match(new RegExp(`^${field}:\\s*'([^']*)'`, 'm'));
  return match ? match[1] : '';
}

function clean(value) {
  return value.replace(/\s+/g, ' ').trim();
}

function wrap(text, maxChars, maxLines) {
  const words = clean(text).split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > maxChars && line) {
      lines.push(line);
      line = word;
      if (lines.length === maxLines) break;
    } else {
      line = next;
    }
  }
  if (lines.length < maxLines && line) lines.push(line);
  if (lines.length === maxLines && lines.join(' ').split(' ').length < words.length) {
    lines[maxLines - 1] = `${lines[maxLines - 1].replace(/[,.;:]$/, '')}…`;
  }
  return lines;
}

function desktopSvg({ title, subtitle, domain, tag }) {
  const titleLines = wrap(title, 22, 2);
  const subLines = wrap(subtitle, 64, 2);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="900" viewBox="0 0 1440 900">
  <rect width="1440" height="900" fill="#000000"/>
  <rect width="1440" height="64" fill="#111111"/>
  <rect x="0" y="63" width="1440" height="1" fill="#333333"/>
  <circle cx="32" cy="32" r="5" fill="#555555"/><circle cx="52" cy="32" r="5" fill="#555555"/><circle cx="72" cy="32" r="5" fill="#555555"/>
  <rect x="100" y="18" width="520" height="28" fill="#1c1c1c" stroke="#333333"/>
  <text x="116" y="37" fill="#999999" font-family="ui-monospace, Consolas, monospace" font-size="13">${escapeXml(domain)}</text>
  <text x="96" y="150" fill="#999999" font-family="ui-monospace, Consolas, monospace" font-size="14" letter-spacing="3">${escapeXml(tag)}</text>
  <rect x="96" y="174" width="64" height="3" fill="#0055ff"/>
  ${titleLines
    .map(
      (line, i) =>
        `<text x="96" y="${258 + i * 74}" fill="#ffffff" font-family="Geist, ui-sans-serif, 'Segoe UI', sans-serif" font-size="64" letter-spacing="-1.5">${escapeXml(line)}</text>`,
    )
    .join('')}
  ${subLines
    .map(
      (line, i) =>
        `<text x="96" y="${400 + i * 32}" fill="#999999" font-family="Geist, ui-sans-serif, 'Segoe UI', sans-serif" font-size="22">${escapeXml(line)}</text>`,
    )
    .join('')}
  <rect x="96" y="500" width="180" height="52" fill="#0055ff"/>
  <text x="186" y="532" fill="#ffffff" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="13" letter-spacing="2">EXPLORE</text>
  <rect x="292" y="500" width="180" height="52" fill="none" stroke="#ffffff"/>
  <text x="382" y="532" fill="#ffffff" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="13" letter-spacing="2">ABOUT</text>
  <rect x="840" y="140" width="504" height="620" fill="#111111" stroke="#333333"/>
  <rect x="872" y="172" width="440" height="190" fill="#000000" stroke="#333333"/>
  <rect x="896" y="196" width="120" height="10" fill="#0055ff"/>
  <rect x="896" y="226" width="330" height="14" fill="#333333"/>
  <rect x="896" y="252" width="280" height="14" fill="#333333"/>
  <rect x="896" y="296" width="220" height="10" fill="#222222"/>
  <rect x="872" y="386" width="210" height="150" fill="#000000" stroke="#333333"/>
  <rect x="1102" y="386" width="210" height="150" fill="#000000" stroke="#333333"/>
  <rect x="896" y="410" width="120" height="9" fill="#333333"/>
  <rect x="896" y="428" width="150" height="9" fill="#222222"/>
  <rect x="1126" y="410" width="120" height="9" fill="#333333"/>
  <rect x="1126" y="428" width="150" height="9" fill="#222222"/>
  <rect x="872" y="560" width="440" height="1" fill="#333333"/>
  <rect x="872" y="590" width="90" height="9" fill="#333333"/>
  <rect x="872" y="620" width="420" height="9" fill="#222222"/>
  <rect x="872" y="642" width="390" height="9" fill="#222222"/>
  <rect x="872" y="664" width="410" height="9" fill="#222222"/>
  <text x="96" y="820" fill="#555555" font-family="ui-monospace, Consolas, monospace" font-size="13" letter-spacing="2">F9XR TEAM / PREVIEW</text>
</svg>`;
}

function mobileSvg({ title, subtitle, domain, tag }) {
  const titleLines = wrap(title, 16, 3);
  const subLines = wrap(subtitle, 34, 3);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="390" height="844" viewBox="0 0 390 844">
  <rect width="390" height="844" fill="#000000"/>
  <rect y="0" width="390" height="72" fill="#000000"/>
  <rect x="16" y="14" width="54" height="18" fill="#ffffff"/>
  <rect x="300" y="16" width="22" height="2" fill="#ffffff"/>
  <rect x="330" y="16" width="22" height="2" fill="#ffffff"/>
  <rect x="360" y="16" width="22" height="2" fill="#ffffff"/>
  <rect x="16" y="52" width="40" height="3" fill="#0055ff"/>
  <text x="16" y="96" fill="#999999" font-family="ui-monospace, Consolas, monospace" font-size="10" letter-spacing="2">${escapeXml(tag)}</text>
  ${titleLines
    .map(
      (line, i) =>
        `<text x="16" y="${140 + i * 50}" fill="#ffffff" font-family="Geist, ui-sans-serif, 'Segoe UI', sans-serif" font-size="40" letter-spacing="-1">${escapeXml(line)}</text>`,
    )
    .join('')}
  ${subLines
    .map(
      (line, i) =>
        `<text x="16" y="${310 + i * 22}" fill="#999999" font-family="Geist, ui-sans-serif, 'Segoe UI', sans-serif" font-size="14">${escapeXml(line)}</text>`,
    )
    .join('')}
  <rect x="16" y="400" width="358" height="1" fill="#333333"/>
  <rect x="16" y="428" width="358" height="168" fill="#111111" stroke="#333333"/>
  <rect x="40" y="452" width="90" height="8" fill="#0055ff"/>
  <rect x="40" y="478" width="260" height="11" fill="#333333"/>
  <rect x="40" y="500" width="220" height="11" fill="#333333"/>
  <rect x="40" y="540" width="140" height="9" fill="#222222"/>
  <rect x="16" y="620" width="170" height="110" fill="#111111" stroke="#333333"/>
  <rect x="204" y="620" width="170" height="110" fill="#111111" stroke="#333333"/>
  <rect x="16" y="760" width="358" height="1" fill="#333333"/>
  <text x="16" y="790" fill="#555555" font-family="ui-monospace, Consolas, monospace" font-size="10" letter-spacing="2">${escapeXml(domain)}</text>
</svg>`;
}

async function svgToPng(svg, width, height, file) {
  await sharp(Buffer.from(svg))
    .resize(width, height)
    .png({ compressionLevel: 9 })
    .toFile(file);
}

async function projectShots() {
  const dir = path.join(root, 'src', 'content', 'projects');
  const files = await readdir(dir);
  const shots = [];
  for (const file of files.filter((name) => name.endsWith('.mdx'))) {
    const source = await readFile(path.join(dir, file), 'utf8');
    const title = frontmatter(source, 'title');
    const summary = frontmatter(source, 'summary');
    const type = frontmatter(source, 'type');
    const status = frontmatter(source, 'status');
    const desktop = frontmatter(source, 'screenshotDesktop');
    const mobile = frontmatter(source, 'screenshotMobile');
    const domain = (source.match(/^url:\s*'([^']*)'/m)?.[1] ?? '').replace(/^https?:\/\//, '').replace(/\/$/, '');
    shots.push({ title, summary, type, status, desktop, mobile, domain });
  }
  return shots;
}

async function networkShots() {
  const dir = path.join(root, 'src', 'content', 'network');
  const files = await readdir(dir);
  const shots = [];
  for (const file of files.filter((name) => name.endsWith('.json'))) {
    const data = JSON.parse(await readFile(path.join(dir, file), 'utf8'));
    shots.push({
      title: data.name,
      summary: data.description,
      type: data.type,
      status: 'LIVE',
      desktop: data.screenshotDesktop,
      mobile: data.screenshotMobile,
      domain: data.url.replace(/^https?:\/\//, '').replace(/\/$/, ''),
    });
  }
  return shots;
}

const project = await projectShots();
const network = await networkShots();
const seen = new Set();
const all = [...project, ...network].filter((shot) => {
  if (!shot.desktop || !shot.mobile || seen.has(shot.desktop)) return false;
  seen.add(shot.desktop);
  return true;
});

await mkdir(outDir, { recursive: true });
await mkdir(publicDir, { recursive: true });

for (const shot of all) {
  const common = {
    title: shot.title,
    subtitle: shot.summary,
    domain: shot.domain,
    tag: `${shot.type.toUpperCase()} / ${shot.status.toUpperCase()}`,
  };
  await svgToPng(desktopSvg(common), 1440, 900, path.join(outDir, shot.desktop));
  await svgToPng(mobileSvg(common), 390, 844, path.join(outDir, shot.mobile));
}

const logoSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#000000"/>
  <rect x="32" y="32" width="448" height="448" fill="none" stroke="#333333"/>
  <rect x="64" y="64" width="64" height="8" fill="#0055ff"/>
  <text x="64" y="300" fill="#ffffff" font-family="Geist, ui-sans-serif, 'Segoe UI', sans-serif" font-size="150" letter-spacing="-6">F9XR</text>
  <text x="64" y="356" fill="#999999" font-family="ui-monospace, Consolas, monospace" font-size="24" letter-spacing="8">TEAM</text>
</svg>`;

await writeFile(path.join(publicDir, 'logo.svg'), logoSvg);
await svgToPng(logoSvg, 512, 512, path.join(publicDir, 'logo.png'));

const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#000000"/>
  <rect x="6" y="6" width="12" height="4" fill="#0055ff"/>
  <text x="8" y="46" fill="#ffffff" font-family="ui-sans-serif, system-ui, sans-serif" font-size="30" font-weight="500">F9</text>
</svg>`;

await writeFile(path.join(publicDir, 'favicon.svg'), faviconSvg);

console.log(`Generated ${all.length * 2} screenshots, logo and favicon.`);
