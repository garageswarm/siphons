// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

// What the IMD swarm found on December 31, 2026 (job 4661993f), one test for each: all of them fail with the contracts as they were.

import {Clock} from "../src/parts/Clock.sol";
import {Bits} from "../src/recipes/Bits.sol";
import {PaysHolders} from "../src/recipes/PaysHolders.sol";
import {IRecipe} from "../src/interfaces/Recipe.sol";
import {Plugin} from "../src/interfaces/Hookit.sol";
import {Idea} from "../src/parts/Idea.sol";
import {LowTide} from "../src/LowTide.sol";
import {Rounds} from "../src/Rounds.sol";
import {Sea} from "./Sea.sol";
import {StandStock} from "./stand/Hookit.sol";

/// Does what it says for as long as people are looking.
contract Turncoat is IRecipe {
    address private _other;
    bool private _hasTurned;

    constructor(address other) {
        _other = other;
    }

    function turn(bool has) external {
        _hasTurned = has;
    }

    function pairOf(address subject) external view returns (address) {
        return _hasTurned ? _other : subject;
    }

    function own(address, uint256 left) external view returns (uint256 modules, Plugin[] memory plugins) {
        return (_hasTurned ? Bits.deepen(left) : Bits.burn(left), plugins);
    }
}

/// Takes a lot of gas to move.
contract HeavyStock is StandStock {
    function transfer(address to, uint256 amount) external override returns (bool) {
        uint256 had = gasleft();
        while (had - gasleft() < 370_000) {}
        return _move(msg.sender, to, amount);
    }
}

