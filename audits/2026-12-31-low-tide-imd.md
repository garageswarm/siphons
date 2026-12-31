# Audit report

> Audit the smart contracts in the folder low-tide of this repository (Solidity 0.8.26, Foundry, Ink mainnet, not deployed yet). Start with low-tide/README.md: what each contract does, ten properties that must always hold, what the code relies on, and what is known and intended.
>
> In short: a launch contest on Hookit, a Uniswap v4 launch platform on Ink. Anybody posts an idea for a coin, a creature plus a tokenised stock (xStock) to pair it with. People put the token SIPHON on ideas and can take it back or move it. The first idea with as much SIPHON as the current level asks for launches its coin in the same transaction. There is one coin per creature, ever, and any number of coins can share an xStock. The first coin always takes 151 SIPHON. After a launch the level is twice what that one had and falls back within three days, at most to 151. After a quiet week it halves every week, never under 15.1. At a launch a fifth of the SIPHON burns, and the rest can be taken back from the next second on. Coins carry a 3% fee on Hookit. 1.1% arrives in our contracts as the xStock, is sold for the token HKT in a falling price auction, and is split in 11 parts: 6 for the feeders, 1 for the author, opening over ten days, and 4 for a contract that sells them for SIPHON in the same kind of auction and burns it. 0.3% is sold for WETH and donated to a third party contract (Quotrons). A keeper can add further lists of pairs with a week's notice.
>
> Please try to break these, in this order:
> 1. Money: can anybody take HKT, SIPHON, xStock, WETH or ETH that is not theirs, claim twice, or make the books short? Look at Shares (fed, had, _paid, dueTo, _share), Ideas (put, move, takeBack, freeOf, kept, _hadBack), LowTide.surface, Clock (buy with callback, lots, lastSale), Fire, Tap (approvals, fallbacks, enroll), Ferry, Pocket.
> 2. Launch: can anything launch on our launchpad number without surface, can two coins launch for one creature, can a launch be blocked for everybody, can somebody make Hookit accept another fee split than the one in Pad and the recipe? Look at Pad (configure, launch, setPaused in one transaction, the packed word for the hook, the plugins), Rounds, the recipes, Stocks.isStock.
> 3. The level: can it be pushed up, down or stuck (Tide), can the first coin ever take less than 151, can SIPHON borrowed for one transaction or block launch a coin, what do several launches in one block do?
> 4. Auctions: can the price memory be used to buy cheap or to block sales for long? A launch writes Hookit's own prices down as the last sale (LowTide._ask): can that be misused? Several coins can share an xStock and with it the price memory: can one of them be used against the others? Is the reasoning about small lots, the seven days and the 36 hours right, for Stall, Fire and Tap? What happens with an xStock that is paused, frozen, split or loses its value?
> 5. Liveness: which outside failure (Hookit, a plugin, an xStock, Quotrons, HKT, SIPHON) can freeze funds that are already ours or a user's?
> 6. Arithmetic: rounding, casts to uint128, uint96 and uint32, the ten day curve in dueTo (monotonic? can due minus paid underflow after new income?), very small and very large amounts, time jumps of years.
> 7. Reentrancy: the entry points of a contract share one transient lock. Is there a view or a function without it that can be used in the middle, also across LowTide, Fire, Tap and Ferry?
> 8. The keeper of Rounds: what is the worst that a stolen key can do, now and after new lists with a hostile recipe or a hostile token have been added?
>
> For every finding give the file and line, who can do it, what it costs them, what they gain or what others lose, a Foundry test that shows it, and the smallest fix. Mark every statement as confirmed (you ran it), inferred (you read it) or unknown. Do not report style, gas or missing comments. Do not report what the README lists as known unless you can show that it is worse than described there. Say plainly which of the ten properties you tried to break, how, and with what result, also where you found nothing.
>
> The tests run with: cd contracts && npm install, then cd ../low-tide && npm install && npm test, or sh parts.sh if memory is short. test/stand is a stand-in for Hookit and Quotrons written after their verified source code on Ink. If you find a difference between the stand-in and the real contracts that matters, that is a finding too.

| | |
|---|---|
| Repository | https://github.com/garageswarm/siphons |
| Commit | `1702c69103f670db60d46ca9d09c280ad9d66b6d` |
| Job | `4661993f-24e5-4b03-9a65-22d4db18d65b` |
| Judged | 2026-12-31 16:05 UTC |
| Findings | 1 high · 1 medium · 6 low · 2 info |

Four agents audited the code as it is at `1702c69`, each in one area (math, permissions, economics, control flow),
and a judge reproduced, merged and ranked what they found, then read the code once more itself. Nothing in the repository was changed or deployed.

## Findings

### 1. High: buy() names a price but no amount: the lot behind a number can be swapped, and the next buyer pays the price of the whole lot for a quarter of it

`low-tide/src/parts/Clock.sol:69`

```
    function buy(uint256 what, uint256 most, address to, bytes calldata data) external once returns (uint256 price) {
```

