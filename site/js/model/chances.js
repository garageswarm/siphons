// What may come up: every creature in the water is as likely as any other, so it is all a matter of counting.
import { WATERS } from './species.js';

/** water: see water.js. many: how many come up. For each of the five waters { name, chance }, the chance being that at least one
    of them lives there. */
export const chances = (water, many) => WATERS.map(({ name, species }) => {
  const there = species.reduce((sum, { i }) => sum + water.of(i), 0);
  let none = 1;
  for (let i = 0; i < many; i++) none *= Math.max(water.size - there - i, 0) / Math.max(water.size - i, 1);
  return { name, chance: 1 - none };
});
/** The part of those in the water whose species somebody does not have yet. log: see log.js. */
export const partNew = (water, log) => water.size ? log.missing.reduce((sum, kind) => sum + water.of(kind), 0) / water.size : 0;
