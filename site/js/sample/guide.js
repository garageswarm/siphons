// What the bar at the foot of the window says and offers in the made up world.
import { coins, dollars } from '../lib/amounts.js';
import { plural } from '../lib/dom.js';
import { NEEDS } from '../model/pots.js';
import { KINDS } from '../model/species.js';

export const HANDFUL = 20; // pretend creatures at a time

/** Resolves to { title, text, acts, aside, echoes, counts }. An act is { label, does, main }. echoes: the first page offers the same
    right now. */
export function guide({ logged, rising, day, log, back, others, fromPots, earned, dollars: price }, { world, deeds, share }) {
  const more = { label: 'Get ' + HANDFUL + ' more', does: () => deeds.take(HANDFUL) };
  if (!logged && !rising) return { title: 'Your log is empty', text: 'This is a preview. Take some pretend coins and see who comes up.', echoes: true, acts: [{ label: 'Bring up ' + HANDFUL, does: more.does, main: true }] };
  if (rising) return { title: plural(rising, 'creature') + ' on the way up', text: 'Who they are is being drawn right now.', acts: [] };

  const whole = log.size === KINDS, next = NEEDS.find(need => log.size < need);
  return {
    title: whole ? 'All ' + KINDS + ' species' : log.size + ' of ' + KINDS + ' species', counts: true,
    text: coins(fromPots) + ' HKT a day, about ' + dollars(fromPots * price) + (earned ? '. ' + coins(earned) + ' HKT so far.' : '.')
      + (others && next ? ' ' + plural(back.length, 'double') + '.' : next && !earned ? ' ' + (next - log.size) + ' more for the next pot.' : ''),
    aside: [{ label: 'Show it around', does: share }, { label: 'Start over', does: world.startOver }],
    acts: [
      { ...more, main: !others && !whole && !day },
      { label: 'A day later', does: deeds.day, main: !others && (!!day || whole) },
      others > 0 && !whole && { label: 'Throw ' + (back.length === 1 ? 'one' : back.length) + ' back', does: () => deeds.reroll(back), main: true },
    ],
  };
}
