// One creature up close: who it is, its traits, and what one can do with it. Four ways to look at a species: your own ones, a
// shape that you are still missing, a certain one that nobody may see yet, or, without a log, any portrait of it.
import { clock, part } from '../lib/amounts.js';
import { calm, el, fill, num, refresh } from '../lib/dom.js';
import { cutout, pngOf, portrait } from '../art/pictures.js';
import { faceOf } from '../../art/faces.js';
import { skins } from '../../art/engine.js';
import { FRAMED } from '../lib/frame.js';
import { save } from '../lib/keep.js';
import { SPECIES, WATERS, a, speciesOf } from '../model/species.js';
import { linkTo, pointAt, pointAway } from '../route.js';
import { act } from '../ui/act.js';
import { closesBeside } from '../ui/dialogs.js';
import { onSwipe } from '../ui/swipe.js';

const TITLE = { id: 'card-name', tabindex: -1, autofocus: true }; // whoever opens it starts there
const BIBOS = 1111; // that many of them glowed onchain long before us, so this number bows to them
const TURNS = 8, TURN = 70; // how many flicker by at least before one stays, and for how long each, in ms
const SKINS = Object.keys(skins), some = from => from[Math.floor(Math.random() * from.length)];

/** more: what else can be done in this world, as lists for js/ui/act.js: missing(kind), own(number) and any(number). toast:
    says something. */
