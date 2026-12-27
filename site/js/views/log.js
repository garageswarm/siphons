// The bar at the foot of the window: how far your log has come, and what you can do next. What it says and offers comes
// from the guide of the world that is on.
import { el, refresh } from '../lib/dom.js';
import { act } from '../ui/act.js';
import { ladder } from '../ui/ladder.js';

const BELOW = 14; // pixels between the bar and the edge of the window

/** top: the buttons on the first page, which can offer the same as the bar does. Then the bar waits for as long as one sees them. */
export function createLog(bar, { top }) {
  let atTop = true, same = true;
  // Messages stand right above the bar, and the page ends above it.
  function settle() {
    const waits = same && atTop;
    bar.classList.toggle('waits', waits);
    document.documentElement.style.setProperty('--foot', (waits || !bar.offsetHeight ? 0 : bar.offsetHeight + BELOW) + 'px');
  }
  new IntersectionObserver(([{ isIntersecting }]) => { atTop = isIntersecting; settle(); }).observe(top);
  new ResizeObserver(settle).observe(bar);

  return {
    draw({ log, logged, account, busy }, { title, text, aside, acts, echoes = false, counts = false }) {
      same = echoes; settle();
      bar.classList.toggle('empty', !logged);
      bar.classList.toggle('counts', counts);
      document.documentElement.classList.toggle('known', !!account);
      refresh(bar,
        el('div', { class: 'log-say' }, el('p', { class: 'log-count' }, title), el('div', { class: 'soft small' }, el('span', {}, text), aside && [' ', el('span', { class: 'log-more' }, aside.map(({ label, does }) => el('button', { class: 'plain', onclick: does }, label)))])),
        ladder(log.size),
        el('div', { class: 'acts' }, acts.filter(Boolean).map(one => act({ ...one, off: busy || one.off }))));
    },
  };
}
