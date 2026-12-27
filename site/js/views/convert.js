// Coins into creatures, and creatures back into coins: both ways next to each other, so that nobody has to look for one.
import { el, refresh } from '../lib/dom.js';
import { act } from '../ui/act.js';

/** ways(state): what to say and offer in each direction, [{ title, fee, cost, has, where, text, gain, acts, note }].
    fee: how much, for everybody to see at once, and cost: what that means. where: where that is what one has. gain: why one would, if there is something to say.
    acts: see js/ui/act.js. */
export const createConvert = (box, { ways }) => ({
  draw(state) {
    refresh(box, ways(state).map(({ title, fee, cost, has, where, text, gain, acts, note }) => el('section', { class: 'way' },
      el('h3', {}, title), el('p', { class: 'way-fee' }, el('b', {}, fee), el('span', {}, cost)), has && el('p', { class: 'way-has' }, has), where && el('p', { class: 'way-where' }, where), el('p', {}, text), gain && el('p', { class: 'way-gain' }, gain),
      acts.length > 0 && el('div', { class: 'acts' }, acts.map(one => act({ ...one, off: state.busy || one.off }))), el('p', { class: 'soft small' }, note))));
  },
});
