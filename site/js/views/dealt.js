// A portrait among others, with its name below, to press for a closer look. Whoever nobody may see yet is only a shape.
import { calm, el, num } from '../lib/dom.js';
import { faceOf } from '../../art/faces.js';
import { cutout, lazy, portrait } from '../art/pictures.js';
import { SPECIES, speciesOf } from '../model/species.js';

const COMES = { duration: 380, easing: 'cubic-bezier(.2, .8, .3, 1)', fill: 'backwards' }, LATER = 45; // ms: for one to come, and how long after the one before

/** Returns a function that makes one: (number, { shown, words, place }). shown: whether its looks may be seen. words: what stands
    below its name. place: which one in the row it is, for the order in which they come. */
export const createDealt = ({ table, onPick }) => (number, { shown = true, words = 'Number ' + num(number), place = 0 } = {}) => {
  const kind = speciesOf(number), { skin, species } = shown ? table.row(number) : { species: SPECIES[kind].name };
  const node = el('button', { class: 'dealt' + (shown ? '' : ' unseen'), onclick: () => onPick(number) }, lazy(() => shown ? portrait(table.row(number)) : cutout(faceOf(kind))).image, el('b', {}, shown ? skin + ' ' + species : species), el('small', {}, words));
  if (!calm.matches) node.animate([{ opacity: 0, translate: '0 26px', rotate: '3deg' }, { opacity: 1, translate: '0 0', rotate: '0deg' }], { ...COMES, delay: Math.min(place, 24) * LATER });
  return node;
};

/** A place that waits for somebody, with the shape of a species in it. */
export const createBlank = kind => el('div', { class: 'dealt unseen', 'aria-hidden': 'true' }, lazy(() => cutout(faceOf(kind))).image);
