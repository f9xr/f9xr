/**
 * Rigorous <script> pairing + JS validity verifier.
 *
 * Counts prove nothing: `<script><script></script></script>` has equal counts but
 * wrong pairing, and a `"</script>"` inside a JS string silently truncates a body.
 * So this does three independent things:
 *
 *  1. PAIRING (ground truth): compares this file's own extraction against the
 *     parser used by a real browser. The browser dump is a JSON file produced by
 *     driving Chrome (see reports/browser-scripts.json). For every script, the
 *     ordered list of body hashes must match exactly. Any mis-pairing, truncated
 *     body or phantom tag changes a hash or a count, and a stray closing tag left
 *     as text is caught by the browser's strayInText count.
 *  2. VALIDITY: every inline body is compiled. JSON-LD must parse as JSON,
 *     classic scripts are compiled with vm.Script, module scripts with
 *     `node --check` on a .mjs file. A body that was split wrong fails here.
 *  3. ASSETS: every <script src> must resolve to a real, non-empty file in dist/.
 *
 * Usage: node scripts/verify-script-pairing.mjs [browser-dump.json]
 * Exit code: 0 = all three pass, 1 = failure.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const dist = path.join(root, 'dist');
const dumpPath = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.join(root, 'reports', 'browser-scripts.json');

const sha = (s) => crypto.createHash('sha256').update(s).digest('hex').slice(0, 16);
const norm = (s) => s.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

/**
 * Extract script boundaries. Comments are blanked (indices preserved) and a
 * body always runs to the next `</script`, exactly like the HTML tokenizer.
 */
