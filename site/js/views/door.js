// The corner at the top right: the way in with a wallet, or what else a visitor should know first.
import { el, refresh } from '../lib/dom.js';

/** says(state): { label, does } for something to press, or { text, title } for a word. */
export const createDoor = (box, says) => ({
  draw(state) {
    const it = says(state);
    refresh(box, it.does ? el('button', { class: 'btn', onclick: it.does }, it.label) : el('span', { class: 'tag', title: it.title }, it.text));
  },
});
