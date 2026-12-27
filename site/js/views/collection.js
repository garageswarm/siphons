// What a wallet has caught, every single one of them, the rarest first: the visitor's own, or anybody's whose address is in
// the link. Looking into somebody else's takes no wallet, and looking into one's own nothing to sign. Of their own ones a
// visitor can pick some to let go, and nothing happens to the others.
import { coins, dollars, part, short } from '../lib/amounts.js';
import { arrange, el, num, refresh } from '../lib/dom.js';
import { readLog } from '../model/log.js';
import { income } from '../model/pots.js';
import { KINDS, SPECIES, a, speciesOf } from '../model/species.js';
import { othersFor } from '../model/world.js';
import { linkTo, walletIn } from '../route.js';
import { act } from '../ui/act.js';
import { keepFit } from '../ui/fit.js';
import { createBlank, createDealt } from './dealt.js';
import { sayYours } from './yours.js';

const SIZES = { gap: 14, least: 148, most: 300 }, MANY = 240; // pixels, see js/ui/fit.js, and how many hang there until somebody asks for more
const BLANK = ['Hammerhead', 'Octo', 'Nautilus', 'Angler', 'Seahorse', 'Kraken', 'Moon Jelly', 'Leviathan']; // who stands for those that are not there yet
const AGAIN = 30000; // ms between two looks into somebody else's wallet
const MOST = 100; // that many can go with one signature

/** pages: see js/ui/pages.js. onOwn(kind, number): somebody wants to see one of their own up close, and onPick(number) one of
    somebody else. none(state): what to say and offer to a visitor without any, { text, act }, see js/ui/act.js. yours(state): what waits
    for the visitor, see js/views/yours.js. deeds: see js/deeds.js. */