[confirmed, ran on Tap and on LowTide] buy(what, most, to, data) checks only the price (Clock.sol:72). How much the buyer gets is whatever lots[what] holds when the call runs (line 73). Between a buyer's look and their transaction the lot can be sold and another one put up under the same number: after a sale _putUp takes any balance that is there (lot.amount == 0), and _startOf (line 104) prices it at 4x the unit price of the sale that was just written down (line 76). So a quarter of the goods costs exactly what the whole lot has just gone for. Who: anybody whose transaction runs before the victim's. They need not see the victim's transaction: they act when the falling price crosses what the lot is worth, which is when buyers send. Steps, in one transaction: buy the lot at its price P, send a quarter of the goods back (to the coin's pocket for LowTide, to Tap or Fire themselves), call gather / putUp. Cost: P, for which they hold the goods, less the quarter they give back, and gas. Who loses: every buyer who simply pays (empty data) with most >= P. They pay P and receive a quarter of the lot, worth P/4. Who gains: in LowTide the payment goes through _share (Stall.sol:32), so the feeders and the author of that coin are credited 7/11 of both payments (24,252.93 HKT in my run) and Fire gets 4/11. Anybody can launch a coin and be its only feeder and its author; such an attacker ends about 0.39 P better off than if the victim had bought the lot as it was [inferred from the run's numbers: -P + 0.75 P in goods + 14/11 P, against 7/11 P]. In Tap the overpayment goes to Quotrons and in Fire it burns, so there it is a loss for the buyer with no gain for the attacker. Without an attacker [confirmed, ran]: two buyers race for one lot, income that came in meanwhile waits, somebody gathers in between, and the second buyer does not fail with NothingToBuy but buys the smaller next lot for 4x its worth (13,720 HKT for 0.198 stockA worth 3,430 HKT in my run). Not affected: buyers who pay in the callback and check the outcome there (Ferry reverts with NotWorthIt). Smallest fix [confirmed on a patched copy outside the repository: the proof passes]: let the buyer say how much has to be in the lot. Move the body of buy to a private _buy(what, most, atLeast, to, data) with `if (amount < atLeast) revert LessThanExpected(amount);` after line 73, keep buy as _buy(what, most, 0, to, data) so that Ferry and the existing tests stay as they are, and add `function buyAtLeast(uint256 what, uint256 most, uint256 atLeast, address to, bytes calldata data) external once returns (uint256 price)`. The proof calls that name.

**Reproduction**

Tap (the attached proof, self-contained; put it at low-tide/test/scratch/SwappedLot.t.sol and run in low-tide: forge test --match-path test/scratch/SwappedLot.t.sol): 1e18 of a stock in Tap, putUp, 17 hours later priceOf = 0.076293945 WETH. The victim approves that much. 'first' calls buy(what, price, first, ""), stock.transfer(tap, 0.25e18), putUp(stock): priceOf is 0.076293945 WETH again, now for 0.25e18. The victim's buy(what, price, victim, "") succeeds. Expected: 1e18 of the stock or no purchase. Actual: 0.25e18 for the full price; the test fails with 'paid the price of the whole lot for a quarter of it'. LowTide (ran on top of test/Sea.sol, each 151, burns 30.2): up(alice, idea(9, stockA)); 10 minutes; trade(coin, 100e18); gather([9]); 24 hours: lots(9).amount = 1.09998 stockA, priceOf(9) = 19,055.870421 HKT. bob approves that. mallory: buy(9, price, mallory, ""); stockA.transfer(pocket9, 0.274995e18); gather([9]): lots(9).amount = 0.274995, priceOf(9) = 19,055.870421 HKT. bob: buy(9, price, bob, "") pays 19,055.870421 HKT and has 0.274995 stockA (worth 4,764 HKT). kinds(9).fed + had = 24,252.93 HKT, 7/11 of both payments. Without an attacker (ran): the same lot at +24h; trade(coin, 18e18) brings income that waits; bob and carol both approve 19,055.87 HKT; carol's buy(9, price, carol, "") runs first, anybody calls gather([9]), then bob's buy(9, price, bob, "") pays 13,720.23 HKT for 0.197996 stockA, worth 3,430.06 HKT. Expected: NothingToBuy.

**Proof**: a Foundry test that fails on this code and passes once it is fixed.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Test} from "forge-std/Test.sol";
import {Tap} from "src/Tap.sol";
import {IMoney} from "src/interfaces/Money.sol";
import {IBuilders, ITerminals} from "src/interfaces/Quotrons.sol";

contract Coin {
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    function mint(address to, uint256 amount) external {
        balanceOf[to] += amount;
    }

    function approve(address who, uint256 amount) external returns (bool) {
        allowance[msg.sender][who] = amount;
        return true;
    }

    function transfer(address to, uint256 amount) external returns (bool) {
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
        return true;
    }

    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        allowance[from][msg.sender] -= amount;
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        return true;
    }
}

contract Pot {
    Coin private immutable WETH;

    constructor(Coin weth) {
        WETH = weth;
    }

    function donate(uint256 amount) external {
        require(WETH.transferFrom(msg.sender, address(this), amount));
    }
}

/// Whoever buys a lot says what it may cost at most, but cannot say how much there has to be in it. The lot behind a number can be
/// another one by the time the purchase runs.
contract SwappedLotTest is Test {
    Coin internal weth = new Coin();
    Coin internal stock = new Coin();
    Tap internal tap;
    address internal victim = makeAddr("victim");
    address internal first = makeAddr("first");

    function setUp() public {
        vm.warp(1_800_000_000);
        tap = new Tap(IMoney(address(weth)), IBuilders(address(0xB111)), ITerminals(address(new Pot(weth))), address(0x1157));
    }

    function test_ABuyerGetsTheLotTheyPaidFor() public {
        uint256 what = uint160(address(stock));
        stock.mint(address(tap), 1e18);
        tap.putUp(address(stock));
        vm.warp(1_800_000_000 + 17 hours);
        uint256 price = tap.priceOf(what); // 0.0763 WETH for all of 1e18
        (uint128 amount,,) = tap.lots(what);
        assertEq(amount, 1e18);

        // the victim has seen that and signs: this lot, for that price at most
        weth.mint(victim, price);
        vm.prank(victim);
        weth.approve(address(tap), price);

        // somebody is first: buys the lot, gives a quarter of it back and puts that up. It starts at four times the last price
        weth.mint(first, price);
        vm.startPrank(first);
        weth.approve(address(tap), price);
        tap.buy(what, price, first, "");
        stock.transfer(address(tap), 0.25e18);
        tap.putUp(address(stock));
        vm.stopPrank();
        assertEq(tap.priceOf(what), price, "a quarter of the goods, for the price of all of them");

        // the victim's purchase runs. With the fix they say how much they expect: buyAtLeast(what, most, atLeast, to, data)
        vm.startPrank(victim);
        (bool ok, bytes memory why) = address(tap).call(
            abi.encodeWithSignature("buyAtLeast(uint256,uint256,uint256,address,bytes)", what, price, 1e18, victim, "")
        );
        if (!ok && why.length == 0) tap.buy(what, price, victim, ""); // today there is no such thing to say
        vm.stopPrank();

        emit log_named_decimal_uint("the victim paid (WETH)", price - weth.balanceOf(victim), 18);
        emit log_named_decimal_uint("and has of the stock", stock.balanceOf(victim), 18);
        assertTrue(
            stock.balanceOf(victim) == 1e18 || weth.balanceOf(victim) == price,
            "paid the price of the whole lot for a quarter of it"
        );
    }
}
```

### 2. Medium: A lot goes on getting cheaper while nobody can buy it: on the way down from the top a halted xStock is sold for next to nothing

`low-tide/src/parts/Clock.sol:94`

```
        if (!_canMove(what, amount)) return; // nobody could buy it, so its price must not fall
