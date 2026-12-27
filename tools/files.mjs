// Packs the page for visitors (pack.mjs), and keeps what the page and the desk say about the site's own files right: which
// version of each they want, and for the desk also which modules it really imports, so that they can load ahead of time. A
// version is a piece of the file's fingerprint. Browsers keep files for ten minutes, and without it somebody who comes back
// during an update would get a mix of old and new ones. --write updates all of it.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { SCRIPT, SHEET, pack } from './pack.mjs';
const root = path.resolve(import.meta.dirname, '../site'), at = file => path.join(root, file), read = file => fs.readFileSync(at(file), 'utf8');
const digest = octets => crypto.createHash('sha256').update(octets).digest(), version = file => digest(fs.readFileSync(at(file))).toString('hex').slice(0, 8);
const versioned = (folder, name) => name + '?v=' + version(path.join(folder, name));

/** Puts a text into a file, or without --write makes sure that it is there already. */
function settle(file, text) {
  if (process.argv.includes('--write')) { fs.mkdirSync(path.dirname(at(file)), { recursive: true }); fs.writeFileSync(at(file), text); }
  else if (!fs.existsSync(at(file)) || read(file) !== text) throw Error(file + ' does not fit the other files. Run this with --write');
}
/** The versions of the sheets and of the script that a page starts with. */
const dated = (page, text) => text.replace(/(<link rel="stylesheet" href="|<script type="module" src=")([^"?]+)[^"]*/g, (_, start, name) => start + versioned(path.dirname(page), name));
/** Throws unless a page has these pieces that many times. */
function shaped(page, text, pieces) { for (const [what, count] of pieces) if (text.split(what).length - 1 !== count) throw Error(page + ' has another shape: ' + what); }

/** A module and all that it imports. */
function modules(file, seen = []) {
  if (seen.includes(file)) return seen;
  seen.push(file);
  for (const [, to] of read(file).matchAll(/^(?:import|export) .*?from '([^']+)'/gm)) modules(path.join(path.dirname(file), to), seen);
  return seen;
}

// Visitors get two files.
for (const [file, text] of Object.entries(await pack())) settle(file, text);
const page = dated('index.html', read('index.html'));
shaped('index.html', page, [['<script', 1], ['rel="stylesheet"', 1], [`src="${SCRIPT}?v=`, 1], [`href="${SHEET}?v=`, 1], ["script-src 'self';", 1]]);
settle('index.html', page);

// The desk gets its modules one by one. They name each other without a version. The map tells the browser which one is meant, and
// the page's rules let this map in by its fingerprint, because they allow no other script inside of the page.
const files = modules('desk/desk.js'), named = file => path.relative('desk', file), below = name => name.startsWith('.') ? name : './' + name;
const map = JSON.stringify({ imports: Object.fromEntries(files.map(file => [below(named(file)), below(versioned('desk', named(file)))])) });
const desk = dated('desk/index.html', read('desk/index.html'))
  .replace(/<!-- files -->[\s\S]*?<!-- \/files -->/, () => ['<!-- files -->', `<script type="importmap">${map}</script>`, ...files.map(file => `<link rel="modulepreload" href="${versioned('desk', named(file))}">`), '<!-- /files -->'].join('\n'))
  .replace(/script-src 'self'( 'sha256-[^']*')?/, () => `script-src 'self' 'sha256-${digest(map).toString('base64')}'`);
shaped('desk/index.html', desk, [['<!-- files -->', 1], ['sha256-', 1], ['?v=', files.length * 2 + 1 + desk.split('rel="stylesheet"').length - 1]]);
settle('desk/index.html', desk);
console.log('versions of all files are right: the page in 2 files, the desk in', files.length, 'files');
