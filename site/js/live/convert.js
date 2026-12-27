// What the page for converting says and offers on Ink, both ways.
import { coins, dollars, part } from '../lib/amounts.js';
import { num, plural } from '../lib/dom.js';
import { AT_ONCE } from './index.js';

/** For somebody whose coins are not in the wallet that is connected. */
export const ELSEWHERE = 'Bought some, and they are not here? Then this is another wallet than the one you bought with. If you signed in at Hookit with an email, a phone or a social account, your coins are in a wallet inside Hookit, which no other page can reach. Send them to a wallet of your own, and convert them with that one.';

/** How many whole coins a visitor has that are not creatures yet. */
export const wholeCoins = ({ wallet, change }) => wallet ? Math.floor(change + wallet.loose) : 0;
/** Turns them into creatures. */
export const converting = (whole, deeds) => ({ label: 'Convert ' + (whole > AT_ONCE ? AT_ONCE + ' of ' + num(whole) + ' coins' : plural(whole, 'coin')), does: deeds.bringUp, main: true });

const FULL = 1000; // HKT in the pots that are worth a word

/** What only creatures get a share of. */
function onlyCreatures({ pots, dollars: price }) {
  const all = pots.reduce((sum, { inside }) => sum + inside, 0);
  return all >= FULL && coins(all) + ' HKT are in the pots right now, ' + dollars(all * price) + '. Only creatures get a share.';
}

/** hookit(label): the way to the coin on Hookit. pick: opens the collection, where one picks who goes back. */
export function ways(state, { deeds, connect, hookit, pick }) {
  const { account, wallet, change, numbers, rising, toll } = state, whole = wholeCoins(state), burned = Math.round(toll * 100) + '%';
  return [{
    title: 'Coins into creatures', fee: '0% fee', cost: 'Only gas and the draw, together a few cents.',
    has: account && (!wallet ? 'Looking into your wallet' : rising ? plural(rising, 'creature') + ' on the way up' : 'You have ' + part(change + wallet.loose) + ' SIPHON'),
    text: 'Every whole coin becomes a creature, drawn at random from all 151 species. It earns what a coin earns, and a share of the pots on top. HKT that your coins have earned already stays yours.', gain: onlyCreatures(state),
    acts: !account ? [{ label: 'Connect the wallet you bought with', does: connect, main: true }, hookit('Buy on Hookit')] : whole ? [converting(whole, deeds)] : [{ ...hookit('Buy on Hookit'), main: true }],
    note: account && wallet && !whole && !numbers.length ? ELSEWHERE : (whole > AT_ONCE ? 'At most ' + AT_ONCE + ' go at a time, and after the first time your wallet only asks once. ' : '') + 'Your wallet asks twice: first it lets your coins in, then it converts them. It shows coins going out and nothing coming in. That is not a sale, because the creatures arrive about three seconds later.',
  }, {
    title: 'Creatures into coins', fee: burned + ' fee', cost: 'Burned for good, nobody gets it. One creature gives ' + part(1 - toll) + ' SIPHON.',
    has: account && wallet && 'You have ' + plural(numbers.length, 'creature'),
    text: 'The coins come into your wallet, to sell on Hookit or to convert again.',
    acts: numbers.length ? [{ label: 'Pick who goes back', does: pick, main: !whole }] : [],
    note: 'You pick them one by one, and nothing happens to the others. It burns a little so that nobody can flip for free until a rare one comes up. A creature can also be sold as it is, on OpenSea.',
  }];
}
