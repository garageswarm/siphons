// The creatures on Ink: who is in the water, the pots, what a wallet holds, and everything one can sign about them.
import { SIZE } from '../model/species.js';
import { EVENTS, addressAt, amountAt, bytes, call, numberAt, numbersAt, table, textAt, values, wordAt } from './abi.js';
import { TRADE_ROOM, ask, wei } from './coin.js';
import { HKT, HOOKIT, MULTICALL, NOBODY } from './network.js';
import { answerFor, askedIn } from './pyth.js';

const ALL = (1n << 256n) - 1n;
const POTS = 6, WORDS = 40, LATEST = 16, HOLDERS = 2500; // HOLDERS: how many holders one question covers
const ROOM = 900000; // gas on top of the estimate: others can come first, and then there is more to put right
export const PER_DRAW = 8; // creatures that come up with one number
const STARTS = ['Dived(address,uint64,uint256)', 'Restyled(address,uint64,uint256)'].map(name => EVENTS[name]);
const ids = numbers => table(numbers.map(number => [number]));

/** For each number 1 if its bit is set. */
function flagsIn(answer) {
  const flags = new Uint8Array(SIZE + 1);
  for (let i = 0; i < WORDS; i++) for (let bits = numberAt(answer, i), number = i * 256; bits; bits >>= 1n, number++) if (bits & 1n) flags[number] = 1;
  return flags;
}
const numbersIn = answer => Array.from(flagsIn(answer), (there, number) => there && number).filter(Boolean);

