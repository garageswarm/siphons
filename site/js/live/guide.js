// What the bar at the foot of the window says and offers on Ink.
import { coins, dollars, part, short } from '../lib/amounts.js';
import { plural } from '../lib/dom.js';
import { NEEDS } from '../model/pots.js';
import { KINDS } from '../model/species.js';

/** Resolves to { title, text, acts, aside, echoes, counts }. An act is { label, does, main, off }. echoes: the first page offers the same
    right now. */
export function guide({ numbers, log, account, wallet, change, rising, late, overdue, toll, back, others, fromPots, dollars: price }, { deeds, till, leave, share }) {
  const get = main => ({ label: numbers.length ? 'Get more' : 'Bring one up', does: till, main });
  if (!account) return { title: 'How deep are you?', text: 'One coin brings up one creature, any of the 151.', echoes: true, acts: [get(true)] };

  const aside = [numbers.length > 0 && { label: 'Show it around', does: share }, { label: 'Leave ' + short(account), does: leave }].filter(Boolean);
  if (!wallet) return { title: 'Your log', text: 'Looking into your wallet.', aside, acts: [get(true)] };
  const waits = wallet.waiting > 0 && { label: 'Collect ' + coins(wallet.waiting) + ' HKT', does: deeds.collect };
  if (rising) return {
    title: plural(rising, 'creature') + ' on the way up', aside,
    text: overdue ? 'Pyth has not answered for more than an hour. The answer can still come, or you can bring it. Calling the dive off costs ' + Math.round(toll * 100) + '% of a coin for each, like throwing back.' : late ? 'Pyth is taking longer than usual. Anybody can bring the number it has published, so you can, too.' : 'Who they are is being drawn right now.',
    acts: [overdue && { label: 'Call it off', does: deeds.callOff }, late && { label: 'Bring them up', does: deeds.help, main: true }, get(!late)],
  };

  // Coins that are no creature yet: bought on Hookit, or left over here.
  const over = change + wallet.loose, whole = Math.floor(over);
  const up = whole > 0 && { label: 'Bring up ' + whole, does: deeds.bringUp, main: true }, asleep = whole === 1 ? 'One of your coins is not a creature yet.' : whole + ' of your coins are not creatures yet.';
  if (!numbers.length) return { title: whole ? plural(whole, 'coin') + ' without a creature' : over ? part(over) + ' of a coin' : 'Your log is empty', text: whole ? 'Each of them can bring one up, any of the 151.' : over ? 'Another ' + part(1 - over) + ' bring a creature up.' : 'One coin brings up one creature, any of the 151.', aside, acts: [waits, get(!whole), up] };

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
