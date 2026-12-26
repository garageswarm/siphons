// Step two: what everybody looks like. The code goes onto Ink first, then Pyth draws one number for it. After that nobody can
// choose anything any more.
import { el, fill, num } from '../js/lib/dom.js';
import { addressUrl } from '../js/ink/network.js';
import { answerFor, askedIn } from '../js/ink/pyth.js';
import { carryOut } from '../js/ink/sign.js';
import { publishSource } from './explorer.js';
import { HELP, dealing, looksIn, missing, storing, toCome } from './looks.js';
import { createSession } from './session.js';

const PACE = 1500, LATE = 40000; // ms: between two looks for the answer, and after which it is late
const wait = ms => new Promise(done => setTimeout(done, ms));
const STEPS = [
  ['The drawing code', 'Stores the first half of the code that deals the traits and draws every creature.'],
  ['The number', 'Stores the other half, and asks Pyth for the number that all 10,000 looks follow from. It costs a few cents.'],
];

export function createLooksStep(desk) {
  const { plan, rpc } = desk, body = el('div', { style: 'display:contents' });
  const session = createSession(STEPS, () => draw()), { tell } = session;
  let left = null, looking = false, waiting = false, late = false; // left: pieces that are not on Ink yet

  async function count() {
    looking = true;
    try { left = await missing(rpc); } catch { /* the button looks again */ }
    looking = false;
    draw();
  }

  async function waitForPyth() {
    waiting = true;
    for (const began = Date.now(); desk.looks && !desk.looks.seed; await desk.look()) { await wait(PACE); late = Date.now() - began > LATE; }
    waiting = late = false;
  }
  async function sign(job) { await session.sign(job); await desk.look(); }
  /** Pyth takes a few seconds. Should it take longer, its answer can be brought. */
  const bring = () => sign(async () => carryOut(desk, await answerFor(desk.looks, HELP), tell(1), 'Pyth has answered meanwhile.'));

  const deal = () => sign(async () => {
    left = await missing(rpc);
    const rounds = toCome(left), last = rounds.pop();
    for (const pieces of rounds) {
      if (!await carryOut(desk, storing(pieces), tell(0))) return;
      left = left.filter(i => !pieces.includes(i));
      tell(0)('It lies on Ink.');
    }
    const receipt = await carryOut(desk, await dealing(rpc, last, plan), tell(1)), address = receipt && looksIn(receipt);
    if (!receipt) return;
    if (!address) { tell(1)('Pyth was not asked. Stop here and show this to whoever helps you.'); return; }
    left = [];
    tell(1)('Pyth is drawing. This takes a few seconds.');
    const [own] = askedIn(receipt).values();
    desk.keepLooks({ address, own });
    publishSource('Looks', address);
  });

  function draw() {
    const { looks, state } = desk, { signing } = session, drawing = looks && !looks.seed;
    if (!looks && left === null && !looking && desk.wallet.account) count();
    if (drawing && !waiting) waitForPyth();
    const halves = left && toCome(left).length > 1;
    fill(body,
      el('p', { class: 'soft' }, 'The code that deals the traits and draws every creature goes onto Ink first. Then Pyth draws one number, and all 10,000 looks follow from the two. Nobody can know the number before, ' + (plan.real ? 'nobody can ask for another one, ' : '') + 'and nobody can change anything after. The contract with the creatures keeps the SHA-256 of the whole list, so anybody can check it.'),
      !looks?.seed && (signing || drawing || left) && session.signatures([!!left && !halves || drawing, false]),
      !looks && !signing && el('button', { class: 'btn main', disabled: !left, onclick: deal }, halves ? 'Store the code and let Pyth draw' : 'Let Pyth draw'),
      drawing && late && !signing && (looks.own ? el('button', { class: 'btn', onclick: bring }, 'Bring Pyth’s answer by hand') : el('p', { class: 'news' }, 'Pyth takes longer than usual. This page keeps looking.')),
      looks?.seed && el('dl', {}, el('dt', {}, 'Pyth’s number'), el('dd', {}, looks.seed), el('dt', {}, 'Its draw'), el('dd', {}, num(looks.draw)), el('dt', {}, 'Lies at'), el('dd', {}, el('a', { href: addressUrl(looks.address), target: '_blank', rel: 'noopener' }, looks.address))),
      looks?.seed && !state && el('p', { class: 'soft' }, 'That is settled. From here on it is only drawn, uploaded and launched.'),
      session.remark());
  }
  return { title: 'The looks', body, draw, get done() { return !!desk.looks?.seed; } };
}
