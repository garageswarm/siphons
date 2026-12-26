// What a plan puts up: the portraits, and the words and pictures that go with them.
import { SIZE } from '../js/model/species.js';
import { titleOf } from '../art/files.js';

const range = count => Array.from({ length: count }, (_, i) => i + 1);

/** The real thing: every creature under its number. */
function siphons(table) {
  const numbers = range(SIZE);
  return {
    portraits: numbers.map(number => { const row = table.row(number); return { key: number, row, title: titleOf(row) }; }),
    pathsOf: at => ({ paths: Object.fromEntries(numbers.map(number => [number, at(number)])) }),
    pictures: { card: 'coin.jpg', image: 'coin.jpg', banner_image: 'banner.jpg' },
    about: count => 'One of ' + count + ' of its kind, among 151 species and 10,000 creatures. Every whole SIPHON coin brings up one of them at random. Trading pays HKT to everyone who holds, and the more species you have, the deeper you get paid.',
    // How rare somebody is should count the species once, and not once more for everything that follows from it.
    rarity: { traits: ['Zone', 'Species number', 'Meters down', 'Of its kind'].map(trait_type => ({ trait_type, mode: 'exclude' })) },
    says: '151 species from the deep, on Ink. 10,000 creatures, no two alike, all of them moving, and the deeper they live the fewer there are. Pyth drew who looks like what, and the code that draws them lies on Ink. Every whole SIPHON coin brings up one of them at random. Trading pays HKT to everyone who holds, and the more different species you have, the deeper you get paid. The fee on marketplaces goes to the holders, and nothing to whoever launched it. Art CC0.',
  };
}

// Looks that no real creature has, one of each kind of drawing that a marketplace could get wrong.
const PLAIN = { glints: 2, eyes: 'Almond', brow: 'Lift', mouth: 'Smirk', markings: 'None', appendage: 'None', arms: 'Plain', torso: 'None' };
const TESTS = [
  ['Traveler', 'Void Glass', 'Sunbeams'], ['Jelly', 'Pearl', 'Marine Snow'], ['Crab', 'Gold', 'Vents'], ['Kraken', 'Bloom', 'School'], ['Octo', 'Lagoon', 'Kelp'], ['Orca', 'Slate', 'Sonar'],
  ['Angler', 'Abyss', 'Trench'], ['Seahorse', 'Coral', 'Coral Arch'], ['Hammerhead', 'Deep', 'School'], ['Sea Turtle', 'Kelp', 'Bloom'], ['Siren', 'Crimson', 'Eclipse'], ['Leviathan', 'Ink', 'Abyssal Plain'],
].map(([species, skin, backdrop], i) => ({ ...PLAIN, species, skin, backdrop, crown: ['Orbit', 'None', 'Diadem', 'Lotus'][i % 4], fx: ['Plankton', 'None', 'Diamond'][i % 3] }));
const EVERY = 50; // numbers from one path to the next. Whoever has none gets the first picture, which keeps the folder small

/** The rehearsal: a few test pictures that take turns. */
function pond() {
  const turn = i => 'test' + i % TESTS.length;
  return {
    portraits: TESTS.map((row, i) => ({ key: 'test' + i, row, title: 'Test ' + (i + 1) })),
    pathsOf: at => ({ paths: Object.fromEntries(range(SIZE / EVERY).map(i => [i * EVERY, at(turn(i))])), fallback: at(turn(0)) }),
    pictures: { card: 'test.jpg', image: 'test.jpg' },
    about: () => 'A test picture. This coin is worth nothing and is not Siphons.', says: 'A rehearsal. These are test pictures, and not Siphons.',
  };
}

/** table: see js/model/table.js. Returns { portraits: [{ key, row, title }], pathsOf(at), pictures, about(count), says, rarity }. pathsOf says
    which number in the folder leads to which portrait, and what is shown for all others. pictures: files in desk/pictures, of the coin
    and of the page that marketplaces make. about: what they say of each creature, says: of all of them. rarity: what they leave out when
    they rank them, in the words of https://docs.opensea.io/docs/contract-level-metadata */
export const collectionOf = (plan, table) => plan.real ? siphons(table) : pond();
