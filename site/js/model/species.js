// The 151 species, in the order in which one meets them on the way down, and who belongs to which.
import { COUNTS, DEX, SIZE, ZONES } from '../../art/dex.js';

export { SIZE };

/** Creatures are numbered on the way down too: from and to are the first and the last number of a species. */
export const SPECIES = DEX.map(([name, depth, home, line], i) => {
  const before = COUNTS.slice(0, i).reduce((sum, count) => sum + count, 0);
  return { i, name, depth, home, line, count: COUNTS[i], from: before + 1, to: before + COUNTS[i], number: String(i + 1).padStart(3, '0'), zone: ZONES.findLastIndex(([, from]) => depth >= from) };
});
export const KINDS = SPECIES.length;
export const ALL = SPECIES.map(({ i }) => i);

const OF = new Uint8Array(SIZE + 1);
for (const { i, from, to } of SPECIES) OF.fill(i, from, to + 1);
/** The species of a creature. */
export const speciesOf = number => OF[number];

/** Five stretches of water: { name, from, to, kinds, creatures }. The last one has no floor that anybody has seen. */
export const WATERS = ZONES.map(([name, from], zone) => {
  const here = SPECIES.filter(species => species.zone === zone);
  return { name, from, to: ZONES[zone + 1]?.[1] ?? SPECIES.at(-1).depth, species: here, creatures: here.reduce((sum, { count }) => sum + count, 0) };
});

/** The article a name takes. */
export const a = name => (/^[AEIOU]/.test(name) ? 'an ' : 'a ') + name;
