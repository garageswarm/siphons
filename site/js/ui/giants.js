// Now and then somebody very large swims through the light, far behind everything else. Only a shape.
import { cutout } from '../art/pictures.js';
import { faceOf } from '../../art/faces.js';
import { calm, el } from '../lib/dom.js';
import { SPECIES } from '../model/species.js';

const WHO = ['Leviathan', 'Kraken', 'Ghost Whale', 'Megalodon', 'Sperm Whale', 'Whale Shark'];
const FIRST = 5000, EVERY = [9000, 24000], CROSSING = [24000, 38000]; // ms: until the first one, between two of them, and for the way across
const between = ([least, most]) => least + Math.random() * (most - least);

export function createGiants() {
  const image = el('img', { class: 'giant', alt: '', 'aria-hidden': 'true' });
  document.body.prepend(image);

  function pass() {
    if (calm.matches || document.hidden) { next(); return; }
    const name = WHO[Math.floor(Math.random() * WHO.length)], size = Math.min(innerWidth * .9, innerHeight * (.7 + Math.random() * .4)), right = Math.random() < .5, y = Math.random() * innerHeight * .6 - size * .15;
    image.src = cutout(faceOf(SPECIES.findIndex(species => species.name === name)));
    image.style.width = image.style.height = size + 'px';
    const [from, to] = [-size - 60, innerWidth + 60], [a, b] = right ? [from, to] : [to, from];
    image.animate([{ translate: a + 'px ' + y + 'px' }, { translate: b + 'px ' + (y + (Math.random() - .5) * 220) + 'px' }], { duration: between(CROSSING), easing: 'linear', fill: 'both' }).finished.then(next, next);
  }
  const next = () => setTimeout(pass, between(EVERY));
  setTimeout(pass, FIRST);
}
