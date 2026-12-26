// What people call the 151. Their own names are in species.js. The font that turns a name into its creature knows the same
// words, see js/art/letters.js.
import { SPECIES } from './species.js';

export const ALSO = {
  'Man o\' War': ['portuguese man o\' war'], 'Clownfish': ['clown fish'], 'Anemone': ['sea anemone'], 'Starfish': ['sea star'], 'Pufferfish': ['puffer fish', 'puffer'], 'Urchin': ['sea urchin'],
  'Cleaner Shrimp': ['shrimp'], 'Sea Turtle': ['turtle'], 'Garden Eels': ['garden eel'], 'Ribbon Eel': ['eel'], 'Moray': ['moray eel'], 'Box Jelly': ['box jellyfish'], 'Moon Jelly': ['moon jellyfish'], 'Octo': ['octopus'],
  'Cuttle': ['cuttlefish'], 'Jelly': ['jellyfish'], 'Great White': ['great white shark', 'shark'], 'Megamouth': ['megamouth shark'], 'Hammerhead': ['hammerhead shark'], 'Orca': ['killer whale'], 'Nessie': ['loch ness monster'],
  'Salps': ['salp'], 'Whale': ['blue whale'], 'Venus Basket': ['venus\' flower basket'], 'Isopod': ['giant isopod'], 'Ghost Shark': ['chimaera'], 'Blobfish': ['blob fish'], 'Cookiecutter': ['cookiecutter shark'],
  'Angler': ['anglerfish'], 'Dumbo Octopus': ['dumbo'], 'Phantom Ray': ['manta', 'manta ray'], 'Snailfish': ['snail fish'], 'Hippocamp': ['hippocampus'], 'Siren': ['mermaid'], 'Traveler': ['time traveler', 'diver'],
};

const plain = text => text.toLowerCase().replace(/[’‘`]/g, '\'').replace(/\s+/g, ' ').trim();
const CALLED = SPECIES.map(({ name }) => [name, ...(ALSO[name] || [])].map(plain));

/** The species that these letters are in the name of, in the order of depth. Nobody for no letters. */
export function named(text) {
  const part = plain(text);
  return part ? SPECIES.filter(({ i }) => CALLED[i].some(name => name.includes(part))).map(({ i }) => i) : [];
}
/** The species that is called exactly this, or -1. */
export const called = text => CALLED.findIndex(names => names.includes(plain(text)));

const spelled = CALLED.flat().sort((one, two) => two.length - one.length).map(name => name.replaceAll('\'', '[\'’]').replaceAll(' ', '[ \\u00a0]').replace(/y$/, '(?:y|ie)'));
const NAME = '(^|[^\\p{L}\\p{N}])((?:' + spelled.join('|') + ')(?:e?s)?)(?![\\p{L}\\p{N}])', NAMES = new RegExp(NAME, 'giu'), LAST = new RegExp(NAME + '$', 'iu');

/** A text in which the names of several words hold together, so that no line ends inside of one. It stays as long as it was. */
export const hold = text => text.replaceAll('\u00a0', ' ').replace(NAMES, (all, before, name) => before + name.replaceAll(' ', '\u00a0'));
/** The name that this text ends with, as it is written there, or nothing. */
export const endsWith = text => text.match(LAST)?.[2] || '';
