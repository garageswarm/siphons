// What the bar at the foot of the window says and offers on Ink.
import { coins, dollars, part, short } from '../lib/amounts.js';
import { num, plural } from '../lib/dom.js';
import { NEEDS } from '../model/pots.js';
import { KINDS } from '../model/species.js';
import { collecting } from './collect.js';
import { converting } from './convert.js';

const LEAST = .005; // of a coin that is worth a word

/** Resolves to { title, text, acts, aside, echoes, counts }. acts: see js/ui/act.js. echoes: the first page offers the same right
    now. hookit(label): the way to the coin on Hookit. */
export function guide(state, { deeds, hookit, connect, leave, share }) {
  const { numbers, log, account, wallet, change, rising, late, overdue, toll, back, others, fromPots, dollars: price } = state;
  if (!account) return { title: 'Got SIPHON?', text: 'Connect the wallet you bought with, and convert your coins into creatures. One coin, one creature, and back whenever you like.', echoes: true, acts: [hookit('Buy on Hookit'), { label: 'Connect a wallet', does: connect, main: true }] };

  const get = main => ({ ...hookit(numbers.length ? 'Trade on Hookit' : 'Buy on Hookit'), main });
  const aside = [numbers.length > 0 && { label: 'Share', does: share }, { label: 'Disconnect ' + short(account), does: leave }].filter(Boolean);
  if (!wallet) return { title: 'Your collection', text: 'Looking into your wallet.', aside, acts: [get(true)] };
  const waits = wallet.waiting > 0 && { ...collecting(state, deeds), main: false, twice: true }; // it is the main thing at the top
  if (rising) return {
    title: plural(rising, 'creature') + ' on the way up', aside,
    text: overdue ? 'Pyth has not answered for more than an hour. The answer can still come, or you can bring it. Calling the dive off costs ' + Math.round(toll * 100) + '% of a coin for each, like throwing back.' : late ? 'Pyth is taking longer than usual. Anybody can bring the number it has published, so you can, too.' : 'Who they are is being drawn right now.',
    acts: [overdue && { label: 'Call it off', does: deeds.callOff }, late && { label: 'Bring them up', does: deeds.help, main: true }, get(!late)],
  };

  // Coins that are no creature yet: from Hookit, or left over here.
  const over = change + wallet.loose, whole = Math.floor(over);
  const up = whole > 0 && converting(whole, deeds), asleep = whole === 1 ? 'One of your coins is not a creature yet.' : num(whole) + ' of your coins are not creatures yet.';
  if (!numbers.length) return {
    title: whole ? num(whole) + (whole === 1 ? ' coin' : ' coins') + ' to convert' : over >= LEAST ? part(over) + ' of a coin' : 'Your collection is empty',
    text: whole ? 'Each of them becomes a creature, any of the 151.' : over >= LEAST ? 'Another ' + part(1 - over) + ' make a creature.' : 'Buy any amount on Hookit with this same wallet. Every whole coin becomes a creature.',
    aside, acts: [waits, change >= LEAST && { label: 'Take it out', does: () => deeds.takeOut([]) }, get(!whole), up],
  };

  const next = NEEDS.find(need => log.size < need), dives = others > 0 && !!next;
  return {
    title: log.size === KINDS ? 'All ' + KINDS + ' species' : log.size + ' of ' + KINDS + ' species', counts: true,
    text: [
      whole ? asleep : fromPots ? 'The pots pay you about ' + coins(fromPots) + ' HKT a day, ' + dollars(fromPots * price) + '.' : '',
      next && (next - log.size) + ' more for the ' + (next === NEEDS[0] ? 'first deep' : 'next') + ' pot.',
    ].filter(Boolean).join(' '),
    aside,
    acts: [waits, get(!whole && !dives), up || dives && { label: 'Throw ' + (back.length === 1 ? 'a double' : back.length + ' doubles') + ' back', does: () => deeds.reroll(back), main: true }],
  };
}
