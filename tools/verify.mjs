// Checks for yourself that nobody has picked the looks, with nothing but Ink, Arweave and this folder:
//   node tools/verify.mjs <address of the creatures' contract> [how many pictures to read back, 12 if nothing is said]
// It takes the code from Ink, not from here, deals all 10,000 from Pyth's number with it, and compares.
import { createHash } from 'node:crypto';
import vm from 'node:vm';
import { gunzipSync } from 'node:zlib';
import { PIECES } from '../site/desk/drawing.js';
import { addressAt, call, numberAt, textAt, wordAt } from '../site/js/ink/abi.js';
import { CHAIN, LOOKS_AT } from '../site/js/ink/network.js';
import { createRpc } from '../site/js/ink/rpc.js';

const [creatures, many = '12'] = process.argv.slice(2), rpc = createRpc(process.env.RPC ? [process.env.RPC] : CHAIN.rpcUrls), GATEWAY = process.env.GATEWAY || 'https://arweave.net/';
if (!/^0x[0-9a-fA-F]{40}$/.test(creatures || '')) throw Error('Say which contract: node tools/verify.mjs 0x…');
const ask = async (to, what, ...values) => rpc.call({ to, data: call(what, ...values) }), hash = octets => '0x' + createHash('sha256').update(octets).digest('hex');
let wrong = 0;
const check = (sentence, right) => { if (!right) wrong++; console.log(right ? '  ok   ' : '  WRONG', sentence); };

const looks = addressAt(await ask(creatures, 'LOOKS()')), list = wordAt(await ask(creatures, 'LIST()')), seed = wordAt(await ask(looks, 'seed()')), draw = numberAt(await ask(looks, 'DRAW()'));
console.log('The looks are at ' + looks + '. Pyth’s number is ' + seed + ', from its draw ' + draw + '.');
check('They lie at the one address that follows from the code, so Pyth was asked only once', looks.toLowerCase() === LOOKS_AT);

const answer = await ask(looks, 'code()'), length = Number(numberAt(answer, 1)), code = Buffer.from(answer.slice(2 + 128, 2 + 128 + length * 2), 'hex');
check('The code on Ink is the code in this folder', code.equals(Buffer.concat(PIECES.map(([, piece]) => Buffer.from(piece, 'base64')))));
const ink = vm.createContext({}); vm.runInContext(gunzipSync(code).toString(), ink);
const { deal, listOf, still, living, titleOf } = vm.runInContext('Siphons', ink), rows = deal(seed);
check('It deals ' + rows.length + ' creatures, and their list has the SHA-256 that the contract keeps, ' + list, rows.length === 10000 && hash(listOf(rows)) === list);

const load = async address => { const said = await fetch(address.replace('ar://', GATEWAY)); if (!said.ok) throw Error(address + ' is not there'); return Buffer.from(await said.arrayBuffer()); };
const some = Number(many) ? [1, 10000, ...Array.from({ length: Math.max(Number(many) - 2, 0) }, () => 1 + Math.floor(Math.random() * 10000))] : [];
for (const number of some) {
  const row = rows[number - 1], said = JSON.parse((await load(textAt(await ask(creatures, 'tokenURI(uint256)', number)))).toString()), [picture, page] = await Promise.all([load(said.image), load(said.animation_url)]);
  check('Number ' + number + ', ' + titleOf(row) + ', is on Arweave exactly as the code draws it', said.name === titleOf(row) && picture.toString() === still(row) && page.toString() === living(row));
}
console.log(wrong ? wrong + ' things are not as they should be.' : 'All of it is right.');
process.exit(wrong ? 1 : 0);
