// Opens the world on Ink, and says what a visitor can do in it and where that is offered. Coins trade on Hookit and creatures
// on OpenSea. This page takes no money for anything, so nobody has a reason to give it any.
import { short } from '../lib/amounts.js';
import { $ } from '../lib/dom.js';
import { createDeeds } from '../deeds.js';
import { coinUrl } from '../ink/network.js';
import { createAsk } from '../ui/ask.js';
import { createConnect } from '../ui/connect.js';
import { createBoard } from '../views/board.js';
import { createFacts } from '../views/facts.js';
import { createLatest } from '../views/latest.js';
import { createLog } from '../views/log.js';
import { createReveal } from '../views/reveal.js';
import { createShare } from '../views/share.js';
import { liveDeeds } from './deeds.js';
import { guide } from './guide.js';
import { createLive } from './index.js';

/** go(name): opens a page. pick(number): shows a creature up close. show: see js/ui/show.js. */
export async function openLive({ ink, coin, siphons, table, sea, show, toast, go, pick }) {
  await ink.wallet.resume();
  const hookit = label => ({ label, href: coinUrl(coin.token) }), more = hookit('Get more on Hookit');
  const world = await createLive({ ink, coin, siphons, table, say: toast }), deeds = createDeeds({ world, sea, toast, reveal: (dive, before) => reveal.play(dive, before) });
  Object.assign(deeds, liveDeeds({ world, deeds, toast, sell: hookit('Sell on Hookit') }));
  const share = createShare({ world, table, show }), reveal = createReveal($('#reveal'), { world, table, deeds, share, get: more, toast });
  const connect = createConnect({ ...ink, ask: createAsk($('#ask')), toast }), onOpenSea = (number, label = 'On OpenSea') => ({ label, href: world.itemUrl(number) }), log = createLog($('#log'), { top: $('#try') });
  return {
    world, deeds, share,
    start: () => [hookit('Buy on Hookit'), { label: 'Meet all 151', href: '#species' }],
    door: ({ account }) => account ? { label: short(account), title: 'Your collection', does: () => go('collection') } : { label: 'Connect a wallet', does: connect },
    none({ account, wallet, rising, change }) {
      if (!account) return { text: 'Connect your wallet, and everybody you hold shows up here. The page only reads its address, so there is nothing to sign.', act: { label: 'Connect a wallet', does: connect } };
      if (!wallet || rising) return { text: rising ? 'They are on the way up.' : 'Looking into your wallet.' };
      const whole = Math.floor(change + wallet.loose);
      return whole ? { text: (whole === 1 ? 'One of your coins is' : whole + ' of your coins are') + (whole === 1 ? ' not a creature yet.' : ' not creatures yet.') + ' Every whole one brings one up, any of the 151.', act: { label: 'Bring up ' + whole, does: deeds.bringUp } }
        : { text: 'Nobody is here yet. Buy any amount on Hookit with this same wallet, and every whole coin brings up a creature.', act: hookit('Buy on Hookit') };
    },
    more: {
      missing(kind) { const href = world.marketUrl(kind); return [{ label: 'Look for one on OpenSea', href, off: !href }]; },
      own: number => [{ label: 'Take its coin out', does: () => deeds.takeOut([number]) }, onOpenSea(number, 'Sell on OpenSea')],
      any: number => world.look().water.held[number] ? [onOpenSea(number)] : [],
    },
    underPots: () => 'Half of what is in the first pot comes out within a day, and half of a deep one within ten days.',
    views: [
      createLatest($('#latest'), $('#latest-list'), { table, onPick: pick }), createBoard($('#board'), $('#board-list'), $('#board-note'), { world }), createFacts({ list: $('#facts'), links: $('#links'), proof: $('#proof') }, { world, toast }),
      { draw: state => log.draw(state, guide(state, { deeds, share, connect, hookit, leave: ink.wallet.leave })) },
    ],
  };
}