```

[confirmed, ran on Tap and on LowTide] Clock asks whether goods can be moved only when a lot goes up (this line). A lot that is already up is never asked again: _putUp returns at line 93 for an open lot of the same size, and priceOf (lines 60-64) falls by the clock while buy reverts in _move (line 77). For a lot that started from a remembered price the 36 hours stop the damage at half of it (test/Stall.t.sol test_AHaltedStockIsNotSoldForNothing). For a lot on its way down from TOP nothing does: it halves every hour (FAST), so every hour of a halt after the price has passed the lot's worth halves what the first buyer after the halt pays. Lots come from TOP often [inferred from _putUp line 95, _startOf lines 102-105 and LowTide._ask]: every first lot of a stock in Tap and the first lot in Fire (they have no _ask), a coin's first lot when Hookit had no fresh HKT price at its launch, every lot once seven days have passed without a sale of COUNTS_FROM or a launch for that xStock, and every lot that ran out after 36 hours and is put up again. Who: nobody has to attack. Backed pauses the xStock (README: 'who can pause or freeze them') for some hours while such a lot is up; whoever buys first after the pause gains the lot for dust. Who loses: feeders (6/11), author (1/11) and Fire (4/11) of that coin at the stall, Quotrons at Tap. Second effect [confirmed, ran]: if the fallen price is still at least COUNTS_FROM, line 76 writes it down as the last sale of the xStock, and the next lots of every coin that shares it start at 4x a price that is far too low and are bought in the block in which they go up. This is how the lot of one coin is turned against the others (question 4). [inferred] The same fall happens to every open lot on its way down from the top if Ink produces no blocks for some hours, since the price only reads block.timestamp; the fix below does not help there. README property 10 excepts 'the way down from the very top', but nothing under 'Known and intended' says that a halt on that way gives the lot away; the comment on this line, Clock.sol:24-26 and the name of the Stall test say the opposite. [unknown] Whether and for how long Backed pauses a wrapped xStock on Ink. Smallest fix that keeps the design, no oracle and no permission [confirmed on a patched copy: this proof and the economics specialist's proof both pass]: in _putUp, right after `open` is computed, add `if (open && !_canMove(what, lot.amount)) { delete lots[what]; return; }`. Then anybody who calls gather / putUp during the halt takes the lot down; it goes up again through _startOf once it can be moved. It needs one call during the halt; a halt that nobody reacts to stays as it is.

**Reproduction**

Tap (the attached proof, self-contained; low-tide/test/scratch/HaltedLot.t.sol, forge test --match-path test/scratch/HaltedLot.t.sol): 1e18 of a stock in Tap, putUp -> 10,000 WETH. +17h: priceOf = 0.0763 WETH. setPause(true). +1h: putUp(stock) changes nothing, buy reverts. +12h: setPause(false). Expected: not cheaper than before the halt. Actual: priceOf = 0.0000093 WETH; the test fails with 'the lot got cheaper while nobody could buy it: 9313225746154 < 76293945312500000'. LowTide (ran on top of test/Sea.sol): prices.set(hkt, 0, 18); up(alice, idea(9, stockA)); prices.set(hkt, 0.00793e18, 18); 10 minutes; trade(coin, 100e18); gather([9]) -> lot of 1.09998 stockA, worth 19,055.87 HKT, starts at 1e27. +15h: priceOf(9) = 30,517.58 HKT. stockA.setPause(true); +6h gather([9]) (no effect); +6h setPause(false): priceOf(9) = 7.4506 HKT, and bob's buy(9, 7.4506e18, bob, "") gives him all 1.09998 stockA, 0.04% of its worth. Memory (ran): prices.set(hkt, 0, 18); up(alice, idea(9, stockA)); up(bob, idea(10, stockA)); prices.set(hkt, 0.00793e18, 18), so lastSale(stockA) is empty. stockA.mint(pocket9, 58e18); gather([9]) -> 1e27; the lot is worth 1,004,782 HKT. +8h: priceOf(9) = 3,906,250 HKT. setPause(true) until priceOf(9) <= 2,100e18, which is 1,134 minutes after the gather; setPause(false); carol's buy pays 2,098.08 HKT for 58 stockA (the makers of coin 9 are credited 1,335.14 HKT). stockA.mint(pocket10, 58e18); gather([10]): that lot starts at 8,392.33 HKT, under 1% of its worth, and is bought in the same block.

**Proof**: a Foundry test that fails on this code and passes once it is fixed.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Test} from "forge-std/Test.sol";
import {Tap} from "src/Tap.sol";
import {IMoney} from "src/interfaces/Money.sol";
import {IBuilders, ITerminals} from "src/interfaces/Quotrons.sol";

contract PlainToken {
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;
    bool public isPaused;

    function setPause(bool is_) external {
        isPaused = is_;
    }

    function mint(address to, uint256 amount) external {
        balanceOf[to] += amount;
    }

    function approve(address who, uint256 amount) external returns (bool) {
        allowance[msg.sender][who] = amount;
        return true;
    }

    function transfer(address to, uint256 amount) external returns (bool) {
        return _move(msg.sender, to, amount);
    }

    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        allowance[from][msg.sender] -= amount;
        return _move(from, to, amount);
    }

    function _move(address from, address to, uint256 amount) private returns (bool) {
        require(!isPaused, "paused");
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        return true;
    }
}

contract Pot {
    PlainToken private immutable WETH;

    constructor(PlainToken weth) {
        WETH = weth;
    }

    function donate(uint256 amount) external {
        require(WETH.transferFrom(msg.sender, address(this), amount));
    }
}

/// A lot that nobody can buy, because its stock is halted, must not get cheaper meanwhile.
contract HaltedLotTest is Test {
    PlainToken internal weth = new PlainToken();
    PlainToken internal stock = new PlainToken();
    Pot internal pot = new Pot(weth);
    Tap internal tap;
    address internal buyer = makeAddr("buyer");

    function setUp() public {
        vm.warp(1_800_000_000);
        tap = new Tap(IMoney(address(weth)), IBuilders(address(0xB111)), ITerminals(address(pot)), address(0x1157));
    }

    function test_AHaltedLotDoesNotGetCheaper() public {
        uint256 what = uint160(address(stock));
        uint256 t = 1_800_000_000;
        stock.mint(address(tap), 1e18); // say it is worth 0.05 WETH
        tap.putUp(address(stock));
        assertEq(tap.priceOf(what), 10_000e18, "first lot: from the very top, halving every hour");

        vm.warp(t += 17 hours);
        uint256 before = tap.priceOf(what); // 0.0763 WETH: still more than it is worth, so nobody has bought
        assertEq(before, 10_000e18 >> 17);

        stock.setPause(true); // Backed halts the stock
        vm.warp(t += 1 hours);
        tap.putUp(address(stock)); // anybody tells the tap: nothing happens today
        vm.prank(buyer);
        vm.expectRevert();
        tap.buy(what, type(uint256).max, buyer, "");

        vm.warp(t += 12 hours);
        stock.setPause(false); // 13 hours later it trades again
        tap.putUp(address(stock));

        uint256 afterwards = tap.priceOf(what);
        emit log_named_decimal_uint("price before the halt (WETH)", before, 18);
        emit log_named_decimal_uint("price after the halt  (WETH)", afterwards, 18);
        assertGe(afterwards, before, "the lot got cheaper while nobody could buy it");
    }
}
```

