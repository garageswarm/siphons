// What the address of the page says. #pots is a page or something on one. And #7777 is number 7,777, so everybody can send
// theirs around.
import { SIZE } from './model/species.js';

let under = ''; // the page that whoever is up close lies on
const numberIn = hash => { const number = /^#\d{1,5}$/.test(hash) ? Number(hash.slice(1)) : 0; return number <= SIZE ? number : 0; };
/** Some places that show a page inside of theirs do not let it touch the address. */
const write = (how, hash) => { try { history[how](null, '', location.pathname + location.search + hash); } catch { /* then it stays */ } };

export function goTo(name) { under = name && '#' + name; if (location.hash !== under) write('pushState', under); }
/** show(name) is called for the page that the address names, now and whenever it changes. */
export function followPages(show) {
  const go = () => { if (numberIn(location.hash)) return; under = location.hash; show(under.slice(1)); };
  addEventListener('popstate', go);
  if (numberIn(location.hash)) show(''); else go();
}

export const linkTo = number => location.origin + location.pathname + '#' + number;
export const pointAt = number => write('replaceState', '#' + number);
export const pointAway = () => { if (numberIn(location.hash)) write('replaceState', under); };
/** open(number) is called for the creature that the address names, now and whenever it changes. */
export function follow(open) {
  const go = () => { const number = numberIn(location.hash); if (number) open(number); };
  addEventListener('hashchange', go);
  go();
}
