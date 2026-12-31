// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Once} from "siphons/parts/Once.sol";
import {MockToken} from "siphons-test/mocks/Mocks.sol";
import {Clock, ITakesGoods} from "../src/parts/Clock.sol";
import {LowTide} from "../src/LowTide.sol";
import {Sea} from "./Sea.sol";

/// Sells what it gets for HKT somewhere else and pays with that: no money of its own.
contract Quick is ITakesGoods {
    LowTide private immutable BODY;
    MockToken private immutable HKT;
    uint256 private immutable WORTH; // HKT for one whole stock
    uint256 public last;

    constructor(LowTide body, MockToken hkt, uint256 worth) {
        (BODY, HKT, WORTH) = (body, hkt, worth);
    }

    function go(uint256 species) external {
        BODY.buy(species, 0, type(uint256).max, address(this), "sell it");
    }

    function onGoods(uint256, address, uint256 amount, uint256 price, bytes calldata) external {
        HKT.mint(address(this), amount * WORTH / 1e18); // the sale
        HKT.approve(address(BODY), price);
        last = price;
    }
}

contract Greedy is ITakesGoods {
    LowTide private immutable BODY;
    uint256 private immutable SPECIES;
    uint8 private immutable HOW;

    constructor(LowTide body, uint256 species, uint8 how) {
        (BODY, SPECIES, HOW) = (body, species, how);
    }

    function go() external {
        BODY.buy(SPECIES, 0, type(uint256).max, address(this), "x");
    }

    function onGoods(uint256, address, uint256, uint256, bytes calldata) external {
        uint256[] memory one = new uint256[](1);
        one[0] = SPECIES;
        if (HOW == 1) BODY.buy(SPECIES, 0, type(uint256).max, address(this), "");
        if (HOW == 2) BODY.gather(one);
        if (HOW == 3) BODY.claim(address(this), one);
        // and otherwise it just does not pay
    }
}

