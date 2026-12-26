// What only a visitor of the real world can do, and the words for what came of it.
import { coins, part } from '../lib/amounts.js';

/** Adds to js/deeds.js. sell: where coins are sold, { label, href }. */
export const liveDeeds = ({ world, deeds, toast, sell }) => ({
  /** Brings coins from the wallet. Whoever comes up for them is shown. */
  bringUp: () => deeds.dive(async () => {
    const dive = await world.bringUp();
    if (!dive || dive.many) return dive;
    // With whole coins here and nobody on the way, Pyth had too many open questions. Then the coins wait.
    toast('Everybody is diving at once, and Pyth has to catch up. Your coins wait here. Try again in a few seconds.');
    return null;
  }),
  takeOut: numbers => deeds.make(() => world.takeOut(numbers), ({ coins }) => part(coins) + (coins < 1 ? ' of a coin is' : ' coins are') + ' in your wallet.', sell),
  collect: () => deeds.make(world.collect, got => coins(got) + ' HKT are in your wallet.'),
  help: () => deeds.make(world.help, () => 'Done. They are up.'),
  callOff: () => deeds.make(world.callOff, () => 'Called off. The coins are here, and can bring up others.'),
});
