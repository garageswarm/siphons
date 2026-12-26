// Turns trait rows into pictures the page can show. Every picture is drawn once and then kept.
import { render } from '../../art/engine.js';
import { faceOf } from '../../art/faces.js';

const kept = new Map();
function address(row, cutout) {
  const key = cutout + Object.values(row).join();
  if (!kept.has(key)) kept.set(key, URL.createObjectURL(new Blob([render(row, { cutout, prefix: 's' })], { type: 'image/svg+xml' })));
  return kept.get(key);
}

/** The creature alone, on nothing. */
export const cutout = row => address(row, true);
/** The whole portrait with its backdrop. */
export const portrait = row => address(row, false);
/** The one that stands for its species. */
export const face = kind => cutout(faceOf(kind));

/** The whole portrait as a PNG, for somebody who wants to wear it. */
export async function pngOf(row, size = 1500) {
  const image = new Image(), canvas = Object.assign(document.createElement('canvas'), { width: size, height: size });
  image.src = portrait(row);
  await image.decode();
  canvas.getContext('2d').drawImage(image, 0, 0, size, size);
  return new Promise(done => canvas.toBlob(done, 'image/png'));
}

// ---- pictures that wait until they are near the screen

const told = new WeakMap(); // what each image does when it comes near or goes away
const near = new IntersectionObserver(entries => { for (const { isIntersecting, target } of entries) told.get(target)(isIntersecting); }, { rootMargin: '700px 0px' });

/** An image that is only drawn while it is near. show(source) changes it later on, source being a function that draws. */
export function lazy(source, className = '') {
  const image = new Image();
  image.className = className; image.alt = ''; image.decoding = 'async'; image.draggable = false;
  let wanted = source, close = false; // wanted: nothing once it is there
  const paint = () => { if (close && wanted) { image.src = wanted(); wanted = null; } };
  told.set(image, isClose => { close = isClose; paint(); });
  near.observe(image);
  return { image, show(next) { wanted = next; paint(); } };
}
