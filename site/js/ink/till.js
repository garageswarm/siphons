// Our own till: one signature from ETH or HKT to creatures, and one back. The site does not use it, there people trade on
// Hookit itself. The desk does, to try everything out, and so can whoever builds on the contracts.
import { amountAt, bytes, call, values } from './abi.js';
import { TRADE_ROOM, ask, wei } from './coin.js';
import { HKT } from './network.js';

/** coin: see coin.js. siphons: see siphons.js. What it returns are transactions for a wallet to sign. */
export const createTill = ({ rpc, coin, siphons }) => ({
  /** Buys coins and dives with them. given: how much money. atLeast: how many coins it has to bring. many: how many creatures
      to bring up at most. What is left over waits with the creatures. */
  buy: (given, atLeast, many, money = 'ETH') => siphons.withDraw(many, { to: siphons.till, more: TRADE_ROOM, data: call('buy(address,bool,uint256,uint256,uint256,uint256)', coin.token, money === 'HKT' ? 1 : 0, wei(given), wei(atLeast), many, coin.deadline()) }, money === 'HKT' ? 0n : wei(given)),
  /** Throws creatures back and sells these coins, out of them and out of what is left over. All there are if coins is null.
      worth: what they are worth. */
  sell: (back, coins, worth, money = 'ETH') => siphons.surface(back, coins, siphons.till, { more: TRADE_ROOM, wish: bytes(values(money === 'HKT' ? 1 : 0, wei(worth / (1 + coin.slack())), coin.deadline())) }),
  /** Allows it to take HKT, and how much it may take already. */
  allowHkt: given => ask(HKT, 'approve(address,uint256)', siphons.till, wei(given)),
  allowedHkt: async who => amountAt(await rpc.call(ask(HKT, 'allowance(address,address)', who, siphons.till))),
});
