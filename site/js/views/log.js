// The bar at the foot of the window: how far your log has come, and what you can do next. What it says and offers comes
// from the guide of the world that is on.
import { el, num, refresh } from '../lib/dom.js';
import { NEEDS } from '../model/pots.js';
import { KINDS } from '../model/species.js';

const BELOW = 14; // pixels between the bar and the edge of the window

/** How far along the track a number of species is, in percent. The first steps are short, so they are drawn longer. */
const along = size => 100 * Math.sqrt(size / KINDS);

/** top: the button on the first page that can offer the same as the bar does. Then the bar waits for as long as one sees that. */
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
    draw({ log, logged, busy }, { title, text, aside, acts, echoes = false, counts = false }) {
      same = echoes; settle();
      bar.classList.toggle('empty', !logged);
      bar.classList.toggle('counts', counts);
      document.documentElement.classList.toggle('logged', logged);
      refresh(bar,
        el('div', { class: 'log-say' }, el('p', { class: 'log-count' }, title), el('div', { class: 'soft small' }, el('span', {}, text), aside && [' ', el('span', { class: 'log-more' }, aside.map(({ label, does }) => el('button', { class: 'plain', onclick: does }, label)))])),
        el('div', { class: 'log-track', role: 'img', 'aria-label': log.size + ' of ' + KINDS + ' species' }, el('i', { style: `width:${along(log.size)}%` }),
          NEEDS.map(need => el('span', { class: log.size >= need ? 'there' : '', style: `left:${along(need)}%` }, el('b', {}, num(need))))),
        el('div', { class: 'acts' }, acts.filter(Boolean).map(({ label, does, main, off }) => el('button', { class: 'btn' + (main ? ' main' : ''), disabled: busy || off, onclick: does }, label))));
    },
  };
}
