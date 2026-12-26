// Carries the compiled contract over to the launch desk. Without --write any difference is an error.
//   cd contracts && ./forge.sh build && cd .. && node tools/code.mjs --write
import fs from 'node:fs';
const codeOf = name => JSON.parse(fs.readFileSync(new URL(`../contracts/out/${name}.sol/${name}.json`, import.meta.url))).bytecode.object, file = new URL('../site/desk/code.js', import.meta.url);
const text = `// Our contracts, compiled from contracts/src with the settings in contracts/foundry.toml. The booth and the till are in Siphons,
// because it puts them up by itself. tools/code.mjs writes this file.
export const LOOKS = '${codeOf('Looks')}';
export const SIPHONS = '${codeOf('Siphons')}';
`;
if (process.argv.includes('--write')) fs.writeFileSync(file, text); else if (fs.readFileSync(file, 'utf8') !== text) throw Error('site/desk/code.js is out of date');
console.log('code', text.length);
