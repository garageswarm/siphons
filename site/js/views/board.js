// The leaderboard: who owns the most, one's own place among them, and how far it is to every level. Reading who holds all ten
// thousand is a big question, so it is only asked while somebody looks at it.
import { portrait } from '../art/pictures.js';
import { coins, short } from '../lib/amounts.js';
import { el, num, plural, refresh } from '../lib/dom.js';
import { board } from '../model/board.js';
import { NEEDS, income, levels } from '../model/pots.js';
import { KINDS, SPECIES, a, speciesOf } from '../model/species.js';
import { act } from '../ui/act.js';
import { ladder } from '../ui/ladder.js';
import { sayYours } from './yours.js';

const AT_ONCE = 25, AGAIN = 60000, SOON = 1500; // owners until somebody asks for more, and ms between two looks, and after something has changed
const ORDERS = {
  species: { label: 'Most species', note: 'Top owners, by how many of the ' + KINDS + ' species they have. In a tie, whoever needed fewer creatures comes first.' },
  creatures: { label: 'Most creatures', note: 'Top owners, by how many creatures they have.' },
};

/** none(state): what to say and offer to a visitor without any creatures, { text, act }, see js/ui/act.js. connect: lets a wallet
    in. */
export function createBoard(page, { world, table, none, connect }) {
  const note = el('p', { class: 'soft' }), mine = el('div'), steps = el('ol', { class: 'levels' }), picks = el('div', { class: 'picks', role: 'group', 'aria-label': 'What counts' }), list = el('ol', { class: 'board' }), more = el('div', { class: 'acts' });
  page.append(el('div', { class: 'aside' }, el('h2', { tabindex: -1 }, 'Leaderboard'), note, mine, steps), el('div', {}, picks, el('div', { class: 'board-head', 'aria-hidden': 'true' }, ['', 'Owner', 'Species', ladder(0), 'Creatures', 'Pots pay a day'].map(name => typeof name === 'string' ? el('span', {}, name) : name)), list, more));

  let state = null, owners = null, by = 'species', count = AT_ONCE; // owners: everybody, once Ink has said who that is
  let near = false, busy = false, asked = -Infinity, holds = '';
  new IntersectionObserver(([{ isIntersecting }]) => { near = isIntersecting; look(); }).observe(page);

  async function look() {
    // What the visitor holds has changed, so their place may have too.
    if (!near || busy || !state || document.hidden || performance.now() - asked < (holds === state.numbers.join() ? AGAIN : SOON)) return;
    busy = true; asked = performance.now(); holds = state.numbers.join();
    try { owners = await world.owners(); show(); } catch { /* the next look tries again */ }
    busy = false;
  }

  // ---- everybody

  function row({ who, place, you, species, creatures, rarest }) {
    const kind = SPECIES[speciesOf(rarest)], number = (n, ...words) => el('span', { class: 'board-count' }, el('b', {}, n), ' ', words.map(word => el('small', {}, word)));
    return el('li', { class: you ? 'you' : '' }, el('b', { class: 'board-place' }, num(place)),
      el('a', { class: 'board-who', href: '#' + (you ? 'collection' : who), title: 'Their rarest is ' + a(kind.name) + ', one of ' + num(kind.count) }, el('img', { src: portrait(table.row(rarest)), alt: '' }), you ? 'You' : short(who)),
      number(num(species), 'species'), ladder(species), number(num(creatures), creatures === 1 ? 'creature' : 'creatures'), number(coins(income(state.pots, { creatures, species })), 'HKT', ' a day'));
  }
  function rank({ top, mine, many }) {
    refresh(list, top.map(row), mine?.place > top.length && [el('li', { class: 'board-gap', 'aria-hidden': 'true' }, '…'), row(mine)]);
    refresh(more, many > top.length && act({ label: 'Show more', does: () => { count += AT_ONCE; show(); } }));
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
    const ranked = owners && board(owners, { by, count, me: state.account, needs: NEEDS });
    note.textContent = ORDERS[by].note;
    refresh(picks, Object.entries(ORDERS).map(([name, { label }]) => el('button', { 'aria-pressed': String(name === by), onclick: () => { by = name; show(); } }, label)));
    refresh(mine, sayYours(place(ranked))); climb(ranked?.there);
    page.classList.toggle('mine', state.numbers.length > 0);
    if (ranked) rank(ranked); else refresh(list, el('li', { class: 'board-gap soft' }, 'Asking Ink who holds them.'));
  }

  return { draw(next) { state = next; if (near) show(); look(); } };
}
