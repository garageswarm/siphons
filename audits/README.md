# Audits

Two so far, both by the IdentityMD swarm: AI agents, not a firm of auditors.

## Low Tide, December 31, 2026

[2026-12-31-low-tide-imd.md](2026-12-31-low-tide-imd.md) is the report on [low-tide](../low-tide) at commit `1702c69`, exactly as it was delivered (SHA-256 `b35e0ce3004a28c8a7b3b6a29b0fe150a0ca228c1afb98ffb3517ca61c8a866c`). Four agents each took one area, and a judge reproduced, merged and ranked what they found. The job is [4661993f](https://api.imd.fun/jobs/4661993f-24e5-4b03-9a65-22d4db18d65b). Nobody found a way to take SIPHON or HKT that is not theirs, to claim twice, or to launch around the rules.

What became of it, all of it before anything was put up:

| Finding | What it was | Now |
| --- | --- | --- |
| 1, high | Whoever buys a lot could say what it may cost, but not how much has to be in it. Somebody faster could swap it for a quarter of the goods at the same price. | Fixed. `buy` takes the least amount as well. `Clock.sol` |
| 2, medium | A lot that is on its way down from the very top got cheaper while its xStock was halted. | Fixed. It comes down as soon as anybody calls `gather` or `putUp` during the halt, and goes up again after it. That needs enough gas now, because otherwise anybody could take down lots that are not halted. `Clock.sol` |
| 3, low | What the agent of a coin at Hookit could not pay into a frozen pocket would have stayed there for good. | Fixed. The pocket can fetch it, and every `gather` tries that. `Pocket.sol`, `Shares.sol` |
| 4, low | One small lot bought far too dear took the following ones off sale for 36 hours. | Fixed. One sale raises the memory by half at most, and the next lot is down at its worth after about 32 hours. After a real rise of more than four times the first lots go for less than they are worth. `Clock.sol` |
| 5, low | A launch replaced a real last sale by Hookit's launch prices. | Fixed. A sale of the last seven days counts more. `LowTide.sol` |
| 6, low | The auctions would have stopped in February 2106. | Fixed. `Clock.sol` |
| 7, low | A stolen keeper's key could open many lists on the same day, each with a tide at 151. | Fixed. Each list begins at least a week after the one before. `Rounds.sol` |
| 8, low | A recipe could say something else at the launch than when people fed the idea. | Fixed. What a coin will be is written down when its idea is posted, and nothing else launches. `Ideas.sol`, `LowTide.sol` |
| 9, info | Our stand-in for Hookit was stricter or laxer than the real one in three places. | It does the same as the real one now. `test/stand` |
| 10, info | What was tried and where nothing was found. | |

Every finding has a test in [low-tide/test/Audit.t.sol](../low-tide/test/Audit.t.sol), and we have checked that each of them fails without its fix. The fixes themselves have been reviewed by nobody outside yet.

## Siphons, December 26, 2026

[2026-12-26-imd.md](2026-12-26-imd.md) is the report of the IdentityMD swarm on commit `ca9e372`, exactly as it was delivered (SHA-256 `21fee25be024ad0c4e23d15cb4a25100b306af93ba75be7bd466bddaf6fcf2e5`). Four agents each took one area, and a judge reproduced, merged and ranked what they found. The job is [5830c6aa](https://api.imd.fun/jobs/5830c6aa-6004-43c0-8580-9a1f87f5ef4e).

What became of it, all of it before anything was put up:

| Finding | What it was | Now |
| --- | --- | --- |
| 1, medium | Whoever restyles could read Pyth's number, throw back other creatures of the species, and so choose what comes up. The same for dives while the water is nearly empty. | Fixed. Every number ranks the creatures, and the first one that is in the water comes up. What somebody throws back can only come up itself. What remains is the order of several answers, which the README of the contracts names. `Water.sol` |
| 2, low | What a trade did not use stayed in the till. | Fixed. It goes on to whoever trades. `Till.sol` |
| 3, low | The same drawing code can be cut into other pieces, and then lies at another address with a number of its own. | The sentence was wrong and is corrected. What counts is that the address was public before Pyth was asked. |
| 4, low | A router that eats all of its gas made payouts expensive. | Fixed. The booth gets 3,500,000 gas and no more, which is enough for every trade there is. `Siphons.sol` |
| 5, low | `open` takes any fitting launch of the launch wallet, and does not check all of its settings. | By design, and written down now. The desk opens the coin right after it is launched. |
| 6, info | Other marketplaces than OpenSea hear that the launch wallet is the owner. | By design, and written down now. |
| 7, info | `tokenURI` answered for numbers that nobody has. | Fixed. The same of `getApproved` and `balanceOf` does no harm, and is written down now. |
| 8, info | On another version of Foundry an answer measures more gas, and the margin is thinner than the sentence said. | Every answer now gets 350,000 gas more, and the sentence says how much it is. `Draws.sol` |

The attacks of findings 1, 2, 4 and 7 are tests in [contracts/test/review/Swarm.t.sol](../contracts/test/review/Swarm.t.sol). They failed on the code of that commit and pass now.

### After that

One more AI reviewer, who had written none of it, went over what had been changed for these findings. All of this was before anything was put up, too.

| What it was | Now |
| --- | --- |
| With fewer than about a thousand creatures left in the water, ranking them could take more gas than an answer gets. It would have failed, and somebody could have picked the moment to bring it. | Fixed. Ranking takes a third of that, and every answer gets more. `Bits.sol`, `Draws.sol`, and the tests in [Last.t.sol](../contracts/test/review/Last.t.sol) |
| Whoever has several answers under way can pick their order. | Written down. |
| The till had no lock of its own. Uniswap's lock protects it, and nothing could be taken. | It has one now. `Till.sol` |
| Six sentences about gas, order and lost coins were not true for the new code. | Corrected. |

Our own rehearsal on a copy of live Ink then found that the booth's gas was too tight for trades in which HKT pays its holders. It has enough now, and a test for that.
