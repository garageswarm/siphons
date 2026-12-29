# Siphons, 151 from the deep

The site and the launch desk. Plain modules and plain CSS, without dependencies. Visitors get the page in two files, `packed/main.js` and `packed/main.css`, made out of all the others, so that nobody with a bad connection waits for a hundred of them or is left with a dead page because one got lost. If the script does not come at all, the page says so and offers to load it again. Both files lie here ready made, so any static host serves this folder as it is.

## Before it goes online

Everything that differs from place to place is in `js/config.js`:

- `MAKER` is the wallet that launches. The site follows the first SIPHON coin that this wallet launches for our creatures, and no other. Until there is one the page says that it is not live yet, and shows the coin's address by itself as soon as it is.
- `OPENS` is the time in UTC, or empty. With a time the page counts down to it, and the desk does not launch before.

`index.html` names the site's own address, siphons.ink, in `canonical`, `og:url` and `og:image`. X needs the full address to show a picture for shared links.

## What it asks for, and what it never does

Coins trade on Hookit and creatures on OpenSea. The site sells nothing, and nothing in the code that it loads can take HKT. A visitor signs here to bring creatures up, to throw them back, to take their coins out, and to be paid. For the first of these the contract with the creatures is allowed to take exactly the coins that go in, never more. Looking at a collection, one's own or anybody's, takes no signature. Inside of somebody else's page no wallet connects at all (`js/lib/frame.js`).

## One document, a few pages

The site opens in the trench: one screen, dark, and a lamp for whoever moves it. Everything else is a page of its own in the same document, one open at a time, so nothing has to be scrolled to be found. `js/ui/pages.js` turns them, `js/route.js` keeps the address, and `index.html` has their words.

- `js/art/shades.js` has the colors of the trench for whatever is drawn on a canvas, `css/base.css` the same for the page.
- `js/ui/lamp.js` is the light and the dark around it, `js/ui/water.js` the skin of the water behind everything.
- `js/views/sea.js` is the wall with all 151, `js/ui/wall.js` hangs the pictures and lets them swim to new places, and `js/lib/rows.js` works out where. The poster in `js/art/poster.js` hangs them the same way.
- `js/ui/fit.js` finds out how large pictures can be so that all of them are on the screen at once.
- `js/ui/tall.js` measures how much of the window one really sees. The browser inside of X hides the rest behind its bar.
- `js/views/board.js` is the leaderboard: who owns the most (`js/model/board.js`), and for a visitor how far it is to every level and what it would pay (`levels` in `js/model/pots.js`). `js/ui/ladder.js` draws the way to all 151, there and in the bar at the foot.
- In the hand there is less room than one would think, because the browser's own bars take a good part of it. So the header steps aside while one scrolls down (`js/ui/shy.js`), the bar at the foot is one line that unfolds when it is pressed (`js/views/log.js`), dialogs come from below (`css/sheet.css`), and a finger that is drawn sideways turns the cards (`js/ui/swipe.js`). Each sheet in `css` has what a small window changes at its end.
- `js/model/names.js` knows what people call the 151. The search and the font both use it.
- `js/art/letters.js` writes with Siphons Deep, the font in which a name is its creature. `../type` makes it. It weighs more than all the rest, so only those who search or write load it.

## Where the looks come from

`art/deal.js` deals the traits of all 10,000 from one number. Before the launch the page shows examples. For the launch the same code goes onto Ink, Pyth draws the number, and from then on the page reads it from the contract, deals everybody again in the visitor's browser and shows whether it comes out the same. The list is public then, but the page keeps the looks of whoever is in the water to itself (`shown` in `js/model/world.js`).

- `art/engine.js` is the artwork: the traits of one creature in, one SVG out. `art/species` holds the drawings, `art/dex.js` the 151 in order of depth. `art/files.js` makes the two files that every creature has on Arweave, a still picture and one that moves.
- `art/whole.js` is what goes onto Ink: all of the above in one. `tools/drawing.mjs` packs it.

## Before and after

`js/main.js` asks Ink whether there is a coin. Until there is one it opens `js/before`, which shows what there is already and pretends nothing, keeps asking, and changes over by itself. Then it opens `js/live`, the world on Ink. Both describe themselves with `js/model/world.js`, so the views need not know which one they show, and each has an `open.js` that says what a visitor can do.

- `js/model` knows the rules: species, depth, the table, the water, what somebody has caught, the pots, the ranking of owners. `water.js` and `pots.js` follow `contracts/src/parts` to the letter.
- `js/ink` talks to Ink: calls, nodes, the coin, the creatures, the visitor's wallet, signing. It never touches the page. Everything that is asked in the same breath travels in one question, every visitor starts with another one of the public nodes, and whoever is slow, down or behind is passed over (`rpc.js`). `abi.js` carries the function names, written by `tools/selectors.mjs`. `wallets.js` finds the wallets that a browser has, also those that only turn up once the page has loaded, and `wallet.js` takes what they say in every way they say it.
- `js/live/dives.js` waits for what is on its way up, and helps if Pyth's machine is late.
- `js/ink/history.js` asks Ink's explorer what a wallet has been paid so far, because nodes only look back a few hours. `js/live/earned.js` adds what still waits.
- `js/ink/till.js` and `js/live/trades.js` buy and sell in one signature through our own till. Only the desk loads them, to try everything out.
- `js/views/collection.js` shows what a wallet has caught, and lets its owner pick who goes back, for their coins or for others. Doubles never go without that. `#0x…` is the address of anybody's.
- `js/art` paints what is not a creature: the cells in the water, the way down (`deep.js` how the water looks, `descent.js` how one moves through it), the logo, the pictures to share.
- `js/views` holds one file for each part of the site, `js/ui` what they share, `js/deeds.js` the moves and the words for what came of them, `js/route.js` the addresses that open a creature or a collection.
- `desk` launches: the wallet, the drawing code and Pyth's number, the art onto Arweave, a dress rehearsal on a copy of live Ink, the creatures, the coin, the marketplace fee. `desk/?rehearsal` does all of it with a worthless test coin.
- What the pages may load and where they may ask stands in their first lines, as a Content-Security-Policy, so that it holds on any host.

## Rules worth keeping

- If anything in `art` or in `contracts/src/Looks.sol` changes, run `node tools/drawing.mjs --write` and the tests. The address of the looks changes with it, so this is over once the code lies on Ink.
- If a contract changes, run `node tools/code.mjs --write`, `node tools/source.mjs --write` and `node tools/selectors.mjs --write`. The desk launches with what is in `desk/code.js` and hands `desk/source.json` to the explorer.
- After any change to a file of the page run `node tools/files.mjs --write`. It packs the page again (`tools/pack.mjs`) and gives every file its version, so that nobody gets a mix of old and new ones.
- A creature's number says which species it is, and together with Pyth's number how it looks. The numbers go down from the surface, and the last sixteen are the Travelers.
- The coin's address has to sort after HKT's. Hookit's code cannot deepen the pool otherwise. The desk only launches at such an address, chosen so that two launches by somebody else in between do not matter.
- The booth buys HKT, and Hookit does not let anybody buy and sell in the same block. So it only runs when somebody collects, never with a sale.
- Prices run in a rush. `coin.js` measures how fast and leaves that much room (`slack`) for whoever trades through the till, and more for whoever buys for a sum (`atLeast`).

## Licenses

Art CC0. Code MIT. Fonts Bagel Fat One, Figtree and Siphons Deep, all three SIL Open Font License 1.1.
