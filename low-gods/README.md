# Low Gods

Gods from the bottom of the sea, as NFTs on Ink. One calls them with SIPHON, the coin of Siphons. Not deployed yet. These are the contracts that hold money or decide anything. The ones that only draw come later.

## How it works

- There are 1,510 gods in the end, always. They can be called for three days. Those that nobody has called by then come up for nothing, to whoever has given the most for a god (`Kin`). There is no list, and nobody gets one before the others.
- The price starts at 0.755 SIPHON. Every god makes the next one cost 1% more, and every three hours without a call halve it, in straight lines between the halves. It never goes under 0.151.
- What a god looks like comes from the hash of the block after its call. Ten are the only ones of their kind, one for each of ten waters. A god is one of them with a chance of as many as nobody has found yet, in as many gods as are still to come. So before the first call every god has the same chance, one in 151, and in the end all ten are found.
- All SIPHON goes into one pot (`Altar`, which is `Purse`) and never comes out. Hookit pays everybody who holds SIPHON a part of its trading fees in HKT, this contract too. That HKT belongs to the gods, by how much SIPHON was given for each. The first 151 count one and a half times, the next 359 one and a quarter times (`Early`), and one of the ten one and a half times on top of that, from when it is found.
- Nobody collects anything. Anybody can call `pay` for any gods, and the HKT goes to whoever has them, or into the god's own wallet (ERC-6551) if its owner has switched that on with `feed`. A small program does that once a day.
- Anybody can send more SIPHON to the altar. Then all gods earn more. `Spring` gets the 5% that marketplaces may pay on a resale. It turns that into HKT and sends it to the altar, where it is shared out like all other HKT.

After three days, or once all 1,510 have been called, nobody can call any more. If some are missing, anybody does this:

1. `settle`, until everybody who was called has a look.
2. `share(Reader.fair())`, once. It counts how many come to each god: one after the other they go to the one for which the most SIPHON was given for each head, itself and its kin.
3. `rise(many)`, until there are 1,510. A god shares what was given for it, and its HKT, evenly with its kin. They belong to whoever has that god in the moment in which they come. So this should happen right after the end, and a small program does it within a minute or two.

| Contract | What it does |
| --- | --- |
| `Altar` | Where gods are called. It is `Breath`, `Fate`, `Purse` and `Kin` in one |
| `Breath` | The price |
| `Early` | How much more early ones count |
| `Fate` | The looks, and the ten |
| `Kin` | The gods that nobody has called |
| `Purse` | The pot, and who gets which HKT |
| `LowGods` | The collection, an ERC-721 |
| `Spring` | Turns ETH, WETH and HKT from resales into HKT for all gods |
| `Reader` | Answers for the page. Only looks |
| `Raise` | Puts up everything in one transaction, once, for one wallet |

## What must always hold

1. SIPHON never leaves the altar, and nobody can move, burn or approve it.
2. `kept` is the sum of `siphonOf` of all gods, and the altar holds at least that much. While the kin of a god come, the parts of those that are not there yet are missing in that sum, and wait for them.
3. `counts` is the sum of what all gods count for (`partOf`): `siphonOf` times one and a half, one and a quarter or one, and half as much again for each of the ten that has been found. Kin do not change that, only who counts for how much of it, and here as well the parts of those that are not there yet wait for them.
4. The altar never owes gods more HKT than it has. What is lost to rounding is next to nothing.
5. HKT of a god only goes to its owner or into its own wallet, whoever calls `pay`.
6. A god only earns from what came in after it was called, but for what was there before the first god. Kin get their part of everything that the god they come to has not been paid yet, and that one has as much less. Nobody else gets more or less because of them. One that is found to be one of the ten keeps what it had earned until then, to the crumb.
7. There are never more than 1,510 gods, and nobody can call one after three days. Kin only come when nobody can call any more and somebody has counted, and then there are exactly 1,510.
8. Who gets kin is fair: nobody gets one if somebody else would have had more SIPHON for each head with it. `share` takes exactly one number and works once, and nobody can choose who gets how many.
9. Nobody can know or choose what a god looks like when they pay or bring up kin, or try again. Letting looks lapse does not help to find the ten, and there is never more than one of the ten for each water.
10. If Hookit does not pay, pays nothing or hangs, any wallet can still call gods by itself, and what is in the altar can still be paid out. Only through another contract one cannot call, settle or bring up kin while Hookit has HKT for the gods that it does not pay, because that is how somebody in the middle of a trade could get a part of what others have earned.
11. The owner can change who draws the gods until that is locked, and name a place for bonds and one for marks, once each. That never makes, moves or blocks a god.
12. Nothing leaves `Spring` but for HKT that goes to the altar, and ETH that the router turns into HKT for the altar.

## What this relies on

- SIPHON (`0xECFEF29306BFC7b8d4cE714A289a54f251e06338`) and HKT (`0xcf010BA185Fd6ee6027b141e2C32614D673f8258`) are ordinary ERC-20 coins without a fee on transfer.
- Hookit's vault (`0xa340403173Fd30b204F1AE6f649A626a09830C0c`) pays holders. Hookit can shut a holder out. `test/Vault.hex` is its code as it lies on Ink, and `RealVault.t.sol` runs the altar against it.
- Hookit's router (`0x163e77A0Ac77dC88c918527038feac6E8AEB80E8`), for `Spring` only.
- Ink keeps the last 8,191 block hashes (EIP-2935), and makes a block a second.

## Known, and meant to be like that

- Kin go to whoever has a god when they come, so somebody can buy a god that is for sale in the last moment to get them. The page tells holders to take theirs off the market before the end.
- HKT that comes before the first god goes to the gods of the first call, because there is nobody else whose it could be.
- Hookit lets anybody push what it has for the altar to it, and pays them half a percent of that. Our program fetches it often, so that there is never much to push.
- Of the ten waters, six are 4% likelier than the other four. If the one of a water has been found already, a god that would be it is the one of the next water.
- Whoever holds more than one god can be paid for all of them by anybody, at any time.
- `Spring` buys with a minimum of 1, in bites of 0.05 ETH, and not twice within a minute. Somebody could trade around a bite. Hookit's 3% fee on each trade should make that cost more than it gains.
- Every call writes down looks: as many as it adds, two more, and a sixteenth of those that wait. Looks that nobody writes down for 8,191 blocks come from a later block, and such a god is never one of the ten. If that happens to one of the last gods, fewer than ten may be found.
- If a contract that cannot use HKT owns a god, its HKT goes there all the same, and so do its kin.
- The sequencer of Ink could choose block hashes.

## Tests

```
cd contracts && npm install
cd ../low-gods && npm install && npm test
```
