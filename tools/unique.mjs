// Draws every creature of a deal and makes sure that no two are the same picture.   node tools/unique.mjs [seed]
import { createHash, randomBytes } from 'node:crypto';
import { deal } from '../site/art/deal.js';
import { render } from '../site/art/engine.js';
const seed = process.argv[2] || '0x' + randomBytes(32).toString('hex'), seen = new Map(), same = [], bad = [];
let bytes = 0;
const rows = deal(seed);
for (const row of rows) {
  const svg = render(row), mark = createHash('sha256').update(svg).digest('base64');
  bytes += svg.length;
  if (/NaN|undefined/.test(svg)) bad.push(row);
  if (seen.has(mark)) same.push([seen.get(mark), row]); else seen.set(mark, row);
}
console.log(rows.length, 'drawn', seen.size, 'different,', bad.length, 'broken, average', Math.round(bytes / rows.length), 'bytes, dealt from', seed);
for (const [a, b] of same.slice(0, 40)) console.log(a, '\n ', b);
if (same.length || bad.length) process.exit(1);
