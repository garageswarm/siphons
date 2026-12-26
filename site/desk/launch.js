// The transactions that make Siphons, and reading back what they did: the creatures, which can go up days ahead, then the
// coin, and the first look of one at the other.
import { SIZE } from '../js/model/species.js';
import { addressAt, amountAt, bytes, call, numberAt, numbersAt, table, text, textAt, tuple, tuples, values, wordAt } from '../js/ink/abi.js';
import { ask } from '../js/ink/coin.js';
import { FEE_FORWARD, HKT, HOOKIT, MULTICALL, NOBODY, OPENSEA, PYTH, WETH } from '../js/ink/network.js';
import { SIPHONS } from './code.js';

const LOCKED = '0x' + '0'.repeat(36) + 'dead', LAUNCH = 'launch((string,string,string,uint256,(address,uint16)[],int24,uint32,bytes,uint256,uint256))';
const ONE = 10n ** 18n, ROOM = 400000;
const AT_ONCE = 8, TRIES = 200; // addresses to look at in one go, and how often
const SEND_ON = 37, ONE_POOL = 44; // Hookit's numbers for two of its plugins: Fee Forward, and the one that keeps the coin out of other pools
const FEE = 5n * 10n ** 14n; // what Hookit asks for a launch, in wei

/** Hookit packs every module into one number of 256 bits. This is where each value starts. A module that is not named
    here is off, and one of them would pay the launcher. */
const PLACES = {
  openingFeeOn: 0, oneTradePerBlock: 2, mostPerTradeOn: 3, extraFee: 7, opening: 23, mostPerTrade: 39, openingFee: 95,
  burnOn: 111, poolOn: 112, burn: 113, pool: 129, holdersOn: 145, holders: 146, launcherShareToCoin: 162, letOut: 228,
};
export function packed(plan) {
  const word = { ...plan, openingFeeOn: 1, oneTradePerBlock: 1, mostPerTradeOn: 1, burnOn: 1, poolOn: 1, holdersOn: 1, launcherShareToCoin: 1 };
  return Object.entries(PLACES).reduce((sum, [name, place]) => sum | BigInt(word[name]) << BigInt(place), 0n);
}
/** The pots' part goes to the creatures' contract, all of it, and nobody holds the key at Fee Forward to point it elsewhere. */
const plugins = (plan, creatures) => tuples([[SEND_ON, plan.pots, bytes(values(tuple(table([[creatures]]), table([[10000]]), LOCKED)))], [ONE_POOL, 0, bytes('0x')]]);

// ---- what gets signed

/** Puts up the creatures. folder: where their names and pictures are. looks: the contract with the code and Pyth's number.
    list: the SHA-256 of what the code deals from it. */
export const placing = (plan, { folder, looks, list }) => ({ data: SIPHONS + values(HKT, WETH, HOOKIT.factory, FEE_FORWARD, HOOKIT.vault, HOOKIT.router, PYTH.contract, PYTH.drawer, text(plan.name), text(plan.creatures), text(folder), looks, list).slice(2), room: ROOM });

/** Launches the coin. card: the address of the file with its name and picture. */
export const launching = (plan, card, creatures) => ({
  to: HOOKIT.factory, value: '0x' + FEE.toString(16), room: ROOM,
  data: call(LAUNCH, tuple(
    text(plan.name), text(plan.symbol), text(card), BigInt(SIZE) * ONE, table([[HKT, 10000]]), plan.tickSpacing, plan.hookId,
    bytes(values(tuple(1, packed(plan), 0, plugins(plan, creatures)))), 0, 0)),
});

/** Shows the coin to the creatures. Anybody can do that, and the first purchase does it by itself. It takes no other coin. */
export const opening = (creatures, token) => ({ ...ask(creatures, 'open(address)', token), room: ROOM });

/** Lets only those marketplace sales through that pay the fee. */
export const enforcing = creatures => ({ ...ask(creatures, 'setTransferValidator(address)', OPENSEA.register), room: ROOM });

// ---- finding out

/** The coin's address follows from its launch, and it has to sort after HKT's: below that, Hookit's code cannot deepen
    the pool. A mark at the end of the card's address changes it. others: how many launches by somebody else may come in
    between without spoiling it. mark: where to start looking, like the last one that did fit. Resolves to { card, token,
    mark }. */