export function createCollection(page, { pages, world, table, onOwn, onPick, share, none, yours, deeds, toast }) {
  const title = el('h2', { tabindex: -1 }), about = el('div', { class: 'aside-say' }), hand = el('div', { class: 'hand fits', id: 'hand-of' }), more = el('button', { class: 'btn', hidden: true, onclick: () => { many += MANY; draw(); } }, 'Show more');
  const address = el('input', { placeholder: '0x…', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', maxlength: 60 }), finder = el('form', { class: 'finder', onsubmit: lookUp }, el('label', {}, 'Look into any wallet', el('span', {}, address, el('button', { class: 'btn' }, 'Look'))));
  page.append(el('div', { class: 'aside' }, title, about, finder), el('div', { class: 'frame' }, hand, more));

  let state = null, whose = null, theirs = null, gave = null, asked = 0; // whose: '' for the visitor's own, a wallet, or null while the page is closed. theirs: the numbers in that wallet, and gave: HKT that they have earned, once that is known
  let many = MANY, cards = new Map(), blanks = null, picked = null; // cards: who hangs there, by number. picked: the numbers of those that are to go, while the visitor picks some
  const isOwn = () => !whose || whose === state.account || !world.of;
  const dealt = createDealt({ table, onPick: number => picked ? pick(number) : isOwn() ? onOwn(speciesOf(number), number) : onPick(number) });
  const measure = keepFit(hand, { count: () => cards.size, ...SIZES }), room = hand.firstChild;

  // ---- whose

  function turn({ page: open, name }) {
    const next = open === page.id ? walletIn(name) : null;
    if (next !== whose) { whose = next; theirs = gave = picked = null; asked = 0; many = MANY; }
    draw();
  }
  function lookUp(event) {
    event.preventDefault();
    const wallet = walletIn(address.value.trim());
    if (wallet) { address.value = ''; pages.go(wallet); } else { address.select(); toast('That is not an address. It starts with 0x and has 42 characters.'); }
  }
  async function look() {
    if (asked && performance.now() - asked < AGAIN) return;
    asked = performance.now();
    const who = whose;
    world.earnedBy(who).then(hkt => { if (who === whose) { gave = hkt; draw(); } }, () => {}); // takes longer, and is not worth waiting for
    const found = await world.of(who).catch(() => null);
    if (who !== whose) return;
    if (found) { theirs = found; draw(); } else asked = 0; // the next draw tries again
  }

  // ---- letting some go

  function pickThese(numbers) { picked = new Set(numbers.slice(0, MOST)); draw(); }
  function pick(number) {
    if (picked.has(number)) picked.delete(number); else if (picked.size < MOST) picked.add(number); else toast('At most ' + MOST + ' at a time.');
    draw();
  }
  function stop() { picked = null; draw(); }
  /** They go, and the visitor sees what is left. move(numbers): resolves to nothing if they have not. */
  const letGo = move => async () => { if (await move([...picked])) stop(); };

  function sayPicking({ numbers, log, toll, change, busy }) {
    const chosen = picked.size, doubles = log.doubles.map(({ number }) => number), others = Math.max(othersFor(chosen, state), 1);
    title.textContent = 'Convert back to coins';
    refresh(about,
      chosen ? el('p', {}, el('b', {}, num(chosen) + ' picked. '), (chosen === 1 ? 'It goes' : 'They go') + ' back into the water, which burns ' + Math.round(toll * 100) + '% of ' + (chosen === 1 ? 'its coin. ' : 'their coins. ') + part(chosen * (1 - toll) + change) + ' coins come into your wallet, and you can sell them on Hookit.')
        : el('p', { class: 'soft' }, 'Press everybody you want to convert back. Nothing happens to the others.'),
      el('div', { class: 'acts' }, doubles.length > 0 && act({ label: 'My doubles', does: () => pickThese(doubles) }), act({ label: 'All', does: () => pickThese([...numbers].sort(table.rarer).reverse()) }), chosen > 0 && act({ label: 'Nobody', does: () => pickThese([]) })),
      chosen > 0 && el('p', { class: 'soft small' }, 'A rare one may bring more on OpenSea.'),
      el('div', { class: 'acts' }, chosen > 0 && [
        act({ label: 'Convert ' + num(chosen) + ' back', main: true, off: busy, does: letGo(deeds.takeOut) }),
        act({ label: 'Swap for ' + (others === 1 ? 'another' : others + ' others'), off: busy, does: letGo(chosen => deeds.reroll(chosen)) }),
      ], act({ label: 'Keep them all', does: stop })));
  }

  // ---- the words

  async function copy(who) { try { await navigator.clipboard.writeText(linkTo(who)); toast('Copied. Whoever opens it sees this collection.'); } catch { toast('Copying is blocked here. The address is ' + linkTo(who)); } }
  function say(own, numbers, log) {
    const link = own ? state.account : whose, back = !own && act({ label: 'Your own', href: '#' + page.id }), hkt = own ? state.earned : gave;
    const fact = (name, value, small) => [el('dt', {}, name), el('dd', {}, value, small && el('small', {}, small))], money = (name, hkt) => fact(name, coins(hkt), ' about ' + dollars(hkt * state.dollars));
    const mine = own && yours(state), waits = mine?.amount && sayYours(mine);
    title.textContent = own ? 'Your collection' : short(whose);
    if (!numbers.length) {
      const { text, act: first } = own ? none(state) : { text: theirs ? 'This wallet holds nobody right now.' : 'Looking into this wallet.' };
      refresh(about, el('p', { class: 'soft' }, text), waits, hkt >= 1 && el('dl', { class: 'tally' }, money('HKT earned', hkt)), el('div', { class: 'acts' }, first && act({ main: !waits, ...first }), back));
      return;
    }
    const best = SPECIES[Math.max(...log.standIn.keys())], day = income(state.pots, { creatures: numbers.length, species: log.size });
    refresh(about,
      el('p', { class: 'soft' }, (own ? 'Your rarest is ' : 'Somebody else’s collection. The rarest in it is ') + a(best.name) + ', one of ' + num(best.count) + '.'), waits,
      el('dl', { class: 'tally' }, typeof hkt === 'number' && money('HKT earned', hkt), money('HKT a day', day), fact('Species', num(log.size), ' of ' + KINDS), fact('Creatures', num(numbers.length))),
      el('div', { class: 'acts' }, own && [act({ label: 'Make my poster', does: share, main: !waits }), act({ label: 'Convert back to coins', does: () => pickThese([]) })], link && act({ label: 'Copy the link', does: () => copy(link) }), back));
  }

  // ---- the pictures

  function hang(numbers) {
    const order = [...numbers].sort(table.rarer).slice(0, many), before = cards;
    blanks ||= new Map(SPECIES.filter(({ name }) => BLANK.includes(name)).map(({ i, name }) => [name, createBlank(i)]));
    cards = order.length ? new Map(order.map((number, place) => [number, before.get(number) || dealt(number, { words: 'Rank ' + num(table.rankOf(number)) + ' of ' + num(SPECIES[speciesOf(number)].count), place })])) : blanks;
    for (const [key, node] of before) if (!cards.has(key)) node.remove();
    arrange(room, [...cards.values()]);
    for (const [number, node] of cards) if (picked) node.setAttribute('aria-pressed', picked.has(number)); else node.removeAttribute('aria-pressed');
    more.hidden = numbers.length <= many;
    measure();
  }

  function draw(next = state) {
    state = next;
    if (whose === null || !state) return; // nobody looks at it
    const own = isOwn(), numbers = own ? state.numbers : theirs || [], log = own ? state.log : readLog(numbers, table.rankOf);
    if (picked) for (const number of picked) if (!numbers.includes(number)) picked.delete(number); // gone meanwhile
    if (!own || !numbers.length) picked = null;
    page.classList.toggle('vacant', own && !numbers.length); page.classList.toggle('picking', !!picked); finder.hidden = !!picked || !world.of;
    if (picked) sayPicking(state); else say(own, numbers, log);
    hang(numbers);
    if (!own) look();
  }

  pages.turned.on(turn); turn(pages.now());
  return { draw, /** Lets the visitor pick who goes back. */ pick() { if (state.numbers.length) pickThese([]); } };
}
