# Low Gods

Gods from the bottom of the sea, as NFTs on Ink. One calls them with SIPHON, the coin of Siphons. Not deployed yet. These are the contracts that hold money or decide anything. The ones that only draw come later.

## How it works

- There are 1,510 gods at most, and they can be called for three days. Whoever has not been called by then never exists. Nobody gets one for free, and there is no list.
- The price starts at 1.51 SIPHON. Every god makes the next one cost 1% more, and every hour without a call halves it, in straight lines between the halves. It never goes under 0.151.
- What a god looks like comes from the hash of the block after its call. Ten are the only ones of their kind, one in each of ten waters.
- All SIPHON goes into one pot (`Altar`, which is `Purse`) and never comes out. Hookit pays everybody who holds SIPHON a part of its trading fees in HKT, this contract too. That HKT belongs to the gods, by how much SIPHON was given for each. One of the ten counts one and a half times, from when it is found.
- Nobody collects anything. Anybody can call `pay` for any gods, and the HKT goes to whoever has them, or into the god's own wallet (ERC-6551) if its owner has switched that on with `feed`. A small program does that once a day.
- Anybody can send more SIPHON to the altar. Then all gods earn more. `Spring` gets the 5% that marketplaces may pay on a resale, and buys SIPHON for the pot with it.

| Contract | What it does |
| --- | --- |
| `Altar` | Where gods are called. It is `Breath`, `Fate` and `Purse` in one |
| `Breath` | The price |
| `Fate` | The looks, and the ten |
| `Purse` | The pot, and who gets which HKT |
| `LowGods` | The collection, an ERC-721 |
| `Spring` | Turns ETH, WETH and HKT from resales into SIPHON for the pot |
| `Reader` | Answers for the page. Only looks |
| `Raise` | Puts up everything in one transaction, once, for one wallet |

## What must always hold

1. SIPHON never leaves the altar, and nobody can move, burn or approve it.
2. `kept` is the sum of `siphonOf` of all gods, and the altar holds at least that much.
3. `counts` is the sum of what all gods count for: `siphonOf`, and half as much again for each of the ten that has been found.
4. The altar never owes gods more HKT than it has. What is lost to rounding is next to nothing.
5. HKT of a god only goes to its owner or into its own wallet, whoever calls `pay`.
6. A god only earns from what comes in after it was called, and one that is found to be one of the ten keeps what it had earned until then, to the crumb.
7. There are never more than 1,510 gods, none after three days, and no more than one of the ten in each water.
8. Nobody can know or choose what a god looks like when they pay, or try again. Letting looks lapse does not help to find the ten.
9. If Hookit does not pay, pays nothing or hangs, gods can still be called, and what is in the altar can still be paid out.
10. The owner can change who draws the gods until that is locked, and name a place for bonds and one for marks, once each. That never makes, moves or blocks a god.
11. Nothing leaves `Spring` but for SIPHON that goes straight to the altar.

## What this relies on

- SIPHON (`0xECFEF29306BFC7b8d4cE714A289a54f251e06338`) and HKT (`0xcf010BA185Fd6ee6027b141e2C32614D673f8258`) are ordinary ERC-20 coins without a fee on transfer.
- Hookit's vault (`0xa340403173Fd30b204F1AE6f649A626a09830C0c`) pays holders. Hookit can shut a holder out. `test/Vault.hex` is its code as it lies on Ink, and `RealVault.t.sol` runs the altar against it.
- Hookit's router (`0x163e77A0Ac77dC88c918527038feac6E8AEB80E8`), for `Spring` only.
- Ink keeps the last 8,191 block hashes (EIP-2935), and makes a block a second.

## Known, and meant to be like that

- Whoever holds more than one god can be paid for all of them by anybody, at any time.
- `Spring` buys with a minimum of 1, in bites of 0.05 ETH or 15,000 HKT, and not twice within a minute. Somebody could trade around a bite. Hookit's 3% fee on each trade should make that cost more than it gains.
- Looks that nobody writes down for 8,191 blocks come from a later block, and such a god is never one of the ten.
- If a contract that cannot use HKT owns a god, its HKT goes there all the same.
- The sequencer of Ink could choose block hashes.

## Tests

```
cd contracts && npm install
cd ../low-gods && npm install && npm test
```
