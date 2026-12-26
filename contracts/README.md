# Siphons, the contracts

10,000 creatures of 151 species on Ink. One coin is one creature: give a coin and a random creature comes up out of the water, throw the creature back and the coin is yours again, less a twentieth of it that is burned. Trading pays everybody who holds in HKT, and the more different species a wallet holds, the deeper it is and the more each of its creatures earns.

The coin itself is made by [Hookit](https://hookit.fun) and trades there against HKT. What is in this folder is everything around it.

    npm install
    npm test

Three AI reviewers who had written none of it have attacked it: the luck, the money, and what the contracts of others could do to it. After that the IdentityMD swarm audited it, four more agents and a judge. [Their report](../audits/2026-12-26-imd.md) is here as they delivered it, with [what became of every finding](../audits/README.md). Then one more reviewer went over what had been changed for that. Everything that anybody found is fixed or named below, and their attacks are the tests in `test/review`. No firm of auditors has looked at it.

## What is here

`src/Siphons.sol` is the collection (ERC-721). It holds the coin of every creature that somebody has, and pays the holders. It is made of these parts:

| Part | What it does |
| --- | --- |
| `Collection` | Names, pictures, transfers, and the marketplace fee (ERC-2981, ERC-721C). |
| `Water` | Which creatures nobody holds, and taking a random one out. All 10,000 are in the water from the first second on. |
| `Species` | Which species a number is. Numbers go down with the depth: 1 is at the surface, 9,985 to 10,000 are the sixteen Travelers. |
| `Draws` | Asks Pyth Entropy for a random number for every dive and waits for it. |
| `Pots` | Six pots of HKT: 60% of what comes in is for every creature alike, 8% each for all creatures in wallets with at least 3, 10, 30, 75 and 151 different species. A pot lets out a small part of what it holds every hour. |
| `Bits` | Sets of creatures, one bit each. |
| `Once` | Nothing can be called from inside itself. |

`src/Till.sol` buys coins on Hookit and dives with them in one signature, or sells what somebody takes out. It keeps nothing.

`src/Booth.sol` receives the 5% that marketplaces pay, buys HKT with it in small bites and hands it to the pots.

`src/Looks.sol` settles what everybody looks like, before the launch. The code that deals the traits and draws the pictures goes onto Ink first. Then the contract asks Pyth for one number, once, in its constructor, and all 10,000 looks follow from the two.

`Siphons` puts up its own `Till` and `Booth`. There is no proxy, no upgrade and no pause.

## The life of a coin

1. `Till.buy` swaps ETH or HKT for coins and calls `Siphons.dive`. Whole coins go down, parts of one stay as change that belongs to the buyer. If Pyth takes no more questions at that moment, all of them stay as change, and the buyer dives with them later.
2. `Draws` pays Pyth and notes who dives for how many. One number brings up at most 8 creatures, so a larger dive asks for several. Every answer is paid for with four to five times the gas that a dive needs today. That is enough for the dearest one as well, when the water is nearly empty and everybody who is left has to be ranked.
3. About three seconds later Pyth calls `_entropyCallback`, and the creatures come up: each one picked from all that are in the water at that moment, all equally likely. Whatever comes back into the water before that can only come up itself. It never makes a number bring up anybody else.
4. `reroll` throws creatures back and dives again. `restyle` swaps one creature for another of the same species. `surface` throws creatures back and takes the coins out, or lets the till sell them.
5. Throwing back burns 5% of a coin. For the first ten minutes after the launch it costs more, from 95% down in a straight line, so that nobody sifts through the water while the crowd is still coming in.

## What has to hold, always

1. **Every creature has its coin.** This contract holds at least one whole coin for every creature that somebody has or that is on its way up, plus everybody's change. Whoever holds a creature can always turn it back into its coin, less the toll.
2. **Every HKT that arrives belongs to the holders.** It leaves only through `claim`, and only to the wallet that earned it. Nobody can be paid twice for the same time, and nobody can take from what others have earned.
3. **Nobody knows, picks or takes back a result.** Not the diver, not the launch wallet, not somebody watching, not a contract. When a dive is paid for, every creature in the water is as likely as any other. Nobody can bring up a better one for themselves, and nobody gets a second try for free. Only the order of several dives at once can be picked, see the end.
4. **Nobody has power here.** The launch wallet can name OpenSea's register as the check for marketplaces or take it away again, and it is the `owner` that lets marketplaces show it the page of the collection. It can change nothing else here, stop nothing and take nothing. Nobody else can do even that. The register would let an owner choose who may sell, so it is told that there is none. Any other marketplace that asks who the `owner` is hears the launch wallet, and could let it edit what that marketplace shows and asks for.
5. **Depth cannot be faked.** A creature counts in one wallet at a time. Moving creatures around, turning up for a moment, and splitting up over many wallets earn nothing extra. In every pot a wallet counts with all of its creatures or, where it does not have enough species, with none, so the same creatures in several wallets never count for more than in one.
6. **Everybody can always leave.** If Pyth does not answer within an hour, the diver can call the dive off and has the coins back, less the toll, as if the creatures had come up and been thrown back. If one of Hookit's contracts fails while fees are collected, in whatever way, dives, payouts and taking coins out go on without it.
7. **The looks cannot be chosen.** Nobody can know Pyth's number when the code goes up, nobody can change the code after it, and nobody can ask twice without everybody seeing it (see below).

## Looks: one number, asked for once

The pieces of the code and the contract that asks Pyth are put up by the [deployer](https://github.com/Arachnid/deterministic-deployment-proxy) that gives the same address to the same bytes on every chain, without any salt. So the address of `Looks` follows from the code, there can be only one contract at it, and it asks only once. For the code as it is now that address is

    0xc2873918496fd3b53be42538e2a91d809ba4075a

It has been public here since 26 December 2026, before Pyth was asked, and that is what counts. Code that is changed, or only cut into other pieces, lies at another address and gets a number of its own. So whoever asked again until the looks pleased him would end up with another address than this one. `Siphons` does not check that itself, but everybody can: `Siphons.LOOKS()` has to be the address above. The site and `tools/verify.mjs` compare it.

`LOOKS.code()` returns the code as a gzip file, `LOOKS.seed()` is Pyth's number, and `LOOKS.page(id)` is a page that draws a creature from nothing but what is on Ink. `LIST` in `Siphons` is the SHA-256 of the list of all creatures with their traits, as the code deals it from the number. `../site/art/deal.js` is the part of the code that deals.

The pictures that marketplaces show lie on Arweave, drawn by the same code.

## What it relies on

| What | On Ink | If it fails or lies |
| --- | --- | --- |
| HKT | `0xcf010BA185Fd6ee6027b141e2C32614D673f8258` | A plain coin without hooks, fees or a blocklist. |
| Hookit's factory | `0xa770FDc230ac498563279D00d0519Ece7b04f109` | Makes the coin, which calls nobody back and refuses transfers only into pools other than its own. Asked once, in `open`, whether the launch wallet launched this coin. |
| Hookit's hook | `0xE6486Ee5C2004D070443b29B5Cf4672133523FFf` | Takes the trading fee and splits it. It has no owner, but it follows Hookit's register of modules, `0xD96BF2ffeA6f6B074b678232d2c9C6091880d518`, which has one. |
| Fee Forward | `0xf192e89e5aB791DA047c72007c76bB56D4766EeF` | Sends the pots' part of the fee here. `open` checks that nobody can point it elsewhere there. A failure costs income, nothing else. |
| Hookit's vault | `0xa340403173Fd30b204F1AE6f649A626a09830C0c` | Pays holders of the coin, so it pays this contract for the coins in the creatures. A failure costs income, nothing else. |
| Hookit's router | `0x163e77A0Ac77dC88c918527038feac6E8AEB80E8` | Used by the till and the booth, never by `Siphons`. Its way between ETH and HKT can be switched off by Hookit. Then the till takes HKT only, and ETH from marketplaces waits in the booth. |
| Pyth Entropy | `0xD458261E832415CFd3BAE5E416FdF3230ce6F134` | Its provider `0x52DeaA1c84233F7bb8C8A45baeDE41091c616506` could stay silent: then `giveUp` after an hour. It also knows its numbers before anybody else and could use that, as in everything that is drawn with Pyth. It cannot take coins or HKT. |
| OpenSea's register | `0xA000027A9B2802E1ddf7000061001e5c005A0000` | Only asked for transfers that a marketplace makes, and only if the launch wallet has named it. Sending a creature yourself is never checked. |

Hookit could stop or redirect what trading pays, by switching off a module or by taking this contract off the list of holders in its vault. No contract of ours can prevent that. It cannot touch the coins that are held here, the creatures, or HKT that has arrived.

## The launch

Hookit's hook does all this by itself, from the settings of the launch. `open` checks that the launch wallet launched the coin, that it is priced in HKT, that its part of the fees comes here for good, and that there are no more than 10,000. The rest of this table it does not check, but everybody can read it at Hookit, and nobody can change it after the launch.

| Setting | Value |
| --- | --- |
| Coins | 10,000, all of them in the pool from the start. None are set aside for anybody. |
| Price at the start | $5,000 for all of them, by Hookit's price for HKT. |
| Trading fee | 3%. It opens at 93% and sinks to 3% within ten minutes. |
| Of every trade after that | 1.04% HKT for everybody who holds, 0.78% HKT for the pots, 0.52% into the pool for good, 0.26% burned, 0.30% Hookit, 0.10% holders of HKT. Nothing for the launch wallet. |
| One trade | At most 1% of all coins, and one trade per wallet and block. |

## Known, and meant to be so

- Fees that a marketplace pays in anything but ETH, WETH or HKT stay in the booth.
- A contract that holds creatures itself, like a vault or a pool for NFTs, moves them as their holder. So it is never checked, and need not pay the fee.
- Now and then a dive also collects for everybody and needs up to 300,000 gas more than the one before it. And every few hours HKT pays its own holders in the middle of trades, so that a purchase, a sale or a payout can need a million more. Whoever sends such calls from a script should add that to the estimate. The site does.
- Coins or creatures of other collections that somebody sends to one of these contracts by mistake stay there. Siphons coins sent straight to `Siphons`, without `dive`, earn for everybody. HKT and Siphons coins sent to the till go to whoever trades there next.
- Pyth's number can be read a moment before it arrives here, and whatever is thrown back in that moment is in the water when it does. So somebody who holds just the creature that this number would have picked first can throw it back, and the diver gets that one instead of another. It costs them the creature and the toll and brings them nothing: whatever they throw back, only that one can come up in place of the one that would have. While most creatures are in the water it is next to impossible as well.
- `open` takes the first coin that fits. If the launch wallet launched two coins that both pay their fees here, whoever opens one of them first decides which one it is. It launches one, and the desk opens it right away.
- Two dives that are on their way at the same time can meet at the same creature. Whichever is answered first has it, and the other one gets the next. Anybody can bring Pyth's answers, in any order. So somebody who has several under way, and is faster than Pyth's machine, can pick the order and with it one of a few outcomes. In a full sea that changes next to nothing. It counts for something when several restyles of a rare species are on their way at once, or when the water is nearly empty.
- For numbers that nobody has, `getApproved` answers with nobody, and `balanceOf` answers with 0 for the zero address. The standard would rather have both fail.
- Rounding always goes against whoever is paid. What is lost by it, a few of the smallest units each time, stays in the contract for good.
- Several people who put their creatures into one wallet, or into one contract, are deeper together than each of them alone. That is what depth is, and it takes trust in whoever holds them.
- While a creature is being restyled it belongs to nobody. It earns nothing for those seconds, and it comes back if there is no other one of its kind. If Pyth stays silent and the restyle is called off, the creature comes back and the toll does not.
- The booth buys HKT without a lower limit on what it gets, but never for more than 0.05 ETH and never twice within a minute. Moving the price for that costs more than it brings.
- How many creatures can be out at once goes down with every coin that is burned.

## Licenses

Code MIT, art CC0.
