// The page before there is a coin: nobody is up, nothing is paid, and nothing on it pretends to be. The portraits are examples
// of what they can look like, because Pyth has not drawn the real ones yet, or nobody has brought them up.
import { signal } from '../lib/signal.js';
import { PARTS } from '../model/pots.js';
import { SIZE } from '../model/species.js';
import { readWater } from '../model/water.js';
import { describe } from '../model/world.js';

/** What the examples are dealt from. */
export const EXAMPLES = '0x' + '151'.repeat(21) + '0';

export function openBefore({ table }) {
  const state = describe({
    early: true, numbers: [], rankOf: table.rankOf, water: readWater(new Uint8Array(SIZE + 1)), latest: [], pots: PARTS.map(() => ({ inside: 0, shares: 0 })), change: 0, toll: 0,
    logged: false, busy: false, rising: 0, dollars: 0,
  });
  return {
    world: { look: () => state, changed: signal() }, deeds: {}, // nothing changes until there is a coin, and then the page starts anew
    start: () => [{ label: 'Meet all 151', href: '#species' }, { label: 'How it works', href: '#how' }],
    door: () => ({ text: 'Not live yet', title: 'There is no coin yet. As soon as there is one, this page finds it by itself.' }),
    none: () => ({ text: 'The coin is not live yet. Once it is, connect your wallet here and see everybody you hold: how they look, how rare they are, and what they pay you.' }),
    more: { missing: () => [], own: () => [], any: () => [] },
    underPots: () => 'They start to fill with the first trade.',
    views: [],
  };
}
