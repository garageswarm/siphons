// All 151 on one wall, from the surface down: the deeper they live the fewer there are, and the larger they hang. Without a log
// everybody is in full color. With one, whoever you have caught is, and the others are shapes in the dark that wait for the
// light. One can also look at one's own ones alone, or at the ones that are missing, or call somebody by name.
import { el, num, plural, refresh } from '../lib/dom.js';
import { spell } from '../art/letters.js';
import { cutout, face, lazy } from '../art/pictures.js';
import { partNew } from '../model/chances.js';
import { called, named } from '../model/names.js';
import { ALL, KINDS, SPECIES, a, speciesOf } from '../model/species.js';
import { createWall } from '../ui/wall.js';

const WALL = { gap: 6, least: { point: 36, press: 46 }, most: 270, grows: 1.6, named: { from: 104, under: 46 } }; // see js/ui/wall.js
const SWELLS = 1; // how much larger somebody small gets in the light, see js/ui/lamp.js
const rarest = SPECIES.at(-1);

/** One picture with its words. */
function createOne(source, onPick) {
  const { image, show } = lazy(source), again = el('i', { class: 'again', 'aria-hidden': 'true' }), name = el('b'), more = el('small');
  const node = el('button', { class: 'one', style: `--late:${-(Math.random() * 7).toFixed(2)}s`, onclick: onPick }, el('span', { class: 'one-art' }, image, again), el('span', { class: 'one-say' }, name, more));
  return { node, show, say(first, second, times = 1) { name.textContent = first; more.textContent = second; again.textContent = times > 1 ? times : ''; } };
}

/** about(number): what is known about a creature, see js/model/table.js. onPick(kind, number): somebody is pressed, and number
    is which one of your own it is. go(name): opens this page. share(): makes a picture of the log. lamp: see js/ui/lamp.js. */
