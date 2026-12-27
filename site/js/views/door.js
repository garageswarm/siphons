// The corner at the top right: the way in with a wallet, and to one's own collection.
import { short } from '../lib/amounts.js';
import { refresh } from '../lib/dom.js';
import { act } from '../ui/act.js';

/** connect: see js/ui/connect.js. go(name): opens a page. */
export function createDoor(box, { connect, go }) {
  const mine = () => go('collection'), enter = async () => { if (await connect()) mine(); };
  return {
    draw({ account }) {
      refresh(box, act(account ? { label: short(account), title: 'Your collection', does: mine } : { label: 'Connect a wallet', title: 'The page only reads its address. There is nothing to sign.', does: enter }));
    },
  };
}
