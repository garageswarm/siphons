// What every creature looks like, how rare its traits are, and where it ranks among its own kind. It is dealt right here,
// from the number that Pyth has drawn for it. Rare is only about looks. Every creature counts the same.
import { TRAITS as DEALT, deal, listOf } from '../../art/deal.js';
import { KINDS, SIZE, SPECIES, speciesOf } from './species.js';

/** The traits in the order in which they are shown. Glints are small stars, from none to eight. */
export const LABELS = {
  skin: 'Skin', eyes: 'Eyes', brow: 'Brow', mouth: 'Mouth', markings: 'Markings', arms: 'Pattern', torso: 'Tattoo', appendage: 'Extra', crown: 'Crown', fx: 'Effect', glints: 'Glints', backdrop: 'Water',
};
const TRAITS = Object.keys(LABELS), PLAIN = ['None', 0]; // nothing to see, so nothing to show
if (TRAITS.length !== DEALT.length) throw Error('A trait has no name');

/** seed: Pyth's number, as 0x and 64 digits. Returns { row(number), rankOf(number), rarer(one, two), about(number), values(key), print() }. */
export function createTable(seed) {
  const rows = deal(seed), row = number => rows[number - 1];
  if (rows.length !== SIZE || SPECIES.some(({ name, from, to }) => row(from).species !== name || row(to).species !== name)) throw Error('That is not a deal');

  // How often each value occurs, and the rank of every creature within its species. Worked out when first asked for.
  let counts = null, ranks = null;
  function study() {
    const kinds = Array.from({ length: KINDS }, () => []);
    counts = Object.fromEntries(TRAITS.map(key => [key, new Map()]));
    for (const one of rows) for (const key of TRAITS) counts[key].set(one[key], (counts[key].get(one[key]) || 0) + 1);
    const score = one => TRAITS.reduce((sum, key) => sum + Math.log2(SIZE / counts[key].get(one[key])), 0);
    ranks = new Uint16Array(SIZE + 1);
    for (const one of rows) kinds[speciesOf(one.number)].push([score(one), one.number]);
    for (const kind of kinds) kind.sort((a, b) => b[0] - a[0] || a[1] - b[1]).forEach(([, number], i) => { ranks[number] = i + 1; });
  }
  const rankOf = number => { if (!ranks) study(); return ranks[number]; };

  return {
    row,
    /** Its place among its own kind, 1 being the one with the rarest looks. */
    rankOf,
    /** For sorting: the deeper they live the rarer they are, and among one kind it is the looks. */
    rarer: (one, two) => speciesOf(two) - speciesOf(one) || rankOf(one) - rankOf(two),
    /** { row, rank, traits: [{ label, value, share }] }: only the traits that one can see, share being how many of all have it. */
    about(number) {
      const one = row(number), rank = rankOf(number);
      return { row: one, rank, traits: TRAITS.filter(key => !PLAIN.includes(one[key])).map(key => ({ label: LABELS[key], value: String(one[key]), share: counts[key].get(one[key]) / SIZE })) };
    },
    /** Every value of a trait that somebody has, [value, how many], the rarest first. */
    values(key) { if (!counts) study(); return [...counts[key]].sort((a, b) => a[1] - b[1]); },
    /** SHA-256 of the list of all of them, as 0x and 64 digits. The contract has it too, so anybody can compare. */
    async print() { return '0x' + Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(listOf(rows)))), octet => octet.toString(16).padStart(2, '0')).join(''); },
  };
}