export function createSea(page, { about, onPick, go, share, lamp }) {
  const title = el('h2', { tabindex: -1 }), note = el('p', { class: 'soft' }), picks = el('div', { class: 'picks', role: 'group', 'aria-label': 'Who hangs here' }), box = el('div', { class: 'wall' });
  const seek = el('input', { type: 'search', class: 'seek', placeholder: 'Find one', 'aria-label': 'Find one of them by name', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'search', maxlength: 40 });
  const showAround = el('button', { class: 'btn', onclick: share, hidden: true }, 'Make my poster');
  page.append(el('div', { class: 'wall-say' }, title, note), el('div', { class: 'wall-acts' }, seek, picks, showAround), box);

  const kinds = SPECIES.map(({ i }) => ({ ...createOne(() => face(i), () => onPick(i)), stands: 0 })), doubles = new Map(); // stands: which one of yours stands for its species. doubles: the others, by number
  let open = false, swells = 0;
  const wall = createWall(box, { ...WALL, changed(large, still) { swells = large || !still ? 0 : SWELLS; if (open) lamp.swell(swells); } });
  lamp.watch(kinds.map(({ node }) => node));

  let state = { logged: false, log: null, water: null, numbers: [] }, view = 'all', spotted = -1; // spotted: whoever was called last
  const cellOf = number => kinds[speciesOf(number)].stands === number ? kinds[speciesOf(number)] : doubles.get(number);
  const VIEWS = {
    all: { label: () => 'All ' + KINDS, who: () => kinds },
    yours: { label: () => 'Yours ' + num(state.numbers.length), who: () => state.numbers.map(cellOf) },
    missing: { label: () => 'Missing ' + state.log.missing.length, who: () => state.log.missing.map(kind => kinds[kind]) },
  };

  // ---- the words

  const chance = kind => { const there = state.water.of(kind); return there ? 'One dive in ' + num(Math.max(Math.round(state.water.size / there), 1)) : 'All ' + num(SPECIES[kind].count) + ' are held'; };
  /** What stands above the wall. */
  function heading() {
    const { logged, log, water, numbers } = state;
    if (seek.value.trim()) {
      const found = named(seek.value), one = spotted >= 0 && SPECIES[spotted];
      return one ? [one.name, num(one.count) + ' of them, ' + (one.depth ? num(one.depth) + ' m down' : 'on the surface')] : found.length ? [found.length + ' of them', 'Keep typing, or press the one you mean.'] : ['Nobody', 'Not one of the ' + KINDS + ' is called that.'];
    }
    if (!logged) return ['All ' + KINDS, 'The deeper they live, the fewer there are. Of the last ones there are only ' + rarest.count + ' each.'];
    if (view === 'yours') { const best = SPECIES[speciesOf(numbers.at(-1))]; return [plural(numbers.length, 'creature'), 'Your rarest is ' + a(best.name) + ', one of ' + num(best.count) + '.']; }
    if (!log.missing.length) return ['All ' + KINDS, 'You have every single one of them.'];
    const fresh = Math.round(100 * partNew(water, log));
    return view === 'missing' ? [log.missing.length + ' to go', fresh + ' of 100 dives bring up somebody you do not have yet.'] : [log.size + ' of ' + KINDS, 'Lit ones are yours. The rest is still down there.'];
  }
  function describe() {
    const { logged, log } = state;
    for (const { i, name, count } of SPECIES) {
      const cell = kinds[i], own = cell.stands, times = own ? log.countOf(i) : 0;
      cell.node.classList.toggle('caught', !!own);
      if (!own) cell.say(name, logged ? chance(i) : num(count) + ' of them'); else if (view === 'yours') sayOwn(cell, own); else cell.say(name, times > 1 ? 'You have ' + times : 'Yours', times);
    }
    for (const [number, cell] of doubles) sayOwn(cell, number);
  }
  function sayOwn(cell, number) { const { row, rank } = about(number); cell.say(row.species, row.skin + ', rank ' + num(rank)); }

  // ---- who hangs there

  function hang() {
    const { logged, log } = state, sought = seek.value.trim();
    if (!logged || (view === 'yours' && !state.numbers.length)) view = 'all';
    page.classList.toggle('shapes', logged && view === 'all' && !sought); // whoever is missing is only a shape
    describe();
    const [first, second] = heading();
    title.textContent = first; note.textContent = second;
    showAround.hidden = picks.hidden = !logged || !log.size;
    if (logged) refresh(picks, Object.entries(VIEWS).map(([name, { label }]) => el('button', { 'aria-pressed': String(name === view && !sought), onclick: () => choose(name) }, label())));
    wall.show((sought ? named(sought).map(kind => kinds[kind]) : VIEWS[view].who()).map(({ node }) => node));
  }
  function choose(name) { view = name; seek.value = ''; spotted = -1; spell(seek); hang(); scrollTo({ top: 0, behavior: 'smooth' }); }
  function glow(kind) { const { node } = kinds[kind]; node.classList.remove('new'); void node.offsetWidth; node.classList.add('new'); }

  seek.addEventListener('input', () => {
    spell(seek);
    const found = named(seek.value), exact = called(seek.value), meant = exact >= 0 ? exact : found.length === 1 ? found[0] : -1;
    const fresh = meant >= 0 && meant !== spotted;
    spotted = meant;
    hang();
    if (fresh) glow(meant);
  });
  seek.addEventListener('keydown', ({ key }) => { const kind = spotted >= 0 ? spotted : named(seek.value)[0]; if (key === 'Enter' && kind >= 0) onPick(kind); });

  /** Where the light goes over the wall as long as nobody leads it. */
  function way(part) {
    const { left, top, width, height } = box.getBoundingClientRect(), turn = 2 * Math.PI * part, high = Math.min(height, innerHeight - Math.max(top, 0));
    return [left + width * (.5 - .4 * Math.cos(turn)), Math.max(top, 0) + high * (.5 - .32 * Math.sin(2 * turn))];
  }

  return {
    /** Somebody opens the page, or leaves it. */
    enter() { open = true; lamp.set({ dark: 0, way, stays: true, swells }); },
    leave() { open = false; },
    draw(next) {
      state = next;
      const { log, numbers } = state, spare = new Set(log.doubles.map(({ number }) => number));
      for (const { i } of SPECIES) {
        const cell = kinds[i], stands = log.standIn.get(i) || 0;
        // Your own one hangs there as soon as you have one.
        if (stands !== cell.stands) { cell.stands = stands; cell.show(stands ? () => cutout(about(stands).row) : () => face(i)); }
      }
      for (const [number, { node }] of doubles) if (!spare.has(number)) { node.remove(); doubles.delete(number); }
      for (const number of numbers) if (spare.has(number) && !doubles.has(number)) {
        const cell = createOne(() => cutout(about(number).row), () => onPick(speciesOf(number), number));
        cell.node.classList.add('caught'); doubles.set(number, cell); lamp.watch([cell.node]);
      }
      hang();
    },
    /** Shows where one hangs and lets it glow for a moment. */
    point(kind) {
      seek.value = ''; spotted = -1; view = 'all';
      go('species'); hang();
      kinds[kind].node.scrollIntoView({ block: 'center', behavior: 'smooth' });
      glow(kind);
    },
  };
}
