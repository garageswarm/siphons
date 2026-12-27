// What the page sees of the world on Ink, see js/live, and what there is to see before there is a coin, see js/before. Both
// describe themselves with this, so the views need not know which one they are showing. On Ink one can make moves:
//
//   reroll(numbers)   throws these back and brings up others, any of the 151
//   restyle(number)   throws one back for another of its species
//
// A move that brings creatures up resolves to a dive as soon as it is under way: { many, up }. many: how many are coming.
// up: a promise of their numbers. Who they are is drawn after the dive has gone through, so nobody can know it before.
// A move resolves to null when it did not happen. The world has said why by then. And it knows everybody else:
//
//   board(count)      who is deepest: { top: [{ name, species, creatures, you }], divers, place, species }, see board.js
//   of(name)          the numbers of everybody that somebody has, name being an address
//   earnedBy(name)    HKT that they have earned so far, sent or waiting
import { readLog } from './log.js';
import { income } from './pots.js';

export const MOST_BACK = 40; // doubles in one go

/** numbers: the creatures of the visitor. rankOf: see log.js. water: see water.js. latest: who came up last, the newest
    first. pots: all six, [{ inside, shares }]. change: parts of coins that wait for the next creature. toll: the part of a
    coin that is burned with each one that is thrown back. early: whether there is no coin yet. Then the
    portraits are examples, and everybody can see them. */
export function describe({ numbers, rankOf, water, latest, pots, change, toll, early = false, ...more }) {
  const log = readLog(numbers, rankOf), back = log.doubles.slice(0, MOST_BACK).map(({ number }) => number), who = { creatures: numbers.length, species: log.size };
  const shown = number => early || !!water.held[number];
  return {
    numbers, log, water, latest: latest.filter(shown), pots, change, toll, who, early,
    shown, // whether the looks of this creature may be seen. For as long as one is in the water nobody gets to
    back, others: othersFor(back.length, { change, toll }), // the doubles that would go back in one go, and how many would come up for them
    fromPots: income(pots, who), // HKT a day
    ...more,
  };
}

/** How many come up when this many are thrown back: the toll is burned, and what is left over from before helps. */
export const othersFor = (back, { change, toll }) => back ? Math.min(Math.floor(back * (1 - toll) + change + 1e-9), back) : 0;
