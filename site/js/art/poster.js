// The picture somebody shows around: all 151 on one wall, whoever they have caught in full color and the others as shapes in the
// dark, and above them how many that are and who is the rarest.
import { num } from '../lib/dom.js';
import { inRows } from '../lib/rows.js';
import { KINDS, SPECIES } from '../model/species.js';
import { faceOf } from '../../art/faces.js';
import { blobOf, drawLogo, paintWater, pictured } from './scene.js';
import { TRENCH } from './shades.js';

export const SIZE = { width: 1080, height: 1350 }; // as high as X shows a picture without cutting it
const EDGE = 54;
const WALL = { x: EDGE, y: 372, width: SIZE.width - 2 * EDGE, height: 850, gap: 7, least: 40, most: 200, grows: 1.6 };
const STAR = { x: 862, y: 176, wide: 330 }; // the rarest one: its middle, and how wide it is
const SHAPE = '#272d4a'; // whoever is missing

const display = size => `400 ${size}px "Bagel Fat One"`, text = (size, weight = 600) => `${weight} ${size}px Figtree`;

/** looks: a trait row for every species that is there, by kind. lines: what stands below the number. site: where to go.
    Resolves to a picture. */
export async function posterOf({ looks, lines, site }) {
  await document.fonts.ready;
  const canvas = Object.assign(document.createElement('canvas'), SIZE), pen = canvas.getContext('2d'), side = document.createElement('canvas'), shade = side.getContext('2d');
  paintWater(pen, SIZE);
  const { places } = inRows({ count: KINDS, ...WALL }), rarest = Math.max(...looks.keys());

  // Behind the wall the water is calm.
  const calmer = pen.createLinearGradient(0, WALL.y - 90, 0, WALL.y + 60);
  calmer.addColorStop(0, TRENCH.ground + '00'); calmer.addColorStop(1, TRENCH.ground + 'c8');
  pen.fillStyle = calmer; pen.fillRect(0, WALL.y - 90, SIZE.width, SIZE.height);
  const glow = pen.createRadialGradient(STAR.x, STAR.y, 0, STAR.x, STAR.y, STAR.wide * 1.35);
  glow.addColorStop(0, TRENCH.glow + '9c'); glow.addColorStop(1, TRENCH.glow + '00');
  pen.fillStyle = glow; pen.fillRect(0, 0, SIZE.width, SIZE.height);

  const images = await Promise.all(SPECIES.map(({ i }) => pictured(looks.get(i) || faceOf(i))));
  images.forEach((image, kind) => {
    const { x, y, size } = places[kind], wide = Math.ceil(size);
    if (looks.has(kind)) { pen.drawImage(image, WALL.x + x, WALL.y + y, size, size); return; }
    side.width = side.height = wide;
    shade.drawImage(image, 0, 0, wide, wide);
    shade.globalCompositeOperation = 'source-in'; shade.fillStyle = SHAPE; shade.fillRect(0, 0, wide, wide);
    pen.drawImage(side, WALL.x + x, WALL.y + y, size, size);
  });
  pen.drawImage(images[rarest], STAR.x - STAR.wide / 2, STAR.y - STAR.wide / 2, STAR.wide, STAR.wide);

  const write = (words, x, y, font, color) => { pen.font = font; pen.fillStyle = color; pen.fillText(words, x, y); return pen.measureText(words).width; };
  const wide = write(num(looks.size), EDGE - 4, 208, display(190), TRENCH.lamp);
  write('of ' + KINDS, EDGE + wide + 14, 208, display(74), TRENCH.ink);
  lines.filter(Boolean).forEach((line, i) => write(line, EDGE, 262 + i * 40, text(28), i ? TRENCH.soft : TRENCH.ink));

  drawLogo(pen, { x: EDGE, y: SIZE.height - 94, high: 58, ink: TRENCH.ink, lamp: TRENCH.lamp });
  pen.textAlign = 'right';
  write(site, SIZE.width - EDGE, SIZE.height - 54, text(27, 700), TRENCH.ink);
  return blobOf(canvas);
}
