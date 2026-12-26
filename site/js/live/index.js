// Siphons on Ink: the coin, the creatures and the visitor's wallet as one world. It answers the same questions as the made up
// one in js/sample (see js/model/world.js), only that here every move is a transaction that the visitor signs.
import { signal } from '../lib/signal.js';
import { coins as written, ether } from '../lib/amounts.js';
import { BRIDGE_HELP, itemUrl } from '../ink/network.js';
import { carryOut, explain } from '../ink/sign.js';
import { board, ranking } from '../model/board.js';
import { readWater } from '../model/water.js';
import { describe, othersFor } from '../model/world.js';
import { createBeat } from './beat.js';
import { createDives } from './dives.js';

const FAST = 3000, STEADY = 7000, SLOWEST = 45000; // ms between two looks: while things move quickly, otherwise, and when Ink is overrun
const LEAST = 1; // HKT that is worth a signature
const SPARE = .25; // coins that are bought for rerolls at least, which is enough for five of them
const DUST = 2e-9; // of a coin, so that rounding never leaves one short
const AT_ONCE = 100; // creatures that come up with one signature at most
const spare = slack => 1.25 + 4 * slack; // how much more HKT to allow than a purchase costs, because allowing it takes a signature of its own
const BRIDGE = { href: BRIDGE_HELP, label: 'How to get ETH onto Ink' };
const RAN = 'The price ran away before it landed. While it runs, buying for an amount is the surest way in.';

