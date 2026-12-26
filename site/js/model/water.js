// Who is in the water: everybody that nobody holds. Each of them is as likely to come up with the next dive as any other,
// by the rules of contracts/src/parts/Water.sol.
import { SPECIES } from './species.js';

/** held[number] is 1 for a creature that somebody holds. */
export function readWater(held) {
  const of = SPECIES.map(({ from, to }) => { let there = 0; for (let number = from; number <= to; number++) there += 1 - held[number]; return there; });
  return {
    held,
    /** How many are in the water, and how many of a species. */
    size: of.reduce((sum, there) => sum + there, 0), of: kind => of[kind],
    /** One of a species that somebody holds, or 0. */
    heldOf(kind) { const { from, to } = SPECIES[kind]; for (let number = from; number <= to; number++) if (held[number]) return number; return 0; },
  };
}