### 3. Low: Stand-in differs from Hookit's agent: a payment the real agent cannot make is parked for the pocket, and a Pocket can never fetch it

`low-tide/src/Pocket.sol:15`

```
    function send(address what, address to, uint256 amount) external returns (bool) {
```

[inferred for Ink: read the verified source of LaunchpadAgentV3 in the LaunchpadsV3 bundle, 0xE2a72642680fC50D401Af7182c50333ac75558FC, from Sourcify on December 31, 2026; confirmed on a model of it, ran] test/stand/Hookit.sol:545 and :547 let StandAgent.collect revert when a payee or the wallet cannot be paid, so in every test a payment that fails waits in the agent and arrives later (README: 'If nobody does, nothing is lost'; Shares.sol:87). The real agent does not revert: _share calls _sendOrPark(currency, to, amount), and when the transfer fails it books `parked[to][currency] += amount` and goes on. Only `withdrawParked(currency, to)` pays that out, and it reads `parked[msg.sender][currency]`: only the receiver itself can call it. hookit-launch-sdk 1.0.0 (README.md:147-148) says the same. Both the launchpad's payee and the launcher's wallet of every Low Tide coin are its Pocket (Pad.sol:76 and :85). A Pocket has this one function, which can only transfer or send ETH, and LowTide has no way to make it call the agent. So whatever is parked for a pocket stays on the agent for good. Failing state: the xStock's transfer to the pocket fails while the escrow can still pay the agent, i.e. Backed freezes or blocklists the address of one pocket. Who: anybody who calls agent.collect() or LowTide.gather([species]) (Shares.sol:91) while that lasts. Cost: gas. Nobody gains; feeders, author and Fire lose what the coin has earned as creator fee (0.7% of trades, 7 of our 11 parts) up to that call, also after the pocket is free again. What limits it [inferred from the same source]: a pause of the whole xStock parks nothing, because then the escrow cannot pay the agent either (_pull catches that); an ERC-20 payment runs with all the gas that is left (SEND_GAS = 60,000 bounds ETH only), so it cannot be made to fail by sending little gas; creator fees are credited in the quote only (FeeSplitLibC), so nothing arrives in the coin or in ETH. The part that comes through Fee Forward is not affected (it stays owed there). [unknown] Whether Backed freezes single addresses on Ink in practice. This is why it is low. Smallest fix [confirmed on a patched copy: the proof passes]: add to Pocket `function unpark(address agent, address what) external { require(msg.sender == BODY); IParks(agent).withdrawParked(what, address(this)); }` and call it in Shares._gather after collect: `try kind.pocket.unpark(kind.agent, kind.pair) {} catch {}`. And let StandAgent park instead of revert, so that the tests see what Ink does.

**Reproduction**

The attached proof (self-contained, src/Pocket.sol and an agent that parks as the verified one does; low-tide/test/scratch/Parked.t.sol, forge test --match-path test/scratch/Parked.t.sol): the agent holds 0.7e18 of a stock for a pocket. freeze(pocket). collect() succeeds and parked(pocket, stock) = 0.7e18. unfreeze. collect() again pays nothing, pocket.send(stock, body, 0.7e18) returns false, withdrawParked from anybody else reverts with NothingParked. Expected: the pocket has its 0.7e18 after the freeze. Actual: 0; the test fails with 'what the agent parked for the pocket is out of reach for good: 0 != 700000000000000000'. With the stand-in the same steps end with the money in the pocket, because its collect reverts while the pocket is frozen.

**Proof**: a Foundry test that fails on this code and passes once it is fixed.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Test} from "forge-std/Test.sol";
import {Pocket} from "src/Pocket.sol";

contract FreezableToken {
    mapping(address => uint256) public balanceOf;
    mapping(address => bool) public frozen;

    function freeze(address who, bool is_) external {
        frozen[who] = is_;
    }

    function mint(address to, uint256 amount) external {
        balanceOf[to] += amount;
    }

    function transfer(address to, uint256 amount) external returns (bool) {
        require(!frozen[msg.sender] && !frozen[to], "frozen");
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
        return true;
    }
}

/// LaunchpadAgentV3 as hookit-launch-sdk 1.0.0 has it (ABI: parked, totalParked, withdrawParked, NothingParked; README: "A payee
/// that cannot receive ... does not block the others: its amount is parked on the agent, and it withdraws it with withdrawParked").
contract ParkingAgent {
    FreezableToken private immutable TOKEN;
    address private immutable WALLET;
    mapping(address receiver => mapping(address currency => uint256)) public parked;
    uint256 public totalParked;

    error NothingParked();

    constructor(FreezableToken token, address wallet) {
        (TOKEN, WALLET) = (token, wallet);
    }

    function collect() external {
        uint256 amount = TOKEN.balanceOf(address(this)) - totalParked;
        if (amount == 0) return;
        try TOKEN.transfer(WALLET, amount) {}
        catch {
            parked[WALLET][address(TOKEN)] += amount;
            totalParked += amount;
        }
    }

    function withdrawParked(address currency, address to) external {
        uint256 amount = parked[msg.sender][currency];
        if (amount == 0) revert NothingParked();
        parked[msg.sender][currency] = 0;
        totalParked -= amount;
        require(TOKEN.transfer(to, amount));
    }
}

