// Puts the page together. The dark, the lamp and the pictures do not wait for anything. Everything else waits for Ink to say
// whether there is a coin, because then it also says from which number everybody's looks are dealt. Until there is one, the
// page only shows what there is already.
import { COIN, MAKER, OPENS, SYMBOL } from './config.js';
import { $, $$, calm } from './lib/dom.js';
import { createInk } from './ink/index.js';
import { EXAMPLES, openBefore } from './before/open.js';
import { createBeat } from './live/beat.js';
import { openLive } from './live/open.js';
import { firstSteps } from './live/start.js';
import { createTable } from './model/table.js';
import { follow, walletIn } from './route.js';
import { showAnswers } from './ui/answers.js';
import { createAsk } from './ui/ask.js';
import { createConnect } from './ui/connect.js';
import { createGiants } from './ui/giants.js';
import { createLamp } from './ui/lamp.js';
import { createPages } from './ui/pages.js';
import { createShow } from './ui/show.js';
import { createShy } from './ui/shy.js';
import { createStrip } from './ui/strip.js';
import { createTall } from './ui/tall.js';
import { toast } from './ui/toast.js';
import { createWater } from './ui/water.js';
import { showAddresses } from './views/address.js';
import { createCard } from './views/card.js';
import { createCollection } from './views/collection.js';
import { createConvert } from './views/convert.js';
import { createDoor } from './views/door.js';
import { createExplorer } from './views/explorer.js';
import { createFront, sayFirst } from './views/front.js';
import { god } from './views/gods.js';
import { createHome } from './views/home.js';
import { createOrigin } from './views/origin.js';
import { createPots } from './views/pots.js';
import { createReady } from './views/ready.js';
import { createSea } from './views/sea.js';
import { drawStill } from './views/still.js';
import { createWrite } from './views/write.js';
import { createYours } from './views/yours.js';

const LOOK_FOR_COIN = 5000, LONG_BEFORE = 60000, NEAR = 600000, TRY_AGAIN = 4000; // ms: between two looks for the coin when it is near, and before that, and when that is
const AT_HOME = calm.matches ? .6 : .9; // how dark it is around the headline, see js/ui/lamp.js. Not as much where the lamp stands still

// ---- what does not wait

$('#late').remove(); // it says that this script did not come
const addresses = found => showAddresses({ first: $('#ca'), both: $('#ca-both') }, found, { toast });
if (COIN) { document.documentElement.classList.add('live'); addresses({ coin: COIN.token, creatures: COIN.creatures }); sayFirst($('#when'), $('#try'), firstSteps()); }

createStrip();
createTall();
createShy();
addEventListener('touchstart', () => {}, { passive: true }); // or an iPhone does not show what is being pressed
const water = createWater($('#water')), lamp = createLamp();
let table = null, card = null;
const home = createHome($('#deep'), $('#tide'), { lamp, guest: god, onPick: kind => card?.openKind(kind) });
const show = createShow($('#share'), { toast });
const sea = createSea($('#species'), { row: number => table.row(number), onPick: kind => card?.openKind(kind), go: name => pages.go(name) });
const write = createWrite({ paper: $('#paper'), text: $('#words'), make: $('#write-picture'), other: $('#write-other'), font: $('#write-font') }, { show, water, toast });
showAnswers($('.faq'));
const pages = createPages($$('.page'), $$('#ways a'), { at: name => walletIn(name) ? 'collection' : name });
pages.turned.on(({ page, from }) => {
  if (from) water.ripple(from);
  lamp.set(page === 'home' ? { dark: AT_HOME, way: home.way } : { dark: 0 });
  if (page === 'write') write.enter();
});
pages.start();
drawStill({ steps: $$('[data-kinds]'), split: $('#split-list') });
createGiants();

// ---- which world

const ink = createInk({ maker: MAKER, symbol: SYMBOL, known: COIN }), connect = createConnect({ ...ink, ask: createAsk($('#ask')), toast });
// Whoever comes back with a wallet most likely has some of their own, and js/views/log.js says it for certain once Ink has answered.
if (ink.wallet.kept) document.documentElement.classList.add('known'); else sea.begin();
/** While Ink does not answer nobody can know whether there is a coin, so it keeps asking. */
async function find() {
  for (;;) {
    try { return await ink.find(); } catch { toast('Ink is not answering right now. Trying again.', { open: true }); }
    await new Promise(done => setTimeout(done, TRY_AGAIN));
  }
}
const found = await find(), live = !!found;
table = createTable(live ? found.siphons.looks.seed : EXAMPLES);
const room = live ? await openLive({ ink, ...found, table, sea, show, toast, connect, letGo, pick: number => card.openNumber(number) }) : openBefore({ ink, table, connect }), { world, deeds, share } = room;
document.documentElement.classList.toggle('live', live);

// ---- its views

card = createCard($('#card'), { table, toast, ...room });
if (!COIN) addresses(found && { coin: found.coin.token, creatures: found.siphons.address });
createOrigin($('#origin-list'), $('#origin-note'), { siphons: found?.siphons, world, table, toast });
const explorer = createExplorer({ species: $('#find-species'), trait: $('#find-trait'), number: $('#find-number'), deal: $('#deal'), found: $('#found'), hand: $('#hand') }, { table, onPick: card.openNumber });
const collection = createCollection($('#collection'), { pages, world, table, onOwn: card.openKind, onPick: card.openNumber, share, none: room.none, yours: room.yours, deeds, toast });
/** Opens the collection, where the visitor picks who goes back. */
function letGo(want) { pages.go('collection'); collection.letGo(want); }
const convert = createConvert($('#convert-ways'), { ways: room.ways });
const views = [
  sea, card, explorer, collection, convert, createFront($('#when'), $('#try'), { live, start: room.start }), createDoor($('#door'), { connect, go: pages.go, collect: room.collect }), createYours($('#yours'), room.yours), createPots($('#pot-list'), $('#pot-note'), room.underPots), ...room.views,
];

function draw(state) { for (const view of views) view.draw(state); }
world.changed.on(draw);
draw(world.look());
if (live) follow(card.openNumber); // before that nobody knows who is who

// Before the launch the page looks out for the coin and changes over by itself. Until then one can get ready.
if (MAKER && !live) {
  const near = () => !OPENS || new Date(OPENS) - Date.now() < NEAR;
  createBeat(async () => { if (await ink.find().catch(() => null)) location.reload(); }, () => near() ? LOOK_FOR_COIN : LONG_BEFORE).now();
  if (OPENS) createReady($('#ready'), { ...ink, connect });
}
document.documentElement.classList.add('ready');
