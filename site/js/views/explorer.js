// All 10,000 portraits, to look around in: some at random, everybody of a species or with a certain trait, or one by its
// number.
import { calm, el, num } from '../lib/dom.js';
import { lazy, portrait } from '../art/pictures.js';
import { SIZE, SPECIES, WATERS, speciesOf } from '../model/species.js';
import { LABELS } from '../model/table.js';
import { keepFit } from '../ui/fit.js';

const HAND = 12, SIZES = { gap: 14, least: 104, most: 300 }; // how many at a time, and how small and large, in pixels
const range = (from, to) => Array.from({ length: to + 1 - from }, (_, i) => from + i);

/** parts: { species, trait, number, deal, found, hand }, the fields and what they fill. onPick(number): somebody wants to see
    one up close. */
export function createExplorer({ species, trait, number, deal, found, hand }, { table, onPick }) {
  keepFit(hand, { count: () => HAND, ...SIZES });
  let fitting = null, shown = 0, held = null; // fitting: whoever fits what was asked for, the rarest first, or null when nothing was

  const choice = (value, text) => el('option', { value }, text);
  species.append(choice('', 'Any species'), ...WATERS.map(({ name, species }) => el('optgroup', { label: name }, species.map(({ i, name, count }) => choice(i, name + ', ' + count)))));
  trait.append(choice('', 'Any trait'), ...Object.entries(LABELS).map(([key, label]) => el('optgroup', { label }, table.values(key).map(([value, count]) => choice(key + '=' + value, label + ': ' + value + ', ' + num(count))))));

  function fits() {
    if (!species.value && !trait.value) return null;
    const { from, to } = species.value ? SPECIES[species.value] : { from: 1, to: SIZE }, at = trait.value.indexOf('='), key = trait.value.slice(0, at), value = trait.value.slice(at + 1);
    return range(from, to).filter(one => !key || String(table.row(one)[key]) === value).sort((one, two) => SPECIES[speciesOf(one)].count - SPECIES[speciesOf(two)].count || table.rankOf(one) - table.rankOf(two));
  }
  /** One of a kind at a time. */
  function atRandom() {
    const some = new Map();
    while (some.size < HAND) { const one = 1 + Math.floor(Math.random() * SIZE); some.set(speciesOf(one), one); }
    return [...some.values()];
  }
  function card(one, i) {
    const row = table.row(one), node = el('button', { class: 'dealt', onclick: () => onPick(one) }, lazy(() => portrait(row)).image, el('b', {}, row.skin + ' ' + row.species), el('small', {}, 'Number ' + num(one)));
    if (!calm.matches) node.animate([{ opacity: 0, translate: '0 26px', rotate: '3deg' }, { opacity: 1, translate: '0 0', rotate: '0deg' }], { duration: 380, delay: i * 45, easing: 'cubic-bezier(.2, .8, .3, 1)', fill: 'backwards' });
    return node;
  }
  function words() {
    if (!fitting) return '';
    const out = held ? fitting.filter(one => held[one]).length : 0;
    return !fitting.length ? 'Nobody looks like that.' : (fitting.length === 1 ? 'Only one looks like that' : num(fitting.length) + ' look like that, the rarest first') + '. ' + (!out ? 'All still in the water.' : out === fitting.length ? 'All held by somebody.' : num(out) + ' held by somebody, ' + num(fitting.length - out) + ' in the water.');
  }
  function show(more) {
    const next = fitting ? fitting.slice(more ? shown : 0, (more ? shown : 0) + HAND) : atRandom();
    if (!more) for (const node of hand.querySelectorAll('.dealt')) node.remove();
    hand.append(...next.map(card));
    shown = (more ? shown : 0) + next.length;
    found.textContent = words();
    deal.hidden = !!fitting && shown >= fitting.length;
    deal.textContent = fitting ? 'Show more' : 'Deal twelve more';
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
  show(false);
  return { draw({ water }) { held = water.held; found.textContent = words(); } };
}
