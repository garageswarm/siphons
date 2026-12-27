// The HKT that waits for the visitor. It is offered wherever somebody may look for it: at the top of every page, in the
// collection, with the pots, and in the bar at the foot.
import { coins, dollars } from '../lib/amounts.js';

/** What to press for it, see js/ui/act.js, or null while nothing waits. */
export const collecting = ({ wallet, busy }, deeds) => wallet?.waiting > 0 ? { label: 'Collect ' + coins(wallet.waiting) + ' HKT', does: deeds.collect, main: true, off: busy } : null;

/** The same with more words around it, see js/views/yours.js. */
export function yours(state, { deeds, connect }) {
  const { account, wallet, fromPots, dollars: price } = state, first = collecting(state, deeds);
  if (!account) return { text: 'Connect your wallet to see how much HKT waits for you.', act: { label: 'Connect a wallet', does: connect, main: true } };
  if (!wallet) return { text: 'Looking into your wallet.' };
  if (!first) return { text: 'Nothing to collect right now.' + (fromPots ? ' Your creatures earn about ' + coins(fromPots) + ' HKT a day.' : '') };
  return { amount: coins(wallet.waiting) + ' HKT', text: 'to collect, about ' + dollars(wallet.waiting * price), act: { ...first, label: 'Collect' } };
}