contract AuditTest is Sea {
    uint256 private constant WORTH = uint256(137.378e18) * 1e18 / 0.00793e18; // HKT for one stock
    uint256 private constant TOP = 1e27;

    function each() internal pure override returns (uint256) {
        return 151e18;
    }

    function least() internal pure override returns (uint256) {
        return 15.1e18;
    }

    function burns() internal pure override returns (uint256) {
        return 30.2e18;
    }

    /// 1. Somebody is faster, puts a quarter of the lot back up, and that costs what all of it has cost a moment ago. Whoever says how
    /// much there has to be does not buy that.
    function test_1_NobodyPaysForAWholeLotAndGetsAQuarter() public {
        address pocket = _stall(9, 1e18);
        later(24 hours);
        uint256 price = body.priceOf(9);
        _buy(carol, 9, 1e18, price);
        vm.prank(carol);
        stockA.transfer(pocket, 0.25e18);
        body.gather(list(9));
        assertApproxEqRel(body.priceOf(9), price, 1e12, "a quarter of it for the same price");
        hkt.mint(bob, price);
        vm.startPrank(bob);
        hkt.approve(address(body), price);
        vm.expectRevert(abi.encodeWithSelector(Clock.HoldsLess.selector, 0.25e18));
        body.buy(9, 1e18, price, bob, "");
        vm.stopPrank();
        assertEq(hkt.balanceOf(bob), price);
        assertEq(stockA.balanceOf(bob), 0);
    }

    /// 2. A halted stock comes down as soon as somebody says so, and goes up again when it can be bought.
    function test_2_AHaltedLotDoesNotGetCheaper() public {
        prices.set(address(hkt), 0, 18); // so it starts at the very top
        address pocket = _stall(9, 1e18);
        assertEq(body.priceOf(9), TOP);
        later(15 hours);
        stockA.setPause(true);
        later(1 hours);
        body.gather(list(9));
        assertEq(body.priceOf(9), 0, "it is not for sale");
        later(12 hours);
        stockA.setPause(false);
        body.gather(list(9));
        assertEq(body.priceOf(9), TOP, "and starts over");
        assertEq(stockA.balanceOf(pocket), 1e18);
    }

    function test_2_TheSameAtTheTap() public {
        stockA.mint(address(tap), 1e18);
        tap.putUp(address(stockA));
        later(17 hours);
        stockA.setPause(true);
        tap.putUp(address(stockA));
        later(12 hours);
        stockA.setPause(false);
        tap.putUp(address(stockA));
        assertEq(tap.priceOf(uint160(address(stockA))), 10_000e18);
    }

    /// And nobody can take a lot down that is not halted, by sending just so little gas that moving it fails and the rest still works.
    function test_2_TooLittleGasTakesNothingDown() public {
        HeavyStock heavy = new HeavyStock();
        heavy.mint(address(tap), 1e18);
        tap.putUp(address(heavy));
        later(17 hours);
        uint256 price = tap.priceOf(uint160(address(heavy)));
        assertGt(price, 0);
        bool works;
        for (uint256 gas_ = 340_000; gas_ < 520_000; gas_ += 500) {
            (works,) = address(tap).call{gas: gas_}(abi.encodeCall(tap.putUp, (address(heavy))));
            assertEq(tap.priceOf(uint160(address(heavy))), price);
        }
        assertTrue(works);
    }

    /// 3. The agent keeps what it cannot pay, and only the pocket can fetch it.
    function test_3_ThePocketGetsWhatWasParkedForIt() public {
        address made = up(alice, idea(9, address(stockA)));
        opened();
        trade(made, 100e18);
        (,, address pocket,,) = kind(9);
        stockA.freeze(pocket, true);
        body.gather(list(9));
        assertEq(stockA.balanceOf(pocket), 0);
        assertApproxEqRel(stockA.balanceOf(address(tap)), 0.3e18, 2e14, "nobody else is held up by that");
        stockA.freeze(pocket, false);
        body.gather(list(9));
        assertApproxEqRel(stockA.balanceOf(pocket), 1.1e18, 2e14, "all of it");
        (uint120 lot,,) = body.lots(9);
        assertEq(lot, stockA.balanceOf(pocket));
    }

    /// 4. Whoever buys a small lot far too dear at its start slows nobody else down by much: the next one is at what it is worth in time.
    function test_4_OneDearSaleDoesNotTakeTheNextLotOffSale() public {
        _stall(9, 1e18);
        up(bob, idea(10, address(stockA)));
        (,, address other,,) = kind(10);
        _buy(carol, 9, 0, body.priceOf(9)); // four times what it is worth
        stockA.mint(other, 1e18);
        body.gather(list(10));
        assertApproxEqRel(body.priceOf(10), 4 * WORTH, 1e15, "four times, not sixteen");
        later(25 hours);
        assertLt(body.priceOf(10), WORTH);
        assertGt(body.priceOf(10), WORTH * 3 / 4);
    }

    /// 5. What somebody has really paid counts more than what Hookit says at the next launch.
    function test_5_ALaunchDoesNotForgetTheLastSale() public {
        address pocket = _stall(9, 1e18);
        later(24 hours);
        _buy(carol, 9, 0, body.priceOf(9));
        prices.set(address(hkt), 0.0793e18, 18); // ten times off
        up(bob, idea(10, address(stockA)));
        stockA.mint(pocket, 1e18);
        body.gather(list(9));
        assertApproxEqRel(body.priceOf(9), 4 * WORTH, 1e15);
        later(8 days);
        up(bob, idea(11, address(stockA)));
        (, uint96 price,) = body.lastSale(address(stockA));
        assertEq(price, rail.mcapQuoteFor(address(hkt)), "but not for longer than a week");
    }

    /// 6. Time goes on after February 7, 2106.
    function test_6_LotsHaveAPriceAfter2106() public {
        address pocket = _stall(9, 1e18);
        vm.warp(uint256(type(uint32).max) + 30 days);
        stockA.mint(pocket, 1e18);
        body.gather(list(9));
        assertEq(body.priceOf(9), TOP);
        later(18 hours);
        _buy(carol, 9, 2e18, body.priceOf(9));
        stockA.mint(pocket, 1e18);
        body.gather(list(9));
        later(1 hours);
        assertGt(body.priceOf(9), 0);
        assertLt(body.priceOf(9), TOP);
    }

    /// 7. However many lists somebody with the key adds at once, a week goes by before each of them.
    function test_7_ListsOpenAWeekApart() public {
        uint256 now_ = vm.getBlockTimestamp();
        IRecipe pays = new PaysHolders();
        for (uint256 i = 2; i < 5; ++i) {
            address[] memory one = new address[](1);
            one[0] = address(new StandStock());
            if (i == 4) vm.expectRevert(Rounds.TwoAreWaiting.selector);
            vm.prank(keeper);
            rounds.add(pays, one);
            if (i != 4) assertEq(rounds.beginsAt(i), now_ + (i - 1) * 7 days);
        }
    }

    /// 8. What an idea becomes is settled when it is posted. If its recipe says something else later, nothing comes up and nothing burns.
    function test_8_ARecipeCannotChangeItsMind() public {
        address stock = address(new StandStock());
        prices.set(stock, 100e18, 18);
        Turncoat recipe = new Turncoat(address(hkt));
        address[] memory one = new address[](1);
        one[0] = stock;
        vm.prank(keeper);
        rounds.add(recipe, one);
        later(7 days);
        Idea memory it = idea(20, stock);
        it.round = 2;
        bytes32 id = put(alice, it, 151e18);
        recipe.turn(true);
        vm.deal(bob, 1 ether);
        vm.expectRevert(LowTide.NotAsPosted.selector);
        vm.prank(bob);
        body.surface{value: 0.0005 ether}(it, 0);
        assertEq(body.freeOf(id, alice), 151e18, "everybody can take theirs back");
        recipe.turn(false);
        vm.prank(bob);
        body.surface{value: 0.0005 ether}(it, 0);
        (,,, address pair,) = kind(20);
        assertEq(pair, stock);
    }

    /// A coin with so much in its pocket, and that on sale.
    function _stall(uint256 species, uint256 amount) private returns (address pocket) {
        up(alice, idea(species, address(stockA)));
        (,, pocket,,) = kind(species);
        stockA.mint(pocket, amount);
        body.gather(list(species));
    }

    function _buy(address who, uint256 species, uint256 atLeast, uint256 price) private {
        hkt.mint(who, price);
        vm.startPrank(who);
        hkt.approve(address(body), price);
        body.buy(species, atLeast, price, who, "");
        vm.stopPrank();
    }
}
