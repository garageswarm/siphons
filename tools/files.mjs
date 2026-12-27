// Keeps what the two pages say about the site's own files right: which modules they really import, so that they can load ahead of
// time, and which version of each file they want. A version is a piece of the file's fingerprint. Browsers keep files for ten
// minutes, and without it somebody who comes back during an update would get a mix of old and new ones. --write updates them.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '../site'), at = file => path.join(root, file);
const digest = octets => crypto.createHash('sha256').update(octets).digest(), version = file => digest(fs.readFileSync(at(file))).toString('hex').slice(0, 8);

/** A module and all that it imports. */
function modules(file, seen = []) {
  if (seen.includes(file)) return seen;
  seen.push(file);
  for (const [, to] of fs.readFileSync(at(file), 'utf8').matchAll(/^(?:import|export) .*?from '([^']+)'/gm)) modules(path.join(path.dirname(file), to), seen);
  return seen;
}

function check(page, entry) {
  const folder = path.dirname(page), files = modules(entry), named = file => path.relative(folder, file), wanted = file => named(file) + '?v=' + version(file), below = name => name.startsWith('.') ? name : './' + name;
  // Modules name each other without a version. The map tells the browser which one is meant, and the page's rules let this map in
  // by its fingerprint, because they allow no other script inside of the page.
  const map = JSON.stringify({ imports: Object.fromEntries(files.map(file => [below(named(file)), below(wanted(file))])) }), before = fs.readFileSync(at(page), 'utf8');
  const after = before
    .replace(/<!-- files -->[\s\S]*?<!-- \/files -->/, () => ['<!-- files -->', `<script type="importmap">${map}</script>`, ...files.map(file => `<link rel="modulepreload" href="${wanted(file)}">`), '<!-- /files -->'].join('\n'))
    .replace(/(<link rel="stylesheet" href="|<script type="module" src=")([^"?]+)[^"]*/g, (_, start, name) => start + wanted(path.join(folder, name)))
    .replace(/script-src 'self'( 'sha256-[^']*')?/, () => `script-src 'self' 'sha256-${digest(map).toString('base64')}'`);
  if (process.argv.includes('--write')) fs.writeFileSync(at(page), after); else if (after !== before) throw Error(page + ' does not fit the files. Run this with --write');
  for (const [what, count] of [['<!-- files -->', 1], ['sha256-', 1], ['?v=', files.length * 2 + 1 + after.split('rel="stylesheet"').length - 1]]) if (after.split(what).length - 1 !== count) throw Error(page + ' has another shape: ' + what);
  console.log(page, files.length, 'files');
}
check('index.html', 'js/main.js');
check('desk/index.html', 'desk/desk.js');
