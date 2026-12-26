// The picture somebody shows around: how deep they are, and the rarest creatures they hold.
import { num } from '../lib/dom.js';
import { NEEDS } from '../model/pots.js';
import { KINDS, SPECIES } from '../model/species.js';
import { blobOf, drawLogo, paintWater, pictured } from './scene.js';
import { FLOOR, tone } from './shades.js';

export const SIZE = { width: 1200, height: 675 }; // how X shows a picture in full
const LEFT = 64;
// Where they stand: the middle and the width of each, the rarest one first. Whoever is further back is drawn first.
const PLACES = [[868, 322, 452], [1092, 138, 214], [1098, 516, 208], [664, 560, 188], [652, 128, 176], [884, 596, 150], [1130, 330, 126], [602, 338, 116]];

/** rows: what they hold, one of each species, the rarest first. species: how many different ones. line: what stands under
    that, like a place among all divers. site: where to go. Resolves to a picture. */
export async function posterOf({ rows, species, line, site }) {
  await document.fonts.ready;
  const canvas = Object.assign(document.createElement('canvas'), SIZE), pen = canvas.getContext('2d'), rarest = SPECIES.find(({ name }) => name === rows[0].species);
  const floor = Math.min(rarest.zone + 1.4, FLOOR), ink = tone(floor, 'ink'), soft = tone(floor, 'soft'), lamp = tone(floor, 'lamp');
  paintWater(pen, { ...SIZE, from: Math.max(floor - 2.2, 0), to: floor });

  const images = await Promise.all(rows.slice(0, PLACES.length).map(pictured));
  for (let i = images.length - 1; i >= 0; i--) { const [x, y, width] = PLACES[i]; pen.drawImage(images[i], x - width / 2, y - width / 2, width, width); }

  const write = (text, y, font, color) => { pen.font = font; pen.fillStyle = color; pen.fillText(text, LEFT, y); return pen.measureText(text).width; };
  const display = size => '400 ' + size + 'px "Bagel Fat One"', text = (size, weight = 600) => weight + ' ' + size + 'px Figtree';

  drawLogo(pen, { x: LEFT, y: 40, high: 64, ink, lamp });

  write(num(species), 318, display(218), lamp);
  write('of ' + KINDS + ' species from the deep', 372, text(34, 700), ink);
  write('Rarest: ' + rarest.name + ', one of ' + num(rarest.count), 426, text(27), ink);
  if (line) write(line, 464, text(27), soft);

  // The way down with the five pots on it.
  const top = 530, wide = 440, along = n => LEFT + 9 + (wide - 18) * Math.sqrt(n / KINDS);
  pen.lineCap = 'round'; pen.lineWidth = 10;
  for (const [to, color] of [[KINDS, tone(floor, 'line')], [species, lamp]]) { pen.strokeStyle = color; pen.beginPath(); pen.moveTo(along(0), top); pen.lineTo(along(to), top); pen.stroke(); }
  pen.textAlign = 'center';
  for (const need of NEEDS) {
    pen.beginPath(); pen.arc(along(need), top, 11, 0, 2 * Math.PI); pen.fillStyle = species >= need ? lamp : tone(floor, 'line'); pen.fill();
    pen.font = text(20, 700); pen.fillStyle = species >= need ? lamp : soft; pen.fillText(need, along(need), top + 40);
  }
  pen.textAlign = 'left';
  write(site, 630, text(26, 700), ink);
  return blobOf(canvas);
}