export async function createSiphons({ rpc, address, coin }) {
  const [till, booth, looks, list] = (await rpc.read(['TILL()', 'BOOTH()', 'LOOKS()', 'LIST()'].map(name => ask(address, name)))).map((answer, i) => i < 3 ? addressAt(answer) : answer);
  const [seed, draw] = await rpc.read([ask(looks, 'seed()'), ask(looks, 'DRAW()')]);

  const feeFor = async many => many ? numberAt(await rpc.call(ask(address, 'fee(uint256)', many))) : 0n;
  /** A dive needs Pyth's fee, which changes now and then. A little more goes along, and what is too much comes back. */
  const paid = async (many, transaction, more = 0n) => ({ room: ROOM, ...transaction, value: '0x' + (await feeFor(many) * 5n / 4n + more).toString(16) });

  return {
    address, till, booth,
    /** Where everybody's looks come from: the contract with the code, Pyth's number, which draw it was, and the SHA-256 of the
        list that the code deals from it. */
    looks: { address: looks, seed: wordAt(seed), draw: Number(numberAt(draw)), list: wordAt(list) },
    /** A page that shows one of them, made by the contract itself from nothing but what lies on Ink. */
    async drawnByInk(number) { const page = textAt(await rpc.call(ask(looks, 'page(uint256)', number))); return page.slice(page.indexOf(',') + 1); },
    /** What it costs to draw this many, in ETH. */
    drawFor: async many => Number(await feeFor(many)) / 1e18,

    /** { held, latest, pots, toll, feeIsMandatory }. held: for each number 1 if somebody holds it. toll: the part of a coin
        that is burned with each one that goes back. */
    async read() {
      const [held, latest, toll, validator, , pots] = await rpc.read([
        ask(address, 'held()'), ask(address, 'latest()'), ask(address, 'toll()'), ask(address, 'getTransferValidator()'),
        ask(address, 'claim(address)', NOBODY), ask(address, 'pots()'), // played through without happening, so that what trading has brought is in the pots already
      ]);
      const last = numberAt(latest);
      return {
        held: flagsIn(held), latest: Array.from({ length: LATEST }, (_, i) => Number(last >> BigInt(16 * i) & 65535n)).filter(Boolean),
        pots: Array.from({ length: POTS }, (_, i) => ({ inside: amountAt(pots, i * 3), shares: Number(numberAt(pots, i * 3 + 2)) })),
        toll: Math.min(amountAt(toll), 1), feeIsMandatory: addressAt(validator) !== NOBODY,
      };
    },

    /** What a wallet has: its creatures, how many are on the way up, parts of coins here, whole ones in the wallet, what the
        pots owe it right now, and what Hookit owes it for its loose coins. */
    async wallet(who) {
      const [numbers, rising, change, loose, ether, hkt, allowed, allowedHkt, owed, waiting] = await rpc.read([
        ask(address, 'creaturesOf(address)', who), ask(address, 'risingOf(address)', who), ask(address, 'changeOf(address)', who), ask(coin.token, 'balanceOf(address)', who),
        ask(MULTICALL, 'getEthBalance(address)', who), ask(HKT, 'balanceOf(address)', who), ask(coin.token, 'allowance(address,address)', who, address), ask(HKT, 'allowance(address,address)', who, till),
        ask(HOOKIT.vault, 'withdrawableOf(address,address,address)', coin.token, HKT, who),
        ask(address, 'claim(address)', who), // played through without happening, and last, because it moves HKT
      ]);
      return {
        numbers: numbersIn(numbers), rising: Number(numberAt(rising)), change: amountAt(change), loose: amountAt(loose), has: { ETH: amountAt(ether), HKT: amountAt(hkt) },
        allowed: amountAt(allowed), allowedHkt: amountAt(allowedHkt), owed: owed ? amountAt(owed) : 0, waiting: waiting ? amountAt(waiting) : 0,
      };
    },
    /** Only who is there and how many are still coming: { numbers, rising } */
    async whoIsUp(who) {
      const [numbers, rising] = await rpc.read([ask(address, 'creaturesOf(address)', who), ask(address, 'risingOf(address)', who)]);
      return { numbers: numbersIn(numbers), rising: Number(numberAt(rising)) };
    },
    /** Whose each creature is, '' for those in the water: holders[number] */
    async holders() {
      const starts = Array.from({ length: Math.ceil(SIZE / HOLDERS) }, (_, i) => i * HOLDERS + 1), all = [''];
      for (const answer of await rpc.read(starts.map(from => ask(address, 'ownersOf(uint256,uint256)', from, Math.min(from + HOLDERS - 1, SIZE))))) for (const holder of numbersAt(answer)) all.push(holder ? '0x' + holder.toString(16).padStart(40, '0') : '');
      return all;
    },

    // ---- what a wallet can sign
    /** Buys coins and dives with them. given: how much money. atLeast: how many coins it has to bring. many: how many creatures
        to bring up at most. What is left over waits here. */
    buy: (given, atLeast, many, money = 'ETH') => paid(many, { to: till, room: TRADE_ROOM + ROOM, data: call('buy(address,bool,uint256,uint256,uint256,uint256)', coin.token, money === 'HKT' ? 1 : 0, wei(given), wei(atLeast), many, coin.deadline()) }, money === 'HKT' ? 0n : wei(given)),
    /** Dives with coins that are in the wallet, and with what is left over here. */
    dive: (who, coins, many) => paid(many, ask(address, 'dive(uint256,uint256,address)', wei(coins), many, who)),
    reroll: (back, many) => paid(many, { to: address, data: call('reroll(uint256[],uint256)', ids(back), many) }),
    restyle: number => paid(1, ask(address, 'restyle(uint256)', number)),
    /** Throws creatures back and sells these coins, out of them and out of what is left over here. All there are if coins is null.
        worth: what they are worth. */
    sell: (back, coins, worth, money = 'ETH') => ({ to: address, room: TRADE_ROOM + ROOM, data: call('surface(uint256[],uint256,address,bytes)', ids(back), coins === null ? ALL : wei(coins), till, bytes(values(money === 'HKT' ? 1 : 0, wei(worth / (1 + coin.slack())), coin.deadline()))) }),
    claim: who => ({ ...ask(address, 'claim(address)', who), room: TRADE_ROOM + ROOM }), // it may trade what marketplaces have paid
    /** Allows the till to take HKT, and the creatures' contract to take coins. */
    allowHkt: given => ask(HKT, 'approve(address,uint256)', till, wei(given)),
    allow: coins => ask(coin.token, 'approve(address,uint256)', address, wei(coins)),

    // ---- dives that are under way
    /** The dives that a transaction has started: [{ draw, many, own }]. own: this side's part of the random number. */
    divesIn({ logs }) {
      const asked = askedIn({ logs });
      return logs.filter(({ address: who, topics }) => who.toLowerCase() === address.toLowerCase() && STARTS.includes(topics[0])).map(({ topics, data }) => { const draw = String(numberAt(topics[2])); return { draw, many: topics[0] === STARTS[0] ? Number(numberAt(data)) : 1, own: asked.get(draw) }; });
    },
    /** Whether Pyth still owes the answer. */
    isOpen: async ({ draw }) => numberAt(await rpc.call(ask(address, 'dives(uint64)', draw)), 2) !== 0n,
    /** Brings the answer of a late one, see pyth.js. */
    answer: dive => answerFor(dive, 200000 + 260000 * PER_DRAW),
    /** Calls one off that has not been answered for an hour. The coins stay here. */
    giveUp: ({ draw }) => ({ ...ask(address, 'giveUp(uint64)', draw), room: ROOM }),
  };
}