export function createCard(dialog, { table, world, deeds, more, toast }) {
  /** One of a species to look at. While there is somebody whose looks one may see, it is one of those. */
  function any(kind) { const { from, count } = SPECIES[kind], all = Array.from({ length: count }, (_, i) => from + i), up = all.filter(state.shown); return some(up.length ? up : all); }

  const image = el('img', { alt: '' }), art = el('div', { class: 'card-art' }, image), say = el('div', { class: 'card-say' });
  fill(dialog, art, say);
  let kind = null, number = 0, which = 0, news = '', turning = false, state = null; // number: one certain portrait, or 0

  /** To the next species, up or down. */
  function turn(by) { kind = (kind + by + SPECIES.length) % SPECIES.length; number = which = 0; news = ''; turning = false; pointAway(); draw(); dialog.scrollTop = 0; }
  /** The same with a finger. The next one comes from the side it is drawn from. */
  const swipe = by => () => { turn(by); if (!calm.matches) image.animate([{ translate: 22 * by + '% 0', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2, .8, .3, 1)' }); };
  onSwipe(dialog, { left: swipe(1), right: swipe(-1) });
  closesBeside(dialog);
  dialog.addEventListener('close', () => { if (!dialog.open) { kind = null; pointAway(); } }); // it comes late, when the next one can be open already
  /** An example has no address of its own. */
  const point = one => { if (!state.early) pointAt(one); };
  /** One thing at a time. */
  const press = one => act({ ...one, off: turning || one.off || state.busy });
  /** What happens then is shown on the page or in a dialog of its own. */
  const leave = does => () => { dialog.close(); does(); };
  const other = one => press(one.does ? { ...one, does: leave(one.does) } : one);

  /** Made up looks of its kind flicker by until it is known who stays. */
  async function turnTo(coming) {
    const mine = kind;
    let there = false;
    turning = true; draw();
    const last = Promise.resolve(coming).then(result => { there = true; return result; });
    if (!calm.matches) for (let i = 0; i < TURNS || !there; i++) { image.src = portrait({ ...faceOf(mine), skin: some(SKINS) }); await new Promise(done => setTimeout(done, TURN + Math.min(i, TURNS) * 9)); }
    const result = await last;
    turning = false;
    return kind === mine ? result : null; // whoever has turned the page meanwhile does not want it any more
  }
  function settle() { draw(); if (!calm.matches) image.animate([{ scale: 1.06, filter: 'brightness(1.6)' }, { scale: 1, filter: 'brightness(1)' }], { duration: 420, easing: 'ease-out' }); }

  const mine = () => state.numbers.filter(one => speciesOf(one) === kind);
  const titled = row => row.skin + ' ' + row.species;

  async function onRestyle(old) {
    const before = table.about(old), dive = await world.restyle(old);
    if (!dive || kind === null) return;
    const [now] = await turnTo(dive.up) || [];
    if (kind === null || !now) { draw(); return; }
    const after = table.about(now);
    which = mine().indexOf(now);
    news = now === old ? 'There was no other one left, so it came back.' : 'The ' + titled(before.row) + ' is back in the water. Up came ' + a(titled(after.row)) + ', rank ' + after.rank + ' instead of ' + before.rank + '.';
    settle();
  }

  // ---- the words

  const lives = ({ depth }) => depth ? 'Lives ' + num(depth) + ' m down.' : 'Lives on the surface.';
  const looks = about => about && [
    !state.early && el('p', { class: 'lamp' }, 'Rank ' + about.rank + ' of ' + SPECIES[kind].count + ' of its kind, by looks'),
    el('ul', { class: 'traits' }, about.traits.map(({ label, value, share }) => el('li', {}, el('small', {}, label), el('span', {}, (share * 100).toFixed(share < .1 ? 1 : 0) + '%'), el('b', {}, value)))),
  ];
  /** Which one it is, and what one can take along of it. */
  const plate = one => state.early ? el('p', { class: 'soft small' }, 'An example. The real ones show up as people bring them up.') : el('p', { class: 'card-keep soft small' }, el('span', {}, 'Number ' + num(one) + (state.water.held[one] ? (state.numbers.includes(one) ? ', yours.' : ', held by somebody.') : ', in the water.'), one === BIBOS && ' It glows for the ' + num(BIBOS) + ' Bibos.'),
    !FRAMED && [' ', el('button', { class: 'plain', onclick: async () => save(await pngOf(table.row(one)), 'siphon-' + one + '.png') }, 'Save the picture'), ' ', el('button', { class: 'plain', onclick: () => copy(one) }, 'Copy a link to it')]);
  async function copy(one) { try { await navigator.clipboard.writeText(linkTo(one)); toast('Copied. Whoever opens it sees this one.'); } catch { toast('Copying is blocked here. The address is ' + linkTo(one)); } }
  /** What it costs to throw one back. */
  function burns() {
    const { toll, change, opening } = state, sinking = opening?.left > 0;
    return ' That burns ' + (sinking ? Math.round(toll * 100) + '% of a coin right now, and 5% from ' + clock(opening.left) + ' on.' : 'a twentieth of a coin.') + (change < toll ? ' You have too little left over for that yet.' : ' You have ' + part(change) + ' left over for that.');
  }

  /** One that you hold. */
  function drawOwn(species, numbers) {
    which = Math.min(Math.max(which, 0), numbers.length - 1);
    const one = numbers[which], others = state.water.of(kind), about = table.about(one);
    if (!turning) image.src = portrait(about.row);
    return [el('h2', TITLE, el('span', {}, about.row.skin), ' ', species.name),
      numbers.length > 1 && el('div', { class: 'acts' }, numbers.map((_, i) => el('button', { class: 'dot', 'aria-label': 'Number ' + (i + 1) + ' of ' + numbers.length, 'aria-current': i === which && 'true', onclick: () => { which = i; news = ''; draw(); } }))),
      looks(about), plate(one),
      news ? el('p', { class: 'card-news', 'aria-live': 'polite' }, news) : el('p', { class: 'soft small' }, others ? 'Reroll its looks, and another ' + species.name + ' comes up instead, so you never lose the species. Or throw it back, and anybody can come up.' + burns()
        : 'All the others of its kind are held, so there is none to reroll into. Throw it back, and anybody can come up.' + burns()),
      el('div', { class: 'acts card-acts' }, press({ label: 'Reroll its looks', does: () => onRestyle(one), main: true, off: !others }), press({ label: 'Throw it back', does: leave(() => deeds.reroll([one])) }), more.own(one).map(other))];
  }

  /** One that is on its way up instead of one that you had. */
  const drawTurning = species => [el('h2', TITLE, species.name), el('p', { class: 'lede' }, 'Another one is on its way up.'), el('p', { class: 'soft' }, 'Which one it is gets drawn right now.')];

  /** One that you are still missing. */
  function drawMissing(species) {
    const { water } = state, there = water.of(kind);
    image.src = cutout(faceOf(kind));
    return [el('h2', TITLE, species.name), el('p', { class: 'lede' }, species.line), el('p', { class: 'soft' }, lives(species) + ' There are ' + species.count + ' of them.'),
      el('p', {}, there ? num(species.count - there) + ' are held, ' + num(there) + ' are in the water. ' + (there * 2 > water.size ? 'The next dive will very likely bring one up.' : 'One dive in ' + num(Math.round(water.size / there)) + ' brings one up.') : 'All of them are held. Somebody has to let go of one, or sell it.'),
      el('div', { class: 'acts' }, more.missing(kind).map(other))];
  }

  /** A certain one that is in the water, where nobody gets to see its looks. */
  function drawUnseen(species) {
    image.src = cutout(faceOf(kind));
    return [el('h2', TITLE, species.name), el('p', { class: 'lede' }, 'Nobody can see this one yet.'), el('p', { class: 'soft' }, 'Number ' + num(number) + ' is in the water. Its looks show as soon as somebody brings it up. Until then only the species is known: ' + species.count + ' of them, ' + num(state.water.of(kind)) + ' still down there.'),
      el('div', { class: 'acts' }, state.water.of(kind) < species.count && another(species))];
  }

  const another = species => press({ label: 'Another ' + species.name, does: async () => { await turnTo(); number = any(kind); point(number); settle(); }, main: true });
  /** Any portrait of a species, just to look at. */
  function drawAny(species) {
    const about = number && state.shown(number) ? table.about(number) : null;
    if (!turning) image.src = portrait(about ? about.row : faceOf(kind));
    return [el('h2', TITLE, about && [el('span', {}, about.row.skin), ' '], species.name), el('p', { class: about ? 'soft' : 'lede' }, species.line), about ? [looks(about), plate(number)] : el('p', { class: 'soft' }, lives(species) + ' There are ' + species.count + ' of them.'),
      el('div', { class: 'acts' }, another(species), number > 0 && more.any(number).map(other))];
  }

  function draw(next = state) {
    state = next;
    if (kind === null) return;
    const species = SPECIES[kind], numbers = mine(), missing = state.logged && !number && !numbers.length && !turning, unseen = number > 0 && !turning && !state.shown(number); // turning: somebody else is on the way
    art.classList.toggle('hidden', missing || unseen);
    refresh(say, el('p', { class: 'kicker' }, species.number + ', ' + WATERS[species.zone].name),
      missing ? drawMissing(species) : unseen ? drawUnseen(species) : turning && !number && state.logged ? drawTurning(species) : numbers.length && !number ? drawOwn(species, numbers) : drawAny(species),
      el('div', { class: 'acts card-turn' }, [['Higher', () => turn(-1)], ['Deeper', () => turn(1)], ['Close', () => dialog.close()]].map(([label, does]) => el('button', { class: 'btn', onclick: does }, label))));
  }

  const open = () => { which = 0; news = ''; turning = false; draw(world.look()); if (!dialog.open) dialog.showModal(); dialog.scrollTop = 0; };
  return {
    draw,
    /** A species, the way it stands in your log. own: which one of yours first, if you have several. */
    openKind(one, own = 0) { kind = one; number = 0; open(); if (own) { which = mine().indexOf(own); draw(); } },
    /** One certain creature. */
    openNumber(one) { kind = speciesOf(one); number = one; point(one); open(); },
  };
}
