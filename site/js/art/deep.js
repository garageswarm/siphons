// The water as a diver sees it, at any place on the way down: light and bubbles near the surface, flakes and a lamp further
// down, and now and then somebody large, a shape in the gloom. Places on the way are steps, see js/model/depth.js. How one
// gets there is in descent.js.
import { faceOf } from '../../art/faces.js';
import { stream } from '../lib/random.js';
import { SPECIES } from '../model/species.js';
import { pictured } from './scene.js';
import { tone } from './shades.js';

export const STRETCH = 3000; // pixels of water in one step
const SPECKS = 54; // bubbles and flakes
const VIEW = .3; // steps from the middle of the picture to its edge
// Somebody large passes by twice in each water: who, at which step, where across, how large and how far away, in parts of the
// picture.
const PASSING = [
  ['Octo', .2, .08, .5, .5], ['Dolphin', .64, .9, .46, .62], ['Great White', 1.24, .06, .62, .55], ['Vampire Squid', 1.7, .93, .42, .7], ['Sperm Whale', 2.2, .9, .7, .45], ['Phantom Jelly', 2.68, .06, .56, .6],
  ['Colossal Squid', 3.22, .92, .6, .55], ['Megalodon', 3.7, .07, .66, .5], ['Ghost Whale', 4.2, .92, .66, .5], ['Leviathan', 4.66, .04, .7, .5],
];
const RAYS = [[-.12, .16], [.2, .1], [.46, .2], [.82, .12]]; // light from above: where each ray starts and how wide it is, in parts of the width

/** The light from above goes with the depth, see shades.js. */
export const shade = (step, name) => tone(step < .5 ? step * 2 : step + .5, name);
const grain = (line, i) => { const v = Math.sin(line * 78.233 + i * 12.9898) * 43758.5453; return v - Math.floor(v); };

/** All of PASSING as shapes without a face. */
export const shapes = () => Promise.all(PASSING.map(async ([name, step, x, size, far]) => {
  const canvas = Object.assign(document.createElement('canvas'), { width: 320, height: 320 }), pen = canvas.getContext('2d'), deep = step > 3;
  pen.drawImage(await pictured(faceOf(SPECIES.findIndex(species => species.name === name))), 0, 0, 320, 320);
  pen.globalCompositeOperation = 'source-in';
  pen.fillStyle = deep ? shade(step, 'line') : shade(step + 1.2, 'ground');
  pen.fillRect(0, 0, 320, 320);
  return { canvas, step, x, size, far, strong: deep ? .24 : .5 };
}));

export function createDeep() {
  const chance = stream(151), specks = Array.from({ length: SPECKS }, (_, i) => ({ x: chance(), y: chance(), size: 2 + chance() ** 2 * 11, near: .6 + chance() * .9, bubble: (i + .5) / SPECKS }));

  function drawRays(pen, { width, height, at, now }) {
    const strength = Math.max(0, 1 - at / .9);
    if (!strength) return;
    for (const [i, [x, broad]] of RAYS.entries()) {
      const sway = Math.sin(now / 2600 + i * 1.9), light = pen.createLinearGradient(0, 0, 0, height * .95);
      light.addColorStop(0, `rgba(182, 255, 221, ${.17 * strength * (.75 + .25 * sway)})`); light.addColorStop(1, 'rgba(182, 255, 221, 0)');
      pen.fillStyle = light;
      pen.beginPath(); pen.moveTo(x * width, 0); pen.lineTo((x + broad) * width, 0); pen.lineTo((x + broad * 2.1 + .1 + sway * .03) * width, height); pen.lineTo((x + .06 + sway * .03) * width, height); pen.fill();
    }
  }
  /** The lamp that somebody carries down there. Whoever comes up comes into its light. */
  function drawLamp(pen, { width, height, at, now }) {
    const strength = Math.min(Math.max((at - .7) / 1.4, 0), 1) * (.9 + .1 * Math.sin(now / 700));
    if (!strength) return;
    const [x, y, reach] = [width / 2, height * .56, Math.min(width, height) * .52], light = pen.createRadialGradient(x, y, 0, x, y, reach);
    light.addColorStop(0, shade(at, 'glow')); light.addColorStop(1, shade(at, 'glow') + '00');
    pen.globalAlpha = .34 * strength; pen.fillStyle = light;
    pen.fillRect(x - reach, y - reach, 2 * reach, 2 * reach);
    pen.globalAlpha = 1;
  }
  /** The dots that the water is made of everywhere on the page. */
  function drawDots(pen, { width, height, at, flow }) {
    const spacing = Math.max(26, Math.min(width, height) / 17), line = spacing * .866, gone = flow * .55, first = Math.floor(gone / line) - 1;
    for (let i = first; (i - 1) * line - gone < height; i++) {
      const y = i * line - gone;
      pen.fillStyle = shade(at + (y / height - .5) * 2 * VIEW, 'cell');
      pen.beginPath();
      for (let k = -1, x; (x = k * spacing + (i & 1) * spacing / 2) < width + spacing; k++) { const size = spacing * (.06 + grain(i, k) * .36); pen.moveTo(x + size, y); pen.arc(x, y, size, 0, 2 * Math.PI); }
      pen.fill();
    }
  }
  function drawShapes(pen, { width, height, at, passing }) {
    for (const { canvas, step, size, x, far, strong } of passing) {
      const broad = size * Math.max(Math.min(width, height), width * .5), y = height * .5 + (step - at) * STRETCH * far;
      if (y < -broad || y > height + broad) continue;
      pen.globalAlpha = strong;
      pen.drawImage(canvas, x * width - broad / 2, y - broad / 2, broad, broad);
    }
    pen.globalAlpha = 1;
  }
  /** The faster it goes, the longer they get. */
  function drawSpecks(pen, { width, height, at, flow, speed }) {
    pen.strokeStyle = pen.fillStyle = shade(at, 'lamp'); pen.lineCap = 'round';
    for (const { x, y, size, near, bubble } of specks) {
      const span = height + 160, top = (((y * span - flow * near) % span) + span) % span - 80, long = Math.min(Math.abs(speed) * near * .024, height * .3);
      pen.globalAlpha = .16 + .3 * (near - .6);
      if (long > 14) { pen.lineWidth = Math.max(size * .24, 1); pen.beginPath(); pen.moveTo(x * width, top); pen.lineTo(x * width, top + long); pen.stroke(); }
      else { pen.beginPath(); pen.arc(x * width, top, bubble > at / 3 ? size : size * .28, 0, 2 * Math.PI); if (bubble > at / 3) { pen.lineWidth = 1.6; pen.stroke(); } else pen.fill(); }
    }
    pen.globalAlpha = 1;
  }

  /** view: { width, height, at, flow, speed, now, passing }. at: the place on the way. flow: pixels of water that have
      streamed by. speed: how many of them in a second. now: ms on any clock. passing: from shapes(). */
  return function paint(pen, view) {
    const { width, height, at } = view, water = pen.createLinearGradient(0, 0, 0, height);
    for (let i = 0; i <= 4; i++) water.addColorStop(i / 4, shade(at + (i / 4 - .5) * 2 * VIEW, 'ground'));
    pen.fillStyle = water; pen.fillRect(0, 0, width, height);
    for (const draw of [drawDots, drawRays, drawLamp, drawShapes, drawSpecks]) draw(pen, view);
  };
}
