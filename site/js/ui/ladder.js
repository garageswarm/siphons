// How far a number of species is on the way to all 151, with a step at every pot.
import { el, num } from '../lib/dom.js';
import { NEEDS } from '../model/pots.js';
import { KINDS } from '../model/species.js';

/** In percent. The first steps are short, so they are drawn longer. */
const along = species => 100 * Math.sqrt(species / KINDS);

export const ladder = species => el('div', { class: 'ladder', role: 'img', 'aria-label': species + ' of ' + KINDS + ' species' }, el('i', { style: `width:${along(species)}%` }),
  NEEDS.map(need => el('span', { class: species >= need ? 'there' : '', style: `left:${along(need)}%` }, el('b', {}, num(need)))));
