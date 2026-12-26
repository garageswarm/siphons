// The coin on Ink: its pool, and what it costs. Everything about the creatures, and the trades that bring them up, is in
// siphons.js.
import { solve } from '../lib/solve.js';
import { SIZE } from '../model/species.js';
import { REFUSALS, addressAt, amountAt, call, numberAt, numbersAt, table, textAt, wordAt } from './abi.js';
import { FEE_FORWARD, HKT, HOOKIT, MULTICALL, NOBODY, STATE_VIEW } from './network.js';

/** What one can pay with and be paid in. hops: the router's own way between it and HKT, which the coin trades against. */
const MONEY = { ETH: { address: NOBODY, hops: [[NOBODY, 1, 0, 0]] }, HKT: { address: HKT, hops: [] } };
const PATIENCE = 1200; // seconds a signed trade stays good for
const RECENT = 30, SIGNING = 10, SLOWLY = 30; // seconds: of prices that say how fast it runs, and until somebody has signed and the trade has landed, usually and at most
const CALM = 0.02, YOUNG = 0.15, RUSH = 0.4; // how far the price may move until then: at least, at least in the first minutes, and at most when it has been running
const LOOSE = 3; // for somebody who spends a fixed sum and takes whatever it brings, it may move that far so many times over
export const TRADE_ROOM = 2500000; // gas on top of the estimate: a trade can have to pay out holders on the way
const LAUNCHES = 50; // how many launches one question covers

export const ask = (to, signature, ...values) => ({ to, data: call(signature, ...values) });
/** An amount in the smallest unit. Whoever knows it exactly, as a bigint, can hand that in as well. */
export const wei = coins => typeof coins === 'bigint' ? coins : BigInt(Math.round(coins * 1e9)) * 10n ** 9n;
const same = (a, b) => a.toLowerCase() === b.toLowerCase();
const slice = (value, from, length) => Number(value >> BigInt(from) & (1n << BigInt(length)) - 1n);
const toAddress = number => '0x' + number.toString(16).padStart(40, '0');

/** The first coin that a wallet launched under this ticker and whose part of the fees goes to creatures that the same
    wallet has put up: { token, id, creatures }, or null while there is none. Only the first one counts, so nothing that wallet
    does later can point the page at another coin. */
export async function findCoin(rpc, maker, symbol) {
  const count = Number(numberAt(await rpc.call(ask(HOOKIT.factory, 'launchCount()'))));
  for (let first = 1; first <= count; first += LAUNCHES) {
    const all = await rpc.read(Array.from({ length: Math.min(LAUNCHES, count - first + 1) }, (_, i) => ask(HOOKIT.factory, 'launches(uint256)', first + i)));
    const his = all.map((launch, i) => ({ token: addressAt(launch), maker: addressAt(launch, 1), id: first + i })).filter(launch => same(launch.maker, maker));
    if (!his.length) continue;
    const said = await rpc.read(his.flatMap(({ token }) => [ask(token, 'symbol()'), ask(token, 'totalSupply()'), ask(FEE_FORWARD, 'state(address)', token)]));
    const found = his.map((launch, i) => ({ ...launch, called: textAt(said[i * 3]), coins: amountAt(said[i * 3 + 1]), to: said[i * 3 + 2] && numbersAt(said[i * 3 + 2], 7) }))
      .filter(({ called, coins, to }) => called === symbol && coins <= SIZE && to?.length === 1);
    const owners = await rpc.read(found.map(({ to }) => ask(toAddress(to[0]), 'owner()')));
    const at = found.findIndex((_, i) => owners[i] && same(addressAt(owners[i]), maker));
    if (at >= 0) return { token: found[at].token, id: found[at].id, creatures: toAddress(found[at].to[0]) };
  }
  return null;
}

