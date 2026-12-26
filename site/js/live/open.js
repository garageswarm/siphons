// Opens the world on Ink, and says what a visitor can do in it and where that is offered.
import { short } from '../lib/amounts.js';
import { $ } from '../lib/dom.js';
import { createDeeds } from '../deeds.js';
import { createAsk } from '../ui/ask.js';
import { createConnect } from '../ui/connect.js';
import { createFacts } from '../views/facts.js';
import { createTill } from '../views/till.js';
import { liveDeeds } from './deeds.js';
import { guide } from './guide.js';
import { createLive } from './index.js';

export async function openLive({ ink, coin, siphons, table, sea, toast, share, reveal }) {
  await ink.wallet.resume();
  const world = await createLive({ ink, coin, siphons, table, say: toast }), deeds = createDeeds({ world, sea, toast, reveal });
  Object.assign(deeds, liveDeeds({ world, deeds, toast }));
  const connect = createConnect({ ...ink, ask: createAsk($('#ask')), toast }), till = createTill($('#till'), { world, table, deeds, connect });
  return {
    world, deeds,
    start: till.buy,
    door: ({ account }) => account ? { text: short(account), title: 'The wallet that is connected' } : { label: 'Connect a wallet', does: connect },
    guide: state => guide(state, { deeds, share, till: till.buy, leave: ink.wallet.leave }),
    more: {
      missing(kind) { const href = world.marketUrl(kind); return [{ label: 'Look for one on OpenSea', href, off: !href }]; },
      own: number => [{ label: 'Sell its coin', does: () => till.sell([number]) }, { label: 'On OpenSea', href: world.itemUrl(number) }],
      any: number => world.look().water.held[number] ? [{ label: 'On OpenSea', href: world.itemUrl(number) }] : [],
      get: { label: 'Get more', does: till.buy },
    },
    underPots: () => 'Half of what is in the first pot comes out within a day, and half of a deep one within ten days.',
    views: [till, createFacts({ list: $('#facts'), links: $('#links'), proof: $('#proof') }, { world, toast })],
  };
}
