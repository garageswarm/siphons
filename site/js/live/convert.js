// What the page for converting says and offers on Ink, both ways.
import { part } from '../lib/amounts.js';
import { plural } from '../lib/dom.js';
import { AT_ONCE } from './index.js';

/** How many whole coins a visitor has that are not creatures yet. */
export const wholeCoins = ({ wallet, change }) => wallet ? Math.floor(change + wallet.loose) : 0;
/** Turns them into creatures. */
export const converting = (whole, deeds) => ({ label: 'Convert ' + plural(Math.min(whole, AT_ONCE), 'coin'), does: deeds.bringUp, main: true });

/** hookit(label): the way to the coin on Hookit. pick: opens the collection, where one picks who goes back. */
export function ways(state, { deeds, connect, hookit, pick }) {
  const { account, wallet, change, numbers, rising, toll } = state, whole = wholeCoins(state), burned = Math.round(toll * 100) + '%';
  return [{
    title: 'Coins into creatures',
    has: account && (!wallet ? 'Looking into your wallet' : rising ? plural(rising, 'creature') + ' on the way up' : 'You have ' + part(change + wallet.loose) + ' SIPHON'),
    text: 'Every whole coin becomes a creature, drawn at random from all 151 species. Nothing is burned on this way.',
    acts: !account ? [{ label: 'Connect the wallet you bought with', does: connect, main: true }, hookit('Buy on Hookit')] : whole ? [converting(whole, deeds)] : [{ ...hookit('Buy on Hookit'), main: true }],
    note: (whole > AT_ONCE ? 'At most ' + AT_ONCE + ' go at a time. ' : '') + 'Your wallet asks twice: first it lets these coins in, then it converts them. It shows coins going out and nothing coming in. That is not a sale, because the creatures arrive about three seconds later.',
  }, {
    title: 'Creatures into coins',
    has: account && wallet && 'You have ' + plural(numbers.length, 'creature'),
    text: 'For each one ' + part(1 - toll) + ' SIPHON come back into your wallet, to sell on Hookit or to convert again. The other ' + burned + ' are burned.',
    acts: numbers.length ? [{ label: 'Pick who goes back', does: pick, main: !whole }] : [],
    note: 'You pick them one by one, and nothing happens to the others. It burns a little so that nobody can flip for free until a rare one comes up. A creature can also be sold as it is, on OpenSea.',
  }];
}
