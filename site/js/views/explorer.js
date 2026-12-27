// All 10,000 portraits, to look around in: some at random, everybody of a species or with a certain trait, or one by its
// number. Whoever is in the water can not be seen, so only those that are up lie here, and shapes stand for the others. Before
// there is a coin all of them are examples, and a number would say nothing.
import { el, num } from '../lib/dom.js';
import { SIZE, SPECIES, WATERS, speciesOf } from '../model/species.js';
import { LABELS } from '../model/table.js';
import { keepFit } from '../ui/fit.js';
import { createDealt } from './dealt.js';

const HAND = 12, SIZES = { gap: 14, least: 104, most: 300 }; // how many at a time, and how small and large, in pixels
const range = (from, to) => Array.from({ length: to + 1 - from }, (_, i) => from + i), EVERYBODY = range(1, SIZE);

/** parts: { species, trait, number, deal, found, hand }, the fields and what they fill. onPick(number): somebody wants to see
    one up close. */
export function createExplorer({ species, trait, number, deal, found, hand }, { table, onPick }) {
  keepFit(hand, { count: () => HAND, sizes: () => SIZES });
  const dealt = createDealt({ table, onPick });
  let state = null, cards = []; // cards: who lies there, [{ one, shown, node }]
  let fitting = null; // whoever fits what was asked for, { up, all }, or null when nothing was. up: those one can see, the rarest first. all: how many there are

  /** What one can ask for. */
  function prepare({ early }) {
    const choice = (value, text) => el('option', { value }, text);
    species.append(choice('', 'Any species'), ...WATERS.map(({ name, species }) => el('optgroup', { label: name }, species.map(({ i, name, count }) => choice(i, name + ', ' + count)))));
    trait.append(choice('', 'Any trait'), ...Object.entries(LABELS).map(([key, label]) => el('optgroup', { label }, table.values(key).map(([value, count]) => choice(key + '=' + value, label + ': ' + value + (early ? '' : ', ' + num(count)))))));
    number.closest('label').hidden = early;
  }
  function fits() {
    if (!species.value && !trait.value) return null;
    const { from, to } = species.value ? SPECIES[species.value] : { from: 1, to: SIZE }, at = trait.value.indexOf('='), key = trait.value.slice(0, at), value = trait.value.slice(at + 1);
    const all = range(from, to).filter(one => !key || String(table.row(one)[key]) === value);
    return { all: all.length, up: all.filter(state.shown).sort(table.rarer) };
  }
  /** One of a kind at a time. Whoever can be seen comes first, and shapes fill up the rest. */
  function atRandom() {
    const some = new Map();
    for (const from of [EVERYBODY.filter(state.shown), EVERYBODY]) for (let tries = 0; tries < HAND * 8 && some.size < HAND && from.length; tries++) { const one = from[Math.floor(Math.random() * from.length)], kind = speciesOf(one); if (!some.has(kind)) some.set(kind, one); }
    return [...some.values()];
  }
  function words() {
    const { water, early } = state;
    if (early) return fitting && !fitting.all ? 'There is no example of that.' : 'These are examples. The real ones show up one by one, as people bring them up.';
    if (!fitting) { const up = SIZE - water.size; return (up ? (up === 1 ? 'One' : num(up)) + ' of ' + num(SIZE) + (up === 1 ? ' is' : ' are') + ' up. The others show' : 'Nobody is up yet. They show') + ' their looks when somebody brings them up.'; }
    const { all, up: { length: up } } = fitting;
    if (!all) return 'Nobody looks like that.';
    return (all === 1 ? 'Only one looks like that. ' : num(all) + ' look like that. ') + (!up ? 'All still in the water, so nobody has seen them.' : up === all ? 'All of them are up, the rarest first.' : num(up) + (up === 1 ? ' is' : ' are') + ' up, the rarest first. The others show when they come up.');
  }
  function lay(one, place) {
    const shown = state.shown(one);
    return { one, shown, node: dealt(one, { shown, place, ...state.early && { words: 'One of ' + num(SPECIES[speciesOf(one)].count) } }) };
  }
  function show(more) {
    const from = more ? cards.length : 0, next = (fitting ? fitting.up.slice(from, from + HAND) : atRandom()).map(lay);
    if (!more) { for (const { node } of cards) node.remove(); cards = []; }
    cards.push(...next);
    hand.append(...next.map(({ node }) => node));
    tell();
  }
  function tell() {
    found.textContent = words();
    deal.hidden = !!fitting && cards.length >= fitting.up.length;
    deal.textContent = fitting ? 'Show more' : 'Show twelve more';
  }

  const ask = () => { fitting = fits(); show(false); };
  species.addEventListener('change', ask);
  trait.addEventListener('change', ask);
  deal.addEventListener('click', () => show(!!fitting));
  number.form.addEventListener('submit', event => {
    event.preventDefault();
    const one = Math.round(Number(number.value.replace(/\D/g, '')));
    if (one >= 1 && one <= SIZE) onPick(one); else number.select();
  });
  return {
    draw(next) {
      const first = !state;
      state = next;
      if (first) { prepare(state); show(false); return; }
      if (fitting) fitting = fits();
      // Somebody who lies there can have come up meanwhile, or gone back.
      cards.forEach((card, i) => { if (state.shown(card.one) !== card.shown) { const now = lay(card.one, 0); card.node.replaceWith(now.node); cards[i] = now; } });
      tell();
    },
  };
}
