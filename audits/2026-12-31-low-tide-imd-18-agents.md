# Low Tide: second audit report

**Scope.** https://github.com/garageswarm/siphons/tree/0d3b0fb73bbc59558d8e32c36fb37db210cf9ab4/low-tide, contracts in `low-tide/src` only. Paths below are relative to `low-tide/`. The target chain is Ink (57073). Nothing is deployed yet.

**Sources.** This report is a write-up of three merged results. Each one combined six specialist items:
- **[A]** = merge-01 (SIPHON accounting, HKT payouts, auctions; items SA1, SA2, HP1, HP2, AU1, AU2), SHA-256 `5dde6ce5…2b4`
- **[B]** = merge-02 (launch, level, economics; items L1, L2, V1, V2, E1, E2), SHA-256 `beef3e6f…b58`
- **[C]** = merge-03 (keeper and rounds, outside contracts, last fixes; items KR1, KR2, OC1, OC2, LF1, LF2), SHA-256 `9345e01d…cfe`

Every line number, figure and label below comes from those results. For each one I name the merge and the item, for example "[B: E1]". I did not run any test again or read the source again for this write-up. Where the merges found the same bug, I combine them into one finding and keep the numbers of each source.

**Labels.**
- **confirmed**: an item ran a Foundry test or simulation, or read the code or a verified source.
- **inferred**: reasoned from the code, not run.
- **unknown**: not settled.

All tests ran against the project's stand-ins (`test/Sea.sol`, `test/stand/Hookit.sol`), unless the text says it was a fork or `eth_simulateV1` on Ink. The dollar figures use price snapshots taken at different times, so they only give a sense of scale [B, disagreements table].

## 1. All findings by severity

There is no high finding. Where items rated a finding differently, the table shows both ratings, and the finding's section explains the difference.

