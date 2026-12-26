// Step three: the art goes onto Arweave, where nobody can change or remove it.
import { el, fill, num, plural } from '../js/lib/dom.js';
import { createArt } from './art.js';
import { createStore } from './store.js';

const LOOK_AGAIN = 6000, KEPT = 'siphons-desk'; // ms, and what the store in this browser is called

export function createArtStep(desk) {
  const { plan } = desk, body = el('div', { style: 'display:contents' });
  const site = /^https:/.test(location.protocol) ? new URL('..', location.href.split('?')[0]).href : '';
  let phase = 'closed', said = '', price = null, pay = '', stopped = false, looking = 0, began = 0, doneThen = 0, resumed = false;
  // While it uploads only these two change, so that the button under them stays put.
  const bar = el('i'), tally = el('p'), pause = el('button', { class: 'btn', onclick: () => { stopped = true; pause.disabled = true; } }, 'Pause');
  const say = text => { said = text; draw(); }, move = (next, text = '') => { phase = next; said = text; desk.changed.emit(); };

  async function prepare() {
    move('preparing', 'Drawing all the files to see what they weigh. This takes a few seconds.');
    try {
      const store = await createStore(KEPT), words = { name: plan.name, symbol: plan.symbol, description: plan.words, ...site && { website: site } };
      desk.art = await createArt({ store, ...await desk.collection(), words });
      if (desk.art.verified && desk.art.finished) move('done'); else await askPrice();
    } catch (error) { move('closed', 'That did not work: ' + error.message); }
  }

  /** Whatever this browser has begun on an earlier visit is worked out again without being asked. */
  async function resume() {
    if (resumed || desk.state) return;
    resumed = true;
    const store = await createStore(KEPT).catch(() => null);
    if (await store?.get('key') && phase === 'closed') prepare();
  }

  /** Small files go up for free until an allowance is used up, so the test coin only asks for money once it is told to. */
  async function askPrice(free = !plan.real) {
    clearTimeout(looking);
    price = await desk.art.price();
    if (price.enough || free) { move('ready'); return; }
    // The payment page is Stripe's. This page never sees the card.
    if (!pay) pay = await desk.art.checkout(price.cents, location.href);
    move('unpaid');
    looking = setTimeout(() => askPrice(false).catch(() => {}), LOOK_AGAIN);
  }

  async function upload() {
    stopped = pause.disabled = false; began = performance.now(); doneThen = desk.art.done;
    count();
    move('uploading');
    try {
      const whole = desk.art.finished || await desk.art.upload(count, () => stopped);
      if (!whole) { await askPrice(); return; }
      move('checking', 'Reading some of them back.');
      await desk.art.verify(say);
      move('done');
    } catch (error) {
      if (error.poor) { pay = ''; await askPrice(false); return; }
      move('ready', error.message + '. What is up there stays, press again to carry on.');
    }
  }

  function count() {
    const { done, total } = desk.art, minutes = (performance.now() - began) / Math.max(done - doneThen, 1) * (total - done) / 60000;
    bar.style.width = (100 * done / total).toFixed(1) + '%';
    tally.textContent = num(done) + ' of ' + num(total) + (done > doneThen + 20 ? ', about ' + plural(Math.max(1, Math.ceil(minutes)), 'more minute') : '') + '. Keep this page open.';
  }

  function draw() {
    const { art, state } = desk;
    if (state) { fill(body, el('p', { class: 'soft' }, 'It is up, and the contract says where: ', el('b', {}, state.folder))); return; }
    fill(body,
      el('p', { class: 'soft' }, plan.real ? 'A still, a moving page and a description for each of the 10,000, on Arweave, where nobody can change or remove them. You pay once, about fifteen dollars by card. It takes about half an hour, and you can pause. This browser remembers how far it is, so launch from the same one.' : 'Twelve test pictures, small enough to go up for free.'),
      phase === 'closed' && el('button', { class: 'btn main', onclick: prepare }, 'Prepare the files'),
      phase === 'unpaid' && [el('p', {}, num(art.files) + ' files, about $' + price.dollars.toFixed(2) + '. The payment page is Stripe’s, for the upload service Turbo. This page sees when the credit is there.'), el('a', { class: 'btn main', href: pay, target: '_blank', rel: 'noopener' }, 'Pay $' + (price.cents / 100).toFixed(2) + ' by card')],
      phase === 'ready' && el('button', { class: 'btn main', onclick: upload }, art.done ? 'Carry on with the upload' : 'Upload the art'),
      phase === 'uploading' && [el('div', { class: 'gauge' }, bar), tally, pause],
      phase === 'done' && el('dl', {}, el('dt', {}, 'Art'), el('dd', {}, art.folder), el('dt', {}, 'Card of the coin'), el('dd', {}, el('a', { href: art.card, target: '_blank', rel: 'noopener' }, art.card)), site && [el('dt', {}, 'It links to'), el('dd', {}, site)]),
      said && el('p', { class: 'news' }, said));
  }

  return { title: 'The art', body, draw(open) { draw(); if (open) resume(); }, get done() { return phase === 'done' || !!desk.state; } };
}
