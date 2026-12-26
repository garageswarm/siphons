# Audits

[2026-12-26-imd.md](2026-12-26-imd.md) is the report of the IdentityMD swarm on commit `ca9e372`, exactly as it was delivered (SHA-256 `21fee25be024ad0c4e23d15cb4a25100b306af93ba75be7bd466bddaf6fcf2e5`). Four agents each took one area, and a judge reproduced, merged and ranked what they found. The job is [5830c6aa](https://api.imd.fun/jobs/5830c6aa-6004-43c0-8580-9a1f87f5ef4e). These are AI agents, not a firm of auditors.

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

## After that

One more AI reviewer, who had written none of it, went over what had been changed for these findings. All of this was before anything was put up, too.

| What it was | Now |
| --- | --- |
| With fewer than about a thousand creatures left in the water, ranking them could take more gas than an answer gets. It would have failed, and somebody could have picked the moment to bring it. | Fixed. Ranking takes a third of that, and every answer gets more. `Bits.sol`, `Draws.sol`, and the tests in [Last.t.sol](../contracts/test/review/Last.t.sol) |
| Whoever has several answers under way can pick their order. | Written down. |
| The till had no lock of its own. Uniswap's lock protects it, and nothing could be taken. | It has one now. `Till.sol` |
| Six sentences about gas, order and lost coins were not true for the new code. | Corrected. |

Our own rehearsal on a copy of live Ink then found that the booth's gas was too tight for trades in which HKT pays its holders. It has enough now, and a test for that.
