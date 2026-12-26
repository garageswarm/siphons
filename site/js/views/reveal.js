// The moment a dive is about. While nobody knows yet who it is, one sinks into the water. As soon as they are drawn it goes
// down to each of them, the deepest and rarest last, so the longer it goes on, the better. A press anywhere goes straight to
// the end.
import { listed } from '../lib/amounts.js';
import { calm, el, fill, num, plural } from '../lib/dom.js';
import { createDescent } from '../art/descent.js';
import { cutout, portrait } from '../art/pictures.js';
import { metersAt, stepOf, waterAt } from '../model/depth.js';
import { NEEDS, reached } from '../model/pots.js';
import { SPECIES, WATERS, a, speciesOf } from '../model/species.js';

const SLOWLY = 5; // the rarest few, who are visited one by one
const RUSH = 2200, STEP = 110; // ms: for all the others together, and at most for each
const RIDE = 420, FURTHER = 760, RISE = 480, LIGHT = 420, STAY = 560; // ms: for the way to the next one, for every step of it, for them to rise, for the light, and to look at them
const LAST = { ride: 1.35, rise: 1.8, stay: 1500 }; // the last one takes its time
const SHOWN = 9; // at the end
const LATE = 15000; // ms after which a draw takes longer than it should
const RARE = 6; // traits that are worth a word when somebody comes alone

const wait = ms => new Promise(done => setTimeout(done, ms));
/** The most common ones first. */
const inOrder = numbers => [...numbers].sort((one, two) => one - two);
const placeOf = number => stepOf(SPECIES[speciesOf(number)].depth);

