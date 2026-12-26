// What every group picture is made of: the water at some depth, and creatures in it, on a canvas.
import { render } from '../../art/engine.js';
import { drawCells, layCells } from './cells.js';
import { MARK, NAME } from './logo.js';
import { FLOOR, tone } from './shades.js';

/** Fills a canvas with a stretch of water, from one depth to another, downward or across. */
export function paintWater(pen, { width, height, from = 0, to = FLOOR, across = false }) {
  const depth = part => from + (to - from) * part, water = pen.createLinearGradient(0, 0, across ? width : 0, across ? 0 : height);
  for (let i = 0; i <= 20; i++) water.addColorStop(i / 20, tone(depth(i / 20), 'ground'));
  pen.fillStyle = water;
  pen.fillRect(0, 0, width, height);
  const spacing = height * .036, cells = layCells(width, height, spacing);
  for (const cell of cells) cell.size = spacing * (.1 + cell.grain * .42);
  drawCells(pen, cells, cell => tone(depth(Math.round(40 * (across ? cell.x / width : cell.y / height)) / 40), 'cell'));
}

/** A creature alone, ready to be drawn onto a canvas. */
export async function pictured(row) {
  const image = new Image(), url = URL.createObjectURL(new Blob([render(row, { cutout: true, prefix: 's' })], { type: 'image/svg+xml' }));
  image.src = url;
  try { await image.decode(); } finally { URL.revokeObjectURL(url); }
  return image;
}

/** The mark, this high, and the name next to it, if ink says in what color. Returns how wide that is. */
export function drawLogo(pen, { x, y, high, lamp, ink, dot = lamp }) {
  const size = high / 72, type = size / 15, left = 69 * size;
  pen.save(); pen.translate(x, y); pen.scale(size, size);
  pen.fillStyle = lamp; pen.fill(new Path2D(MARK.arms)); pen.fill(new Path2D(MARK.bell), 'evenodd');
  pen.restore();
  if (!ink) return 64 * size;
  pen.save(); pen.translate(x + left, y + 60 * size); pen.scale(type, type);
  pen.fillStyle = ink; pen.fill(new Path2D(NAME.letters)); pen.fillStyle = dot; pen.fill(new Path2D(NAME.dot));
  pen.restore();
  return left + NAME.width * type;
}

export const blobOf = (canvas, type = 'image/png', quality) => new Promise(done => canvas.toBlob(done, type, quality));
