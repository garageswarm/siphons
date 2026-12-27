// The creatures on Ink: who is in the water, the pots, what a wallet holds, and everything one can sign about them.
import { SIZE } from '../model/species.js';
import { EVENTS, addressAt, amountAt, bytes, call, numberAt, numbersAt, table, textAt, wordAt } from './abi.js';
import { ask, wei } from './coin.js';
import { eventsOf } from './history.js';
import { HKT, HOOKIT, MULTICALL, NOBODY } from './network.js';
import { answerFor, askedIn } from './pyth.js';

const ALL = (1n << 256n) - 1n;
const POTS = 6, WORDS = 40, LATEST = 16, HOLDERS = 2500; // HOLDERS: how many holders one question covers
const ROOM = 900000; // gas on top of the estimate: others can come first, and then there is more to put right
const ROOM_TO_CLAIM = 3400000; // the same for claiming, which may trade what marketplaces have paid
const SPARE = 100; // blocks to look at before the launch, in case the clocks differ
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

/** Shows the coin to the creatures. The desk does that right after the launch, but anybody can, and it works only once. */
export const introducing = (creatures, token) => ({ ...ask(creatures, 'open(address)', token), room: ROOM });

export async function createSiphons({ rpc, address, coin }) {
  const [till, booth, looks, list] = (await rpc.read(['TILL()', 'BOOTH()', 'LOOKS()', 'LIST()'].map(name => ask(address, name)))).map((answer, i) => i < 3 ? addressAt(answer) : answer);
  const [seed, draw] = await rpc.read([ask(looks, 'seed()'), ask(looks, 'DRAW()')]);

  let introduced = false; // for good, once it is
  const feeFor = async many => many ? numberAt(await rpc.call(ask(address, 'fee(uint256)', many))) : 0n;
  /** A dive needs Pyth's fee, which changes now and then. A little more goes along, and what is too much comes back. more: gas
      for what else happens on the way. value: ETH that goes along anyway. */
  const withDraw = async (many, { more = 0, ...transaction }, value = 0n) => ({ ...transaction, room: ROOM + more, value: '0x' + (await feeFor(many) * 5n / 4n + value).toString(16) });
  /** Throws creatures back and takes coins out for somebody, all there are if coins is null. wish: what they are to do with
      them right away. */
  const surface = (back, coins, to, { wish = bytes('0x'), more = 0 } = {}) => ({ to: address, room: ROOM + more, data: call('surface(uint256[],uint256,address,bytes)', ids(back), coins === null ? ALL : wei(coins), to, wish) });

  return {
    address, till, booth, withDraw, surface,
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

    /** What a wallet has: its creatures, how many are on the way up, parts of coins here, coins that are loose in the wallet,
        and all of those to the last digit, what the pots owe it right now, and what Hookit owes it for its loose coins. */
    async wallet(who) {
      const [numbers, rising, change, loose, ether, hkt, allowed, owed, waiting] = await rpc.read([
        ask(address, 'creaturesOf(address)', who), ask(address, 'risingOf(address)', who), ask(address, 'changeOf(address)', who), ask(coin.token, 'balanceOf(address)', who),
        ask(MULTICALL, 'getEthBalance(address)', who), ask(HKT, 'balanceOf(address)', who), ask(coin.token, 'allowance(address,address)', who, address),
        ask(HOOKIT.vault, 'withdrawableOf(address,address,address)', coin.token, HKT, who),
        ask(address, 'claim(address)', who), // played through without happening, and last, because it moves HKT
      ]);
      return {
        numbers: numbersIn(numbers), rising: Number(numberAt(rising)), change: amountAt(change), loose: amountAt(loose), allLoose: numberAt(loose), has: { ETH: amountAt(ether), HKT: amountAt(hkt) },
        allowed: amountAt(allowed), owed: owed ? amountAt(owed) : 0, waiting: waiting ? amountAt(waiting) : 0,
      };
    },
    /** Only who is there and how many are still coming: { numbers, rising } */
    async whoIsUp(who) {
      const [numbers, rising] = await rpc.read([ask(address, 'creaturesOf(address)', who), ask(address, 'risingOf(address)', who)]);
      return { numbers: numbersIn(numbers), rising: Number(numberAt(rising)) };
    },
    /** What a wallet has been sent since a block, by the pots for its creatures and by Hookit for coins that were loose in it:
        { newest, paid: [{ amount, block }] }. newest: the last block that this covers. age: how many seconds ago the coin was
        launched, because there is nothing to find before that. */
    async paid(who, since, age) {
      const newest = Number(await rpc.ask('eth_blockNumber')), first = Math.max(since, newest - Math.ceil(age) - SPARE, 0); // Ink makes one block a second
      const events = await Promise.all([eventsOf(rpc, address, 'Paid(address,uint256)', [who], first, newest), eventsOf(rpc, HOOKIT.vault, 'Paid(address,address,address,uint256)', [coin.token, HKT, who], first, newest)]);
      return { newest, paid: events.flat().map(({ data, blockNumber }) => ({ amount: amountAt(data), block: Number(blockNumber) })) };
    },
    /** What waits for a wallet right now, from both. */
    async waits(who) {
      const [owed, waiting] = await rpc.read([ask(HOOKIT.vault, 'withdrawableOf(address,address,address)', coin.token, HKT, who), ask(address, 'claim(address)', who)]); // played through without happening
      return (owed ? amountAt(owed) : 0) + (waiting ? amountAt(waiting) : 0);
    },
    /** Whose each creature is, '' for those in the water: holders[number] */
    async holders() {
      const starts = Array.from({ length: Math.ceil(SIZE / HOLDERS) }, (_, i) => i * HOLDERS + 1), all = [''];
      for (const answer of await rpc.read(starts.map(from => ask(address, 'ownersOf(uint256,uint256)', from, Math.min(from + HOLDERS - 1, SIZE))))) for (const holder of numbersAt(answer)) all.push(holder ? '0x' + holder.toString(16).padStart(40, '0') : '');
      return all;
    },

    // ---- what a wallet can sign
    /** Brings coins from the wallet and dives with them, and with what is left over here. With nobody to bring up they wait here. */
    dive: (who, coins, many) => withDraw(many, ask(address, 'dive(uint256,uint256,address)', wei(coins), many, who)),
    reroll: (back, many) => withDraw(many, { to: address, data: call('reroll(uint256[],uint256)', ids(back), many) }),
    restyle: number => withDraw(1, ask(address, 'restyle(uint256)', number)),
    claim: who => ({ ...ask(address, 'claim(address)', who), room: ROOM_TO_CLAIM }),
    /** Whether the creatures know their coin, and what makes them. */
    isIntroduced: async () => introduced ||= addressAt(await rpc.call(ask(address, 'coin()'))) !== NOBODY,
    introduce: () => introducing(address, coin.token),
    /** Allows the contract with the creatures to take coins. */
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
