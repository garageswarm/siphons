// All 151, one water at a time, from the sunlight to the trench, or everybody with some letters in their name. Without a log
// they are in full color. With one, only what you have caught is, and the others are shapes in the dark.
import { el, fill, num, refresh } from '../lib/dom.js';
import { spell } from '../art/letters.js';
import { cutout, face, lazy } from '../art/pictures.js';
import { called, named } from '../model/names.js';
import { SPECIES, WATERS } from '../model/species.js';
import { keepFit } from '../ui/fit.js';
import { createGauge } from '../ui/gauge.js';

const SIZES = { gap: 8, least: 72, most: 300 }; // pixels: between two pictures, and how small and large they get
const NIGHT = 2, DARK = .66; // from which water on it is dark, 0 being the first, and how dark, see js/ui/lamp.js
const nameOf = water => water.name.toLowerCase(), kindsOf = water => water.species.map(({ i }) => i);
const LAST = WATERS.length - 1, rarest = SPECIES.at(-1);

/** go(name): opens a page, see js/ui/pages.js. lamp: see js/ui/lamp.js. */
export function createSea(page, { rowOf, onPick, go, lamp }) {
  const { number: gauge, light, sink } = createGauge(), who = el('p', { class: 'whom' }), say = (name, more) => fill(who, el('b', {}, name), more); // whoever one is looking at
  const cells = SPECIES.map(species => {
    const { image, show } = lazy(() => face(species.i)), many = el('small', { class: 'many' }), again = el('i', { class: 'again', 'aria-hidden': 'true' });
    const node = el('button', { class: 'one', style: `--late:${-(species.i * 1.37 % 7).toFixed(2)}s`, onclick: () => onPick(species.i) }, el('span', { class: 'one-art' }, image), again, el('b', {}, species.name), el('small', {}, num(species.depth) + ' m'), many), cell = { species, node, many, again, show, shown: 0 };
    for (const type of ['pointerenter', 'focus']) node.addEventListener(type, () => { sink(species.depth); say(species.name, many.textContent); });
    return cell;
  });
  lamp.watch(cells.map(({ node }) => node));
  function glow(kind) { const { node } = cells[kind]; node.classList.remove('new'); void node.offsetWidth; node.classList.add('new'); }

  // ---- the five waters, and a net for whoever is looked for: they come into it from all waters, and go home afterwards
  const box = props => el('section', { class: 'water fits', hidden: true, ...props }), waters = WATERS.map((water, i) => box({ id: nameOf(water), 'aria-label': water.name, 'data-night': i >= NIGHT })), net = box({ class: 'water fits net', 'aria-label': 'Found' });
  const seek = el('input', { type: 'search', class: 'seek', placeholder: 'Find one', 'aria-label': 'Find one of them by name', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'search', maxlength: 40 });
  const links = el('ol'), note = el('p', { class: 'soft small' });
  page.append(
    el('nav', { class: 'rail', 'aria-label': 'The five waters' }, el('h2', { tabindex: -1 }, 'All 151'), seek, gauge, who, el('div', { class: 'stops' }, links, light), note),
    el('div', { class: 'waters' }, waters, net));

  let open = -1, netted = null, spotted = -1, logged = false, has = () => false; // netted: the species in the net, while somebody is looked for. spotted: whoever is meant
  const keep = (node, count) => keepFit(node, { count, ...SIZES, changed: lamp.look }), refit = keep(net, () => netted?.length);
  waters.forEach((node, i) => keep(node, () => WATERS[i].species.length));

  /** Puts these into a box, in this order. Only whoever comes or goes moves. */
  function gather(into, kinds) {
    const [measure] = into.children, wanted = kinds.map(kind => cells[kind].node); // see js/ui/fit.js
    for (const node of [...into.children]) if (node !== measure && !wanted.includes(node)) node.remove();
    wanted.reduce((before, node) => { if (before.nextSibling !== node) before.after(node); return node; }, measure);
  }
  const goHome = () => WATERS.forEach((water, i) => gather(waters[i], kindsOf(water)));
  goHome();

  function mark() {
    page.classList.toggle('seeking', !!netted);
    refresh(links, WATERS.map((water, i) => el('li', { 'data-from': num(water.from) + ' m' }, el('a', { href: '#' + nameOf(water), 'aria-current': i === open && !netted && 'true' }, el('b', {}, water.name), el('small', {}, logged ? water.species.filter(has).length + ' of ' + water.species.length : water.species.length)))));
  }
  function dive(next) {
    const water = WATERS[next], deeper = next > open;
    if (netted) { netted = null; spotted = -1; seek.value = ''; net.hidden = true; goHome(); }
    waters.forEach((node, i) => { node.hidden = i !== next; node.classList.toggle('from-below', deeper); });
    open = next;
    sink(water.from); say(water.name, water.species.length + ' species, ' + num(water.creatures) + ' creatures');
    note.textContent = next === LAST ? 'There are only ' + rarest.count + ' ' + rarest.name + 's, so at most ' + rarest.count + ' people can ever hold all ' + SPECIES.length + '.' : 'The deeper they live, the fewer there are.';
    mark();
  }
  const dim = () => lamp.set({ dark: !netted && open >= NIGHT ? DARK : 0 });

  function search() {
    spell(seek);
    if (!seek.value.trim()) { if (netted) { dive(open); dim(); } return; }
    netted = named(seek.value); net.hidden = false;
    for (const node of waters) node.hidden = true;
    gather(net, netted); refit(); mark(); dim();
    const exact = called(seek.value), meant = exact < 0 ? netted[0] ?? -1 : exact, sure = exact >= 0 || netted.length === 1;
    if (meant < 0) say('Nobody', 'Not one of the ' + SPECIES.length + ' is called that.'); else { sink(SPECIES[meant].depth); if (sure) say(SPECIES[meant].name, cells[meant].many.textContent); else say(netted.length + ' of them', 'From ' + num(SPECIES[meant].depth) + ' m on down.'); }
    if (sure && meant !== spotted) glow(meant);
    spotted = meant;
  }
  seek.addEventListener('input', search);
  seek.addEventListener('keydown', ({ key }) => { if (key === 'Enter' && spotted >= 0) onPick(spotted); });

  return {
    /** Somebody opens the page. name: the water that the address names, or nothing for whatever was open last. */
    enter(name) {
      const next = Math.max(waters.findIndex(({ id }) => id === name), name ? -1 : Math.max(open, 0));
      if (next >= 0 && (next !== open || (name && netted))) dive(next);
      dim();
    },
    draw({ logged: isLogged, log, water }) {
      logged = isLogged; has = species => log.has(species.i);
      page.classList.toggle('logged', logged);
      for (const cell of cells) {
        const { species, node, many, again, show } = cell, number = log.standIn.get(species.i) || 0, doubles = log.doubles.filter(one => one.kind === species.i).length;
        node.classList.toggle('caught', !!number);
        // Your own one stands there as soon as you have one.
        if (number !== cell.shown) { cell.shown = number; show(number ? () => cutout(rowOf(number)) : () => face(species.i)); }
        again.textContent = doubles ? doubles + 1 : '';
        many.textContent = number ? 'Yours' + (doubles ? ' and ' + doubles + ' more' : '') : logged ? num(water.of(species.i)) + ' of ' + num(species.count) + ' left' : num(species.count) + ' of them';
      }
      mark();
    },
    /** Goes to where one lives and lets it glow for a moment. */
    point(kind) {
      go(nameOf(WATERS[SPECIES[kind].zone]));
      cells[kind].node.scrollIntoView({ block: 'center', behavior: 'smooth' });
      glow(kind);
      sink(SPECIES[kind].depth);
    },
  };
}
