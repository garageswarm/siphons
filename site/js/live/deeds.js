// What only a visitor of the real world can do, and the words for what came of it.
import { coins, creatures, ether, part } from '../lib/amounts.js';

/** Adds to js/deeds.js. */
export const liveDeeds = ({ world, deeds, toast }) => ({
  /** order: see js/live/index.js. through(): the purchase has gone through. Resolves to whether it has. */
  async buy(order, through) {
    return deeds.dive(async () => {
      const dive = await world.buy(order);
      if (!dive || dive.many) return dive;
      through();
      // With whole coins here and nobody on the way, Pyth had too many open questions. Then the coins wait.
      const whole = Math.floor(world.look().change), all = 'Yours now: ' + part(dive.coins) + (dive.coins < 1 ? ' of a coin. ' : ' coins. ');
      toast(all + (whole ? 'Everybody is diving at once and Pyth has to catch up. In a few seconds you can bring up ' + whole + '.' : 'As soon as there is a whole one, a creature comes up.'));
      return null;
    }, through);
  },
  sell: order => deeds.make(() => world.sell(order), ({ given }) => 'Sold for about ' + (order.money === 'HKT' ? coins(given) : ether(given)) + ' ' + order.money + '.'),
  bringUp: () => deeds.dive(world.bringUp),
  collect: () => deeds.make(world.collect, got => coins(got) + ' HKT are in your wallet.'),
  help: () => deeds.make(world.help, () => 'Done. They are up.'),
  callOff: () => deeds.make(world.callOff, () => 'Called off. The coins are here, and can bring up others.'),
});
