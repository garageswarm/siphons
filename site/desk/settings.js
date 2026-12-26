// What the desk launches: the real coin, or a worthless one to go through everything with first.
import { MAKER, SYMBOL } from '../js/config.js';
import { KINDS } from '../js/model/species.js';

// What both have in common. Shares are in hundredths of a percent.
const RULES = {
  tickSpacing: 60, hookId: 10, // the hook that Hookit's factory uses for such coins today. By its number, so that no other one can take its place unnoticed
  openingFee: 9000, // on top of the normal fee in the first second, sinking to nothing
  mostPerTrade: 100, extraFee: 200, // 1% of all coins, and 2% on top of Hookit's 1%
  holders: 4000, pots: 3000, pool: 2000, burn: 1000, // where the coin's own part of the fee goes. Nothing goes to the launcher.
  letOut: 3600, // seconds over which HKT for holders is let out
  start: 5000, // dollars for all coins together, which is Hookit's own rule and not ours
};

export const REAL = {
  ...RULES, real: true, name: 'Siphons', symbol: SYMBOL, creatures: 'SIPHONS', maker: MAKER, opening: 600,
  words: KINDS + ' species from the deep on Ink, 10,000 creatures, and the deeper they live the fewer there are. Every whole coin brings up one of them at random. Trading pays HKT to everyone who holds, and the more species you have, the deeper you get paid.',
};

export const REHEARSAL = {
  ...RULES, real: false, name: 'Pond Test', symbol: 'POND', creatures: 'POND', maker: '', opening: 60,
  words: 'A rehearsal. This coin is worth nothing and is not Siphons.',
};