/** say: tells the visitor how a move is going, see js/ink/sign.js. */
export async function createLive({ ink, coin, siphons, table, say }) {
  const { wallet } = ink, dives = createDives({ siphons }), changed = signal();
  let missed = 0, busy = false, ticket = 0; // missed: looks in a row that Ink did not answer
  let now = null, sea = null, purse = null; // at the last look: the coin, the creatures of everybody, and what the visitor has

  // ---- looking

  async function see() {
    const who = wallet.account, mine = ++ticket;
    try {
      // All of this travels in one go.
      const [coinNow, { held, ...seaNow }, purseNow] = await Promise.all([coin.read(), siphons.read(), who && siphons.wallet(who)]);
      if (mine !== ticket) return; // somebody has looked again since
      [now, sea, purse] = [coinNow, { ...seaNow, water: readWater(held) }, purseNow || null];
      missed = 0;
    } catch (error) { if (!now) throw error; if (mine !== ticket) return; missed++; }
    changed.emit(look());
  }

  // What waits for the visitor and is worth a signature: from the pots, and from Hookit for coins that are not in a creature.
  const fromPots = () => purse?.waiting >= LEAST ? purse.waiting : 0, fromHookit = () => purse?.owed >= LEAST ? purse.owed : 0;
  function look() {
    const numbers = purse?.numbers || [], account = wallet.account, rising = purse?.rising || 0;
    return describe({
      ...sea, numbers, rankOf: table.rankOf, change: purse?.change || 0, logged: numbers.length > 0,
      busy, rising, ...dives.waiting(account, rising), answers: !missed, account, coin: now, fee: coin.fee, opening: coin.opening(), dollars: now.dollars,
      wallet: purse && { ...purse, waiting: fromPots() + fromHookit() },
    });
  }
  const beat = createBeat(see, () => missed ? Math.min(STEADY * 2 ** (missed - 1), SLOWEST) : coin.opening().left > 0 ? FAST : STEADY);
  wallet.changed.on(() => { purse = null; dives.leave(); changed.emit(look()); beat.now(); });

  // ---- moves

  /** One thing at a time, and a fresh look right after it. */
  async function move(job) {
    if (busy) return null;
    busy = true;
    changed.emit(look());
    let result = null;
    try { result = await job(wallet.account); } catch (error) { say(explain(error)); }
    busy = false;
    await beat.now();
    if (result !== null) say(''); // whoever asked for it has better words for what came of it
    return result;
  }
  const sign = async (transaction, late) => carryOut(ink, await transaction, say, late);

  /** Signs a transaction that brings creatures up. */
  async function goDown(who, transaction, { back, late } = {}) {
    const before = purse.numbers, receipt = await sign(transaction, late);
    if (!receipt) return null;
    const under = siphons.divesIn(receipt), many = under.reduce((sum, { many }) => sum + many, 0);
    // By the time it is known who they are, the log has them too.
    return { many, up: many ? dives.expect({ who, dives: under, before, back }).then(async up => { await beat.now(); return up; }) : Promise.resolve([]) };
  }

  /** What an order comes to right now. To buy: { money, many } creatures or { money, given } to spend, resolves to { coins,
      many, given, draw }, draw being what the draw costs in ETH. To sell: { money, back, everything }, back being the creatures
      to throw back, and everything whether the parts of coins go too, resolves to { coins, given }. */
  async function quote({ money, many, given, back, everything }) {
    const { change, toll } = look();
    if (back) { const coins = back.length * (1 - toll) + (everything ? change : 0); return { coins, given: await coin.worthOf(coins, money) }; }
    if (many) {
      const coins = Math.max(many - change + DUST, 0), [cost, draw] = await Promise.all([coins && coin.costOf(coins, money), siphons.drawFor(many)]);
      return { coins, many, given: cost, draw };
    }
    const coins = await coin.coinsFor(given, money), up = Math.floor(coins + change);
    return { coins, many: up, given, draw: await siphons.drawFor(up) };
  }

  const tooLittle = (needed, has, money) => say('This takes ' + (money === 'HKT' ? written(needed) : ether(needed)) + ' ' + money + ', and this wallet has ' + (money === 'HKT' ? written(has) : ether(has)) + ' ' + money + ' on Ink.', money === 'ETH' ? { link: BRIDGE } : {});

  async function buy(who, order) {
    const { money } = order;
    let [price, { has, allowedHkt }] = await Promise.all([quote(order), siphons.wallet(who)]);
    const inEther = price.draw + (money === 'ETH' ? price.given : 0);
    if (has.ETH < inEther) { tooLittle(inEther, has.ETH, 'ETH'); return null; }
    if (money === 'HKT' && has.HKT < price.given) { tooLittle(price.given, has.HKT, 'HKT'); return null; }
    if (money === 'HKT' && allowedHkt < price.given) {
      if (!await sign(siphons.allowHkt(Math.min(price.given * (order.many ? spare(coin.slack()) : 1), has.HKT)))) return null;
      price = await quote(order); // signing has taken a while
    }
    const { coins, given } = price;
    // For a sum of money one takes whatever it brings, so there is room for a few more to come up than it looks like now.
    const transaction = !coins ? siphons.dive(who, 0, order.many) : order.many ? siphons.buy(given, coins, order.many, money) : siphons.buy(given, coin.atLeast(coins), price.many + Math.ceil(price.many / 10) + 1, money);
    const dive = await goDown(who, transaction, { late: RAN });
    return dive && { ...dive, coins };
  }

  /** Rerolls burn a part of a coin. Whoever has nothing left over for that buys a little first, enough for a few more. */
  async function topUp(who, missing) {
    const needed = missing + DUST, coins = Math.max(needed, SPARE), given = await coin.costOf(coins);
    if (purse.has.ETH < given) { tooLittle(given, purse.has.ETH, 'ETH'); return false; }
    if (!await sign(siphons.buy(given, needed, 0), RAN)) return false;
    await see();
    return true;
  }

  await beat.now();
  return {
    changed, look, see, coin, siphons, quote,
    /** Nobody is looking any more. */
    stop: beat.stop,
    /** Somebody's creature of this kind on OpenSea, or '' while nobody has one. */
    marketUrl(kind) { const number = sea.water.heldOf(kind); return number ? itemUrl(siphons.address, number) : ''; },
    itemUrl: number => itemUrl(siphons.address, number),
    async board(many) {
      const { top, ...more } = board(ranking(await siphons.holders()), many, wallet.account);
      return { ...more, top: top.map(one => ({ ...one, name: one.who })) };
    },

    /** Resolves to a dive that also says how many coins it has brought. */
    buy: order => move(who => buy(who, order)),
    /** Resolves to { coins, given }. */
    sell: order => move(async who => { const price = await quote(order); return await sign(siphons.sell(order.back, order.everything ? null : price.coins, price.given, order.money)) ? price : null; }),
    reroll: back => move(async who => {
      const missing = () => 1 - back.length * (1 - sea.toll) - purse.change;
      if (missing() > DUST && !await topUp(who, missing())) return null;
      return goDown(who, siphons.reroll(back, othersFor(back.length, look())), { back });
    }),
    restyle: number => move(async who => {
      if (purse.change < sea.toll && !await topUp(who, sea.toll - purse.change)) return null;
      return goDown(who, siphons.restyle(number), { back: [number] });
    }),

    // ---- what only the real world has
    /** Turns whole coins into creatures: those that are left over here, and those from the wallet. */
    bringUp: () => move(async who => {
      const { change, loose, allowed } = purse, many = Math.min(Math.floor(change + loose + DUST), AT_ONCE), coins = Math.max(many - change + DUST, 0);
      if (!many || coins && allowed < coins && !await sign(siphons.allow(coins))) return null;
      return goDown(who, siphons.dive(who, coins, many));
    }),
    /** Brings everything that waits for the visitor, which can take two signatures. Resolves to HKT. */
    collect: () => move(async who => {
      let got = null;
      for (const [amount, transaction] of [[fromPots(), siphons.claim(who)], [fromHookit(), coin.collect(who)]]) {
        if (!amount) continue;
        if (!await sign(transaction)) break; // what has come so far stays
        got += amount;
      }
      return got;
    }),
    /** Brings an answer that Pyth is late with. Resolves to true. */
    help: () => move(async who => {
      const transaction = await dives.help(who).catch(() => { say('Pyth has not published this one yet. Try again in a minute.'); return null; });
      return transaction && await sign(transaction, 'It has probably come by itself.') ? true : null;
    }),
    /** Calls off a dive that has not been answered for an hour. Resolves to true. */
    callOff: () => move(async who => { const transaction = await dives.callOff(who); return transaction && await sign(transaction, 'It has probably come by itself.') ? true : null; }),
  };
}
