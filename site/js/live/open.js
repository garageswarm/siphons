// Opens the world on Ink, and says what a visitor can do in it and where that is offered. Coins trade on Hookit and creatures
// on OpenSea. This page takes no money for anything, so nobody has a reason to give it any.
import { $, num } from '../lib/dom.js';
import { createDeeds } from '../deeds.js';
import { coinUrl } from '../ink/network.js';
import { longer } from '../ui/act.js';
import { createBoard } from '../views/board.js';
import { createFacts } from '../views/facts.js';
import { createLatest } from '../views/latest.js';
import { createLog } from '../views/log.js';
import { createReveal } from '../views/reveal.js';
import { createShare } from '../views/share.js';
import { collecting, yours } from './collect.js';
import { ELSEWHERE, converting, ways, wholeCoins } from './convert.js';
import { liveDeeds } from './deeds.js';
import { guide } from './guide.js';
import { createLive } from './index.js';
import { rerolling } from './reroll.js';

/** connect and show: see js/ui. pick(number): shows a creature up close. letGo(want): see js/deeds.js. */
export async function openLive({ ink, coin, siphons, table, sea, show, toast, connect, pick, letGo }) {
  await ink.wallet.resume();
  const hookit = label => ({ label, href: coinUrl(coin.token) }), more = hookit('Get more on Hookit');
  const world = await createLive({ ink, coin, siphons, table, say: toast }), deeds = createDeeds({ world, sea, toast, letGo, reveal: (dive, before) => reveal.play(dive, before) });
  Object.assign(deeds, liveDeeds({ world, deeds, toast, sell: hookit('Sell on Hookit') }));
  const share = createShare({ world, table, show }), reveal = createReveal($('#reveal'), { world, table, deeds, share, get: more, reroll: state => rerolling(state, deeds), toast });
  const onOpenSea = (number, label = 'On OpenSea') => ({ label, href: world.itemUrl(number) }), log = createLog($('#log'), { top: $('#try') });
  /** What to say and offer to a visitor without any creatures. */
  function none(state) {
    const { account, wallet, rising } = state;
    if (!account) return { text: 'Connect your wallet to see everybody you hold, how rare they are, and how much HKT they have earned you. The page only reads its address, so there is nothing to sign. Or paste any address below, without a wallet.', act: { label: 'Connect a wallet', does: connect } };
    if (!wallet || rising) return { text: rising ? 'They are on the way up.' : 'Looking into your wallet.' };
    const whole = wholeCoins(state);
    return whole ? { text: (whole === 1 ? 'One of your coins is' : num(whole) + ' of your coins are') + (whole === 1 ? ' not a creature yet.' : ' not creatures yet.') + ' Each of them becomes one, any of the 151.', act: converting(whole, deeds) }
      : { text: 'Nobody is here yet. Buy any amount on Hookit with this same wallet, and convert every whole coin into a creature. ' + ELSEWHERE, act: hookit('Buy on Hookit') };
  }
  return {
    world, deeds, share,
    start: () => [{ label: longer('Convert coins', ' to creatures'), href: '#convert' }, hookit('Buy on Hookit')],
    ways: state => ways(state, { deeds, connect, hookit }),
    collect: state => collecting(state, deeds),
    yours: state => yours(state, { deeds, connect }),
    none,
    more: {
      missing(kind) { const href = world.marketUrl(kind); return [{ label: 'Look for one on OpenSea', href, off: !href }]; },
      own: number => [{ label: longer('Convert back', ' to a coin'), does: () => deeds.takeOut([number]) }, onOpenSea(number, 'Sell on OpenSea')],
      any: number => world.look().water.held[number] ? [onOpenSea(number)] : [],
    },
    underPots: () => 'Half of what is in the first pot comes out within a day, and half of a deep one within ten days.',
    views: [
      createLatest($('#latest'), $('#latest-list'), { table, onPick: pick }), createBoard($('#board'), { world, table, none, connect }), createFacts({ list: $('#facts'), links: $('#links'), proof: $('#proof') }, { world, toast }),
      { draw: state => log.draw(state, guide(state, { deeds, share, connect, hookit, leave: ink.wallet.leave })) },
    ],
  };
}