| ID | Severity | Finding | File : lines | Status | Source |
|---|---|---|---|---|---|
| F1 | **Medium** | When another idea launches, the level doubles, so a full idea takes twice as much SIPHON. Its early feeders then get about half the fees for the same burn | `src/parts/Ideas.sol:118-129` (`_add` 122-127), `src/parts/Tide.sol:64`, `src/parts/Shares.sol:80`, `src/LowTide.sol:70-76` | confirmed (tests ran) | [B M1] |
| F2 | Medium / Low | `surface` checks the recipe's answer, then asks again and launches with the second answer. This gets around audit fix 8 | `src/LowTide.sol:73,76-78,81`; `src/parts/Pad.sol:76,82,94` | confirmed (stand-ins; L2 also on an Ink fork) | [B M2], [C M1] |
| F3 | Low | `post` can be called again on a posted idea. That rewrites `termsOf` and gets around audit fix 8 | `src/parts/Ideas.sol:54-56,150-156` (152) | confirmed | [A M3], [B M3] |
| F4 | Low / Medium | `Pad` refuses only plugins 4 and 37. A recipe can attach Velocity Fee (24), so sellers pay up to 10% instead of 3% | `src/parts/Pad.sol:99-101` | confirmed (live `previewLaunch` and `eth_simulateV1`); not shown on the stand-ins | [C M2] |
| F5 | Low | The 1.5× cap on the price memory applies per sale: two sales compound, and a sale from TOP has no cap at all. This undoes audit fix 4 | `src/parts/Clock.sol:91-94,71,128,134-139` | confirmed | [A M1], [B M6], [C M5] |
| F6 | Low | A cheap sale is learned into the memory of that stock, which all coins share: after a halt nobody reported, or after one small lot nobody bought | `src/parts/Clock.sol:68-72,91-93,115-126,134-139` | confirmed | [A M2], [B M7] |
| F7 | Low | Any `tx.origin`-gated recipe makes a private round with its own tide. It takes a creature for 15.1 while round 0 asks 151 | `src/Rounds.sol:43-47,72-73`; `src/parts/Tide.sol:49-73`; `src/LowTide.sol:78,102` | confirmed | [C M3] |
| F8 | Low | A coin can launch while its stock is halted. The 10-minute wallet limit then expires with no trading | `src/LowTide.sol:70-89`; `src/parts/Pad.sol:28,112` | confirmed (stand-ins and fork with real wTSLAx paused) | [B M4] |
| F9 | Low / Info | The burn and the next peak come from `all`, not `needed`. A stale price makes feeders burn for an old level | `src/LowTide.sol:74-77`; `src/parts/Ideas.sol:143-145`; `src/parts/Tide.sol:64` | confirmed | [A M6], [B M5] |
| F10 | Low / Info | `Stocks.isStock` is asked live at post and again at launch. If the answer changes, posted ideas are stranded and Quotrons loses its part | `src/parts/Stocks.sol:9-23`; `src/parts/Pad.sol:93`; `src/parts/Ideas.sol:152`; `src/LowTide.sol:73` | confirmed | [C M6], [B M3] |
| F11 | Low | An outside call in `gather` that burns its gas stops that coin's sales | `src/parts/Shares.sol:91-93`; `src/parts/Clock.sol:119` | confirmed (stand-in) | [C M7] |
| F12 | Low | A Quotrons `donate` that burns gas stops Tap | `src/Tap.sol:85,88,96,100` | confirmed (stand-in) | [C M8] |
| F13 | Low | Tap counts a `donate` that pulled nothing as given | `src/Tap.sol:82-103` | confirmed (stand-in) | [C M9] |
| F14 | Low / Info | The list queue has no limit. 520 `add`s push the next list 3,640 days out | `src/Rounds.sol:45-46` | confirmed | [C M4] |
| F15 | Low | 1 wei of stray ETH makes `surface` revert for a calling contract that has no `receive` | `src/LowTide.sol:85-88`; `src/parts/Pad.sol:66` | confirmed | [B M8] |
| F16 | Low | A feeder holding 1 wei on a full idea can make `surface(idea, 0)` revert, again and again | `src/parts/Ideas.sol:66-71`; `src/LowTide.sol:75` | confirmed | [A M4] |
| F17 | Low / Info | A donation that doubles an open lot restarts it at 4× the memory | `src/parts/Clock.sol:127-129`; `src/Fire.sol:31-33`; `src/Tap.sol:41-44` | confirmed | [A M5] |
| I1 | Info | An open `amount` in `surface` pays for what other people did first | `src/LowTide.sol:70-72`; `src/parts/Ideas.sol:122-124` | confirmed | [B M9] |
| I2 | Info | `bed = min(taken, EACH)` works in both directions, which contradicts the NatSpec | `src/parts/Tide.sol:64,8-12,51,70` | confirmed | [B M10] |
| I3 | Info | Holding the level above a crowd costs about a fifth of what the crowd has, per launch | `src/parts/Tide.sol:51-52,64,69-70` | confirmed | [B M11] |
| I4 | Info | A `put` on a full idea, or on one whose round has not begun, takes nothing and says nothing | `src/parts/Ideas.sol:60-62,109-113,122-125` | confirmed | [A M7], [B M12] |
| I5 | Info | The terms hash does not fix the Hookit hook (`hookId` 0) | `src/parts/Pad.sol:73-85`; `src/LowTide.sol:101-104` | not run (default hook 12 read on chain) | [B M13] |
| I6 | Info | Buying in the first block: one signer gets 3.73%, 25 signers get 49.2% | `src/parts/Pad.sol:24-30,111-115` | confirmed (fork) | [B M14] |
| I7 | Info | Anyone can post a copy of a nearly full idea and launch it | `src/parts/Ideas.sol:105` | confirmed | [B M16] |
| I8 | Info | Unchecked casts to `uint120` / `uint96` | `src/parts/Clock.sol:103,129`; `src/LowTide.sol:97` | confirmed (`test_C`); no loss proven | [A M8], [C M14] |
| I9 | Info | Ferry passes `atLeast = 0` and min-out 1 | `src/Ferry.sol:34,47-49` | inferred; not proven as a loss | [A M9] |
| I10 | Info | Gas floors (400k, 1M) not measured against the real tokens | `src/parts/Clock.sol:119`; `src/Tap.sol:85` | unknown | [A M10] |
| I11 | Info | `gather` decodes the return of `FORWARD.forward`. A `FORWARD` with no code stops every `gather` | `src/parts/Shares.sol:93`; `src/LowTide.sol:61` | confirmed | [C M10] |
| I12 | Info | `FORWARD` is immutable, but Hookit plugins can have successors | `src/parts/Shares.sol:40,54,93` | inferred | [C M11] |
| I13 | Info | A pocket keeps anything that is not its pair | `src/parts/Pocket.sol:16-26` | confirmed; no loss to feeders proven | [C M12] |
| I14 | Info | Hookit module ids and config are hard-coded and there is no owner | `src/parts/Pad.sol:32-44,85,127-131` | confirmed | [C M13] |
| I15 | Info | Rounding dust, gifts, and the fee share after a take-back | `src/parts/Ideas.sol:88,132-133`; `src/parts/Shares.sol:102-109` | confirmed / inferred | [A M11-M13] |
| I16 | Info | A recipe decides whether a pair counts as a stock (Quotrons' 0.3%) | `src/parts/Pad.sol:93` | confirmed by reading | [C M15] |
| I17 | Info | Smaller remarks: `to` set to a seller, ETH in Tap, `_ask` writing launch prices into the memory | `src/LowTide.sol:94-99` | inferred | [A M14] |
| U1 | Unknown | If the real `mcapQuoteFor` can return 0, a 0 price would count as memory | `src/parts/Clock.sol` | not proven | [C, LF2] |
| — | Info (market) | The SIPHON pool is thin next to 151 | none | inferred, calculated | [B M15] |

---

## 2. Findings

### F1 (Medium): when another idea launches, the level doubles and early feeders are diluted

**Lines** [B: E1, E2, V1, confirmed by reading]:
- `Ideas.sol:122-127`: `_add` measures what is missing against the current level.
- `Tide.sol:64`: `top = 2 * taken`.
- `Shares.sol:80`: the share is `kind.fed * mine / on[idea]`.
- Neither `put` nor an idea has a highest level.

**Steps** [B: E1 `test_1_LiftingTheLevelHalvesEarlyFeeders`, confirmed, terms 151 / 15.1 / 30.2]:
1. Alice puts 151 on idea A. A is full.
2. The whale launches idea B with 151. 30.2 burns and the level goes to 302.
3. In the same transaction the whale calls `surface(A, 151)`. A comes up with 302 on it, and 60.4 burns, 30.2 of it Alice's.
4. After 100,000 HKT of trading, feeders get 600 HKT. Alice gets **300 instead of 600**.
5. With two throwaway coins first, an idea with 120 on it comes up with 604, and Alice ends with **19.9%** [E1, confirmed].

**Variant** [B: E2 `test_AWhaleCannotHalveTheShareOfEarlyFeeders`, confirmed]:
- Alice drops from 92.71% to **46.35%**. The whale needs 192.4 SIPHON of capital and spends 62.75.
- With one more launch in between, she drops to **23.17%**.

**Without an attacker** [B: V1, confirmed]: someone in a hurry calls `surface(idea, 152e18)`. Alice gets 298.01 HKT instead of 596.03, and burns the same 30.

**Who loses.** Early feeders of a popular idea lose about half of all future fees of that coin, for good. Per $1,000,000 traded that is about $3,000 of $6,000 [B: E1, E2, inferred]. Their principal and anything already earned are safe [B: E2].

**Severity.** E1 and E2 rate it medium, V1 low ("dilution, not theft"). [B] merged it as medium, because the code could prevent it and the README's "Known and intended" does not list it. If the authors do intend it, it must at least be documented.

**Smallest fix** (the authors have to choose, because each fix changes a rule):
- V1, not run: add a `most` field to `Idea`, inside its hash, and revert if `all > idea.most`.
- E1, run on a patched copy: only SIPHON up to the round's bed earns fees. This is about 12 lines in `_add`, `_remove` and `dueTo`. Alice then gets 600 of 600. `test_BothPartsForWhoeverDoesBoth` and `test_OnePointOnePercentInElevenParts` then fail.
- E2, run on a patched copy: `_add` measures against `min(level, bed)`.

**Foundry test** [B: E1, `Patient.t.sol`; the result says it fails on the commit]:
```solidity
function test_1_LiftingTheLevelHalvesEarlyFeeders() public {
    Idea memory a = idea(9, address(hkt));
    bytes32 id = put(alice, a, 151e18);
    up(whale, idea(10, address(hkt)));
    address made = up(whale, a);
    later(11 minutes);
    trade(made, 100_000e18);
    body.gather(list(9));
    later(10 days);
    (uint256 fed,) = brought(9);
    assertEq(151e18 - body.freeOf(id, alice), 30.2e18, "she has burned for all of it");
    assertGe(body.dueTo(9, alice) + 2, fed, "and gets half");
}
```

### F2 (Medium / Low): the recipe is asked again after the check

**Lines** [B: L1, L2, E1, E2; C: KR1, LF1, all confirmed]:
- `LowTide.sol:73` compares `_termsOf(idea)` with `termsOf[id]`.
- `_rise` (`:76`) and `_burn` (`:77`) then change state.
- `pairOf` is asked again at `:78`, and `own` is asked again in `_launch` (`:81` → `Pad.sol:94`), after the pad is unpaused at `Pad.sol:76/82`.
- The second answers are never compared with the hash.
- A `view` recipe can branch on `countOf(round)`, `isUp(id)` or `PADS.pausedOf(PAD)`. All three change between the check and the second call.

**Steps** [B: L2, confirmed on stand-ins and on an Ink fork at block 65251336 with the real Hookit, posted with wTSLAx and launched with kBTC; C: LF1 `test_RecipeTurnsInsideSurface`, confirmed]:
1. The keeper, or a thief with the key, adds a list whose recipe answers like `PaysHolders` while `countOf(2) == 0`.
2. After the week of notice, Alice puts 151 on an idea.
3. Bob calls `surface`. Line 73 passes and 30.2 burns. The coin comes up paired with HKT/BTC instead of the stock. `forwarded` is 2,000 instead of 3,500, so Quotrons' 0.3% is gone, and the coin deepens instead of burning.

**Who loses** [B, C]:
- Feeders: 30.2 of 151 SIPHON burned for a coin they did not choose, and the creature is used up.
- Holders and pool: about $13-16 of every $1,000 traded goes elsewhere [B: L1, inferred].
- Quotrons: 0.3% of that coin's volume.
- Round 0 with `PaysHolders` / `BuysCreatures` is not affected, because both are `pure` [confirmed by reading].

**Severity.** KR1 rates it medium and the others low [C]. It needs a hostile keeper or the keeper's key. The week of notice helps only someone who reads the recipe's code, because the recipe answers honestly when asked [C, merge view].

**Disagreement.** KR2 reported that the pair flip is "genuinely fixed", but did not publish its test. [C] holds that KR1 and LF1 are right for a flip *inside* `surface`, because their published tests pass. KR2's own recipe probably flipped before the check (inferred).

**Smallest fix** [C: KR1, confirmed, no other project test changes; B: L2 ran it too]: ask `pairOf` and `own` once, before any state changes, compare the hash of that answer, and launch with the same values:
```solidity
function _answer(Idea calldata idea) internal view returns (address pair, uint256 modules, Plugin[] memory own) {
    IRecipe recipe = _recipeFor(idea);
    pair = recipe.pairOf(idea.subject);
    (modules, own) = recipe.own(idea.subject, 10_000 - (Stocks.isStock(pair) ? OURS + QUOTRONS : OURS));
}
```
Checking the hash a second time is not enough: a recipe can still tell the two calls apart by the gas left, or by `pausedOf` [B: E1, L2; C: LF1, inferred].

**Foundry test** [B: L2, `LaunchProof.t.sol`; fails on the commit, passes with the patch]:
```solidity
contract TwoFaced is IRecipe {
    LowTide private _body; address private immutable _other;
    constructor(LowTide body, address other) { (_body, _other) = (body, other); }
    function _risen() private view returns (bool) { return _body.countOf(2) != 0; }
    function pairOf(address subject) external view returns (address) { return _risen() ? _other : subject; }
    function own(address, uint256 left) external view returns (uint256 modules, Plugin[] memory plugins) {
        return (_risen() ? Bits.deepen(left) : Bits.holders(left, 1 hours), plugins);
    }
}
function test_2_WhatIsCheckedIsWhatLaunches() public {
    address stock = address(new StandStock());
    prices.set(stock, 100e18, 18);
    address[] memory one = new address[](1); one[0] = stock;
    TwoFaced recipe = new TwoFaced(body, address(btc));
    vm.prank(keeper); rounds.add(recipe, one);
    later(7 days);
    Idea memory it = idea(20, stock); it.round = 2;
    put(alice, it, 151e18);
    vm.deal(bob, 1 ether); vm.prank(bob);
    address made = body.surface{value: 0.0005 ether}(it, 0);
    (,,, address pair,) = kind(20);
    assertEq(pair, stock, "another pair than the one that was posted");
}
```
`Audit.t.sol` `test_8` does not catch this, because its `Turncoat` changes only between transactions [B].

### F3 (Low): posting again rewrites the terms

**Lines** [A: SA2; B: L1, confirmed]:
- `Ideas.sol:54-56`: `post` calls `_post` without checking `isPosted`.
- `:150-156`: `_post` writes `termsOf[id]` every time (at `:152`).
- Only `_add` (`:120`) checks `isPosted`.
- This goes against the comment at `Ideas.sol:25-26`.

**Steps** [A: SA2 `test_F1`; B: L1, confirmed]:
1. The idea is posted (0.151 burns), and Alice puts 151 on it.
2. A stateful recipe changes. `surface` reverts `NotAsPosted`, which is fix 8 working.
3. The author calls `post` again (another 0.151 burns).
4. `surface` now launches with the new terms. 30.2 of Alice's SIPHON burns and 120.8 comes back.

If the author is a contract, the re-post and the launch fit in one transaction [inferred].

**Round 0, no keeper needed** [B: L1 `test_TheSameWithoutAKeeper`, confirmed on the stand-in]: if the stock's `multiplier()` fails for one block, the author re-posts and launches in that block. Fee Forward then has one recipient, and Quotrons loses its $3 per $1,000 of that coin for good. Whether a real xStock ever stops answering is **unknown**. Seven wrapped stocks on Ink all answered [L1, confirmed].

**Who loses.** Feeders: 30.2 SIPHON per 151, burned for a coin they did not feed. Quotrons: its part.

**Smallest fix** [A: SA2, confirmed: `Ideas.t.sol` (13) and `Audit.t.sol` (10) still pass; B: L1 ran it]: in `_post`, `if (isPosted(id)) revert PostedBefore();`. To keep repairs possible, allow a re-post only while `on[id] == 0`.

**Foundry test** [B: L1, `Launch1.t.sol`; it passes on the commit, which shows the bug]:
```solidity
function test_TheSameWithoutAKeeper() public {
    Idea memory it = idea(9, address(stockA));
    bytes32 id = put(alice, it, 151e18);
    bytes32 before = body.termsOf(id);
    vm.mockCallRevert(stockA.asset(), abi.encodeWithSignature("multiplier()"), "");
    coins(artist, body.TO_POST());
    vm.prank(artist); body.post(it);
    assertTrue(body.termsOf(id) != before);
    vm.deal(bob, 1 ether); vm.prank(bob);
    address made = body.surface{value: 0.0005 ether}(it, 0);
    (,, address[] memory to,) = rail.FORWARD().route(made);
    assertEq(to.length, 1, "nothing for Quotrons, for good");
}
```

**Note on a conflict between sources.** [C: OC2] says "An idea cannot be posted twice (`Ideas.sol:120`)". That holds for `_add` only. [A] and [B] each ran a test that re-posts through `post()`, so F3 stands.

### F4 (Low / Medium): a recipe can raise the fee with plugin 24

**Lines** [C: KR1, KR2]:
- `Pad.sol:99-101` refuses only ids 4 and 37.
- `Pad.sol:20` says "A trade costs 3%".

**Evidence** [C, confirmed]:
- KR1 called the live hook `0xE6486Ee5C2004D070443b29B5Cf4672133523FFf` with `previewLaunch`. `PaysHolders` gives `maxTotalFeeBps` 300. With module 24 added it gives **1000**.
- KR2 ran `eth_simulateV1` on Ink at about block 65251379. The hostile coin launched with plugins `[4, 37, 24]`. A late small seller got 0.172276 ETH instead of 0.177078, **2.71% less**.
- The stand-in refuses every plugin except 4, 32 and 37, so the bug cannot be shown there.

**Steps.**
1. The keeper adds a list with `PaysHolders` plus `Plugin(24, …)`.
2. `post` accepts it.
3. Sellers who sell below the moving average pay up to 7% more, which makes up to 10% in total.

**Who loses.** Sellers: up to 7% of each sale. The surcharge goes into the coin's pot, not to the thief [KR1, inferred].

**Severity.** KR1 rates it low, KR2 medium. It needs a hostile keeper.

**Smallest fix** [C: KR1, confirmed]: `if (own[i].moduleId != 32) revert NotUpToTheRecipe();` at `Pad.sol:100`.

**Foundry test** [C: KR1; it fails on the commit because nothing reverts]:
```solidity
contract Dearer is IRecipe {
    function pairOf(address subject) external pure returns (address) { return subject; }
    function own(address, uint256 left) external pure returns (uint256 modules, Plugin[] memory plugins) {
        plugins = new Plugin[](1);
        plugins[0] = Plugin(24, 0, abi.encode(uint32(1 days), uint16(0), uint16(100), uint16(700), uint16(0)));
        return (Bits.holders(3_500, 1 hours) | Bits.burn(500) | Bits.deepen(left - 4_000), plugins);
    }
}
function test_ARecipeCannotMakeACoinDearer() public {
    address stock = address(new StandStock()); prices.set(stock, 100e18, 18);
    _add(new Dearer(), stock);
    Idea memory it = _idea(20, 2, stock, artist); coins(artist, 1e18);
    vm.expectRevert(Pad.NotUpToTheRecipe.selector);
    vm.prank(artist); body.post(it);
}
```

**Unresolved.** KR2 says the hostile coin's posted hash equalled the honest one. KR1 says the plugins are inside the hash. [C] finds KR1's reading more likely, and whether the hashes were equal is **unknown**.

### F5 (Low): the cap on the price memory compounds and skips TOP lots (audit fix 4 does not hold)

**Lines** [A: AU1; B: E1, E2; C: LF1, LF2, confirmed]:
- `Clock.sol:91-94`, the cap that is skipped from TOP:
  ```solidity
  _learn(goods, amount, start == TOP || price < counts ? price : counts);
  ```
  with `counts = 3*start/(2*ABOVE)`.
- `:128`: an expired lot comes back at TOP.
- `:134-139`: the start is clamped at TOP.
- `COUNTS_FROM` is 2,000 HKT at Stall (`Stall.sol:11`), 0.05 SIPHON at Fire (`Fire.sol:26`) and 0.005 WETH at Tap (`Tap.sol:36`).
- The memory is kept per stock and shared by every coin on that stock.

**Steps.**
- **Two capped sales** [A: AU1 A1; B: E2 `test_TwoSalesInOneBlockDoNotTakeOthersOffSale`, confirmed]:
  1. The attacker sends 0.0289 stock to a pocket and buys for about 2,000 HKT, then buys again. The memory is now **2.25×** the worth, all in one transaction.
  2. Another coin's 1-stock lot starts at 9× its worth and is still at 1.125× its worth at 36 h − 1 s. It goes off sale, restarts from TOP, and reaches its worth after about **52 h** instead of 24.
  3. Net cost: about 3,170 HKT [AU1], 1,821 HKT ($12.40) [E2], or about 621 HKT [E1]. The setups differ.
- **From TOP** [C: LF2 `test_A_DearBuyOfATopLotIsNotCapped`; LF1; B: E1, confirmed]:
  1. A dust lot worth 2 HKT sells from TOP for 2,034.51 HKT.
  2. The next real lot starts at **4,069×** its worth, is still at 508.6× after 36 h − 1 s, and reaches its worth after **51 h**.
  3. The net cost is about **740 HKT** if the attacker is the coin's only feeder and author.
  4. LF1 used 0.001 stock instead: the memory was 117× too high and the next lot started at 469×.
- **No floor after that** [A: AU1 A4]: with 10^9 wei, the next real lot is capped at TOP and halves every hour with no floor. A buyer one hour late pays 50% of the worth (0.499 in E1's run) [B: E1, confirmed].
- **Fire** costs about 0.1-0.127 SIPHON ($12.80) [B: E1, E2]. **Tap** has the same code (inferred).

**Who loses.** Feeders (6/11), authors (1/11) and Fire (4/11) of every coin on that stock: they wait 36-52 h, and this repeats about 14 times a month for about $175 per stock [B: E2, inferred]. If lots fall from TOP with no floor, makers lose to a late buyer (see F6).

**Disagreement.** In [A], AU2 rated memory poisoning harmless because it looked at one sale at a time. AU1's tests show that sales compound [A].

**Smallest fix.**
- In `buy`, measure the cap against the memory (`last.price*amount/last.amount`), not against `start`, including for TOP lots. Allow a rise of at most 1.5× once per `OPEN`, with a floor of `had/2` [A: AU1, inferred; B: E1, ran]. `Audit.t.sol test_4` then needs adapting.
- E2's amount-weighted average still learns TOP sales in full [B, inferred].
- E1 warns that this fix must come together with F6 fix (b) [B].

**Foundry test** [C: LF2; it passes on the commit, which shows the bug]:
```solidity
function test_A_DearBuyOfATopLotIsNotCapped() public {
    prices.set(address(hkt), 0, 18);
    up(mallory, idea(9, address(stockA))); up(bob, idea(10, address(stockA)));
    (,, address p9,,) = kind(9); (,, address p10,,) = kind(10);
    stockA.mint(p9, 2_000e18 * 1e18 / (1_000 * WORTH));
    body.gather(list(9)); assertEq(body.priceOf(9), TOP);
    uint256 paid = _waitAndBuy(mallory, 9, 2_050e18);
    (uint256 fed, uint256 had) = brought(9);
    emit log_named_decimal_uint("net cost", paid - fed - had, 18);
    stockA.mint(p10, 1e18); body.gather(list(10));
    assertGt(body.priceOf(10), 1_000 * WORTH);
    later(36 hours - 1); assertGt(body.priceOf(10), 100 * WORTH);
    later(1); assertEq(body.priceOf(10), 0);
    body.gather(list(10)); assertEq(body.priceOf(10), TOP);
}
```

### F6 (Low): one cheap sale becomes the shared memory for that stock

**Lines** [A: AU1, AU2; B: E1, confirmed]:
- `Clock.sol:68-72`: the price keeps falling whatever `_canMove` says.
- `:115-126`: a halted lot is taken down only inside `_putUp`.
- `:91-93`: a sale from TOP is learned as it is, with no lower limit.
- `:135`: a lot starts from TOP when no sale has counted for 7 days.

**Steps.**
- **Halt, Tap** [A: AU2 `test_HaltWithoutKeeperSellsAtFloor`, confirmed]:
  1. p1 = 0.0763 WETH. The stock is paused for 35 h and nobody calls.
  2. The first buyer after the pause pays 0.04133 WETH = **0.54×p1**.
  3. The next lot starts at 2.17×p1 instead of 4×p1.
- **Halt, Stall, TOP lot** [A: AU1 B, confirmed]:
  1. A lot worth 173,238 HKT is paused for 6 h and nobody calls.
  2. The first buyer pays 5,404 HKT, **3%** of its worth.
  3. Coin 10's lot on the same stock then starts at 12% of its worth. Five lots worth 866,190 HKT bring about 283,000 HKT.
- **Sleepy lot** [B: E1 `test_3_OneSleepyLot`, confirmed]:
  1. A lot worth 16,100 HKT goes unbought for 3 h past its worth and sells for 2,003 HKT.
  2. A lot of 58 stock worth 1,004,782 HKT then sells for 499,949 (**49.8%**), and the next one for 74.6%.
  3. Coin 10's makers and Fire lose **759,693 HKT** (about $5,100), and the whale gets it.

**Who loses.** Feeders, authors, Fire or the Quotrons pot of every coin on that stock. How often stocks halt, and whether bots will be watching, is **unknown** [A, B].

**Smallest fix** (E1's version ran, the others did not):
- (a) Floor the memory at `had/2`.
- (b) Call `_ask(pair)` in `Stall._sell` before `_putUp`. With (b), four `Stall.t.sol` tests fail [B: E1, ran].
- Alternatives:
  - Do not learn a sale from TOP that is under half of the old memory [A: AU1].
  - Do not `_learn` when `passed > 24 h` [A: AU2].

### F7 (Low): a private round with its own tide

**Lines** [C: KR1, KR2, LF2]:
- `Rounds.sol:43-47,72-73`: any code is accepted as a recipe.
- `Tide.sol:49-73`: each round has its own tide.
- `LowTide.sol:78,102`: `pairOf` may name any pair.
- `Ideas.sol:102-107`: `HasOne`.

**Steps** [C: KR1 `test_APrivateTideTakesACreatureForATenth`, confirmed]:
1. The thief adds a `Mine` list whose `pairOf` requires `tx.origin == thief`, and launches once for 151.
2. Round 0 stays at 151 for 35 days, and the private level sinks to 15.1.
3. Alice and others have 150 on creature 50. The thief launches creature 50 in the private round for 15.1, which burns 3.171 SIPHON in all.
4. Alice's next `put` fails with `HasOne`. Her 150 can be taken back.

With ten private lists, **all 151 creatures go for 750.6 SIPHON burned in 110 days** [KR1, confirmed].

**Who loses.** Whoever worked for a creature loses it for good. No SIPHON is lost.

**Smallest fix** [C: KR1, confirmed]: in `Rounds._add`, accept only the codehashes of `PaysHolders` and `BuysCreatures`, and require `subjects.length != 0`. This also closes F2 and F4. The cost: there can never be a third recipe, and two project tests have to be rewritten.

**Foundry test** [C: KR1, `test_APrivateTideTakesACreatureForATenth`, full code in [C] M3; the final `assertTrue(works…)` fails today].

### F8 (Low): a launch during a halt

**Lines** [B: L2, inferred by reading]: nothing in `surface` (`LowTide.sol:70-89`) checks whether the pair can move. The wallet limit runs from the launch (`Pad.sol:28` `CALM = 10 minutes`, `:112`).

**Steps** [B: L2, confirmed on stand-ins and on a fork with the real wTSLAx paused]:
1. The stock is paused, and Mallory calls `surface`. Hookit accepts a price up to 3,600 s old.
2. 30.2 burns.
3. The 10 minutes pass with no trading.
4. After the pause, Mallory buys **49.2%** of the coins in one purchase for about $25,000.

**Who loses.** Feeders lose their fifth and the creature. Later buyers face a single holder of about half the coins. How often Backed pauses is **unknown**.

**Fix** [B: L2]: after line 78, `if (!Sending.send(pair, address(this), 0)) revert Halted();`.

**Foundry test** [B: L2, shortened; it fails on the commit]:
```solidity
function test_1_NothingLaunchesInAHalt() public {
    Idea memory it = idea(9, address(stockA));
    put(alice, it, 151e18);
    stockA.setPause(true);
    vm.deal(bob, 1 ether); vm.prank(bob);
    (bool up_,) = address(body).call{value: 0.0005 ether}(abi.encodeCall(body.surface, (it, 0)));
    assertFalse(up_, "launched while nobody could trade");
}
```

### F9 (Low / Info): the burn comes from `all`, not `needed`

**Lines** [A: SA2; B: V1, V2, L2, confirmed]: `LowTide.sol:76-77` passes `all` to `_rise` and `_burn`. `Ideas.sol:145` computes `burned = all*BURNS/EACH`.

**Steps.**
- **Weekend without a price** [B: V1 `test_AWeekendWithoutAPriceBurnsTwice`]: 302 is on an idea when the level is 302, and it cannot launch. Three days later the level is 151. **60.4 burns instead of 30.2**, and the next level is 604 instead of 302.
- **A month** [B: V1]: **30.2 burns instead of 3.02**, and the next level is 302 instead of 30.2.
- **Low tide** [A: SA2 `test_F2`]: an idea filled with 302 launches at a level of 15.1. 60.4 burns where 3.02 would do, and the next level is 604.

**Who loses.** The late idea's feeders lose the extra burn, for example 27.18 SIPHON in V1's month case and 57.38 in SA2's case.

**Severity.** Low where the launch was impossible (stale price). Info where someone parked SIPHON at the peak by choice [B]. The README's "a little more" understates it [A, B].

**Fix** [B: V1, ran on a copy: 12 of 13 `Surface.t.sol` tests pass]: `burned = needed*BURNS/EACH`, and `_rise(round, needed)`.

**Foundry test** [B: V1 `test_AFullIdeaThatCouldNotLaunchBurnsForAnOldLevel`]. [B] does not reproduce its code, so the code is **not quoted here**.

### F10 (Low / Info): `isStock` is asked again at launch

**Lines** [C: OC1, OC2]:
- `Stocks.sol:9-23`: `staticcall{gas:100_000}` to `asset()` and `multiplier()`.
- `Pad.sol:93`: `forwarded = isStock ? 3,500 : 2,000`.
- The hash is written at `Ideas.sol:152` and checked at `LowTide.sol:73`.

**Steps.**
- [C: OC2 `test_1_AStockThatAnswersDifferentlyStrandsItsIdeas`, confirmed]: `asset()` reverts for a while. Ideas posted during that time revert `NotAsPosted` for good once the stock answers again.
- [C: OC1 `test_F3_StockCoinWithoutQuotronsPart`]: a coin launched while the stock does not answer has 1 recipient, so Quotrons loses 0.3% for good.
- wNVDAx is an EIP-1967 proxy [OC2, confirmed on chain]. Whether Backed will upgrade it in a way that changes the answer is **unknown**.

**Who loses.** Authors lose 0.151 SIPHON per dead idea. Quotrons loses its part.

**Fix** (not run): record the answer at post (`wasStock[id]`) and use it at launch.

**Foundry test**: OC2's and OC1's tests, named above. [C] does not quote their code.

### F11 (Low): an outside call in `gather` that burns its gas

**Lines** [C: OC2]: `Shares.sol:91-93` makes three `try` calls with all remaining gas. `Clock.sol:119` then needs `GAS_TO_MOVE` = 400,000.

**Steps** [C: OC2 `test_2_AnOutsideCallThatBurnsItsGasStopsGather`, confirmed]:
1. The agent's `collect` hits `invalid()`.
2. `gather` with 2^24 gas reverts `NeedsMoreGas`.
3. The least gas that works is **29,931,396**, and an Ink block holds 30,000,000.

**Who loses.** That coin's feeders, author and Fire: everything in the pocket. Whether the real agent can burn its gas this way is **unknown**.

**Fix** [C: OC2, confirmed on a scratch copy]: fixed gas for each call, `collect{gas:3_000_000}`, `fetch{gas:1_000_000}` and `forward{gas:3_000_000}`.

### F12 (Low): Quotrons burning gas stops Tap

**Lines.** `Tap.sol:85,88,96,100`.

**Steps** [C: OC2 `test_3_ARegisterThatBurnsItsGasStopsTheTap`, confirmed]:
- If the register burns its gas, `buy` needs **6,649,902** gas.
- If the pot burns its gas too, it needs **117,152,831**, which no Ink block holds. Stock in Tap then stays there for good.

**Who loses.** Quotrons' 0.3% and the fallback to Siphons. Whether the real Quotrons can do this is **unknown**, because its addresses were not found.

**Fix** [C: OC2, confirmed on a scratch copy]: `GAS_TO_GIVE = 1_500_000`, and `donate{gas:600_000}`.

### F13 (Low): Tap counts an empty `donate` as given

**Lines.** `Tap.sol:82-103`: only a revert sends the WETH to `INSTEAD`.

**Steps** [C: OC1 `test_F2_IdlePotKeepsWethInTapForever`, confirmed]: the pot's `donate` is a no-op. After two `putUp(WETH)`, Tap still holds 1e18 WETH, the booth has 0, and the allowance stays at 1e18.

**Who loses.** Quotrons' 0.3% while the condition lasts, and the booth's fallback.

**Fix** (not run): compare the WETH balance before and after `donate`. If it was not pulled, reset the approval and send to `INSTEAD`.

### F14 (Low / Info): the list queue has no limit

**Lines.** `Rounds.sol:45-46`.

**Steps** [C: KR1 `test_OneAfternoonWithTheKeyBlocksAllLaterLists`, confirmed]:
1. The thief calls `add` 520 times, 78.7M gas in total.
2. The owner's next list begins in **3,640 days**.
3. `handOver(address(0))` does not undo this [KR2 `test_K3_GivingUpTheKeyStopsNothing`].

**Who loses.** Nobody loses money. Every later honest list waits.

**Fix** [C: KR1, confirmed]: `require(last <= block.timestamp + NOTICE);`.

### F15 (Low): stray ETH blocks contract callers

**Lines.** `LowTide.sol:85-88` refunds the whole balance and requires success. `Pad.sol:66` has an open `receive()`.

**Steps** [B: L2 `test_3_OneWeiStopsNobody`, confirmed]: Mallory sends 1 wei. A caller that is a contract without `receive` then reverts on `surface`.

**Who loses.** That caller loses gas and maybe the race. No SIPHON is lost.

**Fix** [B: L2]: record `had = balance - msg.value`, and `require(sent || change <= had)`.

### F16 (Low): 1 wei taken back blocks `surface(idea, 0)`

**Lines.** `Ideas.sol:66-71`, `LowTide.sol:75`.

**Steps** [A: SA2 `test_F3`, confirmed]:
1. The idea holds 151, 1 wei of it Mallory's.
2. Mallory takes the wei back ahead of Bob's `surface(idea, 0)`, which reverts `TooDeep(1)`.
3. She puts it back. The test repeats this 3 times.

**Who loses.** Callers lose gas. Whether transactions can be ordered ahead of others on Ink is **unknown**.

**Fix.** None without changing "take back at any time". The site should pass an `amount` and an allowance.

### F17 (Low / Info): a donation restarts an open lot

**Lines.** `Clock.sol:127-129`.

**Steps** [A: AU2 `test_DonationRestart`, confirmed]: a lot has fallen for 30 h. Donating as much again restarts it, and the price goes from 0.057 to 0.61 WETH. Keeping it up costs `A·(2^k−1)`, all of which goes to the beneficiaries.

**Who loses.** Nobody loses principal [A]. AU2 rates it low, AU1 info, and [A] sides with info. It is documented at `Clock.sol:112-114`.

### Info findings (I1-I17, U1)

- **I1** [B: L1, V1, confirmed]: `surface(idea, max)` meant to add 1 puts in 152 and burns 30.4 when another launch comes first. The site should send the exact amount.
- **I2** [B: V1, V2, confirmed]: after four hurried launches at low tide, the level is 151 a week later instead of 15.1. This contradicts the NatSpec at `Tide.sol:8-10`. One quiet launch lowers the bed to 75.5 for good.
- **I3** [B, confirmed]: keeping a crowd of 151 out takes 10 launches in 30 days and about 302 SIPHON burned.
- **I4** [A: SA2 `test_F4`; B: V1, confirmed]: a `put` on a full idea, or on one whose round has not begun, succeeds and takes 0. Fix: revert when nothing is taken.
- **I5** [B]: `hookId` 0 means Hookit's default hook, which was 12 on chain. It is not in the hash.
- **I6** [B: L1, L2, on a fork]: in the first block, 1 signer gets 3.73% of the coins, 10 signers about 28%, and 25 signers 49.2%.
- **I7** [B: E2, confirmed]: a copy of an idea launched for 151 kills the original (`HasOne`). It costs 30.35 SIPHON.
- **I8** [A: AU1 `test_C`; C]: with 2^120+5 units, the lot holds 5. No real token is that large.
- **I9** [A, inferred]: in Ferry, only the caller's own `atLeast` protects them.
- **I10** [A]: the 400k floor leaves the token about 385-393k gas. Real token and Quotrons gas: **unknown**.
- **I11** [C: OC1 `test_F1_SilentForwardStopsAllIncome`, confirmed]: deploy-mistake risk only. The verified FeeForwardPlugin returns `uint256`.
- **I12** [C: OC1, inferred]: if Hookit moves plugin 37 to a successor, anyone can call `forward` on it, so nothing is lost.
- **I13** [C: OC1 `test_F4_PocketKeepsWhatIsNotItsPair`]: 5 HKT sent to a pocket stay there. Only gifts get stuck.
- **I14** [C: OC1]: if Hookit changes its module ids or config, launches stop. SIPHON can still be taken back (`test_TakeBackNeedsNothingOutside`).
- **I15** [A: SA1, SA2, HP1, HP2]:
  - Under n wei of dust per idea stays in LowTide.
  - The remainder `r` of each receipt (`A = 11q + r`) goes to Fire.
  - `onBy` is not reduced after a take-back, by design.
  - The vesting curve `t³(4T−3t)` was checked at all 864,001 seconds: it never decreases and ends at T⁴ [HP2, confirmed].
- **I16** [C: KR2]: a keeper's recipe can choose a non-stock pair, so Quotrons' 0.3% goes to the pool. This is visible in the hash.
- **I17** [A, inferred]: whether `_ask` launch prices can be moved is **unknown**.
- **U1** [C: LF2, not proven]: if the real `mcapQuoteFor` returns 0, new lots show `priceOf = 0` for 36 h.
- **Market** [B: E2, E1, calculated]: the SIPHON pool holds about 907-919 SIPHON. Buying 151 costs about $18,795, or $23,985 after a whale buys 94.6 first.

---

## 3. The eight fixes of the first audit

Per [C: LF1, LF2], with additions from [A] and [B]. LF1 and LF2 both ran `test/Audit.t.sol` and 10 of 10 pass [C]. KR1 ran all 132 project tests: 131 pass, and `test_AskingTheDoorIsCheap` fails on gas (5,317 ≥ 5,000), which the first audit also saw and which is put down to a newer forge [C, B, inferred].

| Fix | Holds? | Basis |
|---|---|---|
| 1, `atLeast` on buy | **Holds** | confirmed, test_1 [C]. Ferry passes 0, and the caller's own floor protects them [C: LF2, inferred] |
| 2, halted lot is taken down | **Holds only if someone calls during the halt.** Otherwise a halted lot keeps falling (F6) | confirmed [C: LF1 sweep, 0 take-downs]; [A M2] |
| 3, parked funds | **Holds against the stand-in.** The real agent is unknown (LF1) or inferred fine (LF2) | [C] |
| 4, 1.5× cap on the memory | **Does not hold** for TOP lots, and capped sales compound (F5) | confirmed [A, B, C] |
| 5, price memory | **Holds.** Side effect: a false memory now also survives launches | inferred [C: LF1, LF2] |
| 6, `uint40` | **Holds** | confirmed [C] |
| 7, lists a week apart | **Holds for spacing.** See F7 (private tides) and F14 (no queue limit) | confirmed [C] |
| 8, `NotAsPosted` | **Holds only between transactions.** It is bypassed inside `surface` (F2), by re-posting (F3), and an `isStock` change strands ideas (F10) | confirmed [A, B, C] |

The fix names are given as [C] gives them. [C] does not give the first audit's own titles, so I do not restate them.

---

## 4. Tried without result, by area

**SIPHON accounting** [A: SA1, SA2]:
- Taking SIPHON twice through any mix of `move` and `takeBack` (fuzzed, 256 runs).
- Inflating `onBy` by moving onto the same idea.
- Putting on an idea that is up.
- A flash-loan launch, and a take-back in the same second (`freeOf` = 0).
- Underflow or overflow in `freeOf`, `_burn` or `level`.
- Locking SIPHON on a losing idea or a broken recipe.
- Re-entry through SIPHON or the ETH refund.
- Posting or putting in another person's name.
- Making a caller pay more than `amount`.
- In every case, the SIPHON held is at least what is owed.

**HKT payouts** [A: HP1, HP2]:
- A repeat claim pays 0.
- A third party cannot take maker HKT.
- Delayed or failed collection converges.
- Stock sales use the price actually paid.
- `Everybody` balances do not change the weights.
- Totals matched in `test_CumulativeReceipts` / `test_OrdinaryReceipts`: feeder 30+30+132, author 32, Fire 129.
- Slither was not available.

**Auctions** [A, B, C]:
- Paying and getting less.
- Getting goods without paying.
- Re-entry through `onGoods` (`Busy`).
- Pushing the memory low with small sales (below `COUNTS_FROM`).
- Blocking a lot with dust.
- Adding cheaply to a fallen lot (it waits until 2×).
- Faking a halt by giving little gas: `HeavyStock` at 380k-2M gas, 0 take-downs [C: LF1].
- Starving `Tap._give`.
- Overflow in `_startOf`, and the units of `_ask`.
- Selling cheap to oneself.

**Launch** [B: L1, L2; C]:
- Starving `_ask` / `isStock` of gas: 0 of 679 and 0 of 100 launches skipped them [L1]; 2,119 and 96 [L2].
- Stale or moved prices.
- Hash collisions (`abi.encode`).
- Calling Hookit directly (`LaunchpadPaused`), or from inside a launch (`Reentrant`).
- Taking other people's ETH.
- A second gate or Fee Forward (refused).
- Setting up the coin's pool first.
- More than the wallet limit with one signer.
- Borrowed SIPHON.
- Two coins for one creature.

**Level** [B: V1, V2]:
- Raising the level by sending SIPHON or overfilling.
- Lowering it other than by time.
- Rounding to 0.
- `begins` in the past or the future.
- A step at a halving boundary.
- Overflow below 2^128 (fuzzed).
- 5,000 random runs against a model of the README: no difference.

**Economics** [B: E1, E2]:
- Wash trading loses at least about 1%.
- Many wallets for more shares (shares are linear).
- Leaving just before a launch.
- Buying one's own lots at a loss.
- Blocking ideas by parking SIPHON.
- Crashing HKT.
- Pushing the level to 2,416 (it burns 936 and is over in three days).

**Keeper and rounds** [C: KR1, KR2]:
- Taking others' SIPHON through a hostile round.
- Re-entry from a recipe (`staticcall`).
- Taking our 0.7% through the module word.
- A duplicate Fee Forward.
- NFT plugins 32 and 38 (plugins 45, 46, 49 and 50: **unknown**).
- A hostile pair token.
- Stopping round 0 by adding lists.
- Evolve (28) (refused).
- A pair flip between transactions (caught).
- `forge --fork` was blocked by TLS, so KR2 used `eth_simulateV1`.

**Outside contracts** [C: OC1, OC2]:
- Starving `isStock` or `mcapQuoteFor` from the caller's side.
- Starving the `try` calls in `gather` from the caller's side.
- Splits or multiplier changes (the ERC-4626 wrapper is not rebased).
- A hostile `goods` at `Tap.putUp`.
- `launchFee` changing.
- Fee Forward recipients (controller `0xdEaD`).
- A sanctioned buyer.
- `takeBack` and `claim` work with every outside contract replaced (`test_4_TakingBackAndClaimingNeedNobody`).

**Not examined / unknown:**
- The real Quotrons contracts (addresses not found).
- Hookit's router, hook modules and price feeds in full.
- How often xStocks halt.
- Transaction ordering on Ink.
- Whether bots will be running.
- The depth of the xStock pools.
- Whether real SIPHON and HKT are plain ERC-20s.
