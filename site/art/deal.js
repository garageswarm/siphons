// Deals the looks of all 10,000 creatures from one number. The number comes from Pyth, and the same number gives the same
// looks on any machine. This code lay on Ink before the number was drawn.
//
// Every species can roll everything: for each trait a species gets a deck with as many cards as it has creatures, and in
// each deck every value that shows on that species lies at least once. How deep it lives or how few of it there are
// takes nothing away. What is left over after that goes by the odds below.
import { COUNTS, DEX, ZONES } from './dex.js';

// ---- the odds
const HOME = .2; // how many of a species wear its home color: the most frequent one, and still only every fifth
const SKINS = { Ink: 14, Lagoon: 13, Deep: 12, Coral: 12, Kelp: 11, Bloom: 10, Abyss: 9, Crimson: 8, Slate: 5, Gold: 3, Pearl: 3, 'Void Glass': 0 }; // black glass: one of every species, no more, except for the Travelers, whose home it is
const WATER = { // where a species is seen most: two times out of three. The rest of the time anywhere.
  Sunlight: { Sunbeams: 5, 'Coral Arch': 4, Kelp: 4, School: 3, Bloom: 2 },
  Twilight: { 'Marine Snow': 5, School: 3, Sonar: 3, Bloom: 3, Eclipse: 2 },
  Midnight: { 'Marine Snow': 4, Sonar: 3, Eclipse: 3, Vents: 3, Redacted: 1 },
  Abyss: { 'Abyssal Plain': 5, Vents: 3, Eclipse: 2, Redacted: 2 },
  Trench: { Trench: 5, 'Abyssal Plain': 2, Vents: 2, Redacted: 2 },
};
const ANYWHERE = 2;
const ODDS = {
  glints: { 0: 2800, 1: 933, 2: 400, 3: 178, 5: 89, 8: 44 },
  eyes: { Almond: 978, Void: 622, Eclipse: 444, Rings: 400, W: 400, Slit: 311, Ember: 267, Trio: 222, Diamonds: 222, Lens: 222, Redacted: 178, Static: 178 },
  brow: { Still: 1778, Curious: 933, Angry: 933, Lift: 800 },
  mouth: { Quiet: 1600, Level: 844, Smirk: 756, Hush: 444, Fangs: 444, Hook: 356 },
  markings: { None: 1022, Freckles: 933, Chromatophores: 711, Chevron: 667, Comet: 622, Starfield: 489 },
  appendage: { None: 2000, Frill: 844, Fins: 622, Whiskers: 445, Bubbles: 311, Dish: 222 },
  arms: { Plain: 1422, Stripes: 933, Spots: 800, Suckers: 756, Scales: 533 },
  torso: { None: 1689, Crescent: 889, Speckle: 667, Scallop: 533, Barnacles: 355, Prism: 311 },
  crown: { None: 2311, Spines: 755, Lotus: 489, Diadem: 400, Comet: 311, Orbit: 178 },
  fx: { None: 3200, Plankton: 533, Sparks: 400, Diamond: 311 },
};
// Some have jaws of their own, and there a mouth makes no difference. The deal never says that one of them has a smirk.
const JAWS = ['Ribbon Eel', 'Moray', 'Great White', 'Megamouth', 'Ghost Shark', 'Sea Devil', 'Goblin Shark', 'Frilled Shark', 'Cookiecutter', 'Viperfish', 'Gulper Eel', 'Fangtooth', 'Black Swallower', 'Megalodon'];
const GRIN = 'Whale Shark'; // shows teeth or none, whatever else it rolls

export const TRAITS = ['skin', 'backdrop', 'glints', 'eyes', 'brow', 'mouth', 'markings', 'appendage', 'arms', 'torso', 'crown', 'fx'];
/** What can be rolled for a trait, before a species with a mouth of its own has its say. */
export const valuesOf = key => key === 'skin' ? Object.keys(SKINS) : key === 'backdrop' ? WATERS : Object.keys(ODDS[key]);
/** The word for a mouth on a species. */
export const mouthOf = (species, mouth) => JAWS.includes(species) ? 'Jaws' : species === GRIN && mouth !== 'Fangs' ? 'Smirk' : mouth;

const WATERS = [...new Set(Object.values(WATER).flatMap(Object.keys))];
const share = odds => { const sum = Object.values(odds).reduce((a, b) => a + b); return Object.fromEntries(Object.entries(odds).map(([value, weight]) => [value, weight / sum])); };
const oddsOf = ([, depth, home]) => ({
  ...ODDS,
  skin: Object.fromEntries(Object.entries(share(SKINS)).map(([value, part]) => [value, part * (1 - HOME) + (value === home ? HOME : 0)])),
  backdrop: Object.fromEntries(WATERS.map(value => [value, ANYWHERE + (WATER[ZONES.filter(([, from]) => depth >= from).at(-1)[0]][value] || 0)])),
});

