// Buying and selling on Ink, in ETH or HKT: so many creatures, or as much as one wants to spend. Nobody can know who comes
// up. Who goes back is up to the visitor, and without a choice of their own it is the ones they need least.
import { clock, coins, dollars, ether, part } from '../lib/amounts.js';
import { el, fill, num, plural, refresh } from '../lib/dom.js';
import { portrait } from '../art/pictures.js';
import { explain } from '../ink/sign.js';
import { chances, partNew } from '../model/chances.js';
import { partings } from '../model/log.js';

const SHOWN = 12, HANDFULS = [1, 5, 10, 25], MONEY = ['ETH', 'HKT'];
const TYPING = 350; // ms without another key until a typed amount is looked up
const RUNNING = .05; // room for the price from which on it is worth a word
/** 100%, 44%, 6.2%, under 1% */
const percent = part => part > .995 ? '100%' : part < .01 ? 'under 1%' : (part * 100).toFixed(part < .1 ? 1 : 0) + '%';

/** connect: resolves to true once there is a wallet. deeds: see js/live/deeds.js */
export function createTill(dialog, { world, table, deeds, connect }) {
  let state = world.look();
  let selling = false, chosen = null, money = 'ETH', count = 1, bySum = false, sum = 0; // the order: so many, certain ones, or a sum of money
  let said = null, note = '', asked = 0, typing = 0; // what it comes to, or why nobody can say

  // ---- the order

  const held = () => state.numbers.length;
  /** How many one trade can carry. What is thrown back is worth less than a coin, by the toll. */
  const most = () => selling ? Math.min(held(), Math.floor(state.coin.most / (1 - state.toll))) : Math.max(Math.min(state.coin.most, state.coin.forSale), 1);
  const back = () => chosen || partings(state.log).slice(0, count);
  /** With the last creature goes what is left over here. */
  const everything = () => selling && !chosen && count >= held();
  const order = () => selling ? { money, back: back(), everything: everything() } : bySum ? { money, given: sum } : { money, many: count };
  const inMoney = given => (money === 'HKT' ? coins(given) : ether(given)) + ' ' + money, inDollars = given => dollars(given * (money === 'HKT' ? state.coin.dollars : state.coin.ether));

  async function ask(fresh) {
    const mine = ++asked;
    if (fresh) said = null;
    note = '';
    draw();
    if (bySum && !sum) return;
    try { const now = await world.quote(order()); if (mine === asked) said = now; }
    catch (error) { if (mine === asked) { said = null; note = explain(error).replace(/^Nothing happened\. /, ''); } }
    if (mine === asked) draw();
  }
  function set(n) {
    const next = Math.min(Math.max(n, 1), most());
    if (next === count && !bySum && !chosen) return;
    count = next; bySum = false; chosen = null;
    ask(true);
  }
  function pay(kind) { if (kind !== money) { money = kind; sum = 0; amount.value = ''; ask(true); } }
  function byAmount() { if (!bySum) { bySum = true; ask(true); amount.focus(); } }
  function onType() {
    const typed = Number(amount.value.replace(',', '.').replace(/[^\d.]/g, ''));
    sum = Number.isFinite(typed) ? typed : 0;
    said = null; draw();
    clearTimeout(typing);
    typing = setTimeout(() => ask(true), TYPING);
  }
  async function onGo() {
    if (!state.account) { await connect(); draw(world.look()); return; }
    if (selling) { if (await deeds.sell(order()) !== null) dialog.close(); } else await deeds.buy(order(), () => dialog.close());
  }

  // ---- what stands in the dialog. What is made here stays, and only its contents change.

  const title = el('h2', { id: 'till-title' }), turn = el('button', { class: 'plain', onclick: () => open({ sells: !selling }) });
  const opening = el('p', { class: 'opening' }), about = el('p', { class: 'soft' }), hand = el('ul', { class: 'till-hand' }), purse = el('div', { class: 'till-money', role: 'group' });
  const step = by => () => set(count + by), less = el('button', { 'aria-label': 'One less', onclick: step(-1) }, '−'), more = el('button', { 'aria-label': 'One more', onclick: step(1) }, '+');
  const many = el('span', { class: 'till-count', 'aria-live': 'polite' }), stepper = el('div', { class: 'stepper', role: 'group', 'aria-label': 'How many' }, less, many, more);
  const amount = el('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', size: 8, 'aria-label': 'How much to spend', oninput: onType, onkeydown: event => { if (event.key === 'Enter' && !go.disabled) onGo(); } }), unit = el('span'), typed = el('label', { class: 'stepper sum' }, amount, unit);
  const odds = el('div', { class: 'till-odds' });
  const picks = el('div', { class: 'acts' }), cost = el('b'), fine = el('small', { class: 'soft' });
  const go = el('button', { class: 'btn main', onclick: onGo }), close = el('button', { class: 'btn', onclick: () => dialog.close() }, 'Close');
  fill(dialog, el('div', { class: 'till-head' }, title, turn), opening, about, hand, purse, el('div', { class: 'till-row' }, stepper, typed, picks), odds, el('p', { class: 'till-cost' }, cost, fine), el('div', { class: 'acts' }, go, close));
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });

  /** Those that would go back. */
  function drawHand() {
    const all = selling ? back() : [];
    hand.hidden = !all.length;
    refresh(hand, all.slice(0, SHOWN).map(number => { const row = table.row(number); return el('li', {}, el('img', { src: portrait(row), alt: '' }), el('b', {}, row.skin + ' ' + row.species)); }),
      all.length > SHOWN && el('li', { class: 'more' }, 'and ' + (all.length - SHOWN) + ' more'));
  }

  function wordsAbout() {
    const { water, toll, change, coin } = state, burned = Math.round(toll * 100) + '%';
    if (selling) return !held() ? 'What you have here is a part of a coin.' : (chosen ? 'It goes' : count > 1 ? 'They go' : 'It goes') + ' back into the water, and what is left of the ' + (count > 1 && !chosen ? 'coins' : 'coin') + ' is sold. That burns ' + burned + (toll > .05 ? ' right now, and 5% as soon as the opening is over.' : '.') + (chosen ? '' : ' Your doubles go first.') + ' On OpenSea somebody may pay more for a rare one.';
    return 'Any of the ' + num(water.size) + ' creatures in the water can come up. Who it is gets drawn after your purchase, so nobody can know it before. ' + num(coin.forSale) + ' coins are left in the pool.' + (change > .005 ? ' You have ' + part(change) + ' of a coin left over, and that helps.' : '');
  }
  /** How deep that may go. */
  function drawOdds() {
    const many = bySum ? said?.many || 0 : count;
    odds.hidden = selling || !many;
    if (odds.hidden) return;
    const { log, water } = state, fresh = partNew(water, log);
    refresh(odds, el('p', { class: 'soft small' }, (many === 1 ? 'Where it may come from' : 'Chance of at least one from') + (log.size && fresh > .05 && fresh < .95 ? '. About ' + Math.round(fresh * 10) + ' in 10 of those down there are new to your log.' : '')),
      el('ul', {}, chances(water, many).map(({ name, chance }) => el('li', {}, el('b', {}, percent(chance)), el('small', {}, name), el('i', { style: `--part:${Math.max(chance, .02).toFixed(3)}` })))));
  }
  function wordsForSum() {
    const rest = said.coins + state.change - said.many;
    return (said.many ? 'That brings up ' + (said.many === 1 ? 'one creature' : num(said.many)) + (rest > .005 ? ', and ' + part(rest) + ' of a coin stays for the next one or for rerolls.' : '.') : 'Another ' + part(1 - rest) + ' of a coin bring one up.');
  }
  /** While the price runs, an order leaves it room. */
  function wordsForRoom() {
    const room = world.coin.slack();
    return selling || room < RUNNING ? '' : ' The price moves fast right now, so there is room in this for ' + Math.round(room * 100) + '% more. What it does not need of that stays yours as a part of a coin.';
  }
  function wordsForCost() {
    const { opening: { left }, fee } = state, included = (left && !selling ? 'opening fee' : fee + '% fee') + ' included.', draw = said.draw ? ' The draw costs ' + dollars(said.draw * state.coin.ether) + ' more, in ETH.' : '';
    if (selling) return 'About ' + inDollars(said.given) + ', ' + included;
    if (!said.given) return 'What you have left over is enough for that.' + draw;
    return 'About ' + inDollars(said.given) + (!bySum && count > 1 ? ', ' + inDollars(said.given / count) + ' each' : '') + ', ' + included + (bySum ? ' ' + wordsForSum() : wordsForRoom()) + draw;
  }

  function draw(next = state) {
    state = next;
    if (!dialog.open) return;
    if (chosen && !chosen.every(number => state.numbers.includes(number))) chosen = null; // sold or thrown back meanwhile
    count = Math.max(Math.min(count, most()), selling && !held() ? 0 : 1); // others buy meanwhile
    const { busy, account, opening: { fee, left }, wallet, change } = state;
    title.textContent = selling ? 'Sell' : 'Bring creatures up';
    turn.textContent = selling ? 'Buy instead' : 'Sell instead';
    turn.hidden = !held() && change < .005;
    opening.hidden = selling || !left;
    if (left) refresh(opening, el('b', {}, fee.toFixed(1) + '%'), ' opening fee right now. It sinks every second and is down to the normal ' + state.fee + '% in ' + clock(left) + '. More than half of it goes to holders, the pots and the pool.');
    about.textContent = wordsAbout();
    drawHand();
    refresh(purse, el('span', { class: 'soft small' }, selling ? 'Get paid in' : 'Pay with'), MONEY.map(kind => el('button', { class: 'pick', 'aria-pressed': String(kind === money), disabled: busy, onclick: () => pay(kind) }, kind, wallet && el('small', {}, kind === 'HKT' ? coins(wallet.has.HKT) : ether(wallet.has.ETH)))));
    stepper.hidden = bySum || !!chosen; typed.hidden = !bySum;
    many.textContent = selling && !held() ? part(change) : count;
    less.disabled = busy || count <= 1;
    more.disabled = busy || count >= most();
    amount.disabled = busy; unit.textContent = money; amount.placeholder = money === 'HKT' ? '1000' : '0.01';
    refresh(picks, !chosen && [...HANDFULS.filter(n => n < most()), most()].filter((n, i, all) => n && all.length > 1).map(n => el('button', { class: 'pick', 'aria-pressed': String(!bySum && n === count), disabled: busy, onclick: () => set(n) }, n === most() ? (selling && n === held() ? 'All ' : 'Most, ') + n : n)),
      !selling && el('button', { class: 'pick', 'aria-pressed': String(bySum), disabled: busy, onclick: byAmount }, 'Any amount'));
    drawOdds();
    cost.textContent = said ? bySum ? part(said.coins) + (said.coins === 1 ? ' coin' : said.coins < 1 ? ' of a coin' : ' coins') : inMoney(said.given) : note || bySum && !sum ? '' : 'Asking the price';
    fine.textContent = note || (said ? wordsForCost() : bySum && !sum ? 'Type how much you want to spend. It does not have to be enough for a whole one.' : '');
    go.textContent = !account ? 'Connect a wallet' : selling ? (chosen ? 'Sell it' : !held() ? 'Sell it' : everything() ? 'Sell everything' : 'Sell ' + plural(count, 'creature')) : bySum ? 'Buy for ' + (sum ? inMoney(sum) : '…') : 'Bring up ' + count;
    go.disabled = busy || !!account && (bySum && !sum || selling && !said);
  }

  function open({ sells = false, certain = null }) {
    state = world.look();
    selling = sells; chosen = certain; bySum = false; note = ''; count = 1;
    if (!dialog.open) dialog.showModal();
    ask(true);
  }
  // The fee sinks every second for the first minutes.
  setInterval(() => { if (dialog.open && state.opening.left) draw({ ...state, opening: world.coin.opening() }); }, 1000);

  return {
    buy: () => open({}),
    /** Offers to sell certain ones. */
    sell: numbers => open({ sells: true, certain: numbers }),
    draw(next) { draw(next); if (dialog.open && !next.busy) ask(false); },
  };
}
