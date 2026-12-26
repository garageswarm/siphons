// Buying and selling through our own till, with one signature each. The site leaves that to Hookit. The desk uses it to try
// everything out, and the tests do to bring a crowd.
import { coins as written, ether } from '../lib/amounts.js';
import { createTill } from '../ink/till.js';
import { BRIDGE_HELP } from '../ink/network.js';
import { DUST } from './index.js';

const spare = slack => 1.25 + 4 * slack; // how much more HKT to allow than a purchase costs, because allowing it takes a signature of its own
const BRIDGE = { href: BRIDGE_HELP, label: 'How to get ETH onto Ink' };
const RAN = 'The price ran away before it landed. While it runs, buying for an amount is the surest way in.';

/** Adds to what somebody can do in js/live/index.js: { quote, buy, sell }. */
export function trades({ rpc, coin, siphons, say, look, move, sign, goDown }) {
  const till = createTill({ rpc, coin, siphons });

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
    let [price, { has }, allowed] = await Promise.all([quote(order), siphons.wallet(who), money === 'HKT' ? till.allowedHkt(who) : 0]);
    const inEther = price.draw + (money === 'ETH' ? price.given : 0);
    if (has.ETH < inEther) { tooLittle(inEther, has.ETH, 'ETH'); return null; }
    if (money === 'HKT' && has.HKT < price.given) { tooLittle(price.given, has.HKT, 'HKT'); return null; }
    if (money === 'HKT' && allowed < price.given) {
      if (!await sign(till.allowHkt(Math.min(price.given * (order.many ? spare(coin.slack()) : 1), has.HKT)))) return null;
      price = await quote(order); // signing has taken a while
    }
    const { coins, given } = price;
    // For a sum of money one takes whatever it brings, so there is room for a few more to come up than it looks like now.
    const transaction = !coins ? siphons.dive(who, 0, order.many) : order.many ? till.buy(given, coins, order.many, money) : till.buy(given, coin.atLeast(coins), price.many + Math.ceil(price.many / 10) + 1, money);
    const dive = await goDown(who, transaction, { late: RAN });
    return dive && { ...dive, coins };
  }

  return {
    quote,
    /** Resolves to a dive that also says how many coins it has brought. */
    buy: order => move(who => buy(who, order)),
    /** Resolves to { coins, given }. */
    sell: order => move(async () => { const price = await quote(order); return await sign(till.sell(order.back, order.everything ? null : price.coins, price.given, order.money)) ? price : null; }),
  };
}