export async function fitting({ rpc, from, plan, card, creatures, others = 0, mark = 1 }) {
  const count = Number(numberAt(await rpc.call(ask(HOOKIT.factory, 'launchCount()'))));
  /** The address of the coin if so many come first. */
  async function address(marked, first) {
    const { room, ...transaction } = launching(plan, marked, creatures), pretend = first && { [HOOKIT.factory]: { stateDiff: { [HOOKIT.countIn]: '0x' + (count + first).toString(16).padStart(64, '0') } } };
    const answer = await rpc.call({ from, ...transaction }, pretend || undefined);
    if (Number(numberAt(answer)) !== count + first + 1) throw Error('Hookit counts its launches differently now');
    return addressAt(answer, 1);
  }
  const fits = token => BigInt(token) > BigInt(HKT);
  for (let i = 0; i < TRIES; i++) {
    const found = await Promise.all(Array.from({ length: AT_ONCE }, async (_, k) => {
      const next = mark + i * AT_ONCE + k, marked = card + '?' + next, token = await address(marked, 0);
      for (let first = 0; first <= others; first++) if (!fits(first ? await address(marked, first) : token)) return null;
      return { card: marked, token, mark: next };
    }));
    const one = found.find(Boolean);
    if (one) return one;
  }
  throw Error('No fitting address found');
}

/** Whether Hookit would launch right now, and for how long. Its keeper follows the price of HKT, but only so far up and down
    from one that Hookit signs by hand. Beyond that the keeper stops, its price gets old, and launches with HKT stop too.
    Resolves to { feeIsRight, start, open, dollars, age, lasts, from, to }, start being what all coins cost together at first,
    the times in seconds and the prices in dollars. */
export async function readiness(rpc) {
  const [paid, start, open, quote, time] = await rpc.read([ask(HOOKIT.factory, 'launchFee()'), ask(HOOKIT.factory, 'launchFdvUsdX18()'), ask(HOOKIT.prices, 'isQuoteAllowed(address)', HKT), ask(HOOKIT.prices, 'quotes(address)', HKT), ask(MULTICALL, 'getCurrentBlockTimestamp()')]);
  const [reach, lasts, at] = [4, 5, 7].map(place => Number(numberAt(quote, place))), signed = amountAt(quote, 10), most = 1 + reach / 10000;
  return { feeIsRight: numberAt(paid) === FEE, start: amountAt(start), open: numberAt(open) === 1n, dollars: amountAt(quote, 11), age: Number(numberAt(time)) - at, lasts, from: signed / most, to: signed * most };
}

/** Whether an address holds the creatures of this wallet, ready for its coin, with these looks and with their pictures in this
    folder. */
export async function creaturesAreRight(rpc, creatures, { plan, maker, folder, looks, list }) {
  const wanted = { 'owner()': maker, 'HKT()': HKT, 'FACTORY()': HOOKIT.factory, 'FEES()': FEE_FORWARD, 'HOLDERS()': HOOKIT.vault, 'ENTROPY()': PYTH.contract, 'PROVIDER()': PYTH.drawer, 'CREATURES()': SIZE, 'LOOKS()': looks, 'LIST()': list };
  const [name, first, ...said] = await rpc.read([ask(creatures, 'name()'), ask(creatures, 'tokenURI(uint256)', 1), ...Object.keys(wanted).map(name => ask(creatures, name))]);
  return !!name && textAt(name) === plan.name && textAt(first) === folder + 1 && Object.values(wanted).every((value, i) => said[i]?.length === 66 && BigInt(said[i]) === BigInt(value));
}

/** How far a launched coin is. creatures: the contract that its fees go to, see findCoin. Resolves to { settings, sent, above,
    opened, folder, looks, enforced }: whether its rules are the chosen ones, whether the pots' part goes there for good, whether its
    address is high enough, whether the creatures know it, where their pictures and their looks are, and whether marketplaces have to pay. */
export async function progress(rpc, { token, id, creatures }, plan) {
  const [market, forward, coin, first, validator, looks] = await rpc.read([ask(HOOKIT.factory, 'launchMarkets(uint256,uint256)', id, 0), ask(FEE_FORWARD, 'state(address)', token), ask(creatures, 'coin()'), ask(creatures, 'tokenURI(uint256)', 1), ask(creatures, 'getTransferValidator()'), ask(creatures, 'LOOKS()')]);
  const [rules] = await rpc.read([ask(HOOKIT.hook, 'configs(bytes32)', wordAt(market, 2))]), same = (one, two) => one.toLowerCase() === two.toLowerCase();
  return {
    settings: numberAt(rules) === packed(plan) && same(addressAt(market), HKT), above: BigInt(token) > BigInt(HKT),
    sent: same(addressAt(forward, 1), LOCKED) && numbersAt(forward, 7).join() === String(BigInt(creatures)) && numbersAt(forward, 8).join() === '10000',
    opened: same(addressAt(coin), token), folder: textAt(first).replace(/1$/, ''), looks: addressAt(looks), enforced: addressAt(validator) !== NOBODY,
  };
}
