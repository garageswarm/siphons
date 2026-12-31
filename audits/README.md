# Audits

Three so far, all by the IdentityMD swarm: AI agents, not a firm of auditors.

## Low Tide, the second one, December 31, 2026

[2026-12-31-low-tide-imd-18-agents.md](2026-12-31-low-tide-imd-18-agents.md) is the report on [low-tide](../low-tide) at commit `0d3b0fb`, with the fixes from the first one in, exactly as it was delivered (SHA-256 `baf1df2a94ee74ace9a3cdd15b7144fce9c83aff1c87b64c73790f6bcf3c1dc9`). Nine areas, each looked at by two agents who did not know of each other: one who starts from the code, one who starts as an attacker. The job is [647c7c11](https://api.imd.fun/goals/647c7c11-c86b-446b-ae10-691fcfc1616f). Nothing critical or high. Nobody found a way to take SIPHON or HKT that is not theirs.

What became of it, all of it before anything was put up:

| Finding | What it was | Now |
| --- | --- | --- |
| F1, medium | If something else launches first, the level doubles, more SIPHON fits into an idea that was nearly full, and those who fed it early get a smaller part of its fees. | Stays, and is written down in the README and the FAQ. Everybody pays the same for their part, and can take theirs back until the launch. |
| F2, medium or low | A recipe was asked twice in one launch and could answer differently the second time. | Fixed. It is asked once. `Pad.sol`, `LowTide.sol` |
| F3, low | Whoever had an idea could post it again and so replace what was written down. | Fixed. Once only. `Ideas.sol` |
| F4, low or medium | A recipe could add a plugin of Hookit that makes selling dearer. | Fixed. The only one it can use is the one that buys NFTs. `Pad.sol` |
| F5, low | Two dear sales in a row, or one from the very top, still took the next lots off sale. | Fixed. What is remembered goes up by half at most, once in 36 hours. `Clock.sol` |
| F6, low | A cheap sale, after a halt that nobody has reported or of a small lot that nobody wanted, makes the next lots of the same xStock start lower. | Less often: without a sale in the last week a lot asks Hookit where to start. The rest is written down. `Stall.sol` |
| F7, low | Whoever has the keeper's key can write a recipe that lets in nobody else, and launch there at a low tide of their own. | Written down. Giving up the key ends it. |
| F8, low | A coin could launch while its xStock was halted, and the ten minutes with a limit went by without any trading. | Fixed. `LowTide.sol` |
| F9, low | Who launched late burned a fifth of all that was on an idea, even if it took much less by then. | Fixed. A fifth of what it takes. `Ideas.sol`, `LowTide.sol` |
| F10, low | Whether something is a stock was looked up twice. If the answer changed in between, an idea could never launch. | Fixed. It is looked up once, when it gets on a list. `Rounds.sol` |
| F11, F12, low | A call to Hookit or Quotrons that uses up all gas would have stopped the sales of a coin, or the tap. | Fixed. Each of them gets a limit. `Shares.sol`, `Tap.sol` |
| F13, low | If Quotrons had said yes and not taken the WETH, it would have stayed in the tap. | Fixed. What counts is what has gone, and the rest goes to Siphons. `Tap.sol` |
| F14, low | The queue of lists had no end. | Fixed. No more than two can wait. `Rounds.sol` |
| F15, low | One wei sent here stopped launches by contracts that cannot receive ETH. | Fixed. `LowTide.sol` |
| F16, low | Whoever has one wei on a full idea can take it back just before a launch, which then fails. | Stays. It works for whoever brings that wei. |
| F17, low | Whoever gives as much again to a lot starts it over. | Stays, it costs them all of that. |
| I4, I8, U1 | A full idea took nothing without saying so, amounts were cut without a check, and a price of zero would have counted. | Fixed. `Ideas.sol`, `Clock.sol`, `LowTide.sol` |
| All others, info | | By design, or written down in the README. |

The tests for that are in [low-tide/test/Second.t.sol](../low-tide/test/Second.t.sol). These fixes have been reviewed by nobody outside yet.

## Low Tide, the first one, December 31, 2026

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
