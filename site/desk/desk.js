// The launch desk: five steps, one after the other. With ?rehearsal at the end of its address it goes through all of them
// with a small test coin. It never signs anything itself, the wallet asks every time.
import { $, el, fill } from '../js/lib/dom.js';
import { recall, remember } from '../js/lib/memory.js';
import { signal } from '../js/lib/signal.js';
import { createTable } from '../js/model/table.js';
import { findCoin } from '../js/ink/coin.js';
import { LOOKS_AT } from '../js/ink/network.js';
import { createRpc } from '../js/ink/rpc.js';
import { createWallet } from '../js/ink/wallet.js';
import { wallets } from '../js/ink/wallets.js';
import { createAsk } from '../js/ui/ask.js';
import { createConnect } from '../js/ui/connect.js';
import { toast } from '../js/ui/toast.js';
import { collectionOf } from './collection.js';
import { creaturesAreRight, progress } from './launch.js';
import { readLooks } from './looks.js';
import { REAL, REHEARSAL } from './settings.js';
import { createArtStep } from './step-art.js';
import { createLaunchStep } from './step-launch.js';
import { createLooksStep } from './step-looks.js';
import { createMarketStep } from './step-market.js';
import { createWalletStep } from './step-wallet.js';

const plan = new URLSearchParams(location.search).has('rehearsal') ? REHEARSAL : REAL;
/** Works something out for the looks when it is asked for the first time, and keeps it unless it failed. */
const once = make => {
  let kept = null, seed = '';
  return () => {
    if (seed !== desk.looks.seed) [kept, seed] = [null, desk.looks.seed];
    return kept ||= make().catch(error => { kept = null; throw error; });
  };
};
const desk = {
  plan, wallets, rpc: createRpc(), wallet: createWallet(), ask: createAsk($('#ask')), toast,
  changed: signal(), // something is different, draw again
  ether: 0, looks: null, creatures: '', launched: null, state: null, // what Ink says about the wallet, the looks, the contract with the creatures and the coin
  art: null, // the upload, once it is worked out
  async copy(text) { try { await navigator.clipboard.writeText(text); toast('Copied.'); } catch { toast('Copying is blocked here.'); } },
};
desk.connect = createConnect(desk);
/** Everybody's looks, dealt from Pyth's number: { table, list }, list being the SHA-256 that the contract keeps. */
desk.dealt = once(async () => { const table = createTable(desk.looks.seed); return { table, list: await table.print() }; });
desk.collection = once(async () => collectionOf(plan, (await desk.dealt()).table));

// The looks and the creatures come before the coin, so this browser remembers where they are until there is a coin that
// says so. asked: { address, own }, own being our part of the number that Pyth draws.
const key = what => 'siphons.desk.' + what + '.' + plan.symbol + '.' + desk.wallet.account;
desk.keepLooks = asked => { remember(key('looks'), asked); };
desk.keepCreatures = address => { remember(key('creatures'), address); desk.creatures = address; };

/** Asks Ink where things stand. The coin is found by the wallet that launched it, so a closed page loses nothing. */
desk.look = async () => {
  const { rpc, wallet: { account: from } } = desk;
  if (!from) { desk.launched = desk.state = desk.looks = null; desk.creatures = ''; desk.changed.emit(); return; }
  try {
    desk.ether = Number(BigInt(await rpc.ask('eth_getBalance', [from, 'latest'])) / 10n ** 9n) / 1e9;
    desk.launched = await findCoin(rpc, from, plan.symbol);
    desk.state = desk.launched && await progress(rpc, desk.launched, plan);
    const asked = recall(key('looks'), null), at = desk.state?.looks || (plan.real ? LOOKS_AT : asked?.address), found = at && await readLooks(rpc, at);
    desk.looks = found ? { ...found, own: asked?.address === at ? asked.own : '' } : null;
    const kept = desk.launched?.creatures || recall(key('creatures'), ''), folder = desk.state?.folder || desk.art?.folder;
    desk.creatures = kept && desk.looks?.seed && (!folder || await creaturesAreRight(rpc, kept, { plan, maker: from, folder, looks: desk.looks.address, list: (await desk.dealt()).list })) ? kept : '';
  } catch { toast('Ink does not answer. Reload the page to try again.'); }
  desk.changed.emit();
};

const steps = [createWalletStep, createLooksStep, createArtStep, createLaunchStep, createMarketStep].map(create => create(desk));
const cards = steps.map(({ title, body }, i) => el('li', { class: 'step' }, el('b', { 'aria-hidden': 'true' }, i + 1), el('h2', {}, title), el('div', { class: 'step-body' }, body)));

document.title = (plan.real ? 'Launch desk' : 'Rehearsal') + ', Siphons';
fill($('#desk'),
  el('header', { class: 'desk-head' }, el('h1', {}, plan.real ? 'Launch desk' : 'Rehearsal'),
    el('p', { class: 'soft' }, plan.real
      ? 'Five steps and six signatures. The page tries everything out before your wallet asks you, and it remembers what is done, so you can close it and come back.'
      : 'The same five steps with a test coin called ' + plan.name + '. It costs about a dollar, and four more for eight test creatures that you sell back at the end. Use another wallet than for the real launch.'),
    el('p', {}, el('a', { href: plan.real ? '?rehearsal' : './' }, plan.real ? 'Go through it with a test coin first' : 'To the real launch'))),
  el('ol', { class: 'desk-steps' }, cards));

function draw() {
  // Everything after the first step that is not done waits for it.
  const now = steps.findIndex(step => !step.done), waits = i => now >= 0 && i > now && !steps[i].done;
  for (const [i, card] of cards.entries()) { steps[i].draw(!waits(i)); card.classList.toggle('done', steps[i].done); card.classList.toggle('later', waits(i)); }
}
desk.changed.on(draw);
desk.wallet.changed.on(desk.look);
draw();
desk.wallet.resume();
