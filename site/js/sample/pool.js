// Everybody who is in the made up water, for drawing at random.
import { SIZE, SPECIES } from '../model/species.js';

/** chance: () => a number from 0 up to 1. */
export function createPool(chance) {
  const there = Array.from({ length: SIZE }, (_, i) => i + 1), at = Uint16Array.from({ length: SIZE + 1 }, (_, number) => number - 1); // at: where in the list each one stands
  function take(i) {
    const number = there[i], last = there.pop();
    if (last !== number) { there[i] = last; at[last] = i; }
    at[number] = SIZE;
    return number;
  }
  const inside = number => at[number] < there.length && there[at[number]] === number;
  return {
    /** Any of them. */
    draw: () => take(Math.floor(chance() * there.length)),
    /** One of a species, or 0 if none is there. */
    drawOf(kind) {
      const { from, to } = SPECIES[kind], some = [];
      for (let number = from; number <= to; number++) if (inside(number)) some.push(number);
      return some.length ? take(at[some[Math.floor(chance() * some.length)]]) : 0;
    },
    putBack(number) { at[number] = there.push(number) - 1; },
  };
}
