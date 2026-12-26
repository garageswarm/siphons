// The six pots side by side: what is in them, and what somebody counts for there.
import { el, num, refresh } from '../lib/dom.js';
import { coins, dollars } from '../lib/amounts.js';
import { NEEDS, flow, sharesIn } from '../model/pots.js';

/** note(state): what stands under the pots. */
export function createPots(list, foot, note) {
  /** Who shares a pot, and what that brings each creature. */
  function words(pot, { early, inside, shares, mine, short }) {
    if (early) return pot ? 'Every trade fills it for everybody who gets that far.' : 'Every trade fills it, and every creature gets the same.';
    if (!shares) return pot ? 'Nobody is this deep yet, so it only fills.' : 'Nobody holds a creature yet, so it only fills.';
    const all = coins(flow(pot, inside, 1) / shares) + ' HKT a day for each of ' + (shares === 1 ? 'one creature.' : num(shares) + ' creatures.');
    return mine ? all + ' ' + (mine === 1 ? 'One of them is yours.' : num(mine) + ' of them are yours.') : pot && short ? all + ' You are ' + short + ' species short.' : all;
  }
  return {
    draw(state) {
      const { early, logged, pots, who, dollars: price } = state, most = Math.max(...pots.map(({ inside }) => inside), 1);
      refresh(list, pots.map(({ inside, shares }, pot) => {
        const need = pot ? NEEDS[pot - 1] : 1, mine = sharesIn(pot, who);
        return el('li', { class: 'pot' + (mine ? ' yours' : '') + (shares ? ' open' : '') },
          el('div', { class: 'pot-need' }, el('b', {}, need), el('small', {}, !pot ? 'creature' : need === 151 ? 'every species' : 'species')),
          el('div', { class: 'pot-glass', 'aria-hidden': 'true' }, el('i', { style: `height:${8 + 84 * Math.sqrt(inside / most)}%` })),
          !early && el('p', { class: 'pot-inside' }, el('b', {}, coins(inside)), ' HKT', el('small', { class: 'soft' }, dollars(inside * price))),
          el('p', { class: 'pot-when' }, mine ? 'You share it' : pot ? 'For ' + need + ' species' : 'For everybody'),
          el('p', { class: 'soft small' }, words(pot, { early, inside, shares, mine, short: logged ? need - who.species : 0 })));
      }));
      refresh(foot, note(state));
    },
  };
}
