// Who owns how much: everybody who holds a creature, and who of them is on top.
import { speciesOf } from './species.js';

/** What one can be on top with. With as many species as somebody else, whoever needed fewer creatures for them goes first,
    because that took more luck, and then whoever has the rarer one. */
const ORDERS = {
  species: (a, b) => b.species - a.species || a.creatures - b.creatures || b.rarest - a.rarest,
  creatures: (a, b) => b.creatures - a.creatures || b.species - a.species || b.rarest - a.rarest,
};

/** holders[number] says who holds a creature, in whatever way, and nothing for those in the water. Resolves to [{ who, species,
    creatures, rarest }]. rarest: the number of their creature from the deepest species. Numbers go down from the surface too. */
export function ownersOf(holders) {
  const all = new Map();
  for (let number = 1; number < holders.length; number++) {
    const who = holders[number];
    if (!who) continue;
    if (!all.has(who)) all.set(who, { who, seen: new Set(), creatures: 0 });
    const one = all.get(who);
    one.seen.add(speciesOf(number));
    one.creatures++;
    one.rarest = number;
  }
  return [...all.values()].map(({ seen, ...one }) => ({ ...one, species: seen.size }));
}

/** by: one of the two above. count: how many of the top ones. me: whose place to look for. Resolves to { top, mine, many, there }.
    Each of the top ones, and mine, comes with its place, from 1 on, and whether it is you. mine: null without a place. many: how
    many owners there are. there: how many of them have at least so many species, for each of needs. */
export function board(owners, { by = 'species', count, me, needs = [] }) {
  const ranked = [...owners].sort(ORDERS[by]).map((one, i) => ({ ...one, place: i + 1, you: one.who === me }));
  return { top: ranked.slice(0, count), mine: ranked.find(({ you }) => you) || null, many: ranked.length, there: needs.map(need => ranked.filter(({ species }) => species >= need).length) };
}
