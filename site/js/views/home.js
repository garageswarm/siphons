// The first thing one sees: the headline in the dark, and all around it a few of the 151, for whoever moves the light. Every
// night, half of the deep sea swims up to feed and is gone before the morning. So after dark others are here than by day.
import { calm, el, num } from '../lib/dom.js';
import { face } from '../art/pictures.js';
import { SPECIES } from '../model/species.js';

// Who is there by day and who at night, and where: the middle in percent of the room, and how wide, in the units below. First for
// wide windows, where they stand all around the words. Then for the others, where they have the room above them.
const AROUND = [
  ['Hammerhead', 'Gulper Eel', [12, 41, 36], [25, 40, 48]], ['Kraken', 'Kraken', [88, 44, 38], [76, 52, 52]], ['Octo', 'Dumbo Octopus', [77.5, 15, 23], [48, 84, 24]], ['Phantom Jelly', 'Phantom Jelly', [23, 15, 23], [51, 15, 24]],
  ['Angler', 'Angler', [9.5, 78, 26], [90, 92, 21]], ['Ghost Whale', 'Ghost Whale', [92.5, 82, 30], [11, 88, 22]], ['Siphonophore', 'Siphonophore', [27, 77, 19], [91, 10, 17]], ['Traveler', 'Traveler', [73, 78, 22]],
  ['Seahorse', 'Firefly Squid', [94.5, 13, 14], [8, 6, 14]], ['Blue Dragon', 'Ghost Shark', [5, 12, 17]], ['Viperfish', 'Viperfish', [39, 7, 14]], ['Sun Star', 'Firework Jelly', [61, 7, 12]], ['Clownfish', 'Hatchetfish', [40.5, 84, 9], [51, 48, 10]], ['Dumbo Octopus', 'Barreleye', [59, 83, 13]],
];
const DAY = [6, 19]; // the hours of it, where the visitor is
const LOW = [70, 60]; // whoever stands further down has the name above
const EDGE = [12, 88]; // whoever stands beyond these has the name inside of the window, where that is narrow
const TIGHT = [30, 70]; // whoever stands between these is so close to the words that a low window has no room for both
const HIGH = matchMedia('(max-aspect-ratio: 27/20)'); // the others. css/home.css asks the same

/** tide: where it says who is up right now. onPick(kind): somebody wants to see one up close. lamp: see js/ui/lamp.js. */
export function createHome(box, tide, { lamp, onPick }) {
  const hour = new Date().getHours(), night = hour < DAY[0] || hour >= DAY[1];
  tide.textContent = night ? 'Night where you are. The deep ones have come up.' : 'Day where you are. The deep ones come up after dark.';
  const nodes = AROUND.map(([byDay, atNight, [x, y, w], [tx, ty, tw] = []], i) => {
    const name = night ? atNight : byDay;
    const { i: kind, depth } = SPECIES.find(species => species.name === name);
    return el('button', { class: 'swimmer' + (tw ? '' : ' wide-only') + (x > TIGHT[0] && x < TIGHT[1] ? ' tight' : '') + (y > LOW[0] ? ' low' : '') + (ty > LOW[1] ? ' low-too' : '') + (tx < EDGE[0] ? ' far-left' : tx > EDGE[1] ? ' far-right' : ''), 'aria-label': name, onclick: () => onPick(kind), style: `--x:${x};--y:${y};--w:${w};--tx:${tx};--ty:${ty};--tw:${tw};--late:${(-i * 1.7).toFixed(1)}s;--near:${(w / 24).toFixed(2)}` },
      el('span', { class: 'sways' }, el('img', { class: 'drifts', src: face(kind), alt: '', draggable: 'false' })), el('span', { class: 'who', 'aria-hidden': 'true' }, el('b', {}, name), el('small', {}, num(depth) + ' m down')));
  });
  box.append(...nodes);
  lamp.watch(nodes);
  // A hundredth of the side that there is less of.
  new ResizeObserver(([{ contentRect: { width, height } }]) => { if (!width) return; box.style.setProperty('--u', (HIGH.matches ? Math.min(width, height * 1.55) : Math.min(width * .62, height * 1.09)) / 100 + 'px'); lamp.look(); }).observe(box);

  // Everybody turns to the pointer a little. Whoever is larger is closer, and moves more.
  let waiting = 0;
  if (!calm.matches) addEventListener('pointermove', ({ pointerType, clientX, clientY }) => {
    if (pointerType !== 'mouse' || waiting || !box.offsetParent) return;
    waiting = requestAnimationFrame(() => { waiting = 0; box.style.setProperty('--px', (2 * clientX / innerWidth - 1).toFixed(3)); box.style.setProperty('--py', (2 * clientY / innerHeight - 1).toFixed(3)); });
  }, { passive: true });

  return {
    /** Where the lamp goes by itself: once around the words, or up and down above them, past everybody. */
    way(part) {
      const { top, height } = box.getBoundingClientRect(), turn = 2 * Math.PI * part;
      return HIGH.matches ? [innerWidth * (.5 - .27 * Math.cos(turn)), top + height * (.5 + .3 * Math.sin(2 * turn))] : [innerWidth * (.5 - .37 * Math.cos(turn)), top + height * (.45 - .34 * Math.sin(turn))];
    },
  };
}