export async function createCoin({ rpc, token, id }) {
  // ---- what never changes
  const [launch, market] = await rpc.read([ask(HOOKIT.factory, 'launches(uint256)', id), ask(HOOKIT.factory, 'launchMarkets(uint256,uint256)', id, 0)]);
  const launchedAt = Number(numberAt(launch, 8)), pool = wordAt(market, 2), seed = numberAt(market, 5);
  const rules = numberAt((await rpc.read([ask(HOOKIT.hook, 'configs(bytes32)', pool)]))[0]);
  const fee = (100 + slice(rules, 7, 16)) / 100, extra = { fee: slice(rules, 95, 16) / 100, seconds: slice(rules, 23, 16) }, mostPerTrade = slice(rules, 39, 16) / 10000;
  // Uniswap keeps the lower address first and prices one in the other. Which one the coin is decides how to read it.
  const coinFirst = BigInt(token) < BigInt(HKT), root = tick => 1.0001 ** (Number(BigInt.asIntN(24, tick)) / 2), ends = [root(numberAt(market, 3)), root(numberAt(market, 4))];
  const [start, end] = coinFirst ? ends : ends.reverse();

  let clock = 0, clockAt = 0; // Ink's time at the last look
  let last = null, recent = []; // what the last look brought, and what a coin has cost in the last half minute, fee included
  const off = {}; // by how much a trade in each kind of money was off the plain price the last time
  const now = () => clock + (performance.now() - clockAt) / 1000;
  const own = [HOOKIT.factory, id, 0, 0], deadline = () => Math.floor(now()) + PATIENCE;

  /** What a buy pays in fees right now in percent, and for how many seconds it stays above normal. It sinks in a straight line. */
  function opening() {
    const left = Math.max(extra.seconds - (now() - launchedAt), 0);
    return { fee: fee + extra.fee * left / (extra.seconds || 1), left };
  }
  /** How far the price may move before a trade lands. When it has been running, that is more. Nobody loses by it: whatever
      a purchase does not need of it comes as more of a coin. */
  function slack() {
    const [[then, before], [at, after]] = [recent[0] || [0, 1], recent.at(-1) || [0, 1]], pace = Math.abs(after / before - 1) / Math.max(at - then, 1);
    return Math.min(Math.max(opening().left ? YOUNG : CALM, 1.5 * pace * SIGNING), RUSH);
  }

  /** The most coins that a purchase may bring right now. Hookit counts them when it lands, and while the opening fee
      sinks, that is more than when it was signed. */
  function limit(supply = last.supply) {
    const { fee: now, left } = opening(), then = fee + extra.fee * Math.max(left - SLOWLY, 0) / (extra.seconds || 1);
    return supply * mostPerTrade * .9995 * (100 - now) / (100 - then);
  }

  /** Everything the page shows that changes. */
  async function read() {
    const [time, coins, stream, slot, liquidity, hktDollars, etherDollars] = await rpc.read([
      ask(MULTICALL, 'getCurrentBlockTimestamp()'), ask(token, 'totalSupply()'), ask(HOOKIT.vault, 'streamOf(address,address)', token, HKT),
      ask(STATE_VIEW, 'getSlot0(bytes32)', pool), ask(STATE_VIEW, 'getLiquidity(bytes32)', pool), ask(HOOKIT.prices, 'quoteUsdX18(address)', HKT), ask(HOOKIT.prices, 'quoteUsdX18(address)', NOBODY),
    ]);
    clock = Number(numberAt(time)); clockAt = performance.now();
    // Until the first trade the price stands at the very edge, and Uniswap says that nothing is in reach of it.
    const supply = amountAt(coins), at = Number(numberAt(slot)) / 2 ** 96, depth = Number(numberAt(liquidity)) || Number(seed), price = coinFirst ? at ** 2 : 1 / at ** 2;
    recent = [...recent.filter(([then]) => then > clock - RECENT), [clock, price / (1 - opening().fee / 100)]];
    return last = {
      supply, burned: SIZE - supply, collected: amountAt(stream),
      // One coin in HKT, and what one HKT and one ETH are worth in dollars.
      price, dollars: hktDollars ? amountAt(hktDollars) : 0, ether: etherDollars ? amountAt(etherDollars) : 0,
      inPool: Math.max(depth * (coinFirst ? at - start : 1 / at - 1 / start) / 1e18, 0), deeper: Math.max(depth / Number(seed) - 1, 0),
      forSale: Math.floor(Math.max(depth * (coinFirst ? 1 / at - 1 / end : at - end) / 1e18, 0) + .01), // whole coins that are still in the pool
      most: Math.floor(limit(supply) / (1 + slack())),
    };
  }

  // ---- prices

  const quoted = (from, to, given, hops) => ask(HOOKIT.router, 'quoteExactIn(address,address,uint256,(address,uint256,uint8,uint160)[],address,uint256)', from, to, wei(given), table(hops), NOBODY, deadline());
  /** Resolves to what comes out for each question, null where the router says no. */
  const answered = async questions => (await rpc.read(questions)).map(answer => answer && amountAt(answer));
  /** The answer to one question. When there is none it asks once more by itself, because then the router says why. */
  const sole = async question => { const [said] = await answered([question]); return said ?? amountAt(await rpc.call(question)); };
  const buying = (money, given) => quoted(MONEY[money].address, token, given, [...MONEY[money].hops, own]);
  /** What Hookit would say to a trade above its limit. */
  const tooMany = () => Object.assign(Error('refused'), { refused: true, data: REFUSALS['MaxTxExceeded()'] });
  /** What one coin costs by the plain price and the fee of this moment. */
  const plain = money => last.price / (1 - opening().fee / 100) * (money === 'HKT' ? 1 : last.dollars / last.ether);

  /** What some coins cost right now, everything included and with room for the price to move. */
  async function costOf(coins, money = 'ETH') {
    const room = limit(), goal = Math.min(coins * (1 + slack()), room), guess = goal * plain(money);
    if (coins > room) throw tooMany();
    const cost = await solve(given => answered(given.map(one => buying(money, one))), goal, guess * (off[money] || 1), off[money] ? 1.03 : 1.3);
    if (cost === null) throw Object.assign(Error('refused'), await rpc.call(buying(money, guess)).then(() => ({}), error => error));
    off[money] = cost / guess;
    return cost;
  }

  /** How many coins one gets for this much money right now. Fails if that is more than one trade may carry. */
  async function coinsFor(given, money = 'ETH') {
    const coins = await sole(buying(money, given));
    if (coins > limit()) throw tooMany();
    return coins;
  }

  return {
    token, id, launchedAt, fee, maker: addressAt(launch, 1), now, deadline, opening, slack, read, costOf, coinsFor,
    /** How many of the coins that a sum of money brings to insist on. */
    atLeast: coins => coins / (1 + slack()) ** LOOSE,
    /** What selling this many coins pays right now. */
    worthOf: (coins, money = 'ETH') => sole(quoted(token, MONEY[money].address, coins, [own, ...MONEY[money].hops])),

    /** A wallet can sign this: what Hookit owes it for coins that are not in a creature. It pays that to nobody but the one
        who asks. */
    collect: address => ask(HOOKIT.vault, 'withdraw(address,address,address)', token, HKT, address),
  };
}
