// Where one writes with them: the name of any of the 151 is the creature. That is what the font does, see js/art/letters.js.
// What somebody wrote can become a picture.
import { el } from '../lib/dom.js';
import { SIZE, loaded, pictureOf, spell } from '../art/letters.js';
import { FRAMED } from '../lib/keep.js';
import { endsWith, hold } from '../model/names.js';
import { SITE } from '../ui/show.js';

const LINES = [
  'I asked for a clownfish and got a leviathan', 'My other car is a hammerhead', 'Never trust a mimic octopus', 'gm from the trench, said the kraken', 'An octo, two crabs and a great white walk into a bar',
  'Live like a sea otter, bite like a fangtooth', 'The angler left the light on for me', 'Two penguins, one blobfish, no plan', 'Somebody woke the megalodon',
];
const SIZES = { least: 17, most: .38 }; // of the letters: pixels, and in parts of the height of the room for them

/** paper: the box one writes in, text: the field in it, make: the button for a picture, other: the one for another line, font:
    the link to the file. show: see js/ui/show.js. water: see js/ui/water.js. */
export function createWrite({ paper, text, make, other, font }, { show, water, toast }) {
  // A copy of the words that nobody sees says how large they can be, and where on the page they are.
  const copy = el('span', { class: 'written-copy', 'aria-hidden': 'true' }), box = text.parentElement;
  box.append(copy);
  let line = 0;

  function fit() {
    const room = { width: box.clientWidth, height: paper.clientHeight * .9 };
    if (!room.width) return; // nobody sees it
    let low = SIZES.least, high = Math.max(room.height * SIZES.most, low);
    const fits = size => { box.style.fontSize = size + 'px'; return copy.offsetHeight <= room.height && copy.scrollWidth <= room.width; };
    if (!fits(high)) while (high - low > 1) { const size = (low + high) / 2; if (fits(size)) low = size; else high = size; } else low = high;
    box.style.fontSize = Math.floor(low) + 'px';
  }
  function put(words) { text.value = hold(words); copy.textContent = text.value + '\u200b'; fit(); }

  text.addEventListener('input', () => {
    const at = text.selectionStart, words = hold(text.value);
    if (words !== text.value) { text.value = words; text.setSelectionRange(at, at); }
    copy.textContent = words + '\u200b';
    spell(text); fit();
    // Whoever comes up right now makes a wave.
    const name = endsWith(words.slice(0, at));
    if (!name || /^[\p{L}\p{N}]/u.test(words.slice(at))) return;
    const where = document.createRange(); where.setStart(copy.firstChild, at - name.length); where.setEnd(copy.firstChild, at);
    const { left, top, width, height } = where.getBoundingClientRect();
    water.ripple([left + width / 2, top + height / 2]);
  });
  other.addEventListener('click', () => { line = (line + 1) % LINES.length; put(LINES[line]); const { left, top, width, height } = paper.getBoundingClientRect(); water.ripple([left + width / 2, top + height / 2]); });
  make.addEventListener('click', () => {
    const words = text.value.trim() || LINES[line];
    show({ heading: 'Show it around', name: 'siphons-says.png', alt: 'A picture that says: ' + words, words: 'Type the name of a sea creature and it comes up.', part: '#write', size: SIZE, make: () => pictureOf(words, { site: SITE }) });
  });
  if (FRAMED) font.addEventListener('click', event => { event.preventDefault(); toast('This is a preview. On the real page you can download it.'); });
  put(LINES[line]);
  new ResizeObserver(fit).observe(paper);
  return {
    /** Somebody opens the page, so the font is needed now. */
    enter() { loaded().then(fit); },
  };
}