/** What can be done at the end. deeds: see js/deeds.js. share: shows a picture to post. get: { label, does }, for more. */
export function createReveal(dialog, { world, table, deeds, share, get, toast }) {
  const image = el('img', { alt: '' }), name = el('p', { class: 'reveal-name' }), line = el('p', { class: 'soft' }), tally = el('p', { class: 'reveal-tally' });
  const canvas = el('canvas', { class: 'reveal-water', 'aria-hidden': 'true' }), meters = el('b'), water = el('span'), sign = el('p', { class: 'reveal-sign', 'aria-hidden': 'true' }), mark = el('i');
  const scale = el('div', { class: 'reveal-scale', 'aria-hidden': 'true' }, WATERS.map(({ name }) => el('span', {}, name)), mark);
  const stage = el('div', { class: 'reveal-stage' }, tally, el('p', { class: 'reveal-meter' }, meters, water), el('div', { class: 'reveal-one' }, image), name, line), end = el('div', { class: 'reveal-end' });
  fill(dialog, canvas, sign, scale, stage, end);
  let turn = 0, shown = null, zone = -1; // shown: who has come up and what the log was before, once that is known. zone: which water one is in

  const descent = createDescent(canvas, step => {
    meters.textContent = num(Math.round(metersAt(step))) + ' m';
    mark.style.top = 20 * step + '%';
    enter(waterAt(step));
  });
  /** Every water says its name when one gets there. */
  function enter(next) {
    if (next === zone) return;
    const deeper = zone >= 0 && next > zone;
    zone = next;
    water.textContent = WATERS[zone].name;
    if (deeper && !stage.hidden) { sign.textContent = WATERS[zone].name; sign.animate([{ translate: '0 46vh', opacity: 0 }, { translate: '0 8vh', opacity: .26, offset: .4 }, { translate: '0 -46vh', opacity: 0 }], { duration: 900, easing: 'linear' }); }
  }

  dialog.addEventListener('close', () => { if (!dialog.open) { turn++; descent.end(); } });
  dialog.addEventListener('click', event => { if (shown && !event.target.closest('button')) finish(); });

  /** dive: { many, up }, see js/model/world.js. before: the world as it was. Resolves to the numbers as soon as they are known. */
  async function play({ many, up }, before) {
    const mine = ++turn;
    shown = null; zone = -1; end.hidden = true; stage.hidden = scale.hidden = false;
    fill(tally, 'Diving for ' + (many === 1 ? 'one creature' : num(many) + ' creatures')); image.removeAttribute('src'); fill(name);
    fill(line, 'Who ' + (many === 1 ? 'it is' : 'they are') + ' is being drawn right now. Nobody could know it before.');
    if (!dialog.open) dialog.showModal();
    if (calm.matches) enter(0); else descent.begin();
    const late = setTimeout(() => { if (mine === turn) fill(line, 'This draw takes longer than usual. You can look around meanwhile, they come up all the same.'); }, LATE);
    const numbers = inOrder(await up);
    clearTimeout(late);
    if (!numbers.length) { if (mine === turn) dialog.close(); return numbers; }
    // Whoever has left meanwhile gets to hear it, too.
    if (mine !== turn) { toast('Up came ' + (numbers.length === 1 ? a(titled(numbers[0])) : plural(numbers.length, 'creature') + ', the rarest of them ' + a(titled(numbers.at(-1)))) + '.'); return numbers; }
    shown = { numbers, before };
    perform(numbers, mine);
    return numbers;
  }
  const titled = number => { const { skin, species } = table.row(number); return skin + ' ' + species; };

  async function perform(all, mine) {
    const over = () => mine !== turn, kinds = new Set(shown.before.log.standIn.keys()), had = kinds.size;
    const count = kind => { kinds.add(kind); fill(tally, el('b', {}, kinds.size - had), ' new to your log'); };
    fill(line);
    if (calm.matches) { finish(); return; }
    const slow = all.slice(-SLOWLY), quick = all.slice(0, -SLOWLY);
    if (quick.length) {
      const pause = Math.min(RUSH / quick.length, STEP);
      descent.to(placeOf(quick.at(-1)), pause * quick.length);
      for (const number of quick) {
        if (over()) return;
        image.src = cutout(table.row(number)); count(speciesOf(number));
        await wait(pause);
      }
    }
    for (const [i, number] of slow.entries()) {
      const kind = speciesOf(number), last = i === slow.length - 1, place = placeOf(number);
      fill(name); fill(line); image.removeAttribute('src');
      await descent.to(place, (RIDE + FURTHER * Math.abs(place - descent.at)) * (last ? LAST.ride : 1));
      if (over()) return;
      image.src = cutout(table.row(number));
      await image.decode().catch(() => {});
      if (over()) return;
      // It rises as a shape. Then the light reaches it.
      const rise = RISE * (last ? LAST.rise : 1);
      image.animate([{ translate: '0 34%', scale: .72, filter: 'brightness(0) invert(1)', opacity: 0 }, { translate: '0 0', scale: 1, filter: 'brightness(0) invert(1)', opacity: .22 }], { duration: rise, easing: 'cubic-bezier(.2, .7, .3, 1)', fill: 'forwards' });
      await wait(rise);
      if (over()) return;
      image.animate([{ filter: 'brightness(3) saturate(0)', opacity: .5, scale: 1.1 }, { filter: 'none', opacity: 1, scale: 1 }], { duration: LIGHT, easing: 'ease-out', fill: 'forwards' });
      count(kind);
      fill(name, titled(number)); fill(line, 'One of ' + num(SPECIES[kind].count));
      await wait(last ? LAST.stay : STAY);
    }
    if (!over()) finish();
  }

  /** What is left standing: who came, what they are worth in the pots, and what to do next. */
  function finish() {
    if (!dialog.open || !end.hidden) return;
    turn++;
    const { numbers, before } = shown, { log, back, others } = world.look(), isNew = number => !before.log.has(speciesOf(number));
    const now = reached(log.size), won = NEEDS.slice(reached(before.log.size), now), next = NEEDS[now], rarest = [...numbers].reverse(), fresh = rarest.filter(isNew);
    const pots = won.length ? 'You share the ' + (won.length > 1 ? 'pots' : 'pot') + ' for ' + listed(won) + ' now.' : next ? 'You have ' + log.size + ' species, and ' + (next - log.size) + ' more open the ' + (now ? 'next' : 'first') + ' deep pot.' : '';
    const leave = does => () => { dialog.close(); does?.(); };
    image.getAnimations().forEach(one => one.cancel());
    stage.hidden = scale.hidden = true; end.hidden = false;
    // Who has skipped the way is there all the same.
    descent.stay(placeOf(numbers.at(-1))); enter(waterAt(placeOf(numbers.at(-1))));
    end.classList.toggle('sole', numbers.length === 1);
    fill(end, numbers.length === 1 ? sole(numbers[0], !!fresh.length, pots) : several(rarest, new Set(fresh.map(speciesOf)).size, isNew, pots), el('div', { class: 'acts' },
      others > 0 && el('button', { class: 'btn main', onclick: leave(() => deeds.reroll(back)) }, 'Throw ' + (back.length === 1 ? 'a double' : back.length + ' doubles') + ' back for ' + (others === 1 ? 'another' : others + ' others')),
      el('button', { class: 'btn' + (others ? '' : ' main'), onclick: leave(get.does) }, get.label), el('button', { class: 'btn', onclick: leave(share) }, 'Show it around'), el('button', { class: 'btn', onclick: leave(fresh.length ? () => deeds.show(speciesOf(fresh[0])) : null) }, 'Look around')));
  }
  const inAll = number => SPECIES[speciesOf(number)].count;

  /** One that came alone is seen in full. */
  function sole(number, fresh, pots) {
    const { rank, traits, row } = table.about(number), rare = [...traits].sort((one, two) => one.share - two.share).slice(0, RARE);
    return [el('img', { src: portrait(row), alt: '' }), el('div', { class: 'sole-say' }, el('p', { class: 'lamp' }, (fresh ? 'New to you, one of ' : 'You had one already. One of ') + num(inAll(number))), el('h2', { id: 'reveal-title' }, titled(number)), el('p', { class: 'lede' }, SPECIES[speciesOf(number)].line),
      el('p', { class: 'soft' }, 'Rank ' + rank + ' of ' + inAll(number) + ' of its kind, by looks. ' + pots),
      el('ul', { class: 'traits' }, rare.map(({ label, value, share }) => el('li', {}, el('small', {}, label), el('span', {}, (share * 100).toFixed(share < .1 ? 1 : 0) + '%'), el('b', {}, value)))))];
  }
  function several(rarest, fresh, isNew, pots) {
    const best = SPECIES[speciesOf(rarest[0])];
    return [el('h2', { id: 'reveal-title' }, plural(rarest.length, 'creature') + ', ' + (fresh ? (fresh === rarest.length ? 'all' : fresh) + ' new to you' : 'nothing new')),
      el('p', { class: 'lede' }, 'The rarest is ' + a(best.name) + '. There are ' + num(best.count) + ' in the whole sea. ' + pots),
      el('ul', { class: 'hand' }, rarest.slice(0, SHOWN).map(number => el('li', {}, el('img', { src: portrait(table.row(number)), alt: '' }), el('b', {}, titled(number)), el('small', { class: isNew(number) ? 'lamp' : 'soft' }, (isNew(number) ? 'New, one of ' : 'One of ') + num(inAll(number))))))];
  }

  return { play };
}