contract StallTest is Sea {
    uint256 internal constant WORTH = 17_300e18; // HKT for one ANT
    address internal made;

    /// Hookit has no fresh price of HKT when it comes up, so nobody knows what an ANT is worth.
    function setUp() public override {
        super.setUp();
        prices.set(address(hkt), 0, 18);
        made = up(alice, idea(9, address(stockA)));
        prices.set(address(hkt), 0.00793e18, 18);
        opened();
    }

    /// If it has one, the first lot goes up for four times what it is worth and falls slowly, like every later one.
    function test_TheFirstLotKnowsWhatItIsWorth() public {
        address other = up(bob, idea(10, address(stockB)));
        opened();
        trade(other, 100e18);
        body.gather(list(10));
        (uint120 amount, uint96 start,) = body.lots(10);
        uint256 worth = uint256(amount) * 136.283e18 / 0.00793e18;
        assertApproxEqRel(start, 4 * worth, 1e12);
        later(24 hours);
        assertApproxEqRel(body.priceOf(10), worth, 1e12, "a day later it is where it should be");
        later(1 minutes);
        assertGt(body.priceOf(10), worth * 999 / 1000, "and a minute costs a thousandth, not a hundredth");
    }

    function test_StockIsSoldForHkt() public {
        _nobodyKnows();
        _earn(100e18);
        (uint120 amount,, uint40 since) = body.lots(9);
        assertApproxEqRel(amount, 1.1e18, 2e14, "1.1% of what was traded");
        assertEq(since, block.timestamp);
        assertEq(body.priceOf(9), 1e27, "more HKT than there is");
        later(1 hours);
        assertEq(body.priceOf(9), 5e26);
        Quick quick = new Quick(body, hkt, WORTH);
        vm.expectRevert();
        quick.go(9);
        uint256 worth = uint256(amount) * WORTH / 1e18;
        uint256 waited = _waitFor(worth);
        quick.go(9);
        uint256 price = quick.last();
        assertGt(price, worth * 9_997 / 10_000, "within a second the best price is taken");
        assertEq(stockA.balanceOf(address(quick)), amount);
        assertEq(hkt.balanceOf(address(quick)), worth - price, "and the rest is for the one who did it");
        (uint256 fed, uint256 had) = brought(9);
        assertEq(fed, price / 11 * 6);
        assertEq(had, price / 11);
        assertEq(hkt.balanceOf(address(fire)), price - fed - had, "and the rest burns SIPHON");
        assertLt(waited, 1 days);
        assertEq(body.priceOf(9), 0);
        later(10 days);
        body.claim(alice, list(9));
        assertEq(hkt.balanceOf(alice), fed);
    }

    /// Hookit has no fresh price of HKT any more.
    function _nobodyKnows() private {
        prices.set(address(hkt), 0, 18);
    }

    /// From the second time on the clock knows about what something goes for, and is in no hurry.
    function test_TheClockRemembersWhatItWentFor() public {
        uint256 first = _sold(100e18, WORTH);
        (uint120 sold, uint96 price,) = body.lastSale(address(stockA));
        assertEq(price, first);
        _earn(40e18);
        (uint120 amount, uint96 start,) = body.lots(9);
        uint256 fair = first * amount / sold;
        assertEq(start, 4 * first * amount / sold);
        later(24 hours);
        assertApproxEqAbs(body.priceOf(9), fair, 1, "a day later it is where it was");
        later(1 hours);
        assertGt(body.priceOf(9), fair * 94 / 100, "whoever comes an hour late gets 6% off, and not half");
        later(11 hours - 1);
        assertGt(body.priceOf(9), fair / 2);
        later(1);
        assertEq(body.priceOf(9), 0, "and never for less than half");
        body.gather(list(9));
        assertEq(body.priceOf(9), 1e27, "if nobody wants it for that, it starts from the very top");
    }

    /// A price that has halved, or gone up sixteen times, is found again.
    function test_TheClockFindsAPriceThatHasMoved() public {
        uint256 worth = WORTH;
        for (uint256 i; i < 6; ++i) {
            worth = i % 2 == 0 ? worth / 5 : worth * 16;
            uint256 days_;
            _earn(100e18);
            Quick quick = new Quick(body, hkt, worth);
            for (uint256 before = 0;; ++days_) {
                (uint120 amount,,) = body.lots(9);
                uint256 price = body.priceOf(9);
                before = uint256(amount) * worth / 1e18;
                if (price != 0 && price <= before) break;
                if (price == 0) body.gather(list(9));
                later(10 minutes);
            }
            quick.go(9);
            assertLt(days_ * 10 minutes, 4 days);
        }
    }

    /// Whoever pays far too much for next to nothing does not move the clock for others.
    function test_SmallChangeDoesNotMisleadTheClock() public {
        _sold(100e18, WORTH);
        (uint120 sold, uint96 price, uint40 at) = body.lastSale(address(stockA));
        (,, address pocket,,) = kind(9);
        for (uint256 i; i < 5; ++i) {
            stockA.mint(pocket, 1e12);
            body.gather(list(9));
            _pay(body.priceOf(9));
        }
        (uint120 same, uint96 still, uint40 then) = body.lastSale(address(stockA));
        assertEq(abi.encode(same, still, then), abi.encode(sold, price, at));
    }

    function test_OldPricesDoNotCount() public {
        _sold(100e18, WORTH);
        later(7 days);
        _earn(10e18);
        (uint120 amount,,) = body.lots(9);
        assertApproxEqRel(body.priceOf(9), 4 * uint256(amount) * WORTH / 1e18, 2e15, "then it asks Hookit");
        _nobodyKnows();
        later(8 days);
        _earn(10e18);
        assertEq(body.priceOf(9), 1e27, "and if that does not know either it starts at the very top");
    }

    function test_AnybodyCanJustPay() public {
        _earn(10e18);
        later(20 hours);
        uint256 price = body.priceOf(9);
        hkt.mint(bob, price);
        vm.startPrank(bob);
        hkt.approve(address(body), price);
        vm.expectRevert(abi.encodeWithSelector(Clock.CostsMore.selector, price));
        body.buy(9, 0, price - 1, bob, "");
        body.buy(9, 0, price, carol, "");
        vm.expectRevert(Clock.NothingToBuy.selector);
        body.buy(9, 0, price, carol, "");
        vm.stopPrank();
        assertApproxEqRel(stockA.balanceOf(carol), 0.11e18, 2e14);
        assertEq(hkt.balanceOf(bob), 0);
    }

    /// Nobody can wait until a small lot is cheap and pour a large one into it.
    function test_WhatComesLaterWaitsOrStartsOver() public {
        _nobodyKnows();
        _earn(1e18);
        (uint120 small,, uint40 since) = body.lots(9);
        later(20 hours);
        _earn(0.5e18);
        (uint120 same,, uint40 still) = body.lots(9);
        assertEq(same, small, "half as much again waits");
        assertEq(still, since);
        _earn(100e18);
        (uint120 large,, uint40 now_) = body.lots(9);
        assertApproxEqRel(large, 1.1165e18, 2e14, "more than that goes up with everything");
        assertEq(now_, block.timestamp);
        assertEq(body.priceOf(9), 1e27, "and from the top");
    }

    function test_NobodyCanHoldItUpForLong() public {
        // dust again and again: every new start needs twice as much as the one before
        uint256 starts;
        (,, address pocket,,) = kind(9);
        stockA.mint(pocket, 1);
        for (uint256 i; i < 40; ++i) {
            body.gather(list(9));
            (,, uint40 since) = body.lots(9);
            if (since == block.timestamp) ++starts;
            stockA.mint(pocket, 1);
            later(1);
        }
        assertLe(starts, 6);
    }

    /// While a stock is halted nobody can buy, and the price of what is up already goes on falling. It is never sold for less than half
    /// of what it went for before, and nothing new goes up until it can be moved.
    function test_AHaltedStockIsNotSoldForNothing() public {
        uint256 first = _sold(100e18, WORTH);
        (uint120 sold,,) = body.lastSale(address(stockA));
        _earn(100e18);
        (uint120 amount,,) = body.lots(9);
        stockA.setPause(true);
        later(35 hours);
        hkt.mint(bob, 1e27);
        vm.startPrank(bob);
        hkt.approve(address(body), type(uint256).max);
        vm.expectRevert();
        body.buy(9, 0, type(uint256).max, bob, "");
        assertGt(body.priceOf(9), first * amount / sold / 2);
        later(1 hours);
        assertEq(body.priceOf(9), 0);
        body.gather(list(9));
        assertEq(body.priceOf(9), 0, "it does not go up while it cannot be moved");
        later(30 days);
        stockA.setPause(false);
        vm.expectRevert(Clock.NothingToBuy.selector);
        body.buy(9, 0, type(uint256).max, bob, "");
        vm.stopPrank();
        body.gather(list(9));
        assertEq(body.priceOf(9), 1e27);
        (uint120 all,,) = body.lots(9);
        assertEq(all, amount, "nothing is lost");
    }

    /// A halted stock is a matter of its own coin and of nobody else.
    function test_AHaltedStockHoldsNobodyElseUp() public {
        address other = up(bob, idea(10, address(hkt)));
        opened();
        trade(made, 10e18);
        trade(other, 10_000e18);
        stockA.setPause(true);
        uint256[] memory both = new uint256[](2);
        (both[0], both[1]) = (9, 10);
        body.gather(both);
        later(1 days);
        assertGt(body.claim(bob, list(10)), 0);
        stockA.setPause(false);
        body.gather(list(9));
        (uint120 amount,,) = body.lots(9);
        assertApproxEqRel(amount, 0.11e18, 2e14);
    }

    function test_WhoeverDoesNotPayGetsNothing() public {
        _nobodyKnows();
        _earn(10e18);
        later(30 hours);
        for (uint8 how; how < 4; ++how) {
            Greedy greedy = new Greedy(body, 9, how);
            if (how != 0) vm.expectRevert(Once.Busy.selector);
            else vm.expectRevert();
            greedy.go();
            assertEq(stockA.balanceOf(address(greedy)), 0);
        }
        (uint120 amount,,) = body.lots(9);
        assertApproxEqRel(amount, 0.11e18, 2e14);
        (uint120 sold,,) = body.lastSale(address(stockA));
        assertEq(sold, 0, "and the clock has learned nothing from it");
    }

    /// Two coins never get in each other's way.
    function test_EveryCoinSellsItsOwn() public {
        address other = up(bob, idea(10, address(stockB)));
        opened();
        trade(made, 10e18);
        trade(other, 30e18);
        uint256[] memory both = new uint256[](2);
        (both[0], both[1]) = (9, 10);
        body.gather(both);
        later(25 hours);
        Quick quick = new Quick(body, hkt, WORTH);
        quick.go(10);
        assertApproxEqRel(stockB.balanceOf(address(quick)), 0.33e18, 1e14);
        assertEq(stockA.balanceOf(address(quick)), 0);
        (uint120 amount,,) = body.lots(9);
        assertApproxEqRel(amount, 0.11e18, 2e14);
        later(1 days);
        assertEq(body.claim(alice, list(9)), 0);
        assertGt(body.claim(bob, list(10)), 0);
    }

    function testFuzz_ThePriceOnlyFalls(uint32 a, uint32 b, bool known) public {
        uint256 first = known ? _sold(100e18, WORTH) : 0;
        (uint120 sold,,) = body.lastSale(address(stockA));
        _earn(1e18);
        uint256 t = vm.getBlockTimestamp();
        a = uint32(bound(a, 0, 36 hours - 1));
        b = uint32(bound(b, a, 36 hours - 1));
        vm.warp(t + a);
        uint256 early = body.priceOf(9);
        vm.warp(t + b);
        assertLe(body.priceOf(9), early);
        assertGt(body.priceOf(9), 0);
        (uint120 amount,,) = body.lots(9);
        if (known) assertGe(body.priceOf(9), first * amount / sold / 2);
    }

    function _earn(uint256 amount) private {
        trade(made, amount);
        body.gather(list(9));
    }

    /// Everything that is made from so much trading is sold for what it is worth.
    function _sold(uint256 amount, uint256 worth) private returns (uint256) {
        _earn(amount);
        (uint120 lot,,) = body.lots(9);
        _waitFor(uint256(lot) * worth / 1e18);
        return _pay(body.priceOf(9));
    }

    function _pay(uint256 price) private returns (uint256) {
        hkt.mint(bob, price);
        vm.startPrank(bob);
        hkt.approve(address(body), price);
        body.buy(9, 0, price, bob, "");
        vm.stopPrank();
        return price;
    }

    function _waitFor(uint256 worth) private returns (uint256 waited) {
        while (body.priceOf(9) > worth) {
            later(1);
            ++waited;
        }
    }
}
