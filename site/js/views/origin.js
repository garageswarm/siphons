// Where everybody's looks come from: the code, Pyth's number, and the list that follows from the two. Once there is a coin, the
// page deals all of them again and compares its list with the one that the contract has.
import { short } from '../lib/amounts.js';
import { el, fill, num } from '../lib/dom.js';
import { FRAMED } from '../lib/frame.js';
import { save } from '../lib/keep.js';
import { SIZE } from '../model/species.js';
import { addressUrl, CODE, LOOKS_AT } from '../ink/network.js';

const link = (href, text) => el('a', { href, target: '_blank', rel: 'noopener' }, text);
const step = (title, text, ...more) => el('li', {}, el('h3', {}, title), el('p', {}, text), more);

/** siphons: see js/ink/siphons.js, or nothing while there is no coin. world: see js/model/world.js. */
export function createOrigin(list, note, { siphons, world, table, toast }) {
  if (!siphons) {
    fill(list,
      step('First the code', 'What deals the traits and draws every creature goes onto Ink before the launch. Its address follows from the code, so it is known already.', el('p', { class: 'origin-print', title: LOOKS_AT }, short(LOOKS_AT), el('small', {}, 'This is where it will lie'))),
      step('Then one number', 'Pyth draws it, once. Nobody can know it before or choose it, and whoever asked again would end up at another address.'),
      step('And so everybody', 'All 10,000 looks follow from the two. The contract keeps the fingerprint of the list, and this page checks it.'));
    fill(note, 'Until then the portraits here are examples.');
    return;
  }
  const { address, seed, draw, list: print } = siphons.looks, there = address.toLowerCase() === LOOKS_AT, result = el('p', { class: 'origin-print' }, 'Dealing all of them again to compare.');
  const get = el('button', { class: 'plain', onclick: fromInk }, 'Save a page that only Ink has drawn');
  fill(list,
    step('First the code', 'What deals the traits and draws every creature lay on Ink before anybody knew the number. Its address follows from the code and was public before.', el('p', { class: 'origin-print' + (there ? ' same' : '') }, link(addressUrl(address), short(address)), el('small', {}, there ? 'Exactly where it had to be' : 'Not where it had to be, so do not trust it'))),
    step('Then one number', 'Pyth drew it, once. Nobody could know it before or choose it, and whoever had asked again would have ended up at another address.', el('p', { class: 'origin-print', title: seed }, short(seed), el('small', {}, 'Draw ' + num(draw)))),
    step('And so everybody', 'All 10,000 looks follow from the two. The contract keeps the fingerprint of the list, SHA-256.', result));
  fill(note, 'The contract can also draw them itself, from nothing but what lies on Ink.', el('span', { class: 'acts' }, !FRAMED && get, el('a', { href: CODE, target: '_blank', rel: 'noopener', class: 'plain' }, 'The code, and a tool that checks all of this')));

  table.print().then(mine => {
    const same = mine === print;
    result.classList.toggle('same', same);
    fill(result, short(print), el('small', {}, same ? 'This page has just dealt all of them again and got the same' : 'This page got something else, so do not trust it'));
    result.title = print;
  });
  async function fromInk() {
    const { shown } = world.look(), up = Array.from({ length: SIZE }, (_, i) => i + 1).filter(shown), number = up[Math.floor(Math.random() * up.length)];
    if (!number) { toast('Nobody is up yet, and nobody gets to see the others.'); return; }
    get.disabled = true;
    try { save(new Blob([await siphons.drawnByInk(number)], { type: 'text/html' }), 'siphon-' + number + '.html'); toast('That is number ' + num(number) + '. The file needs nothing and nobody to draw it.'); } catch { toast('Ink did not answer. Try again in a moment.'); }
    get.disabled = false;
  }
}