/// What a coin's agent could not pay into its pocket once must not be lost: the pocket has to be able to fetch it.
contract ParkedTest is Test {
    function test_ThePocketGetsWhatWasParkedForIt() public {
        FreezableToken stock = new FreezableToken();
        Pocket pocket = new Pocket(); // this test is its body, as LowTide is for the pockets of its coins
        ParkingAgent agent = new ParkingAgent(stock, address(pocket));
        stock.mint(address(agent), 0.7e18); // what a coin has paid its creator

        stock.freeze(address(pocket), true); // Backed freezes the pocket for a while
        agent.collect(); // anybody can call that, and LowTide.gather does
        assertEq(agent.parked(address(pocket), address(stock)), 0.7e18, "the agent does not fail: it parks");
        stock.freeze(address(pocket), false);

        agent.collect();
        assertEq(stock.balanceOf(address(pocket)), 0, "collecting again brings nothing");
        assertFalse(pocket.send(address(stock), address(this), 0.7e18), "and sending is all that a pocket can do");
        vm.expectRevert(ParkingAgent.NothingParked.selector);
        agent.withdrawParked(address(stock), address(pocket)); // nobody else can ask for it

        // the fix: the body tells its pocket to fetch it, Pocket.unpark(agent, currency)
        (bool ok,) = address(pocket).call(abi.encodeWithSignature("unpark(address,address)", address(agent), address(stock)));
        ok;
        assertEq(stock.balanceOf(address(pocket)), 0.7e18, "what the agent parked for the pocket is out of reach for good");
    }
}
```

### 4. Low: One purchase of a small lot at its starting price takes every following lot of that goods off sale for 36 hours: it costs 0.05 SIPHON at Fire and about 730 HKT net at the stall, and others two days, n

`low-tide/src/parts/Clock.sol:76`

```
        if (price >= COUNTS_FROM) _learn(goods, amount, price);
```

[confirmed, ran at Fire and at the stall; inferred for Tap, same code] COUNTS_FROM looks at the price that was paid, not at the size of the lot against the sale it replaces, and a sale counts however early on the curve it was made. A lot that starts from a remembered price starts at 4x its worth, so whoever buys a small lot in the block in which it goes up writes down 4x the true unit price. The next lot of that goods starts at 16x, is not at TOP and so falls slowly, is at 2x after 36 hours, is then off sale (priceOf = 0), has to be put up again by somebody and comes down from TOP. Who: anybody. The small lot is made by sending goods to Fire or Tap and calling putUp, or by sending xStock to the pocket of any coin and calling gather, whenever nothing is up under that number. Cost, measured: Fire 0.0503 SIPHON for 152 HKT of goods (COUNTS_FROM 0.05e18). Stall 2,004 HKT for 0.0289 stockA worth 501 HKT, of which 1,275.27 HKT are credited to the makers of that coin, so 728.7 HKT net for somebody who is its only feeder and its author. Tap 0.005 WETH [inferred]. What others lose: time, not goods. The memory is per goods, so at the stall it hits every coin that shares the xStock, and at Fire all HKT that is to burn SIPHON. Measured: 46 hours at Fire and 52 hours at the stall until a lot is back down at its worth, instead of 24, and a second putUp / gather that somebody has to send. It can be repeated as soon as an honest sale is in the memory again. [inferred] Lots that sell for less than COUNTS_FROM do not repair the memory, so coins with small lots stay slowed down for the 7 days that the false sale counts. README has this under 'Known and intended' as 'at least 2,000 HKT and others about a day'. It is cheaper than that (Fire, Tap, and the stall net of what comes back to the buyer), lasts about twice as long, hits all coins of the xStock and repeats. Property 10 is not broken by it, and no money is taken, which is why it is low. Smallest fix, a decision about the rule [not run by me; the permissions specialist reports it passing on a patched copy]: let one sale raise the memory by half at most. In buy, read the lot before deleting it and learn `price > cap ? cap : price` with `cap = lot.start == TOP ? price : 3 * uint256(lot.start) / 8`. Then the next lot starts at 6x at most and is at 0.75x after 36 hours, so it always passes its worth. Trade-off: after a real rise of more than 4x the memory needs more sales to catch up.

**Reproduction**

Fire (ran, self-contained test with plain tokens, 12,000 HKT = 1 SIPHON): 120,000 HKT in Fire, putUp, bought at 9.928385 SIPHON. Then 152 HKT to Fire, putUp, buy in the same block for 0.050303819 SIPHON. The next 120,000 HKT: putUp starts at 158.854 SIPHON (16x), priceOf is 19.857 SIPHON (2x) after 36 hours minus a second and 0 a second later; putUp again starts at 10,000 SIPHON; priceOf is back at 9.928 SIPHON 2,760 minutes after the lot first went up. Expected after README: about a day. Stall (ran on top of test/Sea.sol, each 151): up(alice, idea(9, stockA)); up(bob, idea(10, stockA)); (la, lp,) = lastSale(stockA); stockA.mint(pocket9, la * 501e18 / lp = 28919696021196989); gather([9]); mallory buys in the same block: buy(9, priceOf(9), mallory, "") pays 2,004.0 HKT, kinds(9).fed + had = 1,275.27 HKT. stockA.mint(pocket10, 1e18); gather([10]): the lot, worth 17,323.83 HKT, starts at 277,181.34 HKT; 34,648.47 HKT after 36 hours minus a second; 0 a second later; gather([10]) -> 1e27; priceOf(10) <= 17,323.83 HKT only 3,120 minutes (52 hours) after the first gather.

### 5. Low: A launch replaces a real last sale by Hookit's launch prices: if those are more than 4x off, the next lots of that xStock start under their worth and sell under half of the last real price

`low-tide/src/LowTide.sol:93`

```
            _learn(pair, RAIL.mcapQuoteFor(pair), price);