function extract(file) {
  const raw = norm(fs.readFileSync(file, 'utf8'));
  const text = raw.replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ' '));
  const out = [];
  let i = 0;
  let strayClosers = 0;

  while (i < text.length) {
    const open = /<script\b((?:"[^"]*"|'[^']*'|[^>"'])*)>/gi;
    open.lastIndex = i;
    const m = open.exec(text);
    if (!m) break;
    const attrs = m[1] ?? '';
    const bodyStart = m.index + m[0].length;
    const closeAt = text.toLowerCase().indexOf('</script', bodyStart);
    const body = closeAt === -1 ? text.slice(bodyStart) : text.slice(bodyStart, closeAt);
    const type = (
      /type\s*=\s*["']?([^"'\s>]+)/i.exec(attrs)?.[1] ?? 'text/javascript'
    ).toLowerCase();
    const src = /src\s*=\s*["']([^"']+)["']/i.exec(attrs)?.[1] ?? null;
    out.push({
      index: out.length,
      type,
      src,
      selfClosedInSource: /\/\s*$/.test(attrs),
      body,
      len: body.length,
      sha: sha(body),
      line: raw.slice(0, m.index).split('\n').length,
    });
    if (closeAt === -1) {
      out[out.length - 1].unclosed = true;
      break;
    }
    i = closeAt + 8;
    // anything that looks like a closer before the next opener is a stray tag
    const nextOpen = text.slice(i).search(/<script\b/i);
    const region = nextOpen === -1 ? text.slice(i) : text.slice(i, i + nextOpen);
    strayClosers += (region.match(/<\/script/gi) ?? []).length;
  }
  return { scripts: out, strayClosers };
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

const urlFor = (file) => {
  const rel = path.relative(dist, file).split(path.sep).join('/');
  return '/' + rel.replace(/index\.html$/, '').replace(/\.html$/, '');
};

const pages = walk(dist);
const errors = [];
const browser = fs.existsSync(dumpPath) ? JSON.parse(fs.readFileSync(dumpPath, 'utf8')) : null;

/* ---------- 1. pairing vs the browser's own parser ---------- */
let pairingChecked = 0;
let hashCompared = 0;
const pairingNotes = [];

if (!browser) {
  errors.push(
    `browser dump missing (${path.relative(root, dumpPath)}): pairing is unverified, counts alone prove nothing`,
  );
} else {
  for (const file of pages) {
    const url = urlFor(file);
    const mine = extract(file);
    const theirs = browser.pages?.[url];
    if (!theirs) {
      errors.push(`${url}: not present in browser dump, cannot verify pairing`);
      continue;
    }
    pairingChecked++;
    const domInline = theirs.entries.filter((e) => !e.src);
    const myInline = mine.scripts.filter((s) => !s.src);
    if (theirs.domScripts !== mine.scripts.length) {
      errors.push(
        `${url}: DOM has ${theirs.domScripts} script elements, extraction found ${mine.scripts.length}`,
      );
    }
    if (domInline.length !== myInline.length) {
      errors.push(
        `${url}: DOM has ${domInline.length} inline scripts, extraction found ${myInline.length}`,
      );
    }
    for (const entry of domInline) {
      // entry.k is the position among inline scripts only, so match positionally
      const match = myInline[entry.k];
      if (!match) {
        errors.push(
          `${url}: inline script #${entry.k} exists in the DOM but not in the extraction`,
        );
        continue;
      }
      hashCompared++;
      if (match.sha !== entry.sha) {
        errors.push(
          `${url}: inline script #${entry.k} body differs from the browser's parse ` +
            `(extraction ${match.len} chars, browser ${entry.len} chars) — mis-paired or truncated`,
        );
      }
      if (match.unclosed) errors.push(`${url}: inline script #${entry.k} never closed`);
    }
    if (theirs.strayInText > 0) {
      errors.push(
        `${url}: ${theirs.strayInText} literal "</script>" left as visible text in the document`,
      );
    }
  }
  if (pairingChecked !== pages.length) {
    errors.push(`only ${pairingChecked}/${pages.length} pages compared against the browser`);
  }
  pairingNotes.push(`compared ${hashCompared} inline bodies by hash against Chrome's DOMParser`);
}

/* ---------- 2. validity: compile every inline body ---------- */
const tmp = path.join(root, '.tmp-verify');
fs.mkdirSync(tmp, { recursive: true });
let jsonChecked = 0;
let classicChecked = 0;
let moduleChecked = 0;

for (const file of pages) {
  const url = urlFor(file);
  for (const s of extract(file).scripts) {
    if (s.src || !s.body.trim()) continue;
    const isJson = /json/.test(s.type);
    const isModule = /module/.test(s.type);
    if (/text\/(x-template|html|template)/.test(s.type)) continue;

    if (isJson) {
      jsonChecked++;
      try {
        JSON.parse(s.body);
      } catch (e) {
        errors.push(`${url}:${s.line} JSON-LD does not parse: ${e.message}`);
      }
      continue;
    }
    if (isModule) {
      moduleChecked++;
      const f = path.join(tmp, `m${moduleChecked}.mjs`);
      fs.writeFileSync(f, s.body);
      try {
        execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' });
      } catch (e) {
        errors.push(
          `${url}:${s.line} module script fails syntax check: ${String(e.stderr || e.message).split('\n')[0]}`,
        );
      }
      continue;
    }
    classicChecked++;
    try {
      // compile only, never run
      new vm.Script(s.body, { filename: `${url}:${s.line}` });
    } catch (e) {
      errors.push(`${url}:${s.line} classic script fails to compile: ${e.message}`);
    }
  }
}
fs.rmSync(tmp, { recursive: true, force: true });

/* ---------- 3. assets referenced by <script src> ---------- */
let assetsChecked = 0;
const external = new Set();
for (const file of pages) {
  const url = urlFor(file);
  for (const s of extract(file).scripts) {
    if (!s.src || /^https?:\/\//.test(s.src)) continue;
    assetsChecked++;
    const target = path.join(dist, s.src.replace(/^\//, '').split('?')[0]);
    external.add(target);
    if (!fs.existsSync(target))
      errors.push(`${url}: <script src="${s.src}"> does not exist in dist/`);
    else if (fs.statSync(target).size === 0)
      errors.push(`${url}: <script src="${s.src}"> is an empty file`);
  }
}

/* ---------- 4. those external files must be valid ES modules ---------- */
const tmpDir = path.join(root, '.tmp-verify-modules');
fs.mkdirSync(tmpDir, { recursive: true });
let externalChecked = 0;
[...external].forEach((file, i) => {
  if (!fs.existsSync(file)) return;
  const copy = path.join(tmpDir, `e${i}.mjs`);
  fs.copyFileSync(file, copy);
  try {
    execFileSync(process.execPath, ['--check', copy], { stdio: 'pipe' });
    externalChecked++;
  } catch (e) {
    const first =
      String(e.stderr || e.message)
        .split(String.fromCharCode(10))
        .find((l) => l.trim()) || 'syntax error';
    errors.push(`${path.relative(dist, file)} fails syntax check: ${first.trim()}`);
  }
});
fs.rmSync(tmpDir, { recursive: true, force: true });

/* ---------- report ---------- */
console.log('\nScript pairing + validity verification');
console.log('='.repeat(64));
console.log(`pages                     : ${pages.length}`);
console.log(
  `inline bodies hash-matched: ${hashCompared}${pairingNotes.length ? '  (vs Chrome DOMParser)' : ''}`,
);
console.log(`JSON-LD blocks parsed     : ${jsonChecked}`);
console.log(`classic scripts compiled  : ${classicChecked}`);
console.log(`module scripts checked    : ${moduleChecked}`);
console.log(`<script src> references   : ${assetsChecked} resolved`);
console.log(`external modules compiled : ${externalChecked} unique files`);
console.log(`errors                    : ${errors.length}`);
for (const e of errors.slice(0, 40)) console.log(`\n[ERROR] ${e}`);
if (errors.length > 40) console.log(`\n… ${errors.length - 40} more`);
process.exit(errors.length ? 1 : 0);
