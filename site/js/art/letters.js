// Siphons Deep, the font in which the name of any of the 151 is the creature. It is Bagel Fat One and 151 drawings, made by
// type/make.py. It is large, so the page only loads it for whoever writes with it.
import { hold } from '../model/names.js';
import { blobOf, drawLogo, paintWater } from './scene.js';
import { FLOOR, TRENCH } from './shades.js';

const FACE = '"Siphons Deep"', LINE = 1.34; // how high a line is, in sizes. The creatures are higher than the letters
const RISE = .436; // from the middle of a line down to its baseline, in sizes
export const SIZE = { width: 1200, height: 675 }; // how X shows a picture in full
const ROOM = { width: 1040, height: 500, middle: 312 }; // where in it the words are
const LETTERS = { most: 230, least: 34 };

export const loaded = () => document.fonts.load('40px ' + FACE, 'kraken');
/** While somebody types, Chrome only looks at the letters that are new, and it takes all of them to make a name. With every
    change of this class it looks at the whole text again, see css/base.css. */
export const spell = field => field.classList.toggle('spelled');

/** The lines of a text at a size, broken between words. Whatever holds together stays together. */
function broken(pen, text, size) {
  pen.font = size + 'px ' + FACE;
  return hold(text).split('\n').flatMap(part => part.split(' ').reduce((lines, word) => {
    const longer = lines.at(-1) ? lines.at(-1) + ' ' + word : word;
    if (lines.at(-1) && pen.measureText(longer).width > ROOM.width) lines.push(word); else lines[lines.length - 1] = longer;
    return lines;
  }, ['']));
}
/** What somebody wrote, as large as it fits, in the light of the lamp. site: where one can write like this. Resolves to a picture. */
export async function pictureOf(text, { site }) {
  await Promise.all([loaded(), document.fonts.ready]);
  const canvas = Object.assign(document.createElement('canvas'), SIZE), pen = canvas.getContext('2d'), { width, height } = SIZE;
  paintWater(pen, { ...SIZE, from: FLOOR - 1, to: FLOOR });
  const light = pen.createRadialGradient(0, 0, 0, 0, 0, 1);
  light.addColorStop(0, TRENCH.glow + '8c'); light.addColorStop(1, TRENCH.glow + '00');
  pen.save(); pen.translate(width / 2, ROOM.middle); pen.scale(width * .56, height * .74); pen.fillStyle = light; pen.fillRect(-1, -1, 2, 2); pen.restore();

  let size = LETTERS.most, lines = broken(pen, text, size);
  while (size > LETTERS.least && (lines.length * size * LINE > ROOM.height || lines.some(line => pen.measureText(line).width > ROOM.width))) lines = broken(pen, text, size -= 2);
  pen.fillStyle = TRENCH.ink; pen.textAlign = 'center';
  lines.forEach((line, i) => pen.fillText(line, width / 2, ROOM.middle + ((i - (lines.length - 1) / 2) * LINE + RISE - .1) * size));

  drawLogo(pen, { x: 44, y: height - 78, high: 46, ink: TRENCH.ink, lamp: TRENCH.lamp });
  pen.font = '700 24px Figtree'; pen.textAlign = 'right'; pen.fillStyle = TRENCH.soft; pen.fillText(site, width - 44, height - 44);
  return blobOf(canvas);
}
