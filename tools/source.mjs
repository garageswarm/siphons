// Packs the source of the contracts the way Ink's explorer wants it, and makes sure that exactly this gives exactly the
// code that the desk puts up. One file does for all four contracts. Without --write any difference is an error.
//   cd contracts && ./forge.sh build && cd .. && node tools/source.mjs --write
// Needs solc 0.8.26: in $SOLC, in contracts/bin, or in the path.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import * as desk from '../site/desk/code.js';
const root = new URL('../contracts/', import.meta.url), file = new URL('../site/desk/source.json', import.meta.url);
const ours = new URL('bin/solc', root), solc = process.env.SOLC || (fs.existsSync(ours) ? ours.pathname : 'solc');
const { metadata } = JSON.parse(fs.readFileSync(new URL('out/Siphons.sol/Siphons.json', root))), { sources, settings: { optimizer, evmVersion, viaIR, remappings, metadata: meta } } = metadata;
const input = {
  language: 'Solidity', sources: Object.fromEntries(Object.keys(sources).sort().map(path => [path, { content: fs.readFileSync(new URL(path, root), 'utf8') }])),
  settings: { remappings, optimizer, evmVersion, viaIR, metadata: meta, libraries: {}, outputSelection: { '*': { '*': ['abi', 'evm.bytecode', 'evm.deployedBytecode', 'metadata'] } } },
};
const made = JSON.parse(execFileSync(solc, ['--standard-json'], { input: JSON.stringify(input), maxBuffer: 1 << 28 }));
const failed = (made.errors || []).filter(({ severity }) => severity === 'error'); if (failed.length) throw Error(failed[0].formattedMessage);
for (const name of ['Looks', 'Siphons']) if ('0x' + made.contracts[`src/${name}.sol`][name].evm.bytecode.object !== desk[name.toUpperCase()]) throw Error('This source gives another ' + name + ' than the desk has');
const text = JSON.stringify(input);
if (process.argv.includes('--write')) fs.writeFileSync(file, text); else if (fs.readFileSync(file, 'utf8') !== text) throw Error('site/desk/source.json is out of date');
console.log(Object.keys(input.sources).length, 'files', text.length);
