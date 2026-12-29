// Everything the page needs from Ink, in one piece: the coin, the creatures, the way to them and the visitor's wallet.
import { amountAt } from './abi.js';
import { ask, createCoin, findCoin } from './coin.js';
import { HKT, MULTICALL } from './network.js';
import { createRpc } from './rpc.js';
import { createSiphons } from './siphons.js';
import { createWallet } from './wallet.js';
import { wallets } from './wallets.js';

/** maker: the wallet that launches the coin. While it is not known there is no coin to find. known: the coin itself, once it is
    live, { token, id, creatures }. */
export function createInk({ maker, symbol, known }) {
  const rpc = createRpc();
  return {
    rpc, wallet: createWallet(), wallets,
    /** Resolves to { coin, siphons }, or to null while there is no coin. */
    async find() {
      const found = known || maker && await findCoin(rpc, maker, symbol);
      if (!found) return null;
      const [coin, siphons] = await Promise.all([createCoin({ rpc, ...found }), createSiphons({ rpc, address: found.creatures, coin: found })]);
      return { coin, siphons };
    },
    /** What an address can pay with: { ETH, HKT }. */
    async purse(address) {
      const [ether, hkt] = await rpc.read([ask(MULTICALL, 'getEthBalance(address)', address), ask(HKT, 'balanceOf(address)', address)]);
      return { ETH: amountAt(ether), HKT: amountAt(hkt) };
    },
  };
}