/** Chance that follows from 32 bytes and from nothing else (sfc32). any(n): a whole number below n. */
function chance(seed) {
  const words = Array.from({ length: 8 }, (_, i) => parseInt(seed.slice(2 + i * 8, 10 + i * 8), 16));
  let [a, b, c, d] = [0, 1, 2, 3].map(i => (words[i] ^ words[i + 4]) | 0);
  const any = n => {
    const t = (a + b + d) | 0;
    d = (d + 1) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (((c << 21) | (c >>> 11)) + t) | 0;
    return Math.floor((t >>> 0) / 4294967296 * n);
  };
  for (let i = 0; i < 16; i++) any(1); // until all of it is mixed
  return any;
}

/** A deck: one card of every value, the others as close to the odds as whole cards can be, and well shuffled. */
function deck(parts, n, any) {
  const cards = Object.keys(parts), have = Object.fromEntries(cards.map(card => [card, 1]));
  for (let i = cards.length; i < n; i++) have[cards.reduce((best, card) => parts[card] * n - have[card] > parts[best] * n - have[best] ? card : best)]++;
  const all = cards.flatMap(card => Array(have[card]).fill(card));
  for (let i = all.length - 1; i > 0; i--) { const j = any(i + 1); [all[i], all[j]] = [all[j], all[i]]; }
  return all;
}

/** No portrait carries more than three showy things, and what rises between the eyes of a crab is also where its crown sits. */
const showy = row => (row.glints >= 3) + (row.crown !== 'None') + (row.fx !== 'None') + ['Gold', 'Pearl', 'Void Glass'].includes(row.skin);
const crowded = row => /Crab$/.test(row.species) && (row.crown !== 'None') + (row.eyes === 'Trio') + ['Dish', 'Bubbles'].includes(row.appendage) > 1;
const wrong = row => Math.max(showy(row) - 3, 0) + crowded(row);
const lookOf = row => TRAITS.map(key => row[key]).join();
const SWAPS = ['crown', 'fx', 'glints', 'skin', 'eyes', 'appendage'], PATIENCE = 5000;

/** All creatures of one species. Cards change hands until no two look the same and nobody carries too much, so every deck
    stays complete. */
function family(species, any) {
  const n = COUNTS[species], [name] = DEX[species], odds = oddsOf(DEX[species]);
  const decks = TRAITS.map(key => {
    const parts = {};
    for (const [value, part] of Object.entries(share(odds[key]))) { const word = key === 'mouth' ? mouthOf(name, value) : value; parts[word] = (parts[word] || 0) + part; }
    return deck(parts, n, any);
  });
  const rows = Array.from({ length: n }, (_, i) => Object.fromEntries([['species', name], ...TRAITS.map((key, k) => [key, key === 'glints' ? +decks[k][i] : decks[k][i]])]));
  for (let round = 0; ; round++) {
    const looks = new Set(), bad = rows.filter(row => { const look = lookOf(row), again = looks.has(look); looks.add(look); return again || wrong(row); });
    if (!bad.length) return rows;
    if (round > PATIENCE) throw Error('No fair deal for ' + name);
    for (const one of bad) {
      const other = rows[any(n)], key = SWAPS[any(SWAPS.length)], before = wrong(one) + wrong(other);
      [one[key], other[key]] = [other[key], one[key]];
      if (wrong(one) + wrong(other) > before) [one[key], other[key]] = [other[key], one[key]];
    }
  }
}

/** seed: 32 bytes, as 0x and 64 digits. All 10,000 in the order of their numbers: the species at the surface comes first, the
    sixteen at the bottom last. The contract knows a creature's species by its number, so that order never changes. */
export function deal(seed) {
  if (!/^0x[0-9a-f]{64}$/.test(seed)) throw Error('That is not a number from Pyth');
  const any = chance(seed);
  return DEX.flatMap((_, species) => family(species, any)).map((row, i) => ({ number: i + 1, ...row }));
}

/** The deal as a list, one line for each creature. Its SHA-256 is what the contract keeps. */
export const listOf = rows => ['number', 'species', ...TRAITS].join() + '\n' + rows.map(row => row.number + ',' + row.species + ',' + lookOf(row) + '\n').join('');
