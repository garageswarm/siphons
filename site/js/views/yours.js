// What waits for the visitor, in large type and with something to press.
import { el, refresh } from '../lib/dom.js';
import { act } from '../ui/act.js';

/** amount: how much, if there is any. text: what about it. act: see js/ui/act.js. */
export const sayYours = ({ amount, text, act: first }) => el('div', { class: 'yours' }, el('p', {}, amount && el('b', {}, amount), el('span', {}, text)), first && act(first));

/** yours(state): what to say, see above, or null for nothing. */
export const createYours = (box, yours) => ({
  draw(state) { const say = yours(state); refresh(box, say && sayYours(say)); },
});
