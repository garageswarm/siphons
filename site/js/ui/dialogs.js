// What all dialogs have in common.
import { $$ } from '../lib/dom.js';

/** A press next to it closes it. One on its own empty edge does not, which is easily hit with a finger. */
export const closesBeside = dialog => dialog.addEventListener('click', ({ target, clientX: x, clientY: y }) => {
  const { left, right, top, bottom } = dialog.getBoundingClientRect();
  if (target === dialog && (x < left || x > right || y < top || y > bottom)) dialog.close();
});

/** Whoever goes to another page is done with whatever lies on this one. */
export const closeAll = () => { for (const dialog of $$('dialog[open]')) dialog.close(); };
