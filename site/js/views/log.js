// The bar at the foot of the window: how far your log has come, and what you can do next. What it says and offers comes
// from the guide of the world that is on. On a phone it only says how far one is and what comes next, and a press on it shows
// the rest.
import { el, refresh } from '../lib/dom.js';
import { act } from '../ui/act.js';
import { ladder } from '../ui/ladder.js';

const BELOW = 14; // pixels between the bar and the edge of the window, where the css does not say

/** top: the buttons on the first page, which can offer the same as the bar does. Then the bar waits for as long as one sees them. */
export function createLog(bar, { top }) {
  let atTop = true, same = true, open = false, last = null; // open: all of it, on a phone. last: what it was told to say
  // Messages stand right above the bar, and the page ends above it.
  function settle() {
    const waits = same && atTop;
    bar.classList.toggle('waits', waits);
    document.documentElement.style.setProperty('--foot', (waits || !bar.offsetHeight ? 0 : bar.offsetHeight + (parseFloat(getComputedStyle(bar).bottom) || BELOW)) + 'px');
  }
  new IntersectionObserver(([{ isIntersecting }]) => { atTop = isIntersecting; settle(); }).observe(top);
  new ResizeObserver(settle).observe(bar);

  function unfold(next) { if (next === open || !last) return; open = next; draw(...last); }
  // Whoever has pressed something else is done with it.
  addEventListener('click', ({ target }) => { if (!target.closest?.('.log-turn')) unfold(false); });

  function draw(state, said) {
    const { log, logged, account, busy } = state, { title, text, aside, acts, echoes = false, counts = false } = said;
    last = [state, said]; same = echoes; settle();
    for (const [name, on] of Object.entries({ empty: !logged, counts, guest: !account, open })) bar.classList.toggle(name, on);
    document.documentElement.classList.toggle('known', !!account);
    refresh(bar,
      account && el('button', { class: 'log-turn', 'aria-expanded': String(open), 'aria-label': open ? 'Show less' : 'Show more', onclick: () => unfold(!open) }),
      el('div', { class: 'log-say' }, el('p', { class: 'log-count' }, title), el('div', { class: 'soft small' }, el('span', {}, text), aside && [' ', el('span', { class: 'log-more' }, aside.map(({ label, does }) => el('button', { class: 'plain', onclick: does }, label)))])),
      ladder(log.size),
      el('div', { class: 'acts' }, acts.filter(Boolean).map(one => act({ ...one, off: busy || one.off }))));
  }
  return { draw };
}
