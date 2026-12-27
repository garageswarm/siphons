// Packs the page for visitors: one script out of all the modules, and one sheet out of all the styles. Whoever has a bad
// connection then waits for two files instead of more than a hundred, and nobody is left with a dead page because one of them
// got lost. Names and lines stay as they are, so that everybody can still read what the page does.
//   node tools/pack.mjs < others.json   Prints the script with other texts for some of its files, { "js/config.js": "…" }, for
// the tests. What visitors get is written by tools/files.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';

const SITE = path.resolve(import.meta.dirname, '../site'), NOTE = 'Packed by tools/pack.mjs. The files that this is made of are easier to read: github.com/garageswarm/siphons';
export const SCRIPT = 'packed/main.js', SHEET = 'packed/main.css';

/** others: { file: text }, what to take instead of some of the files. Resolves to { file: text } for the two above. */
export async function pack(others = {}) {
  const swaps = { name: 'swaps', setup: ({ onLoad }) => onLoad({ filter: /\.js$/ }, ({ path: file }) => { const contents = others[path.relative(SITE, file)]; return contents === undefined ? null : { contents }; }) };
  const { outputFiles } = await build({
    absWorkingDir: SITE, entryPoints: ['js/main.js', 'css/main.css'], entryNames: '[name]', outdir: 'packed', write: false, plugins: [swaps],
    bundle: true, format: 'esm', target: 'es2022', charset: 'utf8', legalComments: 'none', external: ['*.woff2'], banner: { js: `// ${NOTE}`, css: `/* ${NOTE} */` },
  });
  return Object.fromEntries(outputFiles.map(({ path: file, text }) => [path.relative(SITE, file), text]));
}

if (process.argv[1] === import.meta.filename) process.stdout.write((await pack(JSON.parse(fs.readFileSync(0, 'utf8'))))[SCRIPT]);
