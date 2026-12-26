// Step four: a dress rehearsal of everything, then the contract with the creatures, which can go up days ahead, and then the
// launch. From that second on it is open.
import { el, fill } from '../js/lib/dom.js';
import { clock, dollars, moment, span } from '../js/lib/amounts.js';
import { OPENS } from '../js/config.js';
import { ask } from '../js/ink/coin.js';
import { addressAt } from '../js/ink/abi.js';
import { addressUrl } from '../js/ink/network.js';
import { carryOut } from '../js/ink/sign.js';
import { rehearse } from './dress.js';
import { publishSource } from './explorer.js';
import { creaturesAreRight, fitting, launching, opening, placing, readiness } from './launch.js';
import { createSession } from './session.js';

const SPARE = 300; // seconds: how long Hookit's price for HKT should still be good for
const CLOSE = 0.15; // how near HKT may come to where Hookit's keeper stops until it is worth a word
const LOOK_AGAIN = 20000, HEAD_START = 20000; // ms: between two looks at that price, and how long before the announced minute the button works, because signing takes a moment
const OTHERS = 2; // launches by somebody else that may come in between
const HELP = ' Stop here and show this to whoever helps you.';
const LOW = 'Others launched right before you, and so many that the coin got another address than planned. It sorts before HKT, and at such an address Hookit cannot deepen the pool. Everything else works. Do not announce it, and show this to whoever helps you.';
const wait = ms => new Promise(done => setTimeout(done, ms)), tiny = dollars => '$' + dollars.toFixed(5);

const SETTINGS = plan => [
  ['Name', plan.name + ', ' + plan.symbol], ['Coins', '10,000, and one brings up one of 10,000 creatures'],
  ['Paired with', 'HKT'], ['Start', dollars(plan.start) + ' for all of them, by Hookit’s price for HKT'],
  ['Fee', '3%, opening at 93% and sinking for ' + plan.opening / 60 + (plan.opening > 60 ? ' minutes' : ' minute')],
  ['Of every trade', '1.04% HKT for holders, 0.78% HKT into the pots, 0.52% into the pool, 0.26% burned, 0.30% Hookit, 0.10% HKT holders'],
  ['On marketplaces', '5%, all of it to the holders'], ['For you', 'Nothing: no fee, no coins set aside'], ['Most in one trade', '1% of all coins'],
];
const STEPS = [
  ['The creatures', 'Puts up the contract with all 10,000 of them. Nothing is for sale yet, so this can be done days ahead.'],
  ['The launch', 'Trading starts with this one, on Hookit, and the site finds the coin by itself.'],
  ['The first look', 'Shows the coin to the creatures, so that it can bring them up. Should somebody be faster than you, they have done it already.'],
];

