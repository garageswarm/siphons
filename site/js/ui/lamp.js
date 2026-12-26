// A diver's lamp. Where it is dark one only sees who is close to its light. It follows the pointer, or a finger that moves over
// the dark, or whoever the keyboard is at. When nobody leads it for a while it goes its own way. On a wall of many small pictures
// it is a lens as well: whoever is in the light gets larger, and the others make room.
import { TRENCH } from '../art/shades.js';
import { calm, el } from '../lib/dom.js';

const REACH = { least: 190, most: 390, part: .27 }; // how far it shines: pixels, and in parts of the width of the window
const FOLLOWS = 80, WANDERS = 800; // ms: how closely it stays behind the pointer, and behind the place where it is going by itself
const ROUND = 38000, PATIENCE = 2600; // ms: for its whole way around, and how long the pointer has to rest before it leaves
const SPREADS = 2.8; // how wide the glow in the water is, in reaches
const GRAIN = 768; // pixels of the picture of the dark, which is stretched over the whole window
const EASE = 14; // steps from the light to the dark
const LENS = 330; // pixels from the middle of the lens to its rim
const POINTS = matchMedia('(hover: hover) and (pointer: fine)'); // whether there is a pointer that can rest on somebody

const rgba = (hex, alpha) => `rgba(${[1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)).join(', ')}, ${alpha})`;

