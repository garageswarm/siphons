// Puts the page together. The dark, the lamp and the pictures do not wait for anything. Everything else waits for Ink to say
// whether there is a coin, because then it also says from which number everybody's looks are dealt. Until there is one, the
// page plays with a made up world.
import { MAKER, OPENS, SYMBOL } from './config.js';
import { $, $$, calm } from './lib/dom.js';
import { createInk } from './ink/index.js';
import { createBeat } from './live/beat.js';
import { openLive } from './live/open.js';
import { createTable } from './model/table.js';
import { follow } from './route.js';
import { SEED } from './sample/index.js';
import { openSample } from './sample/open.js';
import { createAsk } from './ui/ask.js';
import { createConnect } from './ui/connect.js';
import { createGiants } from './ui/giants.js';
import { createLamp } from './ui/lamp.js';
import { createPages } from './ui/pages.js';
import { createShow } from './ui/show.js';
import { createTall } from './ui/tall.js';
import { toast } from './ui/toast.js';
import { createWater } from './ui/water.js';
import { createBoard } from './views/board.js';
import { createCard } from './views/card.js';
import { createDoor } from './views/door.js';
import { createExplorer } from './views/explorer.js';
import { createFront } from './views/front.js';
import { createHome } from './views/home.js';
import { createLatest } from './views/latest.js';
import { createLog } from './views/log.js';
import { createOrigin } from './views/origin.js';
import { createPots } from './views/pots.js';
import { createReady } from './views/ready.js';
import { createReveal } from './views/reveal.js';
import { createSea } from './views/sea.js';
import { createShare } from './views/share.js';
import { drawStill } from './views/still.js';
import { createWrite } from './views/write.js';

const LOOK_FOR_COIN = 5000, LONG_BEFORE = 60000, NEAR = 600000, TRY_AGAIN = 4000; // ms: between two looks for the coin when it is near, and before that, and when that is
const AT_HOME = calm.matches ? .6 : .9; // how dark it is around the headline, see js/ui/lamp.js. Not as much where the lamp stands still

// ---- what does not wait

createTall();
const water = createWater($('#water')), lamp = createLamp();
let table = null, card = null;
const home = createHome($('#deep'), $('#tide'), { lamp, onPick: kind => card?.openKind(kind) });
const show = createShow($('#share'), { toast });
let share = null, reveal = null;
const sea = createSea($('#species'), { about: number => table.about(number), onPick: (kind, number) => card?.openKind(kind, number), go: name => pages.go(name), share: () => share(), lamp });
const write = createWrite({ paper: $('#paper'), text: $('#words'), make: $('#write-picture'), other: $('#write-other'), font: $('#write-font') }, { show, water, toast });
const pages = createPages($$('.page'), $$('#ways a'));
pages.turned.on(({ page, from }) => {
  if (from) water.ripple(from);
  lamp.set(page === 'home' ? { dark: AT_HOME, way: home.way } : { dark: 0 });
  if (page === 'species') sea.enter(); else sea.leave();
  if (page === 'write') write.enter();
});
pages.start();
drawStill({ steps: $$('[data-kinds]'), split: $('#split-list') });
createGiants();

// ---- which world

const ink = createInk({ maker: MAKER, symbol: SYMBOL });
/** While Ink does not answer nobody can know whether there is a coin, so it keeps asking. */
async function find() {
  for (;;) {
    try { return await ink.find(); } catch { toast('Ink is not answering right now. Trying again.', { open: true }); }
    await new Promise(done => setTimeout(done, TRY_AGAIN));
  }
}
const found = await find(), live = !!found;
table = createTable(live ? found.siphons.looks.seed : SEED);
const given = { table, sea, toast, go: pages.go, share: () => share(), reveal: (dive, before) => reveal.play(dive, before) };
const room = live ? await openLive({ ink, ...found, ...given }) : openSample(given), { world, deeds, more } = room;
share = createShare({ world, table, show });
reveal = createReveal($('#reveal'), { world, table, deeds, share, get: more.get, toast });
document.documentElement.classList.toggle('live', live);

// ---- its views

card = createCard($('#card'), { table, toast, ...room });
createOrigin($('#origin-list'), $('#origin-note'), { siphons: found?.siphons, table, toast });
const explorer = createExplorer({ species: $('#find-species'), trait: $('#find-trait'), number: $('#find-number'), deal: $('#deal'), found: $('#found'), hand: $('#hand') }, { table, onPick: card.openNumber });
const log = createLog($('#log'), { top: $('#try') });
const views = [
  sea, card, explorer, createFront($('#when'), $('#try'), { live }), createDoor($('#door'), room.door), createLatest($('#latest'), $('#latest-list'), { table, onPick: card.openNumber }), createPots($('#pot-list'), $('#pot-note'), room.underPots),
  createBoard($('#board'), $('#board-list'), $('#board-note'), { world }), ...room.views,
];
$('#try').addEventListener('click', room.start);

function draw(state) { for (const view of views) view.draw(state); log.draw(state, room.guide(state)); }
world.changed.on(draw);
draw(world.look());
follow(card.openNumber);

// Before the launch the page looks out for the coin and changes over by itself. Until then one can get ready.
if (MAKER && !live) {
  const near = () => !OPENS || new Date(OPENS) - Date.now() < NEAR;
  createBeat(async () => { if (await ink.find().catch(() => null)) location.reload(); }, () => near() ? LOOK_FOR_COIN : LONG_BEFORE).now();
  if (OPENS) ink.wallet.resume().then(() => createReady($('#ready'), { ...ink, connect: createConnect({ ...ink, ask: createAsk($('#ask')), toast }) }));
}
document.documentElement.classList.add('ready');
