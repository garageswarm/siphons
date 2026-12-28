// The leaderboard: who owns the most, one's own place among them, and how far it is to every level. Reading who holds all ten
// thousand is a big question, so it is only asked while somebody looks at it.
import { portrait } from '../art/pictures.js';
import { coins, short } from '../lib/amounts.js';
import { $, el, fill, num, plural, refresh } from '../lib/dom.js';
import { board } from '../model/board.js';
import { NEEDS, income, levels } from '../model/pots.js';
import { SPECIES, a, speciesOf } from '../model/species.js';
import { act } from '../ui/act.js';
import { ladder } from '../ui/ladder.js';
import { sayYours } from './yours.js';

const AT_ONCE = 25, MORE = 50; // owners at first, and with every press on Show more
const AGAIN = 60000, SOON = 1500; // ms between two looks, and after something has changed

/** none(state): what to say and offer to a visitor without any creatures, { text, act }, see js/ui/act.js. connect: lets a wallet
    in. */
export function createBoard(page, { world, table, none, connect }) {
  const mine = el('div'), steps = el('ol', { class: 'levels' }), all = $('#board-all', page), list = el('ol', { class: 'board' }), more = el('div', { class: 'acts' });
  $('#board-mine', page).append(mine, steps);
  const head = el('div', { class: 'board-head', 'aria-hidden': 'true' }, ['', 'Owner', 'Species', ladder(0), 'Creatures', 'Pots pay a day'].map(name => typeof name === 'string' ? el('span', {}, name) : name));

  let state = null, owners = null, count = AT_ONCE; // owners: everybody, once Ink has said who that is
  let near = false, busy = false, asked = -Infinity, holds = '';
  new IntersectionObserver(([{ isIntersecting }]) => { near = isIntersecting; draw(); }).observe(page);

  async function look() {
    // What the visitor holds has changed, so their place may have too.
    if (!near || busy || !state || document.hidden || performance.now() - asked < (holds === state.numbers.join() ? AGAIN : SOON)) return;
    busy = true; asked = performance.now(); holds = state.numbers.join();
    try { owners = await world.owners(); show(); } catch { /* the next look tries again */ }
    busy = false;
  }

  // ---- everybody

  /** apart: it does not stand in its order. */
  function row({ who, place, you, species, creatures, rarest }, apart) {
    const kind = SPECIES[speciesOf(rarest)], number = (n, ...words) => el('span', { class: 'board-count' }, el('b', {}, n), ' ', words.map(word => el('small', {}, word)));
    return el('li', { class: [you && 'you', apart && 'apart', place <= 3 && 'ahead'].filter(Boolean).join(' ') }, el('span', { class: 'board-place' }, el('b', {}, num(place))),
      el('a', { class: 'board-who', href: '#' + (you ? 'collection' : who), title: 'Their rarest is ' + a(kind.name) + ', one of ' + num(kind.count) }, el('img', { src: portrait(table.row(rarest)), alt: '' }), you ? 'You' : short(who)),
      number(num(species), 'species'), ladder(species), number(num(creatures), creatures === 1 ? 'creature' : 'creatures'), number(coins(income(state.pots, { creatures, species })), 'HKT', ' a day'));
  }
  /** Whoever is further down than the list goes stands above it, so that everybody finds themselves. */
  function rank({ top, mine, many }) {
    if (!list.isConnected) fill(all, head, list, more);
    refresh(list, mine?.place > top.length && row(mine, true), top.map(one => row(one)));
    refresh(more, many > top.length && act({ label: 'Show more', does: () => { count += MORE; show(); } }));
  }

  // ---- the visitor

  /** How far it is to every level, and what for. there: how many owners have got there. */
  function climb(there) {
    const { who } = state, some = who.creatures > 0;
    refresh(steps, levels(state.pots, some ? who : { creatures: 1, species: 0 }).map(({ need, short, reached, pays }, i) => {
      const others = there && plural(there[i], 'owner'), brings = coins(pays) + ' HKT a day', small = words => el('small', { class: 'soft' }, words);
      return el('li', { class: reached ? 'there' : '' }, el('p', {}, el('b', {}, num(need)), ' species'), some
        ? [el('p', { class: 'level-far' }, reached ? 'Reached' : num(short) + ' more'), el('div', { class: 'track' }, el('i', { style: `width:${100 * Math.min(who.species / need, 1)}%` })), small((reached ? 'Pays you ' : 'Would pay you ') + brings), small(others)]
        : [small(others), small(brings + ' for each creature')]);
    }));
  }
  function place(ranked) {
    const { account, numbers, log } = state;
    if (!account) return { text: 'Connect your wallet to see your place, and how far it is to the next level.', act: { label: 'Connect a wallet', does: connect, main: true } };
    if (!numbers.length) { const { text, act } = none(state); return { text: act ? 'You are not on it yet. One creature is enough.' : text, act }; }
    const has = 'with ' + log.size + ' species and ' + plural(numbers.length, 'creature');
    return ranked?.mine ? { amount: 'Number ' + num(ranked.mine.place), text: 'of ' + num(ranked.many) + ' owners, ' + has } : { text: 'You are in, ' + has + '.' };
  }

  function show() {
    const ranked = owners && board(owners, { count, me: state.account, needs: NEEDS });
    refresh(mine, sayYours(place(ranked))); climb(ranked?.there);
    page.classList.toggle('mine', state.numbers.length > 0);
    if (ranked) rank(ranked);
  }

  function draw(next = state) { state = next; if (near && state) show(); look(); }
  return { draw };
}
