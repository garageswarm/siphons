// Packs the code that deals and draws for Ink: one file, gzipped, in pieces that fit into contracts. Every piece has its
// address before it is there, because the contract that puts it up works it out from the content, and so has the contract
// that asks Pyth for the number.
//   node tools/drawing.mjs [--write]   Without --write any difference between the pieces and the code is an error. It has to
// be run again whenever anything in art/ or contracts/src/Looks.sol changes, the latter after tools/code.mjs.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { build } from 'esbuild';
import { askerOf, holderOf } from '../site/desk/piece.js';
import { DEPLOYER } from '../site/js/ink/network.js';
import { keccak } from './keccak.mjs';

const MOST = 24575; // bytes: what a contract can hold, less the first one
const file = new URL('../site/desk/drawing.js', import.meta.url), network = new URL('../site/js/ink/network.js', import.meta.url), readme = new URL('../contracts/README.md', import.meta.url), bytesOf = hex => Uint8Array.from(hex.match(/../g), pair => parseInt(pair, 16));
const { outputFiles: [{ contents }] } = await build({ entryPoints: [new URL('../site/art/whole.js', import.meta.url).pathname], bundle: true, minify: true, format: 'iife', globalName: 'Siphons', write: false, target: 'es2022', legalComments: 'none', charset: 'utf8' });
const code = Buffer.from(contents), hash = bytes => createHash('sha256').update(bytes).digest('hex');

/** Where a contract lies that DEPLOYER puts up without any salt. */
const at = made => '0x' + keccak(bytesOf('ff' + DEPLOYER.slice(2) + '0'.repeat(64) + keccak(bytesOf(made), 32)), 32).slice(24);

if (process.argv.includes('--write')) {
  const packed = gzipSync(code, { level: 9 }), pieces = Array.from({ length: Math.ceil(packed.length / MOST) }, (_, i) => packed.subarray(i * MOST, (i + 1) * MOST)), places = pieces.map(piece => at(holderOf(piece.toString('hex'))));
  fs.writeFileSync(file, `// The code that deals and draws (art/whole.js), gzipped, in the pieces that go onto Ink: [the address of each, what is in it].
// tools/drawing.mjs writes this file.
export const PIECES = [
${pieces.map((piece, i) => `  ['${places[i]}', '${piece.toString('base64')}'],\n`).join('')}];
`);
  for (const [where, before] of [[network, /(LOOKS_AT = ')0x\w+/], [readme, /(that address is\n\n    )0x\w+/]]) fs.writeFileSync(where, fs.readFileSync(where, 'utf8').replace(before, '$1' + at(askerOf(places))));
}
const { PIECES } = await import(file + '?' + Date.now()), looks = at(askerOf(PIECES.map(([place]) => place))), packed = Buffer.concat(PIECES.map(([, piece]) => Buffer.from(piece, 'base64')));
if (hash(gunzipSync(packed)) !== hash(code) || PIECES.some(([place, piece]) => at(holderOf(Buffer.from(piece, 'base64').toString('hex'))) !== place)) throw Error('site/desk/drawing.js is out of date');
for (const where of [network, readme]) if (!fs.readFileSync(where, 'utf8').includes(looks)) throw Error(where.pathname + ' names another address for the looks');
console.log('drawing', PIECES.length, 'pieces,', packed.length, 'bytes, code', code.length, hash(code).slice(0, 16), looks);
