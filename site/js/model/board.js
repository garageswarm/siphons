// Who is how deep: everybody who holds something, the deepest first.
import { speciesOf } from './species.js';

/** holders[number] says who holds a creature, in whatever way, and nothing for those in the water. Resolves to [{ who,
    species, creatures }]. With the same number of species the one with fewer creatures goes first, because that took more
    diving. */
export function ranking(holders) {
  const all = new Map();
  for (let number = 1; number < holders.length; number++) {
    const who = holders[number];
    if (!who) continue;
    if (!all.has(who)) all.set(who, { who, seen: new Set(), creatures: 0, first: number });
    const one = all.get(who);
    one.seen.add(speciesOf(number));
    one.creatures++;
  }
  return [...all.values()].map(({ seen, ...one }) => ({ ...one, species: seen.size })).sort((a, b) => b.species - a.species || a.creatures - b.creatures || a.first - b.first);
}

/** The first few of a ranking and the place of one of them: { top, divers, place, species }. place: from 1 on, 0 without one. */
export function board(ranked, count, me) {
  const place = ranked.findIndex(({ who }) => who === me) + 1;
  return { top: ranked.slice(0, count).map(one => ({ ...one, you: one.who === me })), divers: ranked.length, place, species: place ? ranked[place - 1].species : 0 };
}
