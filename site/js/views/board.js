// The deepest divers. Reading who holds all ten thousand is a big question, so it is only asked while somebody looks at it.
import { short } from '../lib/amounts.js';
import { el, fill, num, plural } from '../lib/dom.js';
import { KINDS } from '../model/species.js';

const SHOWN = 10, AGAIN = 60000, SOON = 1500; // ms between two looks, and after something has changed

export function createBoard(section, list, note, { world }) {
  let near = false, busy = false, asked = -Infinity, holds = '', state = null;
  new IntersectionObserver(([{ isIntersecting }]) => { near = isIntersecting; look(); }, { rootMargin: '300px' }).observe(section);

  async function look() {
    // What the visitor holds has changed, so their place may have too.
    if (!near || busy || !state || document.hidden || performance.now() - asked < (holds === state.numbers.join() ? AGAIN : SOON)) return;
    busy = true; asked = performance.now(); holds = state.numbers.join();
    try { draw(await world.board(SHOWN)); } catch { /* the next look tries again */ }
    busy = false;
  }

  function draw({ top, divers, place, species }) {
    fill(list, top.map(({ name, species, creatures, you }, i) => el('li', { class: you ? 'you' : '' },
      el('b', {}, i + 1), el('a', { href: '#' + (you ? 'collection' : name) }, you ? 'You' : short(name)), el('span', { class: 'board-bar', 'aria-hidden': 'true' }, el('i', { style: `width:${100 * species / KINDS}%` })), el('b', {}, species), el('small', { class: 'soft' }, plural(creatures, 'creature')))));
    fill(note, place > SHOWN ? 'You are number ' + num(place) + ' of ' + num(divers) + ', with ' + species + ' species.' : num(divers) + (divers === 1 ? ' wallet holds' : ' wallets hold') + ' creatures right now.');
  }

  return { draw(next) { state = next; section.hidden = false; look(); } };
}
