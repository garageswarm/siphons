// The transactions that settle what everybody looks like. First the code that deals and draws goes onto Ink, then Pyth is
// asked for one number, and everything else follows from the two.
//
// Where the contract with the number lies follows from that code, and there can only ever be one at an address. The address is
// public before Pyth is asked, so nobody can ask again until the looks please him without everybody seeing it.
import { addressAt, bytes, call, numberAt, tuples, wordAt } from '../js/ink/abi.js';
import { ask } from '../js/ink/coin.js';
import { DEPLOYER, MULTICALL, PYTH } from '../js/ink/network.js';
import { PIECES } from './drawing.js';
import { askerOf, holderOf } from './piece.js';

const AT_ONCE = 2; // pieces in one transaction. Ink takes no more than 16.7 million gas for one, and a wallet no endless ones
const ANSWER = 100000, ROOM = 300000; // gas: what Pyth's answer gets, as in contracts/src/Looks.sol, and what goes along on top of an estimate
const HELP = 300000; // gas for bringing the answer by hand
const NO_SALT = '0'.repeat(64); // for the one address. Test coins get another one every time

const anySalt = () => Array.from(crypto.getRandomValues(new Uint8Array(32)), octet => octet.toString(16).padStart(2, '0')).join('');
const hexOf = base64 => Array.from(atob(base64), sign => sign.charCodeAt(0).toString(16).padStart(2, '0')).join('');
/** One call of several in a transaction: [to, whether it may fail, ETH, what]. */
const putUp = (code, salt = NO_SALT, value = 0n) => [DEPLOYER, 0, value, bytes('0x' + salt + code)];

/** Which pieces of the code are not on Ink yet: their places in PIECES. */
export async function missing(rpc) {
  const there = await Promise.all(PIECES.map(([address]) => rpc.ask('eth_getCode', [address, 'latest'])));
  return there.map((code, i) => code.length > 2 ? -1 : i).filter(i => i >= 0);
}

/** The transactions that are still to come, for these missing pieces: each a list of pieces, and Pyth with the last one. */
export function toCome(left) {
  const rounds = [];
  for (let i = 0; i < left.length; i += AT_ONCE) rounds.push(left.slice(i, i + AT_ONCE));
  return rounds.length ? rounds : [[]];
}
/** Puts up some pieces of the code. */
export const storing = pieces => ({ to: MULTICALL, room: ROOM, data: call('aggregate3Value((address,bool,uint256,bytes)[])', tuples(pieces.map(i => putUp(holderOf(hexOf(PIECES[i][1])))))) });
/** Puts up the last pieces, and then the contract that asks Pyth. */
export async function dealing(rpc, pieces, plan) {
  const fee = numberAt(await rpc.call(ask(PYTH.contract, 'getFeeV2(address,uint32)', PYTH.drawer, ANSWER))), looks = askerOf(PIECES.map(([address]) => address));
  return { to: MULTICALL, value: '0x' + fee.toString(16), room: ROOM, data: call('aggregate3Value((address,bool,uint256,bytes)[])', tuples([...pieces.map(i => putUp(holderOf(hexOf(PIECES[i][1])))), putUp(looks, plan.real ? NO_SALT : anySalt(), fee)])) };
}

/** The address of the contract that a transaction has put up: whoever asked Pyth in it. */
export function looksIn({ logs }) {
  const asked = logs.find(({ address, topics }) => address.toLowerCase() === PYTH.contract.toLowerCase() && topics.length === 4);
  return asked ? addressAt(asked.topics[2]) : '';
}

/** What a contract says about the looks: { address, seed, draw }, the seed being '' while Pyth has not answered. null if it is
    not ours, or holds other code. */
export async function readLooks(rpc, address) {
  const [entropy, provider, seed, draw, ...pieces] = await rpc.read([ask(address, 'ENTROPY()'), ask(address, 'PROVIDER()'), ask(address, 'seed()'), ask(address, 'DRAW()'), ...PIECES.map((_, i) => ask(address, 'pieces(uint256)', i))]);
  const same = (answer, wanted) => answer?.length === 66 && addressAt(answer).toLowerCase() === wanted.toLowerCase();
  if (!same(entropy, PYTH.contract) || !same(provider, PYTH.drawer) || !PIECES.every(([wanted], i) => same(pieces[i], wanted))) return null;
  return { address, seed: numberAt(seed) ? wordAt(seed) : '', draw: Number(numberAt(draw)) };
}
export { HELP };
