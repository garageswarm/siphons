// What a wallet has caught: which species, and which of its creatures are doubles.
import { ALL, speciesOf } from './species.js';

/** numbers: the creatures of a wallet, from the surface down. rankOf(number): how rare its looks are among its kind, 1 being
    the rarest. The best looking one of each species stands for it, and the others are doubles, the most common ones first.
    Resolves to { standIn: species to number, doubles: [{ number, kind }], missing: [species], size, has(kind), countOf(kind) } */
export function readLog(numbers, rankOf) {
  const standIn = new Map(), doubles = [];
  for (const number of numbers) {
    const kind = speciesOf(number), other = standIn.get(kind);
    if (!other || rankOf(number) < rankOf(other)) standIn.set(kind, number);
    if (other) doubles.push({ number: standIn.get(kind) === number ? other : number, kind });
  }
  const has = kind => standIn.has(kind);
  return { standIn, doubles, missing: ALL.filter(kind => !has(kind)), size: standIn.size, has, countOf: one => (has(one) ? 1 : 0) + doubles.filter(({ kind }) => kind === one).length };
}

/** All of them, in the order in which one can do without them best: first the doubles, then the most common species. */
export const partings = ({ standIn, doubles }) => [...doubles.map(({ number }) => number), ...[...standIn.values()].sort((one, two) => one - two)];
