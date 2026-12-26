// Step five: the page on OpenSea says where the fee goes, and marketplaces have to pay it. OpenSea has a button of its own for
// the signature that makes it mandatory, so this step looks again whenever somebody comes back from there. For the test coin
// also buying one, rerolling it and selling it back.
import { el, fill } from '../js/lib/dom.js';
import { createCoin } from '../js/ink/coin.js';
import { coinUrl, collectionUrl, itemUrl } from '../js/ink/network.js';
import { carryOut, explain } from '../js/ink/sign.js';
import { PER_DRAW, createSiphons } from '../js/ink/siphons.js';
import { createLive } from '../js/live/index.js';
import { trades } from '../js/live/trades.js';
import { enforcing } from './launch.js';
import { createSession } from './session.js';

const STUDIO = 'https://opensea.io/studio'; // where the wallet that owns a collection sets it up
const STEPS = [['The fee', 'Lets only those marketplace sales through that pay it. You can turn that off and on again at any time, and nothing else.']];
const link = (href, text) => el('a', { href, target: '_blank', rel: 'noopener' }, text);

export function createMarketStep(desk) {
  const { plan } = desk, body = el('div', { style: 'display:contents' }), trial = plan.real ? null : createTrial(desk);
  const session = createSession(STEPS, () => draw()), { tell } = session;
  let booth = '';

  async function enforce() {
    await session.sign(async () => { if (await carryOut(desk, enforcing(desk.creatures), tell(0))) tell(0)('From now on they have to pay it.'); });
    await desk.look();
  }
  const row = (name, text) => el('div', {}, el('span', {}, el('small', {}, name), text), el('button', { class: 'btn', onclick: () => desk.copy(text) }, 'Copy'));

  addEventListener('focus', () => { if (desk.state && !desk.state.enforced && !session.signing) desk.look(); });

  /** What there is to do on OpenSea, in the words that are on its buttons. */
  const clicks = () => el('ol', { class: 'clicks' },
    el('li', {}, 'A few minutes after the first creature has come up, OpenSea has ', link(collectionUrl(desk.creatures), 'the page'), ', with the name, the words and the pictures.'),
    el('li', {}, 'Open ', link(STUDIO, 'OpenSea Studio'), ' with the launch wallet and pick ' + plan.name + '. If it is not there yet, press Check linked wallets and link the launch wallet.'),
    el('li', {}, 'Go to Creator Earnings and press Add earnings payout address and percentage. Put in this address, never your own wallet, and 5%.', el('div', { class: 'copies' }, row('Where the fee goes', booth), row('How much', '5'))),
    el('li', {}, 'Press Enforce earnings there and sign. If OpenSea does not show that button, use the one below. It is the same signature.'));

  function draw() {
    const { state, launched, creatures, rpc } = desk;
    if (state && !booth) createSiphons({ rpc, address: creatures, coin: launched }).then(siphons => { booth = siphons.booth; draw(); }).catch(() => {});
    fill(body,
      el('p', { class: 'soft' }, '5% of every sale on OpenSea buys HKT for the holders. A contract takes it in, does the buying and sends the HKT to the pots. Nobody can take anything out of there, and none of it passes through your wallet. It takes a few clicks on OpenSea and one signature, once.'),
      state && booth && clicks(),
      state && session.signatures([state.enforced]),
      state && !state.enforced && el('button', { class: 'btn main', disabled: session.signing, onclick: enforce }, 'Make the fee mandatory'),
      state && el('p', {}, link(coinUrl(launched.token), 'The coin on Hookit'), plan.real && [', ', link('../', 'the site')], '.'),
      state && trial?.draw(),
      state?.enforced && plan.real && el('p', { class: 'news' }, 'That was the last signature. Once the address and the 5% are in at OpenSea too, nothing else needs you.'),
      session.remark());
  }
  return { title: plan.real ? 'Marketplaces' : 'Marketplaces, and how it trades', body, draw, get done() { return !!desk.state?.enforced; } };
}

/** What people do with it, tried with real money and a worthless coin. */
function createTrial(desk) {
  const box = el('div', { class: 'covers' }), news = el('p', { class: 'news', 'aria-live': 'polite' });
  let world = null, opening = false;
  const say = (text, { link: more } = {}) => fill(news, text, more && [' ', link(more.href, more.label)]);

  async function open() {
    opening = true;
    try {
      const { rpc, launched, creatures } = desk, coin = await createCoin({ rpc, ...launched }), siphons = await createSiphons({ rpc, address: creatures, coin });
      world = await createLive({ ink: desk, coin, siphons, table: (await desk.dealt()).table, say, extra: trades });
      world.changed.on(show);
    } catch (error) { opening = false; say(explain(error)); }
    show();
  }
  async function rise(move) { const dive = await move(); if (!dive) return; say('On the way up.'); const numbers = await dive.up; show(); say('Up came ' + numbers.join(', ') + '. Now look at ' + (numbers.length > 1 ? 'them' : 'it') + ' on OpenSea.'); }
  function show() {
    if (!world) return;
    const { busy, numbers, toll } = world.look(), act = (label, does, off, main) => el('button', { class: 'btn' + (main ? ' main' : ''), disabled: busy || off, onclick: does }, label);
    fill(box, el('p', {}, 'Now buy ' + PER_DRAW + ' test creatures, look at them, reroll one, and sell them back. That many come up with one number, which is the most that Pyth ever has to bring at once. On OpenSea the pictures should show, and move on their own pages.', numbers.length > 0 && [' ', link(itemUrl(desk.creatures, numbers.at(-1)), 'One of yours on OpenSea')]),
      toll > .06 && el('p', { class: 'soft' }, 'Selling costs ' + Math.round(toll * 100) + '% right now. From ten minutes after the launch on it is 5%.'),
      el('div', { class: 'acts' }, act('Buy ' + PER_DRAW, () => rise(() => world.buy({ money: 'ETH', many: PER_DRAW })), false, true), act('Reroll one', () => rise(() => world.restyle(numbers.at(-1))), !numbers.length),
        act('Sell everything', async () => { if (await world.sell({ money: 'ETH', back: numbers, everything: true })) say('Sold. That is the whole rehearsal.'); }, !numbers.length && world.look().change < .01)), news);
  }
  return { draw() { if (!world && !opening) open(); return box; } };
}
