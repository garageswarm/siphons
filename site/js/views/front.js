// The first page: when it opens, or what is going on right now, and the first step.
import { OPENS } from '../config.js';
import { clock, moment, span } from '../lib/amounts.js';
import { el, num, refresh } from '../lib/dom.js';
import { SIZE } from '../model/species.js';
import { act } from '../ui/act.js';

/** live: whether there is a coin. start(): what people may want to do first, the main one in front, see js/ui/act.js. */
export function createFront(when, acts, { live, start }) {
  /** Until there is one: when that will be. */
  function before() {
    if (!OPENS) return [];
    const left = new Date(OPENS) - Date.now();
    // One can have everything ready for it.
    return [el('span', {}, left > 0 ? 'Opens ' + moment(new Date(OPENS)) + ', your time, in ' + span(left / 86400000) + '. ' : 'It opens any minute now. This page finds the coin by itself. ', el('a', { href: '#ready' }, 'Get ready'))];
  }
  function now({ water, opening, coin, toll }) {
    const out = SIZE - water.size;
    return [
      el('span', { class: 'fees' }, 'Coins into creatures: 0% fee. Back into coins: ' + Math.round(toll * 100) + '%.'),
      el('span', {}, !out ? 'All 10,000 are still in the water.' : (out === 1 ? 'One is out.' : num(out) + ' are out.') + (water.size ? ' Any of the other ' + num(water.size) + ' can be next.' : '')),
      el('span', {}, opening.left ? 'The fee is ' + opening.fee.toFixed(0) + '% right now, and 3% in ' + clock(opening.left) + '.' : num(coin.forSale) + ' coins are left in the pool.'),
    ];
  }
  return {
    draw(state) {
      const lines = live ? now(state) : before();
      refresh(when, lines);
      when.hidden = !lines.length;
      refresh(acts, start().map((one, i) => act({ ...one, main: !i })));
    },
  };
}