export function createLamp() {
  const light = el('div', { class: 'lamplight', 'aria-hidden': 'true' }), dark = el('canvas', { class: 'darkness', 'aria-hidden': 'true', width: GRAIN, height: GRAIN });
  const near = new Set(); // whoever is on the screen right now
  let at = [innerWidth / 2, innerHeight / 2], pointer = null, moved = 0, way = null, patience = PATIENCE, lens = 0, along = 0, places = null, closest = null, running = 0, last = 0;
  document.body.prepend(light); document.body.append(dark);

  const reach = () => Math.min(Math.max(innerWidth * REACH.part, REACH.least), REACH.most);
  /** The dark has a hole where the light is. It is so large that it covers the window wherever the lamp goes. */
  function cut() {
    const span = 2 * Math.max(innerWidth, innerHeight) + 80, pen = dark.getContext('2d'), middle = GRAIN / 2, shade = pen.createRadialGradient(middle, middle, 0, middle, middle, GRAIN * reach() / span);
    for (let i = 0; i <= EASE; i++) { const t = i / EASE; shade.addColorStop(t, rgba(TRENCH.ground, t * t * (3 - 2 * t))); }
    pen.clearRect(0, 0, GRAIN, GRAIN); pen.fillStyle = shade; pen.fillRect(0, 0, GRAIN, GRAIN);
    for (const [node, size] of [[dark, span], [light, SPREADS * reach()]]) { node.style.width = node.style.height = size + 'px'; node.style.margin = -size / 2 + 'px'; }
  }

  /** Where everybody is without the lens. */
  function survey() {
    for (const node of near) if (node.style.zIndex) flatten(node);
    return [...near].map(node => { const { left, top, width, height } = node.getBoundingClientRect(); return { node, x: left + width / 2, y: top + height / 2, wide: width }; });
  }
  /** What is in the middle of the lens gets the largest, and what is around it moves out of the way. Between the middle and the
      rim it is a little tighter for that, and at the rim everything is as it was. */
  function bend({ node, x, y }) {
    const across = x - at[0], down = y - at[1], part = Math.hypot(across, down) / LENS;
    if (part >= 1) { if (node.style.zIndex) flatten(node); return; }
    const grows = lens * (1 - part) ** 2, tighter = 2 * lens * part * (1 - part);
    node.style.translate = (across * grows).toFixed(1) + 'px ' + (down * grows).toFixed(1) + 'px';
    node.style.setProperty('--swells', Math.sqrt((1 + grows) * (1 + grows - tighter)).toFixed(3)); node.style.zIndex = 1 + Math.round(20 * (1 - part));
  }
  const flatten = ({ style }) => { style.translate = style.zIndex = ''; style.removeProperty('--swells'); };

  /** Whoever is in the light gets the class lit, and the one closest to its middle the class closest. */
  function shine() {
    light.style.translate = dark.style.translate = at[0].toFixed(1) + 'px ' + at[1].toFixed(1) + 'px';
    places ||= survey();
    const far = reach(); let nearest = null, least = Infinity;
    for (const place of places) {
      const { node, x, y, wide } = place, away = Math.hypot(x - at[0], y - at[1]) - wide * .3, lit = away < far * .62;
      node.classList.toggle('lit', lit);
      if (lens) bend(place);
      if (lit && away < least) { least = away; nearest = node; }
    }
    if (nearest !== closest) { closest?.classList.remove('closest'); nearest?.classList.add('closest'); closest = nearest; }
  }

  /** Where it wants to be, and how quickly it gets there. */
  function goal(now, passed) {
    const wanders = way && !calm.matches;
    if (pointer && !(wanders && now - moved > patience)) return [pointer, FOLLOWS];
    if (wanders) { along += passed / ROUND; return [way(along), WANDERS]; }
    return [way ? way(0) : [innerWidth / 2, innerHeight * .46], WANDERS / 4];
  }
  function frame(now) {
    const passed = Math.min(now - (last || now), 60), [to, pace] = goal(now, passed), part = calm.matches ? 1 : 1 - Math.exp(-passed / pace);
    last = now;
    at = at.map((v, i) => v + (to[i] - v) * part);
    shine();
    const there = Math.hypot(to[0] - at[0], to[1] - at[1]) < .4;
    running = there && !(way && !calm.matches) ? 0 : requestAnimationFrame(frame);
    if (!running) last = 0;
  }
  const go = () => { running ||= requestAnimationFrame(frame); };
  /** It starts on its own way where that is closest to the light. */
  function pickUp() { let best = Infinity; for (let i = 0; i < 48; i++) { const t = i / 48, [x, y] = way(t), away = Math.hypot(x - at[0], y - at[1]); if (away < best) { best = away; along = t; } } }

  const lead = to => { pointer = to; moved = performance.now(); go(); };
  const leave = () => { pointer = null; if (way) pickUp(); go(); };
  addEventListener('pointermove', ({ clientX, clientY }) => lead([clientX, clientY]), { passive: true });
  document.documentElement.addEventListener('pointerleave', leave);
  for (const type of ['pointerup', 'pointercancel']) addEventListener(type, ({ pointerType }) => { if (pointerType === 'touch') leave(); });
  document.addEventListener('focusin', ({ target }) => { if (!near.has(target) || !target.matches(':focus-visible')) return; const { left, top, width, height } = target.getBoundingClientRect(); lead([left + width / 2, top + height / 2]); });
  addEventListener('scroll', () => { places = null; go(); }, { passive: true });
  addEventListener('resize', () => { places = null; cut(); go(); });
  const seen = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) { target.classList.toggle('awake', isIntersecting); if (isIntersecting) near.add(target); else { near.delete(target); target.classList.remove('lit', 'closest'); flatten(target); } }
    places = null; go();
  }, { rootMargin: '40px' });
  cut();

  return {
    /** These get the classes, and awake while they are on the screen. */
    watch(nodes) { for (const node of nodes) seen.observe(node); },
    /** How much larger whoever is in the middle of it gets, 1 being twice as large. */
    swell(much) {
      lens = POINTS.matches && !calm.matches ? much : 0;
      if (!lens) for (const node of near) flatten(node);
      places = null; go();
    },
    /** Something has moved on the page. */
    look() { places = null; go(); },
    /** dark: how dark it is outside of the light, from 0 to 1. way(part): where it goes when nobody leads it, for each part of
        the way around, in pixels of the window. Without one it stays in the middle. stays: a pointer that rests keeps it. swells:
        see swell. */
    set({ dark: deep, way: next = null, stays = false, swells = 0 }) {
      dark.style.opacity = deep;
      way = next; patience = stays ? Infinity : PATIENCE;
      this.swell(swells);
      if (light.classList.contains('on')) { if (way) pickUp(); } else { light.classList.add('on'); if (way) at = way(0); }
      places = null; go();
    },
  };
}
