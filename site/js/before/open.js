// The page before there is a coin: nobody is up, nothing is paid, and nothing on it pretends to be. The portraits are examples
// of what they can look like, because Pyth has not drawn the real ones yet, or nobody has brought them up. A wallet can be
// connected already, and then everything is in place for the first one.
import { coins, ether } from '../lib/amounts.js';
import { signal } from '../lib/signal.js';
import { PARTS } from '../model/pots.js';
import { SIZE } from '../model/species.js';
import { readWater } from '../model/water.js';
import { describe } from '../model/world.js';

/** What the examples are dealt from. */
export const EXAMPLES = '0x' + '151'.repeat(21) + '0';

/** connect: see js/ui/connect.js. */
export function openBefore({ ink: { wallet, purse }, table, connect }) {
  const changed = signal();
  let has = null; // what is in the wallet, { ETH, HKT }, once that is known
  const look = () => describe({
    early: true, numbers: [], rankOf: table.rankOf, water: readWater(new Uint8Array(SIZE + 1)), latest: [], pots: PARTS.map(() => ({ inside: 0, shares: 0 })), change: 0, toll: 0,
    logged: false, busy: false, rising: 0, dollars: 0, account: wallet.account,
  });
  wallet.changed.on(async who => {
    has = null;
    changed.emit(look());
    const found = who && await purse(who).catch(() => null);
    if (found && who === wallet.account) { has = found; changed.emit(look()); }
  });
  wallet.resume();

  return {
    world: { look, changed }, deeds: {}, // nobody can do anything until there is a coin, and then the page starts anew
    start: () => [{ label: 'Meet all 151', href: '#species' }, { label: 'How it works', href: '#how' }],
    ways: () => [], collect: () => null, yours: () => null, // there is nothing to convert or to collect yet
    none: ({ account }) => account
      ? { text: 'You are connected' + (has ? ', with ' + ether(has.ETH) + ' ETH and ' + coins(has.HKT) + ' HKT on Ink' : '') + '. The coin is not live yet. As soon as it is, everybody you bring up hangs here, with the HKT they have earned you.', act: { label: 'Disconnect', does: wallet.leave, main: false } }
      : { text: 'Connect your wallet to see everybody you hold, how rare they are, and how much HKT they have earned you. The page only reads its address, so there is nothing to sign. The coin is not live yet, so for now this is empty for everybody.', act: { label: 'Connect a wallet', does: connect } },
    more: { missing: () => [], own: () => [], any: () => [] },
    underPots: () => 'They start to fill with the first trade.',
    views: [],
  };
}
