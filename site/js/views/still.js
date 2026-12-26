// The parts of the page that never change after they are drawn: the pictures of the three steps and the way of the fee.
import { el, fill } from '../lib/dom.js';
import { face, lazy } from '../art/pictures.js';
import { SPECIES } from '../model/species.js';

const kindOf = name => SPECIES.find(species => species.name === name).i;

// In percent of a trade.
const SPLIT = [
  ['HKT for everybody who holds', 1.04, 'For every coin and every creature alike.'],
  ['HKT into the pots', .78, 'Most of it for whoever has caught enough different species.'],
  ['Into the pool', .52, 'It can never be taken out, so the pool only gets deeper.'],
  ['Hookit', .30, 'They wrote the contracts that do all of this. Most of it buys and burns HKT.'],
  ['Siphons bought and burned', .26, 'They are gone for good.'],
  ['Siphons for HKT holders', .10, 'Handed out by Hookit.'],
  ['Whoever made this', 0, 'No fee, no coins set aside. The 5% that marketplaces pay go to the holders, too.'],
];

export function drawStill({ steps, split }) {
  for (const box of steps) box.append(...box.dataset.kinds.split(',').map(name => lazy(() => face(kindOf(name))).image));
  fill(split, SPLIT.map(([name, share, more]) => el('li', { class: share ? '' : 'none' },
    el('b', {}, name), el('span', { class: 'share' }, share.toFixed(2) + '%'),
    el('span', { class: 'track' }, el('i', { style: `width:${100 * share / SPLIT[0][1]}%` })), el('small', { class: 'soft' }, more))));
}
