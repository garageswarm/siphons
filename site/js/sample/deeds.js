// What only a visitor of the made up world can do, and the words for what came of it.
import { coins } from '../lib/amounts.js';
import { SPECIES, a } from '../model/species.js';

/** Adds to js/deeds.js. */
export const sampleDeeds = ({ world, deeds, toast }) => ({
  take: count => deeds.dive(() => world.take(count)),
  day() { const came = world.day(), { day } = world.look(); toast('Day ' + day + '. ' + coins(came) + ' HKT came in.'); },
  async trade(kind) { if (await deeds.make(() => world.trade(kind), got => got ? 'You bought ' + a(SPECIES[kind].name) + '.' : 'Nobody wants to sell one.')) deeds.show(kind); },
});