```

[confirmed on the stand-in, ran] How far Hookit's real prices can be off [inferred from the verified QuoteAnchorKeeperV3, 0x052c01adf0ac3d34De0b903CC63585a839eCa000, read from Sourcify on December 31, 2026]: launchPrice is stored state, min(live, anchor) for an ERC-20 quote, so it cannot be moved inside one transaction; the keepers hold live within anchor / (1 + drift) and anchor * (1 + drift), with a drift cap of 10% to 200% per quote set by Hookit's owner, and a price counts as fresh for maxAge (15 minutes to 7 days). So keeper moves alone put the ratio of two quotes off by 3x at most; more than 4x needs a market that has run away from a stale anchor within maxAge. Which values HKT and the xStocks have is unknown. _ask writes Hookit's launch prices of the pair and of HKT into lastSale[pair] at every launch, also when a real sale is in the memory that still counts. The memory belongs to the xStock, so it is the memory of every coin that shares it. Who: anybody who brings a coin up with that pair (the current level, a fifth of it burns) at a moment of their choice. If Hookit values HKT against the xStock more than 4x too high at that moment (a stale anchor after a fast move of HKT, a wrong feed, a wrong decimal of a newly listed stock), every lot of that xStock that goes up afterwards starts at 4x that ratio, which is under its worth, and the first buyer takes it at the start; with Ferry they need no money of their own. Feeders, authors and Fire of all coins with that xStock lose the difference. The other direction is the likelier one [inferred]: because launchPrice takes the lower of live and anchor, HKT is written down too cheap whenever it trades above its anchor; from 2x on (possible if its drift cap is 100% or more) every lot that goes up after a launch with that xStock starts at 8x or more, is still at or above its worth when it runs out after 36 hours and has to go back to the top, as in the price memory finding, without anybody overpaying. README says of Clock and Stall 'No oracle' and names Hookit's prices only as something a launch needs; through this line they are also the auction's price memory, and property 10 ('never under half of its last price') holds only against the rewritten memory: in the run below the lot goes for 0.4 of the unit price of the real sale before it. I found no way to misuse _ask while Hookit's prices are within 4x of the truth [inferred]. Smallest fix that keeps the purpose, a first lot that starts near its worth [not run]: do not overwrite a sale that still counts. In _ask: `(uint128 amount,, uint32 at) = lastSale(pair); if (amount != 0 && block.timestamp - at < COUNTS_FOR) return;`.

**Reproduction**

Ran on top of test/Sea.sol (each 151): up(alice, idea(9, stockA)); 10 minutes; trade(coin, 100e18); gather([9]); 24 hours later bob buys the lot of 1.09998 stockA for 19,055.87 HKT, so lastSale(stockA) is 17,323.83 HKT per stock. trade(coin, 300e18). prices.set(hkt, 0.0793e18, 18) (ten times its price) while carol calls surface for idea(10, stockA); prices.set(hkt, 0.00793e18, 18). gather([9]). Expected: the lot of 3.29994 stockA starts at 4x the last sale = 228,670.45 HKT and is never sold under 28,583.81 HKT. Actual: lots(9).start = 22,867.04 HKT and buy(9, 22,867.04e18, bob, "") succeeds in the same block.

### 6. Low: All three auctions stop for good on 7 February 2106: the time of a lot and of a sale is kept in 32 bits and subtracted from the full timestamp

`low-tide/src/parts/Clock.sol:96`

```
        lots[what] = Lot(uint128(amount), uint96(start), uint32(block.timestamp));
```

[confirmed, ran on Tap] _putUp stores uint32(block.timestamp) in Lot.since (this line) and _learn stores it in Sale.at (line 85); priceOf (line 62), _putUp (line 92) and _startOf (line 103) then compute block.timestamp - since with the full timestamp. A narrowing cast truncates without reverting. From timestamp 2^32 (7 February 2106, 06:28:16 UTC) on, a lot that is put up gets since = timestamp - 2^32, so `passed` is at least 2^32 seconds and never below OPEN: priceOf is 0 for every lot, buy reverts with NothingToBuy, and no lot can be open again. Stall, Fire and Tap inherit this alike. Who: nobody, it is the calendar. Cost: none. Effect: everything that coins earn after that day stays in the pockets, in Fire and in Tap for ever; feeders and authors get no further HKT, nothing burns, Quotrons gets nothing. HKT that was shared before can still be claimed and SIPHON can still be taken back [inferred]. It is 79 years away, which is why it is low, but the README says there is no owner, no upgrade and no way to repair anything, and the brief asked for time jumps of years and the casts to uint32. Tide, Shares.dueTo, Ideas.upAt and Rounds keep time in 256 bits; I found no limit there [inferred]. Smallest fix [confirmed on a patched copy for Lot: the proof passes]: keep each struct in one slot with a wider time, `Lot { uint120 amount; uint96 start; uint40 since; }` and `Sale { uint120 amount; uint96 price; uint40 at; }`, with uint120 and uint40 casts in _putUp and _learn (and in the reads of lots and lastSale in LowTide and the tests). 120 bits hold 1.3e36. Or keep 32 bits and subtract in 32 bits inside unchecked in priceOf, _putUp and _startOf.

**Reproduction**

The attached proof (self-contained; low-tide/test/scratch/Wrap.t.sol, forge test --match-path test/scratch/Wrap.t.sol): at timestamp 1,800,000,000 mint 1e18 of a stock to Tap, putUp, one second later priceOf > 0. vm.warp(type(uint32).max + 1 days), mint 1e18 more, putUp: lots(what).amount = 2e18. One second later: expected priceOf > 0 as before, actual 0; the test fails with 'after 2106 a fresh lot has no price: 0 <= 0'.

**Proof**: a Foundry test that fails on this code and passes once it is fixed.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Test} from "forge-std/Test.sol";
import {Tap} from "src/Tap.sol";
import {IMoney} from "src/interfaces/Money.sol";
import {IBuilders, ITerminals} from "src/interfaces/Quotrons.sol";

contract Plain {
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    function mint(address to, uint256 amount) external {
        balanceOf[to] += amount;
    }

    function approve(address who, uint256 amount) external returns (bool) {
        allowance[msg.sender][who] = amount;
        return true;
    }

    function transfer(address to, uint256 amount) external returns (bool) {
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
        return true;
    }

    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        allowance[from][msg.sender] -= amount;
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        return true;
    }
}

/// Clock keeps the time of a lot in 32 bits and subtracts it from the full timestamp. From 7 February 2106 on every lot that is
/// put up reads as run out at once, in Stall, Fire and Tap alike.
contract WrapTest is Test {
    Plain internal weth = new Plain();
    Plain internal stock = new Plain();
    Tap internal tap;

    function setUp() public {
        vm.warp(1_800_000_000);
        tap = new Tap(IMoney(address(weth)), IBuilders(address(0xB111)), ITerminals(address(0x7E12)), address(0x1157));
    }

    function test_ALotHasAPriceAfter2106() public {
        uint256 what = uint160(address(stock));
        stock.mint(address(tap), 1e18);
        tap.putUp(address(stock));
        vm.warp(vm.getBlockTimestamp() + 1);
        assertGt(tap.priceOf(what), 0, "today a fresh lot has a price");

        vm.warp(uint256(type(uint32).max) + 1 days); // 8 February 2106
        stock.mint(address(tap), 1e18);
        tap.putUp(address(stock)); // the old lot has run out, everything goes up again
        (uint128 amount,,) = tap.lots(what);
        assertEq(amount, 2e18, "the lot is up");
        vm.warp(vm.getBlockTimestamp() + 1);
        assertGt(tap.priceOf(what), 0, "after 2106 a fresh lot has no price");
    }
}
```

