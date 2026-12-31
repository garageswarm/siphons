# Low Tide

151 creatures live in the water. People feed one of them SIPHON, and when it has enough, its coin launches on [Hookit](https://www.hookit.fun) in the same transaction, paired with a tokenised stock (xStock). One coin per creature, ever, so 151 at most. Any number of coins can share an xStock. Built on top of [Siphons](https://siphons.ink), which is live on Ink. **Low Tide is live** at [siphons.ink/low-tide](https://siphons.ink/low-tide/) since December 31, 2026. The first coin can launch from January 1, 2027, 00:00 UTC.

Audited twice by the IMD swarm on December 31, 2026: at commit `1702c69`, and with 18 agents at `0d3b0fb`. What they found and what became of that is in [audits/README.md](../audits/README.md).

    cd ../contracts && npm install
    cd ../low-tide && npm install && npm test

The tests run against the real Siphons contracts in `../contracts`. Compiling everything at once needs more than 6 GB of memory. `sh parts.sh` does it in pieces.

## Where it is on Ink

| | |
|---|---|
| `LowTide` | [0x0af2a5435bD96f63D9626d6A6F194eF9c0200297](https://explorer.inkonchain.com/address/0x0af2a5435bD96f63D9626d6A6F194eF9c0200297) |
| `Rounds` | [0x64f1b84452fcb80e700E30EdAB45e49eCB3167C5](https://explorer.inkonchain.com/address/0x64f1b84452fcb80e700E30EdAB45e49eCB3167C5) |
| `Tap` | [0xCDD6d0ee05E16ff0D5A40f07993Cea5A74FF9093](https://explorer.inkonchain.com/address/0xCDD6d0ee05E16ff0D5A40f07993Cea5A74FF9093) |
| `Fire` | [0xd7A27296a506722F669c3eFc2413Ae0eE12b134f](https://explorer.inkonchain.com/address/0xd7A27296a506722F669c3eFc2413Ae0eE12b134f) |
| `Ferry` | [0xed25b11fD6f973c767bed65F7179c942616b6F32](https://explorer.inkonchain.com/address/0xed25b11fD6f973c767bed65F7179c942616b6F32) |
| `TapFerry` | [0xb8cAf9F2ef2B76C91BaFeBFd26d8879906db6Fb4](https://explorer.inkonchain.com/address/0xb8cAf9F2ef2B76C91BaFeBFd26d8879906db6Fb4) |
| `FireFerry` | [0x7460D7a12309A11ea2A9Eaac800ae14D1B0Bc760](https://explorer.inkonchain.com/address/0x7460D7a12309A11ea2A9Eaac800ae14D1B0Bc760) |
| `PaysHolders` | [0xB7c8cDEc92b7ee055c65f1eb1fa5ee41B212eEE4](https://explorer.inkonchain.com/address/0xB7c8cDEc92b7ee055c65f1eb1fa5ee41B212eEE4) |

All of it went up in one transaction through the deployer at `0x4e59b44847b379578588920cA78FbF26c0B4956C` with salt 0, so each address follows from the code in this folder and what the constructors were told. `robot.mjs` and `watch.mjs` run as a GitHub Action every few minutes. They have no key: one puts the coins' pictures online, the other checks that everything is as it should be.

## How it works

1. **Post.** Anybody posts an idea: a creature, a name, a ticker, an xStock. That burns 0.151 SIPHON.
2. **Feed.** Anybody puts SIPHON on it, and can take it back or move it until it launches.
3. **Launch.** The call that brings it to the level (`surface`) burns a fifth of the SIPHON it took and launches the coin. The rest goes back to the feeders, claimable from the next second on.
4. **Trade.** The coin trades on Hookit. 1.1% of every trade comes back here and pays the feeders and the author in HKT. The rest of it buys SIPHON and burns it.

The numbers for launch: `Terms { each: 151e18, least: 15.1e18, first: 151e18, burns: 30.2e18 }`.

## Of $1,000 traded, $30 are fees

| | |
|---|---|
| $7 | coin holders, in the xStock (Hookit's Holder Airdrop) |
| $5 | the coin's own pool (Hookit's Deepen LPs) |
| $1 | buys and burns the coin (Hookit's Auto-Burn) |
| $6 | feeders, in HKT (`Shares`) |
| $4 | buys and burns SIPHON (`Fire`) |
| $1 | the author of the idea, in HKT (`Shares`) |
| $3 | Quotrons, as WETH (`Tap`) |
| $3 | Hookit, $1 of it for HKT holders |

Low Tide's $11 arrive in two streams: $7 as the creator's part of Hookit's 1% base fee, $4 through Fee Forward. Without an xStock (later rounds) Quotrons gets nothing and its $3 deepen the pool.

## The contracts

| | |
|---|---|
| `src/LowTide.sol` | The main contract, built from the parts below. Holds the SIPHON on ideas and the HKT that people can claim. |
| `parts/Tide` | How much SIPHON the next launch takes. The first coin always takes 151. After a launch the level is twice what that one took, and falls back within three days to what it took, at most 151. After a quiet week it halves every week, never under 15.1. |
| `parts/Ideas` | Post, put, move, take back. An idea never takes more than the level asks for. What its coin will be on Hookit is written down once, as a hash, when it is posted, and nothing else can come up for it. |
| `parts/Shares` | Splits what a coin earned: 6 of 11 parts for feeders, 1 for the author, 4 for `Fire`. The first two open over ten days (4x³ − 3x⁴). |
| `parts/Clock`, `parts/Stall` | A falling price auction that sells what a coin earned for HKT. No permission. Hookit's prices only say where a lot starts if there has been no sale of that xStock for a week. Buyers say how much has to be in a lot. A lot that cannot be moved, because the xStock is halted, comes down before it gets cheaper. |
| `parts/Pad` | Our launchpad number on Hookit. Paused, except inside one launch. Sets everything that is the same for every coin. |
| `src/Rounds.sol` | The lists of what a coin can be paired with. The keeper can add a list with a week's notice, one a week and never more than two ahead, and nothing else. Whether something is an xStock is looked up once, when it gets on a list. |
| `recipes/*` | What a coin does with its own part of the fee. `PaysHolders` for launch, `BuysCreatures` for later rounds. |
| `src/Fire.sol` | Sells its HKT for SIPHON in the same kind of auction and burns that SIPHON. |
| `src/Tap.sol` | Sells Quotrons' part for WETH and donates it to its terminals. |
| `src/Pocket.sol`, `src/Everybody.sol` | One pocket per coin for its income. It can also fetch what the coin's agent at Hookit could not pay in. A token everybody has one of, because Hookit's wallet limit needs a gate. |
| `src/Ferry.sol` | Buys a lot and pays for it by selling it on Hookit, in one transaction. Holds nothing in between. |

## What must always hold

1. SIPHON leaves `LowTide` in two ways only: back to whoever put it in, or burned at a launch. At most `burns / each` of it burns.
2. HKT in `LowTide` covers everything feeders and authors can ever claim, for any order of calls.
3. Nobody claims twice, or for SIPHON they took back or moved before the launch.
4. SIPHON borrowed for one transaction cannot launch anything: nothing comes back in the block timestamp of the launch.
5. Nothing launches on our launchpad except through `surface`. Never two coins for one creature.
6. The first coin of a round never takes less than 151, however long that takes.
7. The split of a coin never changes after its idea is posted, and a recipe cannot touch our part, Quotrons' part or the gate.
8. The keeper of `Rounds` can add lists, hand the key over or give it up. No say in live coins, SIPHON or HKT.
9. No coin, xStock, buyer, author or feeder that misbehaves can stop others from claiming, taking back or launching.
10. A lot never sells under half of its last price, except on the way down from the very top.

## What it relies on

- **Hookit**: launchpads, launch factory, hook, fee escrow, and the modules Gated Buy (4) and Fee Forward (37). If Hookit stops, nothing new launches. SIPHON can still be taken back, and shared HKT can still be claimed.
- **Hookit's prices**: a launch needs a fresh one. Without it `surface` reverts and nothing burns.
- **xStocks** are wrapped tokens by Backed, who can pause or freeze them.
- **HKT and SIPHON** are plain Hookit coins without callbacks.
- **Quotrons**: its builder register and its terminals. If neither takes the WETH, it goes to Siphons.

## Known and intended

- No owner, no upgrade, no way to repair anything.
- The very first coin can take forever if too few people feed. SIPHON can always be taken back.
- For the first ten minutes a wallet can spend a 25th of what the coin starts at. More wallets get around that.
- An idea launches with everything that is on it. If the level has dropped since, only a fifth of what it takes by then burns.
- What a feeder gets of the fees is their part of all the SIPHON on the idea at the launch. If the level is high at that moment, because something else has just launched, there is more on it and everybody's part is smaller. Somebody with a lot of SIPHON can bring that about: launch a coin of their own and then fill up another idea. They burn a fifth of all they put in, and pay as much for their part as everybody else. Until the launch everybody can take theirs back.
- Whoever launches a coin can buy the first 3.7% of it in the same transaction. With 25 wallets that is about half of all coins for $25,000.
- Before a list begins, or while Hookit has no price for an xStock, somebody can fill an idea and leave again. `surface` still works for whoever brings enough.
- Which of Hookit's hooks runs a coin is Hookit's default on the day of the launch.
- Whoever has the keeper's key can write a recipe that only lets them in, and use up creatures in a list of their own, one every three days at best. Giving the key up for good ends that.
- `claim`, `gather`, `putUp` and `forward` can be called by anybody for anybody. Money only goes to whoever earned it.
- Income waits until somebody buys the lot. If nobody does, nothing is lost and nothing is paid.
- An idea whose creature has got its coin stays where it is until its feeders take their SIPHON back.
- Coins that share an xStock share the price memory of the auction, which is about the xStock and not about the coin.
- Two coins can have the same name and ticker, with different creatures.
- Names and pictures are not checked.
- SIPHON on ideas earns HKT on Hookit like all SIPHON. That goes to all Siphon NFTs (`passOn`), not to whoever put it there.
- Somebody can overpay for a small lot to make the next ones start higher. That raises it by half at most, once in 36 hours, so the next lot is down at its worth after about 32 hours instead of 24.
- If nobody buys a lot that comes down from the very top for some hours, it goes for less, and the next ones start lower too.
- Whoever has one wei on a full idea can take it back right before a launch. Call `surface` with a little SIPHON of your own to be safe.
- After a real rise of more than four times within a few days the first lots go for less than they are worth, until the price memory has caught up.
- A halted lot only comes down if somebody calls `gather` or `putUp` during the halt.
- Small amounts of other coins that Hookit airdrops to HKT holders stay in `LowTide` for good.

## How it was tested

- 145 tests in Foundry, all passing. Twenty one of them are for what the audits found (`test/Audit.t.sol`, `test/Second.t.sol`). Among them three invariants over random orders of calls (all SIPHON accounted for, all HKT accounted for, the launchpad shut) and a simulated crowd over 420 days that launches 84 coins on ten xStocks.
- `test/stand` stands in for Hookit and Quotrons, written after their verified source on Ink. Since the audit it also keeps what it cannot pay, as the real ones do.
- Trial runs with the real contracts of Hookit, Quotrons and the xStocks on a local copy of Ink (December 31, 2026), with all fixes in. Nothing was sent. The first coin with all fees, claims and burns: 47 checks. Ten xStocks: 20 checks. Later rounds: 34 checks.
- Slither 0.11.6 lists 117 results, one of them "high": reentrancy in `surface`, which is behind the lock that all entry points share. We found no real problem among the high and medium ones.
- Not done: a review by anybody outside after the fixes for the second audit, an audit by people, and real wallets.
