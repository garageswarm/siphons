import { $, el, fill } from '../lib/dom.js';

const SHORT = 2600, LETTER = 38; // ms: how long a message stays at least, and for each of its letters

let timer = 0, turn = 0;
/** A message at the foot of the window, or at its top while a dialog is open. link: { href, label }. open: it is about
    something that is still going on, so it stays until the next one. No message at all takes the last one away. */
export function toast(message, { link, open = false } = {}) {
  const box = $('#toast'), mine = ++turn;
  if (!message) { box.classList.remove('up'); return; }
  fill(box, message, link && [' ', el('a', { href: link.href, target: '_blank', rel: 'noopener' }, link.label)]);
  // Showing it again moves it to the top of the stack.
  try { box.hidePopover(); box.showPopover(); } catch { /* older browsers: plain fixed box */ }
  requestAnimationFrame(() => { if (mine === turn) box.classList.add('up'); });
  clearTimeout(timer);
  if (!open) timer = setTimeout(() => box.classList.remove('up'), SHORT + message.length * LETTER);
}