### 7. Low: The keeper at worst: every list has a tide of its own that starts at 151 and lists are not limited, so a stolen key lets all remaining creatures come up in one second for 151 each

`low-tide/src/parts/Tide.sol:49`

```
        if (water.count == 0) return _sunk(EACH, _begins(round), FIRST);
```

[confirmed, ran] This is the answer to question 8 and a statement about the keeper's power, not a way around it: property 8 holds as written (no say in live coins, SIPHON on ideas or HKT) [inferred: LowTide asks Rounds only recipeFor and beginsAt]. Tide keeps one Water per round, and a round without a coin asks EACH (this line) whatever the other rounds are at. Rounds.add (low-tide/src/Rounds.sol:42) limits neither how many lists are added nor how often, and a recipe can map any made-up subject to a real pair. So N lists can be added in one block and all begin after the same 7 days. From then on N coins come up in the same second for 151 SIPHON each, while one round asks 302, 604, 1,208 ... for the second, third and fourth coin of that second. That doubling is the only thing that makes taking many of the 151 creatures dear and gives a coin some days to itself. Who: the keeper or whoever has its key. Cost: nothing for the lists; per coin 151 SIPHON of which 30.2 burn and 120.8 come back a second later, and Hookit's launch fee. With 150 lists that is 4,530 SIPHON burned for all remaining creatures, a week after the key was stolen. What others lose: a creature that is taken never has another coin (HasOne) and nobody can undo it; SIPHON on other ideas is not lost and can be taken back. During the week of notice the only answer is to race in round 0 against its own doubling tide. Smallest fix that keeps a tide per round [not run]: in Rounds.add refuse a new list while the newest one has not begun (`if (block.timestamp < _rounds[_rounds.length - 1].begins) revert`), so at most one list opens per week. Stronger, but a change of the agreed design (Tide.sol: 'Every round has a tide of its own'): let a new round start at the highest level any round is at.

**Reproduction**

Ran on top of test/Sea.sol (each 151, burns 30.2): the keeper calls rounds.add(new PaysHolders(), [a fresh stock with a price]) three times in one block (rounds 2, 3, 4); 7 days pass. up(alice, idea(9, stockA)) -> level(0) = 302e18. In the same block level(2), level(3) and level(4) are 151e18 each, and surface for Idea{species 20 + i, round 2 + i, subject i} with 151e18 launches three more coins in that second (kinds(20..22).coin != 0). Expected in that second if the tide were shared: 302, 604, 1,208. Actual: 151 three times, level(0) still 302e18.

### 8. Low: What a recipe answers is read at the launch and fixed nowhere: after the week of notice, and after feeders have put SIPHON on an idea, a recipe can pair the coin with something else

`low-tide/src/LowTide.sol:76`

```
        address pair = _recipeFor(idea).pairOf(idea.subject);
```

[confirmed, ran] Needs a recipe that is hostile or simply has state, so a list added by the keeper (question 8); the two recipes in src/recipes are pure and not affected. Rounds fixes the address of a recipe (it only checks that it has code), not what it answers. pairOf is read here and own in Pad._terms (low-tide/src/parts/Pad.sol:94) at the launch; _check at post time only tests that the recipe answers then. So the week of notice shows an address and an idea shows a subject, but the pair, whether Quotrons gets its 0.3% (Stocks.isStock of whatever pairOf returns) and what happens to the coin's own 65% or 80% are decided by the recipe inside the launch transaction. Who gains: whoever controls the recipe (a coin paired with a token of their choice that Hookit has a price for, all of the coin's own part where they want it). Who loses: the feeders of ideas of that round, whose SIPHON burns by a fifth for a coin with other terms than those they fed; Quotrons, whose part disappears for a subject that is a stock; and the creature is used up for good. Our own 1.1% and the gate stay as Pad sets them: modules outside Bits.ALL and plugins 4 and 37 are refused [inferred]. A launch inside a launch is refused by the verified LaunchpadsV3 (`_entered`, Reentrant) [inferred from its source on Sourcify]; the stand-in has no such flag. Smallest fix [not run]: write down at post time what the recipe answered and compare at the launch, e.g. `termsOf[id] = keccak256(abi.encode(pair, modules, plugins))` in _check's caller and `revert NotUpToTheRecipe()` in surface if it differs.

**Reproduction**

Ran on top of test/Sea.sol (each 151): the keeper calls rounds.add(Turncoat, [stock S]), where Turncoat.pairOf returns the subject and own returns what PaysHolders returns until turn() is called, and after that pairOf returns HKT and own returns Bits.deepen(left). 7 days pass. Idea{species 20, round 2, subject S} is posted and alice puts the level (151 SIPHON) on it. recipe.turn(). bob: surface(idea, 0). Expected: a coin paired with S. Actual: kinds(20).pair == HKT, and alice's SIPHON burned for it.

### 9. Info: Stand-in differs from Hookit's verified contracts in three places: Fee Forward keeps a failed payment owed instead of reverting, the agent parks instead of reverting, and launch refuses a launch insid

`low-tide/test/stand/Hookit.sol:147`

```
        for (uint256 i; i < r.recipients.length; ++i) require(Sending.send(r.quote, r.recipients[i], amount * r.shares[i] / 10_000));
```

