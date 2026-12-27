// How much of the window one really sees. X opens links in a browser of its own, with a bar at the bottom that lies on top of the
// page. In there every other way to ask for the height is wrong, and nothing tells when that bar grows. But whatever is fixed to
// the bottom of the window gets moved above it, so a thin line down there shows where the page really ends. Taylor found that
// out, see taylor.fyi/xbar-fix.
import { el } from '../lib/dom.js';

const AGAIN = 250; // ms between two looks
const TOUCH = matchMedia('(pointer: coarse)');

/** Where the window ends for what is on the page, in pixels from its top: above the bar at the foot, see js/views/log.js. */
export const floor = () => innerHeight - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--foot')) || 0);

/** Keeps --seen at that height, on everything that one holds in the hand. */
export function createTall() {
  if (!TOUCH.matches) return;
  // Something that is not painted would not be moved.
  const line = el('i', { class: 'end-of-window', 'aria-hidden': 'true' });
  let last = 0;
  document.documentElement.append(line);
  const look = () => {
    const seen = Math.round(line.getBoundingClientRect().bottom);
    if (!seen || seen === last || document.hidden) return;
    last = seen;
    document.documentElement.style.setProperty('--seen', seen + 'px');
  };
  look();
  setInterval(look, AGAIN);
  addEventListener('resize', look);
}
