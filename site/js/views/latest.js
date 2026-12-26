// Who came out of the water last, whoever it was that brought them up.
import { calm, el, fill, num } from '../lib/dom.js';
import { portrait } from '../art/pictures.js';
import { SPECIES, speciesOf } from '../model/species.js';

const SHOWN = 14;

/** onPick(number): somebody wants to see one up close. */
export function createLatest(section, list, { table, onPick }) {
  let cards = new Map();

  function card(number, i) {
    const row = table.row(number), name = row.skin + ' ' + row.species + ', one of ' + num(SPECIES[speciesOf(number)].count);
    const node = el('li', {}, el('button', { title: name, 'aria-label': name, onclick: () => onPick(number) }, el('img', { src: portrait(row), alt: '' })));
    if (cards.size && !calm.matches) node.animate([{ opacity: 0, translate: '0 24px' }, { opacity: 1, translate: '0 0' }], { duration: 420, delay: i * 40, easing: 'cubic-bezier(.2, .8, .3, 1)', fill: 'backwards' });
    return node;
  }

  return {
    draw({ latest }) {
      const now = latest.slice(0, SHOWN);
      section.hidden = !now.length;
      if (now.join() === [...cards.keys()].join()) return;
      cards = new Map(now.map((number, i) => [number, cards.get(number) || card(number, i)]));
      fill(list, [...cards.values()]);
    },
  };
}