[inferred: read the stand-in and the verified sources of FeeForwardPlugin 0xf192e89e5aB791DA047c72007c76bB56D4766EeF and LaunchpadsV3 0xE2a72642680fC50D401Af7182c50333ac75558FC from Sourcify on December 31, 2026; not run against Ink] 1. StandForward.forward sends to all recipients in one go and reverts if one transfer fails (this line). The real forward first splits into `_owed` per recipient (rounding dust to recipients[0], our pocket), then pays each one in its own `try this.payViaUnlock{gas: PAY_GAS}`; a payment that fails stays owed, the others are paid, and pay(token, recipient) retries one alone. What it means: if Backed freezes Tap for an xStock, on Ink the pockets still get their 0.4% and only Tap's part waits; with the stand-in the pocket's part of every coin of that stock is held back with it (the flow specialist's finding on Pad.sol:123 is true of the stand-in only, so I do not keep it as a defect). A gather with little gas cannot lose money either: what is not paid stays owed. No test covers the owed state. 2. StandAgent.collect (lines 545 and 547) reverts when a payee cannot be paid; the real agent parks. That one matters and is the finding on Pocket.sol. 3. The real LaunchpadsV3.launch has a flag `_entered` and reverts with Reentrant for a launch inside a launch; StandPads.launch has none. Property 5 leans on the launchpad being open only inside one launch, so the stand-in is weaker than Ink there and the tests cannot show what Ink refuses. Fix: make StandForward keep owed per recipient and pay each in a try, make StandAgent park, and give StandPads the flag.

**Reproduction**

Read test/stand/Hookit.sol:141-148 against FeeForwardPlugin.forward / _split / _pay of the verified source: state 'Tap cannot receive stock X', call forward(coin). Stand-in: reverts, the pocket gets nothing of the forwarded part until Tap can receive. Verified plugin: pays the pocket, emits PaymentFailed for Tap and leaves Tap's part owed. Not run: I did not build a freezable stock for the stand-in; the permissions specialist reports that run (pocket 0.6999 instead of 1.09998 stock).

### 10. Info: Coverage: what was tried against the ten properties and the eight questions, and where nothing was found (not a defect)

`low-tide/README.md:51`

```
## What must always hold
```

Not a defect: the account the brief asks for. One reviewer, no helpers; the specialists' findings were leads, and each one kept was run again here. Ran (forge 1.8.5, solc 0.8.26): the project's suites in the groups of parts.sh. Tide, Record, Fire, Ideas, Surface, Money, Stall, Cheats, Books, Tap, Rounds, Ferry and Review4 pass, among them the invariants; Open.t.sol test_AskingTheDoorIsCheap fails here with 5317 >= 5000, a gas threshold measured under the project's forge 1.7.1, not a defect; Life.t.sol passes. My own: 8 tests on top of test/Sea.sol, 2 at Fire, and 5 proofs that fail on the code and pass on a patched copy outside the repository (4 attached); with the three fixes of the first three findings the suites Stall, Tap, Fire, Ferry and Cheats still pass on that copy. Read from Sourcify (chain 57073) on December 31, 2026: LaunchpadsV3 with LaunchpadAgentV3 and the fee libraries, FeeForwardPlugin, QuoteAnchorKeeperV3. Not read: Hookit's hook, factory, router and gate plugin, Quotrons' register and pot, the xStock token. Not done: the trial runs on a copy of Ink, Slither, long fuzz runs. Everything marked inferred was read, not run. 1 SIPHON leaves two ways only [inferred, nothing found]: followed put, move, takeBack, surface, _burn and _post; move from an idea that is up, onto the same idea, onto a full idea; takeBack of an unknown id; ideas left behind when another idea of the species came up. burned = all * BURNS / EACH rounds down, the sum of freeOf is at most kept. 2 HKT covers all claims [inferred, nothing found]: _share keeps 7 * (amount / 11) and sends the rest to Fire, shares round down per feeder, a pair that is HKT goes through the same line, _paid at the stall takes exactly the price. 3 No second claim [inferred, nothing found]: the same species twice in one claim, an author who is also a feeder, a species without a coin, claims before and after new income. 4x^3 - 3x^4 does not fall on [0, 1] and fed and had only grow, so due minus paid cannot underflow. 4 Borrowed SIPHON [inferred, nothing found]: freeOf is 0 in the second of the launch for takeBack and for move, and nothing else sends SIPHON out. A loan over two blocks launches and costs the fifth. 5 Launch only through surface, one coin per creature [inferred, nothing found]: the launchpad is open only between configure and setPaused inside the lock; in between only Hookit is called, the recipe and the door by static call; the change in ETH goes out after it is shut; the verified launch also refuses a launch inside a launch and makes LowTide, which has no function for it, the agent's controller. idOf refuses a species that has a coin. 6 First coin at 151 [inferred, nothing found for one round; see the keeper finding for many rounds, confirmed]: with first == each _sunk never returns less than FIRST and surface refuses less than the level. The level cannot be pushed down or stuck by a call, only up by launching, which burns a fifth; several launches in one block cost 151, 302, 604. 7 Split fixed [inferred, nothing found; see the recipe finding, confirmed]: the Fee Forward controller is 0xdEaD, shares 5,714 and 4,286 of 3,500 add up, modules outside Bits.ALL and plugins 4 and 37 are refused, Stocks.isStock cannot be starved of gas because what is left after a failed call cannot pay for the launch. node tools/modules.mjs was not run by me. 8 Keeper [confirmed for the two keeper findings, otherwise inferred]: no way from Rounds to SIPHON on ideas, HKT, pockets or coins that are up. 9 Nobody stops others [confirmed for the findings, otherwise inferred]: claim and takeBack touch no outside contract but HKT and SIPHON; gather is per species and catches Hookit's failures; a hostile goods address at Tap only costs whoever buys it. Sales can be held up 36 hours at a time (price memory finding), not stopped. 10 Never under half of the last price [confirmed where broken]: holds inside one lot from a remembered price. It fails in effect in three ways reported above: a ha

**Reproduction**

Nothing to reproduce: this entry records coverage. Commands: in low-tide, forge test --match-path 'test/{Tide,Record,Fire}.t.sol' and the other groups of parts.sh; the reproductions of the findings above are stated with each of them.

---

Judge's submission `76b274d8c75a98b92b3fdc317ab17534abcf3b5d3a687cbb94cb2ac10ecdddcb`, accepted on the IdentityMD network. Acceptance means the report met the job's checks;
it is not a guarantee that the code has no other defects.