export function createLaunchStep(desk) {
  const { plan, rpc, wallet } = desk, body = el('div', { style: 'display:contents' });
  let active = false, hookit = null, looking = false, ticking = 0, fit = null, searching = false;
  const session = createSession(STEPS, () => draw()), { tell } = session;
  const left = () => plan.real && OPENS ? new Date(OPENS) - Date.now() - HEAD_START : 0;

  const tryOut = () => session.rehearse(async say => {
    const { table, list } = await desk.dealt();
    return rehearse({ rpc, from: wallet.account, plan, card: desk.art.card, folder: desk.art.folder, looks: desk.looks.address, list, creatures: desk.creatures, table }, say);
  });

  /** Whether Hookit would take the launch, again and again until it has happened. */
  async function lookAtHookit() {
    looking = true;
    while (!desk.state) {
      try { hookit = await readiness(rpc); } catch { /* the next look tries again */ }
      draw();
      await wait(LOOK_AGAIN);
    }
  }
  const fresh = () => hookit.age < hookit.lasts - SPARE, takes = () => !!hookit?.feeIsRight && hookit.start === plan.start && hookit.open && fresh(), ready = () => session.good && takes();
  /** What could keep Hookit from launching, now or soon. */
  function doubts() {
    const { feeIsRight, start, open, dollars: price, age, from, to } = hookit, up = price > to * (1 - CLOSE);
    return [
      !feeIsRight && 'Hookit has changed what a launch costs. Do not launch, this page has to be updated first.',
      start !== plan.start && 'Hookit lets coins start at ' + dollars(start) + ' now, not at ' + dollars(plan.start) + '. Do not launch, this page has to be updated first.',
      !open && 'Hookit has paused launches with HKT. Only Hookit can open them again, so write to them. This page keeps looking.',
      open && !fresh() && 'Hookit has not updated its price for HKT for ' + Math.floor(age / 60) + ' minutes and would refuse. It usually does so every 20 minutes. This page keeps looking.',
      (up || price < from * (1 + CLOSE)) && 'HKT is at ' + tiny(price) + '. ' + (up ? 'Above ' + tiny(to) : 'Below ' + tiny(from)) + ' Hookit’s price keeper stops, and launches with HKT stop with it, until Hookit signs a new price by hand. Ask them to do that before you launch.',
    ].filter(Boolean);
  }

  /** Finding an address that fits takes a few seconds, so it is done before anybody presses the button. */
  const search = () => fitting({ rpc, from: wallet.account, plan, card: desk.art.card, creatures: desk.creatures, others: OTHERS, mark: fit?.mark });
  async function searchAhead() {
    searching = true;
    try { fit = await search(); } catch { /* the button looks again and says why */ }
    searching = false;
    draw();
  }

  // ---- the three signatures

  async function putUpCreatures() {
    const made = { folder: desk.art.folder, looks: desk.looks.address, list: (await desk.dealt()).list }, receipt = await carryOut(desk, placing(plan, made), tell(0)), address = receipt?.contractAddress;
    if (!receipt) return;
    if (!await creaturesAreRight(rpc, address, { plan, maker: wallet.account, ...made })) { tell(0)('The contract is not what it should be.' + HELP); return; }
    desk.keepCreatures(address);
    const stands = 'It stands at ' + address + '. ', link = { href: addressUrl(address), label: 'See it on the explorer' };
    tell(0)(stands, { link });
    // Nothing depends on this, so nobody has to wait for it.
    const [till, booth] = (await rpc.read([ask(address, 'TILL()'), ask(address, 'BOOTH()')])).map(answer => addressAt(answer));
    Promise.all([publishSource('Siphons', address), publishSource('Till', till), publishSource('Booth', booth)]).then(taken => tell(0)(stands + (taken.every(Boolean) ? 'The explorer has the source and checks it.' : 'The explorer has not taken the source yet, which can be done later.'), { link }));
  }

  async function launch() {
    const { card, token } = fit = await search();
    if (!await carryOut(desk, launching(plan, card, desk.creatures), tell(1))) return false;
    // Nodes can lag a second or two behind the block that carries the launch.
    for (let i = 0; i < 20 && !desk.launched; i++) { await desk.look(); if (!desk.launched) await wait(1000); }
    tell(1)(!desk.launched ? 'The coin came out at another address than planned.' + HELP : 'It is open. The coin lives at ' + desk.launched.token + (desk.launched.token === token || desk.state?.above ? '.' : '. ' + LOW));
    return !!desk.launched;
  }

  /** Whoever brings up the first creature does the same, so somebody can be faster. Then there is nothing left to sign. */
  async function show() {
    await desk.look();
    if (desk.state.opened) { tell(2)('Somebody was faster, and that did it.'); return; }
    await carryOut(desk, opening(desk.creatures, desk.launched.token), tell(2), 'Somebody was faster, and that did it.');
    await desk.look();
    if (desk.state.opened) tell(2)('The creatures know their coin.');
  }

  async function sign(job) { await session.sign(job); await desk.look(); }
  async function start() {
    const answer = await desk.ask(plan.real ? 'Launch Siphons?' : 'Launch the test coin?', [
      'Your wallet opens twice, one right after the other. It is open to everybody with the first signature.',
      plan.real ? 'This is the real one. It cannot be undone, stopped or changed.' : 'This is only ' + plan.name + '.'], [['no', 'Not yet'], ['yes', 'Launch']]);
    if (answer === 'yes') sign(async () => { if (await launch()) await show(); });
  }

  function draw(on = active) {
    active = on;
    clearTimeout(ticking);
    const { state, creatures } = desk, { rehearsing, signing, ticks } = session, early = left() > 0, can = ready() && !rehearsing;
    if (active && !state && !looking && desk.art?.folder) lookAtHookit();
    if (active && !state && !ticks && takes()) { tryOut(); return; } // before Hookit takes launches, there is nothing to rehearse
    if (active && !state && creatures && can && !fit && !searching) searchAhead();
    if (active && !state && early) ticking = setTimeout(draw, left() > 600000 ? 30000 : 1000);
    fill(body,
      el('p', { class: 'soft' }, 'First everything runs on a copy of live Ink, with the very transactions you will sign: the launch, the rush of the first minutes, people buying, rerolling, getting paid and selling, and a marketplace that does not want to pay. Nothing is sent.'),
      !state && el('dl', {}, [...SETTINGS(plan), hookit && ['HKT at Hookit', tiny(hookit.dollars) + ', ' + Math.max(Math.floor(hookit.age / 60), 0) + ' minutes old. It follows HKT from ' + tiny(hookit.from) + ' to ' + tiny(hookit.to) + '.']].filter(Boolean).map(([name, value]) => [el('dt', {}, name), el('dd', {}, value)])),
      !state && session.list(),
      !state && ticks && !rehearsing && el('button', { class: 'btn', disabled: signing, onclick: tryOut }, 'Rehearse again'),
      !state && hookit && doubts().map(text => el('p', { class: 'warns' }, text)),
      !state && looking && !ticks && el('p', { class: 'news' }, hookit ? 'The rehearsal starts by itself as soon as Hookit takes launches with HKT again. Keep this page open.' : 'Asking Hookit'),
      (signing || state || ready()) && session.signatures([!!creatures || !!state, !!state, !!state?.opened]),
      !state && creatures && early && el('p', { class: 'news' }, 'Everything is set. It opens ' + moment(new Date(OPENS)) + ', your time, in ' + (left() > 600000 ? span(left() / 86400000) : clock(left() / 1000)) + '. Keep this page open, and the button wakes up on time.'),
      !signing && (state ? !state.opened && el('button', { class: 'btn main', onclick: () => sign(show) }, 'Show the coin to the creatures')
        : !creatures ? el('button', { class: 'btn main', disabled: !can, onclick: () => sign(putUpCreatures) }, 'Put up the creatures')
        : el('button', { class: 'btn main', disabled: !can || early, onclick: start }, plan.real ? 'Launch Siphons' : 'Launch the test coin')),
      state && (!state.settings || !state.sent) && el('p', { class: 'warns' }, 'The coin does not carry the chosen settings. Show this to whoever helps you.'),
      state && !state.above && el('p', { class: 'warns' }, LOW),
      session.remark());
  }

  return { title: 'The launch', body, draw, get done() { return !!desk.state?.opened; } };
}
