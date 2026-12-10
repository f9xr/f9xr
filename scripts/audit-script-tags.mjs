/**
 * Script / style tag balance audit.
 *
 * Parses every HTML file in dist/ (the deployed output) and every .astro, .md,
 * .mdx and .html file in src/, using browser-like raw-text rules:
 *   - HTML comments are ignored (indices preserved so line numbers stay true)
 *   - the contents of <script>, <style>, <textarea>, <title> are raw text,
 *     so a "<script>" inside them is not counted as a new opening tag
 *
 * Reports per file: open/close counts, nesting errors, self-closed <script />,
 * unclosed tags at EOF, stray </script>, <script> inside a script body
 * (breaks the parser), and JSON-LD blocks that are not valid JSON.
 *
 * Usage: node scripts/audit-script-tags.mjs
 * Exit code: 0 = balanced everywhere, 1 = at least one error.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const RAW_TEXT = new Set(['script', 'style', 'textarea', 'title', 'xmp']);
const errors = [];
const warnings = [];
const files = [];

const lineAt = (text, index) => text.slice(0, index).split('\n').length;

function walk(dir, out) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (['node_modules', '.git', '_astro', 'reports', '.lighthouseci'].includes(entry.name))
        continue;
      walk(full, out);
    } else if (/\.(html|astro|md|mdx)$/i.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

/** Blank out HTML comments but keep length + newlines, so indices stay valid. */
function maskComments(text) {
  return text.replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ' '));
}

