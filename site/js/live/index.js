// Siphons on Ink: the coin, the creatures and the visitor's wallet as one world, see js/model/world.js. Every move is a
// transaction that the visitor signs.
import { signal } from '../lib/signal.js';
import { part } from '../lib/amounts.js';
import { coinUrl, itemUrl } from '../ink/network.js';
import { carryOut, explain } from '../ink/sign.js';
import { ownersOf } from '../model/board.js';
import { readWater } from '../model/water.js';
import { describe, othersFor } from '../model/world.js';
import { createBeat } from './beat.js';
import { createDives } from './dives.js';
import { createEarned } from './earned.js';

const FAST = 3000, STEADY = 7000, SLOWEST = 45000; // ms between two looks: while things move quickly, otherwise, and when Ink is overrun
const LEAST = 1; // HKT that is worth a signature
const SPARE = .25; // of a coin that comes over from the wallet for rerolls at least, if there is that much, which is enough for five of them
export const DUST = 2e-9; // of a coin, so that rounding never leaves one short
export const AT_ONCE = 200; // creatures that come up with one signature at most

/** say: tells the visitor how a move is going, see js/ink/sign.js. extra(inside): more moves for somebody who needs them, see
    trades.js. */
export async function createLive({ ink, coin, siphons, table, say, extra = () => ({}) }) {
  const { wallet } = ink, dives = createDives({ siphons }), changed = signal(), earned = createEarned({ coin, siphons, told: () => changed.emit(look()) });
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
      earned.follow(who);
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
      wallet: purse && { ...purse, waiting: fromPots() + fromHookit() }, earned: purse && earned.total(purse.waiting + purse.owed),
    });
  }
  const beat = createBeat(see, () => missed ? Math.min(STEADY * 2 ** (missed - 1), SLOWEST) : coin.opening().left > 0 ? FAST : STEADY);
  /** Another wallet is on now, or none. */
  function turnOver() { purse = null; dives.leave(); changed.emit(look()); beat.now(); }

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

  /** Rerolls burn a part of a coin. What is left over here pays for that, and otherwise coins from the wallet do. */
  async function topUp(who, missing) {
    const needed = missing + DUST, { loose, allowed } = purse;
    if (loose < needed) {
      say('Whoever goes back burns ' + part(sea.toll) + ' of a coin, and you have too little left over for that. Any amount from Hookit will do.', { link: { href: coinUrl(coin.token), label: 'Get some on Hookit' } });
      return false;
    }
    const coins = Math.min(Math.max(needed, SPARE), loose - DUST);
    if (allowed < coins && !await sign(siphons.allow(coins)) || !await sign(siphons.dive(who, coins, 0))) return false;
    await see();
    return true;
  }

  // Before the first look there is nothing to say yet. A wallet that turns up while it is under way gets one of its own.
  const first = wallet.account;
  await beat.now();
  wallet.changed.on(turnOver);
  if (wallet.account !== first) turnOver();
  return {
    changed, look, see, coin, siphons,
    /** Nobody is looking any more. */
    stop: beat.stop,
    /** Somebody's creature of this kind on OpenSea, or '' while nobody has one. */
    marketUrl(kind) { const number = sea.water.heldOf(kind); return number ? itemUrl(siphons.address, number) : ''; },
    itemUrl: number => itemUrl(siphons.address, number),
    of: async who => (await siphons.whoIsUp(who)).numbers,
    earnedBy: async who => { const [sent, waiting] = await Promise.all([earned.sentTo(who), siphons.waits(who)]); return sent + waiting; },
    owners: async () => ownersOf(await siphons.holders()),

    reroll: back => move(async who => {
      const missing = () => 1 - back.length * (1 - sea.toll) - purse.change;
      if (missing() > DUST && !await topUp(who, missing())) return null;
      return goDown(who, siphons.reroll(back, othersFor(back.length, look())), { back });
    }),
    restyle: number => move(async who => {
      if (purse.change < sea.toll && !await topUp(who, sea.toll - purse.change)) return null;
      return goDown(who, siphons.restyle(number), { back: [number] });
    }),

    /** Throws these back and takes their coins out, with everything else that is left over here. Resolves to { coins }. */
    takeOut: back => move(async who => { const coins = back.length * (1 - sea.toll) + purse.change; return await sign(siphons.surface(back, null, who)) ? { coins } : null; }),

    // ---- what only the real world has
    /** Turns whole coins into creatures: those that are left over here, and those from the wallet. What does not make a whole
        one comes along, because rerolls need it. */
    bringUp: () => move(async who => {
      const { change, loose, allLoose, allowed } = purse, whole = Math.floor(change + loose + DUST), many = Math.min(whole, AT_ONCE);
      const [coins, needed] = many === whole ? [allLoose, loose] : Array(2).fill(Math.max(many - change + DUST, 0));
      if (!many || !await siphons.isIntroduced() && !await sign(siphons.introduce()) || allowed < needed && !await sign(siphons.allow(allLoose))) return null; // all there are, so that whoever has many is only asked once
      return goDown(who, siphons.dive(who, coins, many));
    }),
    /** Brings everything that waits for the visitor, which can take two signatures. Resolves to HKT. */
    collect: () => move(async who => {
      let got = null;
      for (const [amount, transaction] of [[fromPots(), siphons.claim(who)], [fromHookit(), coin.collect(who)]]) {
        if (!amount) continue;
        if (!await sign(transaction)) break; // what has come so far stays
        earned.add(amount);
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
    ...extra({ rpc: ink.rpc, coin, siphons, say, look, move, sign, goDown }),
  };
}
