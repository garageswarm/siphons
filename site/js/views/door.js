// The corner at the top right: the way in with a wallet, to one's own collection, and what waits for one.
import { short } from '../lib/amounts.js';
import { refresh } from '../lib/dom.js';
import { act } from '../ui/act.js';

/** connect: see js/ui/connect.js. go(name): opens a page. collect(state): what to press for the HKT that waits, see
    js/ui/act.js, or null. */
export function createDoor(box, { connect, go, collect }) {
  const mine = () => go('collection'), enter = async () => { if (await connect()) mine(); };
  return {
    draw(state) {
      const { account } = state, waits = collect(state);
      // What waits comes first, so the address stays where it is when something does.
      refresh(box, waits && act(waits), act(account ? { label: short(account), title: 'Your collection', does: mine } : { label: 'Connect a wallet', title: 'The page only reads its address. There is nothing to sign.', does: enter }));
    },
  };
}