function scan(file) {
  const raw = fs.readFileSync(file, 'utf8');
  const text = maskComments(raw);
  const rel = path.relative(root, file).replace(/\\/g, '/');
  // In .astro/.mdx source a self-closing `<script ... />` is valid Astro/JSX
  // syntax that the compiler turns into a paired tag, so only flag it in HTML.
  const isAstroSource = /\.[am]d?x?x?$|\.astro$|\.mdx?$/i.test(file) && !rel.startsWith('dist/');
  const result = {
    file: rel,
    scriptOpen: 0,
    scriptClose: 0,
    styleOpen: 0,
    styleClose: 0,
    issues: [],
  };

  const loc = (i) => `${rel}:${lineAt(text, i)}`;
  let i = 0;
  const stack = []; // open raw-text elements, innermost last

  while (i < text.length) {
    const lt = text.indexOf('<', i);
    if (lt === -1) break;

    // closing tag
    const closeMatch = /^<\/([a-zA-Z][\w:-]*)\s*>/.exec(text.slice(lt, lt + 40));
    if (closeMatch) {
      const name = closeMatch[1].toLowerCase();
      if (RAW_TEXT.has(name)) {
        if (name === 'script') result.scriptClose++;
        if (name === 'style') result.styleClose++;
        const top = stack.pop();
        if (top !== name) {
          result.issues.push({
            level: 'error',
            msg: top
              ? `</${name}> closes a <${top}> (mismatched nesting)`
              : `stray </${name}> with no matching <${name}>`,
            at: loc(lt),
          });
        }
      }
      i = lt + closeMatch[0].length;
      continue;
    }

    // opening tag
    const openMatch = /^<([a-zA-Z][\w:-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/.exec(
      text.slice(lt, lt + 4000),
    );
    if (!openMatch) {
      i = lt + 1;
      continue;
    }
    const name = openMatch[1].toLowerCase();
    const attrs = openMatch[2] || '';
    let after = lt + openMatch[0].length;

    if (name === 'script') {
      result.scriptOpen++;
      stack.push('script');
      const selfClosed = /\/\s*$/.test(attrs);
      if (selfClosed && !isAstroSource) {
        result.issues.push({
          level: 'error',
          msg: '<script ... /> self-closing: HTML ignores the slash, so this swallows the rest of the page',
          at: loc(lt),
        });
      }
      if (selfClosed && isAstroSource) {
        // Astro/JSX self-closing script: self-contained, the compiler emits
        // a paired <script>...</script> in the build output.
        stack.pop();
        result.scriptClose++;
        result.selfClosedAstro = (result.selfClosedAstro || 0) + 1;
        i = lt + openMatch[0].length;
        continue;
      }
      // read the raw body up to the next </script
      const bodyEnd = text.toLowerCase().indexOf('</script', after);
      const body = bodyEnd === -1 ? text.slice(after) : text.slice(after, bodyEnd);
      const typeMatch = /type\s*=\s*["']?([^"'\s>]+)/i.exec(attrs);
      const type = (typeMatch?.[1] || 'text/javascript').toLowerCase();
      const isJson = /json/.test(type);
      const isTemplate = /text\/(x-template|html|template)/.test(type);

      if (!isJson && !isTemplate) {
        // a literal "</script" or "<script" inside the JS body breaks parsing
        if (/<script/i.test(body)) {
          result.issues.push({
            level: 'error',
            msg: 'literal "<script" inside a script body closes/opens the element early',
            at: loc(after),
          });
        }
      }
      if (isJson && body.trim() && !isAstroSource) {
        try {
          JSON.parse(body);
        } catch (e) {
          result.issues.push({
            level: 'error',
            msg: `invalid JSON in <script type="${type}">: ${e.message}`,
            at: loc(after),
          });
        }
        if (body.includes('</script')) {
          result.issues.push({
            level: 'error',
            msg: 'unescaped "</script" inside JSON-LD string',
            at: loc(after),
          });
        }
      }
      if (type === 'application/ld+json' && !body.trim()) {
        result.issues.push({ level: 'warn', msg: 'empty JSON-LD block', at: loc(lt) });
      }
      if (
        !isAstroSource &&
        !/src\s*=/.test(attrs) &&
        !body.trim() &&
        !/application\/(ld\+)?json/.test(type)
      ) {
        result.issues.push({ level: 'warn', msg: 'empty inline <script>', at: loc(lt) });
      }
      // jump past the body, the </script> is handled by the loop
      i = bodyEnd === -1 ? text.length : bodyEnd;
      continue;
    }

    // raw-text elements: record the open, then skip straight to the closing tag
    if (RAW_TEXT.has(name)) {
      if (name === 'style') result.styleOpen++;
      stack.push(name);
      const end = text.toLowerCase().indexOf(`</${name}`, after);
      if (end === -1) {
        result.issues.push({
          level: 'error',
          msg: `unclosed <${name}> (reaches end of file)`,
          at: loc(lt),
        });
        i = text.length;
        continue;
      }
      i = end;
      continue;
    }
    i = after;
  }

  // Anything left on the stack was never closed by end of file.
  for (const leftover of stack) {
    result.issues.push({
      level: 'error',
      msg: `unclosed <${leftover}> (reaches end of file)`,
      at: rel,
    });
  }
  if (result.scriptOpen !== result.scriptClose) {
    result.issues.push({
      level: 'error',
      msg: `open/close mismatch ${result.scriptOpen}/${result.scriptClose}`,
      at: rel,
    });
  }
  files.push(result);
  return result;
}

const targets = [...walk(path.join(root, 'dist'), []), ...walk(path.join(root, 'src'), [])];
if (!targets.length) {
  console.error('No HTML/Astro files found. Run `npm run build` first.');
  process.exit(1);
}

for (const file of targets) {
  const r = scan(file);
  for (const issue of r.issues) {
    (issue.level === 'error' ? errors : warnings).push({
      file: r.file,
      msg: `${issue.msg} (${issue.at})`,
    });
  }
}

const totalOpen = files.reduce((n, f) => n + f.scriptOpen, 0);
const totalClose = files.reduce((n, f) => n + f.scriptClose, 0);
const htmlFiles = files.filter((f) => f.file.startsWith('dist/'));
const srcFiles = files.filter((f) => f.file.startsWith('src/'));

const pad = (v, w) => String(v).padStart(w);
console.log('\nScript / style tag balance audit');
console.log('='.repeat(78));
console.log(`${pad('file', 62)} script  style`);
for (const f of files) {
  const ok = f.scriptOpen === f.scriptClose && f.styleOpen === f.styleClose ? '  ' : ' !';
  console.log(
    `${ok}${f.file.length > 60 ? '…' + f.file.slice(-59) : f.file.padEnd(60)} ${pad(f.scriptOpen + '/' + f.scriptClose, 7)} ${pad(f.styleOpen + '/' + f.styleClose, 6)}`,
  );
}
console.log('='.repeat(78));
const sum = (list, key) => list.reduce((n, f) => n + f[key], 0);
console.log(
  `files scanned      : ${files.length} (dist ${htmlFiles.length} html, src ${srcFiles.length} source)`,
);
console.log(
  `  dist/  <script>  : ${sum(htmlFiles, 'scriptOpen')} open / ${sum(htmlFiles, 'scriptClose')} close`,
);
console.log(
  `  src/   <script>  : ${sum(srcFiles, 'scriptOpen')} open / ${sum(srcFiles, 'scriptClose')} close (incl. ${files.reduce((n, f) => n + (f.selfClosedAstro || 0), 0)} Astro self-closing)`,
);
console.log(`  total            : ${totalOpen} open / ${totalClose} close`);
console.log(`counts             : ${totalOpen === totalClose ? 'equal' : 'MISMATCH'}`);
console.log('NOTE               : equal counts are NOT proof of correct pairing or');
console.log('                     valid JS. Run `npm run verify:scripts` for that.');
console.log(`errors / warnings  : ${errors.length} / ${warnings.length}`);

for (const e of errors) console.log(`\n[ERROR] ${e.file}\n        ${e.msg}`);
for (const w of warnings) console.log(`\n[WARN ] ${w.file}\n        ${w.msg}`);

const reportDir = path.join(root, 'reports');
fs.mkdirSync(reportDir, { recursive: true });
const json = {
  generatedAt: new Date().toISOString(),
  totals: { files: files.length, scriptOpen: totalOpen, scriptClose: totalClose },
  errors,
  warnings,
  files,
};
fs.writeFileSync(path.join(reportDir, 'script-tag-audit.json'), JSON.stringify(json, null, 2));
console.log(`\nReport written: reports/script-tag-audit.json`);
process.exit(errors.length ? 1 : 0);
