// What a wallet has caught, every single one of them, the rarest first: the visitor's own, or anybody's whose address is in
// the link. Looking into somebody else's takes no wallet, and looking into one's own nothing to sign. Of their own ones a
// visitor can pick some to let go, and nothing happens to the others.
import { LEAST, coins, dollars, part, short } from '../lib/amounts.js';
import { arrange, el, num, refresh } from '../lib/dom.js';
import { readLog } from '../model/log.js';
import { income } from '../model/pots.js';
import { KINDS, SPECIES, a, speciesOf } from '../model/species.js';
import { MOST_BACK, othersFor } from '../model/world.js';
import { linkTo, walletIn } from '../route.js';
import { act, longer } from '../ui/act.js';
import { keepFit } from '../ui/fit.js';
import { createBlank, createDealt } from './dealt.js';
import { sayYours } from './yours.js';

const PHONE = 500, SIZES = width => ({ gap: 14, least: width < PHONE ? 104 : 148, most: 300 }); // pixels, see js/ui/fit.js: on a phone three of them hang next to each other
const MANY = 240; // how many hang there until somebody asks for more
const BLANK = ['Hammerhead', 'Octo', 'Nautilus', 'Angler', 'Seahorse', 'Kraken', 'Moon Jelly', 'Leviathan']; // who stands for those that are not there yet
const AGAIN = 30000; // ms between two looks into somebody else's wallet

/** pages: see js/ui/pages.js. onOwn(kind, number): somebody wants to see one of their own up close, and onPick(number) one of
    somebody else. none(state): what to say and offer to a visitor without any, { text, act }, see js/ui/act.js. yours(state): what waits
    for the visitor, see js/views/yours.js. deeds: see js/deeds.js. */
export function createCollection(page, { pages, world, table, onOwn, onPick, share, none, yours, deeds, toast }) {
  const title = el('h2', { tabindex: -1 }), about = el('div', { class: 'aside-say' }), hand = el('div', { class: 'hand fits', id: 'hand-of' }), more = el('button', { class: 'btn', hidden: true, onclick: () => { many += MANY; draw(); } }, 'Show more');
  const address = el('input', { placeholder: '0x…', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', maxlength: 60 }), finder = el('form', { class: 'finder', onsubmit: lookUp }, el('label', {}, 'Look into any wallet', el('span', {}, address, el('button', { class: 'btn' }, 'Look'))));
  page.append(el('div', { class: 'aside' }, title, about, finder), el('div', { class: 'frame' }, hand, more));

  let state = null, whose = null, theirs = null, gave = null, asked = 0; // whose: '' for the visitor's own, a wallet, or null while the page is closed. theirs: the numbers in that wallet, and gave: HKT that they have earned, once that is known
  let many = MANY, cards = new Map(), blanks = null, picked = null, want = ''; // cards: who hangs there, by number. picked: the numbers of those that are to go, while the visitor picks some, and want: what for, 'coins' or 'others'
  const isOwn = () => !whose || whose === state.account || !world.of;
  const dealt = createDealt({ table, onPick: number => picked ? pick(number) : isOwn() ? onOwn(speciesOf(number), number) : onPick(number) });
  const measure = keepFit(hand, { count: () => cards.size, sizes: SIZES }), room = hand.firstChild;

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

  /** Lets the visitor pick who goes back. For others their doubles are picked already, because those are the ones that go most of
      the time. */
  function letGo(what) {
    if (!state.numbers.length) return;
    want = what; scrollTo(0, 0);
    pickThese(want === 'others' ? state.doubles : []);
  }
  function pickThese(numbers) { picked = new Set(numbers.slice(0, MOST_BACK)); draw(); }
  function pick(number) {
    if (picked.has(number)) picked.delete(number); else if (picked.size < MOST_BACK) picked.add(number); else toast('At most ' + MOST_BACK + ' at a time.');
    draw();
  }
  function stop() { picked = null; draw(); }
  /** They go, and the visitor sees what is left. move(numbers): resolves to nothing if they have not. */
  const sends = move => async () => { if (await move([...picked])) stop(); };

  /** What the visitor picks them for: the words, and what happens to those that go. says(): what comes of it, and what a phone has
      no room for. */
  const WANTS = {
    coins: {
      title: 'Convert back to coins', ask: 'Press everybody you want to convert back. Nothing happens to the others.', hint: 'A rare one may bring more on OpenSea.',
      says: (many, { toll, change }) => ['back into the water, which burns ' + Math.round(toll * 100) + '% of ' + (many === 1 ? 'its coin. ' : 'their coins. ') + part(many * (1 - toll) + change) + ' coins come into your wallet.', ' You can sell them on Hookit.'],
      label: many => 'Convert ' + num(many) + ' back', does: numbers => deeds.takeOut(numbers),
    },
    others: {
      title: 'Reroll', ask: 'Press everybody you want to throw back. Others come up for them, any of the 151.', hint: 'Your doubles are on top, the rarest first.',
      says(many, { toll, change }) {
        const others = Math.max(othersFor(many, { toll, change }), 1), over = many * (1 - toll) + change - others;
        return ['back, which burns ' + Math.round(toll * 100) + '% of ' + (many === 1 ? 'its coin, and another one comes' : 'their coins, and ' + num(others) + (others === 1 ? ' other comes' : ' others come')) + ' up, any of the 151.', ' ' + (over >= LEAST ? part(over) + ' SIPHON stays here for the next one. ' : '') + (many === 1 ? 'Press it again to keep it.' : 'Press the ones you want to keep.')];
      },
      label: many => 'Reroll ' + num(many), does: numbers => deeds.reroll(numbers),
    },
  };
  function sayPicking({ numbers, doubles, busy, ...state }) {
    const { title: heading, ask, hint, says, label, does } = WANTS[want], chosen = picked.size;
    title.textContent = heading;
    refresh(about,
      chosen ? el('p', {}, el('b', {}, num(chosen) + ' picked. '), chosen === 1 ? 'It goes ' : 'They go ', longer(...says(chosen, state))) : el('p', { class: 'soft' }, ask),
      el('div', { class: 'acts' }, doubles.length > 0 && act({ label: 'My doubles', does: () => pickThese(doubles) }), want === 'coins' && act({ label: 'All', does: () => pickThese([...numbers].sort(table.rarer).reverse()) }), chosen > 0 && act({ label: 'Nobody', does: () => pickThese([]) })),
      chosen > 0 && (want === 'coins' || doubles.length > 0) && el('p', { class: 'soft small' }, hint),
      el('div', { class: 'acts' }, chosen > 0 && act({ label: label(chosen), main: true, off: busy, does: sends(does) }), act({ label: 'Keep them all', does: stop })));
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
      el('div', { class: 'acts' }, own && [act({ label: 'Make my poster', does: share, main: !waits }), act({ label: 'Pick and reroll', does: () => letGo('others') }), act({ label: 'Convert back to coins', does: () => letGo('coins') })], link && act({ label: 'Copy the link', does: () => copy(link) }), back));
  }

  // ---- the pictures

  function hang(numbers, log) {
    // Whoever looks for others wants to see first whom they have twice, next to each other.
    const twice = new Set(picked && want === 'others' ? log.doubles.map(({ kind }) => kind) : []), below = number => twice.has(speciesOf(number)) ? 0 : 1;
    const order = [...numbers].sort((one, two) => below(one) - below(two) || table.rarer(one, two)).slice(0, many), before = cards;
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
    hang(numbers, log);
    if (!own) look();
  }

  pages.turned.on(turn); turn(pages.now());
  return { draw, letGo };
}
