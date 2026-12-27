// Keeps what index.html says about the site's own files right: which modules the first view really imports, so that they can load
// ahead of time, and which version of each file it wants. A version is a piece of the file's fingerprint. Browsers keep files for
// ten minutes, and without it somebody who comes back during an update would get a mix of old and new ones. --write updates it.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '../site'), seen = [];
function visit(file) {
  if (seen.includes(file)) return;
  seen.push(file);
  for (const [, to] of fs.readFileSync(path.join(root, file), 'utf8').matchAll(/^(?:import|export) .*?from '([^']+)'/gm)) visit(path.join(path.dirname(file), to));
}
visit('js/main.js');
const digest = octets => crypto.createHash('sha256').update(octets).digest(), wanted = file => file + '?v=' + digest(fs.readFileSync(path.join(root, file))).toString('hex').slice(0, 8);

// Modules name each other without a version. The map tells the browser which one is meant, and the page's rules let this map in
// by its fingerprint, because they allow no other script inside of the page.
const map = JSON.stringify({ imports: Object.fromEntries(seen.map(file => ['./' + file, './' + wanted(file)])) });
const page = path.join(root, 'index.html'), before = fs.readFileSync(page, 'utf8');
const after = before
  .replace(/<!-- files -->[\s\S]*?<!-- \/files -->/, () => ['<!-- files -->', `<script type="importmap">${map}</script>`, ...seen.map(file => `<link rel="modulepreload" href="${wanted(file)}">`), '<!-- /files -->'].join('\n'))
  .replace(/(<link rel="stylesheet" href=")([^"?]+)[^"]*/g, (_, start, file) => start + wanted(file))
  .replace(/(<script type="module" src=")([^"?]+)[^"]*/g, (_, start, file) => start + wanted(file))
  .replace(/script-src 'self'( 'sha256-[^']*')?/, () => `script-src 'self' 'sha256-${digest(map).toString('base64')}'`);
if (process.argv.includes('--write')) fs.writeFileSync(page, after); else if (after !== before) throw Error('index.html does not fit the files. Run this with --write');
for (const [what, count] of [['<!-- files -->', 1], ['sha256-', 1], ['?v=', seen.length * 2 + 1 + after.split('rel="stylesheet"').length - 1]]) if (after.split(what).length - 1 !== count) throw Error('index.html has another shape: ' + what);
console.log('files', seen.length);
