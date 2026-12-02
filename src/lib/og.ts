import sharp from 'sharp';
import { SITE } from '@/config/site';

const WIDTH = 1200;
const HEIGHT = 630;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrap(text: string, maxChars: number, maxLines: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (candidate.length > maxChars && line) {
      lines.push(line);
      line = word;
      if (lines.length === maxLines) break;
    } else {
      line = candidate;
    }
  }

  if (lines.length < maxLines && line) lines.push(line);

  if (lines.length === maxLines) {
    const used = lines.join(' ').split(/\s+/).length;
    if (used < words.length) {
      lines[maxLines - 1] = `${lines[maxLines - 1].replace(/[,.;:]$/, '')}…`;
    }
  }

  return lines;
}

export async function renderOgImage(args: {
  title: string;
  description: string;
  eyebrow?: string;
}): Promise<Buffer> {
  const titleLines = wrap(args.title, 26, 3);
  const descLines = wrap(args.description, 62, 3);
  const eyebrow = escapeXml((args.eyebrow ?? 'F9XR TEAM').toUpperCase());

  const titleSvg = titleLines
    .map(
      (line, index) =>
        `<text x="80" y="${262 + index * 82}" fill="#ffffff" font-family="Geist, ui-sans-serif, system-ui, 'Segoe UI', sans-serif" font-size="72" font-weight="400" letter-spacing="-1.5">${escapeXml(line)}</text>`,
    )
    .join('');

  const descSvg = descLines
    .map(
      (line, index) =>
        `<text x="80" y="${520 + index * 34}" fill="#999999" font-family="Geist, ui-sans-serif, system-ui, 'Segoe UI', sans-serif" font-size="24">${escapeXml(line)}</text>`,
    )
    .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <rect width="${WIDTH}" height="${HEIGHT}" fill="#000000"/>
  <rect x="39.5" y="39.5" width="${WIDTH - 79}" height="${HEIGHT - 79}" fill="none" stroke="#333333" stroke-width="1"/>
  <text x="80" y="112" fill="#999999" font-family="'Geist Mono', ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace" font-size="20" letter-spacing="3">${eyebrow}</text>
  <rect x="80" y="140" width="72" height="3" fill="#0055ff"/>
  ${titleSvg}
  <rect x="80" y="480" width="1040" height="1" fill="#333333"/>
  ${descSvg}
  <text x="1120" y="112" fill="#ffffff" text-anchor="end" font-family="'Geist Mono', ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace" font-size="20" letter-spacing="2">${escapeXml(new URL(SITE.url).host)}</text>
</svg>`;

  return sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
}
