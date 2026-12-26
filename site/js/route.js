// What the address of the page says. #pots is a page or something on one. #7777 is number 7,777, and #0x… is what a wallet
// has caught, so everybody can send theirs around.
import { SIZE } from './model/species.js';

let under = ''; // the page that whoever is up close lies on
const numberIn = hash => { const number = /^#\d{1,5}$/.test(hash) ? Number(hash.slice(1)) : 0; return number <= SIZE ? number : 0; };
/** Some places that show a page inside of theirs do not let it touch the address. */
const write = (how, hash) => { try { history[how](null, '', location.pathname + location.search + hash); } catch { /* then it stays */ } };

export function goTo(name) { under = name && '#' + name; if (location.hash !== under) write('pushState', under); }
/** The wallet that a name in the address stands for, or ''. */
export const walletIn = name => /^0x[0-9a-f]{40}$/i.test(name) ? name.toLowerCase() : '';
/** show(name) is called for the page that the address names, now and whenever it changes. */
export function followPages(show) {
  const go = () => { if (numberIn(location.hash)) return; under = location.hash; show(under.slice(1)); };
  addEventListener('popstate', go);
  if (numberIn(location.hash)) show(''); else go();
}

/** To a creature by its number, or to a wallet. */
export const linkTo = name => location.origin + location.pathname + '#' + name;
export const pointAt = number => write('replaceState', '#' + number);
export const pointAway = () => { if (numberIn(location.hash)) write('replaceState', under); };
/** open(number) is called for the creature that the address names, now and whenever it changes. */
export function follow(open) {
  const go = () => { const number = numberIn(location.hash); if (number) open(number); };
  addEventListener('hashchange', go);
  go();
}
