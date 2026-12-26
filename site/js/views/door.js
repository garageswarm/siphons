// The corner at the top right: the way in with a wallet, or what else a visitor should know first.
import { el, refresh } from '../lib/dom.js';
import { act } from '../ui/act.js';

/** says(state): something to press, see js/ui/act.js, or { text, title } for a word. */
export const createDoor = (box, says) => ({
  draw(state) {
    const it = says(state);
    refresh(box, it.label ? act(it) : el('span', { class: 'tag', title: it.title }, it.text));
  },
});
