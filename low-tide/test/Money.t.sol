// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Idea} from "../src/parts/Idea.sol";
import {Shares} from "../src/parts/Shares.sol";
import {Sea} from "./Sea.sol";

contract MoneyTest is Sea {
    address internal made;

    /// One has come up before, so that nothing here is about the very first one.
    function setUp() public override {
        super.setUp();
        up(carol, idea(149, address(stockA)));
        later(1 days);
    }

    /// Six parts for those who fed it, one for whoever had the idea, and four that buy SIPHON and burn it.
    function test_OnePointOnePercentInElevenParts() public {
        Idea memory it = idea(9, address(hkt));
        uint256 level = body.level(0);
        put(alice, it, level * 3 / 5);
        put(bob, it, level - level * 3 / 5);
        made = _go(it);
        trade(made, 1_000_000e18);
        uint256 pots = hkt.balanceOf(address(siphons));
        body.gather(list(9));
        uint256 part = uint256(1_000_000e18) / 1_000;
        (uint256 fed, uint256 had) = brought(9);
        assertApproxEqRel(fed, 6 * part, 1e14, "six for those who fed it");
        assertApproxEqRel(had, part, 1e14, "one for whoever had the idea");
        assertApproxEqRel(hkt.balanceOf(address(fire)), 4 * part, 1e14, "and four for the fire");
        assertEq(hkt.balanceOf(address(siphons)), pots, "nothing goes into the pots");
        later(10 days);
        body.claim(artist, list(9));
        assertEq(hkt.balanceOf(artist), had);
        body.claim(alice, list(9));
        body.claim(bob, list(9));
        assertApproxEqAbs(hkt.balanceOf(alice), fed * 3 / 5, 1e3, "she had put three fifths on it");
        assertApproxEqAbs(hkt.balanceOf(bob), fed * 2 / 5, 1e3);
        assertEq(body.claim(alice, list(9)), 0, "only once");
    }

    /// It is the same split however much a coin has traded.
    function test_TheSplitNeverChanges() public {
        made = _up(9);
        (,, address pocket,,) = kind(9);
        for (uint256 i; i < 3; ++i) {
            (uint256 fed, uint256 had) = brought(9);
            uint256 inFire = hkt.balanceOf(address(fire));
            hkt.mint(pocket, 11e26);
            body.gather(list(9));
            (uint256 fedNow, uint256 hadNow) = brought(9);
            assertEq(fedNow - fed, 6e26);
            assertEq(hadNow - had, 1e26);
            assertEq(hkt.balanceOf(address(fire)) - inFire, 4e26);
        }
    }

    /// What it brings to those who made it comes in like a tide. After ten days all of it is there.
    function test_ItPaysMoreEveryDayForAWeek() public {
        made = _up(9);
        uint256 start = vm.getBlockTimestamp() - 10 minutes;
        trade(made, 1_000_000e18);
        body.gather(list(9));
        (uint256 fed, uint256 had) = brought(9);
        assertLt(body.dueTo(9, alice), fed / 1e8, "next to nothing at once");
        uint256 last;
        uint256 sum;
        for (uint256 day = 1; day <= 10; ++day) {
            vm.warp(start + day * 1 days);
            uint256 got = body.claim(alice, list(9));
            if (day <= 7) assertGt(got, last, "a week long every day more than on the one before");
            else assertLt(got, last, "and then it ebbs");
            (last, sum) = (got, sum + got);
            if (day == 1) assertApproxEqRel(sum, fed * 37 / 10_000, 1e12);
            if (day == 5) assertApproxEqRel(sum, fed * 5 / 16, 1e12, "less than a third after half of the time");
            if (day == 7) assertApproxEqRel(sum, fed * 6_517 / 10_000, 1e12);
        }
        assertEq(sum, fed);
        assertEq(body.claim(artist, list(9)), had, "whoever had the idea is paid the same way");
        later(100 days);
        assertEq(body.dueTo(9, alice), 0);
        trade(made, 1_000_000e18);
        body.gather(list(9));
        assertApproxEqRel(body.dueTo(9, alice), fed, 1e14, "and what comes in later is there at once");
    }

    /// Anybody can send somebody what is theirs, and it goes to them and nobody else.
    function test_AnybodyCanSendItToThem() public {
        made = _up(9);
        trade(made, 1_000_000e18);
        body.gather(list(9));
        later(10 days);
        (uint256 fed, uint256 had) = brought(9);
        vm.startPrank(bob);
        body.claim(alice, list(9));
        body.claim(artist, list(9));
        assertEq(body.claim(bob, list(9)), 0);
        vm.stopPrank();
        assertEq(hkt.balanceOf(alice), fed);
        assertEq(hkt.balanceOf(artist), had);
        assertEq(hkt.balanceOf(bob), 0);
    }

    function test_ItGoesOnForever() public {
        made = _up(9);
        uint256 sum;
        for (uint256 i; i < 4; ++i) {
            later(200 days);
            trade(made, 10_000e18);
            sum += 10_000e18;
            body.gather(list(9));
            body.claim(alice, list(9));
        }
        assertApproxEqRel(hkt.balanceOf(alice), sum * 6 / 1_000, 1e14);
    }

    /// If a part of Hookit does not answer, what has come from the other part is shared all the same.
    function test_WhatCannotPayNowPaysLater() public {
        made = _up(9);
        trade(made, 100_000e18);
        rail.FORWARD().setBroken(true);
        body.gather(list(9));
        (uint256 fed,) = brought(9);
        assertApproxEqRel(fed, uint256(100_000e18) * 7 / 1_000 * 6 / 11, 1e14);
        rail.FORWARD().setBroken(false);
        rail.ESCROW().setBroken(true);
        trade(made, 100_000e18);
        body.gather(list(9));
        rail.ESCROW().setBroken(false);
        body.gather(list(9));
        (fed,) = brought(9);
        assertApproxEqRel(fed, uint256(200_000e18) * 6 / 1_000, 2e14, "in the end nothing is missing");
        body.gather(list(9));
    }

    /// Whoever has the idea and puts SIPHON on it gets both parts.
    function test_BothPartsForWhoeverDoesBoth() public {
        Idea memory it = idea(9, address(hkt));
        uint256 level = body.level(0);
        put(artist, it, level / 2);
        put(alice, it, level - level / 2);
        made = _go(it);
        trade(made, 100_000e18);
        body.gather(list(9));
        later(10 days);
        uint256 part = uint256(100_000e18) / 1_000;
        assertApproxEqRel(body.dueTo(9, artist), 4 * part, 1e14, "half of six, and one");
        assertApproxEqRel(body.dueTo(9, alice), 3 * part, 1e14);
    }

    function test_SiphonThatWaitsEarnsForAllCreatures() public {
        put(alice, idea(30, address(hkt)), 1e18);
        holders.add(address(body), 777e18);
        uint256 pots = hkt.balanceOf(address(siphons));
        vm.prank(bob);
        body.passOn();
        assertEq(hkt.balanceOf(address(siphons)) - pots, 777e18);
    }

    function test_ThereIsNothingToGatherBefore() public {
        vm.expectRevert(Shares.NoCoinYet.selector);
        body.gather(list(9));
        assertEq(body.dueTo(9, alice), 0);
        assertEq(body.claim(alice, list(9)), 0);
    }

    /// Whatever somebody sends to a pocket by themselves is shared like everything else.
    function test_GiftsAreShared() public {
        made = _up(9);
        (,, address pocket,,) = kind(9);
        hkt.mint(pocket, 1_100e18);
        body.gather(list(9));
        later(10 days);
        assertEq(body.dueTo(9, artist), 100e18);
        assertEq(body.dueTo(9, alice), 600e18);
        assertEq(hkt.balanceOf(address(fire)), 400e18);
    }

    /// However often, however early or late somebody asks, never more comes out than has come in.
    function testFuzz_NoMoreComesOutThanCameIn(uint256 seed, uint64[8] memory waits) public {
        made = _up(9);
        (,, address pocket,,) = kind(9);
        uint256 in_;
        for (uint256 i; i < waits.length; ++i) {
            uint256 amount = uint256(keccak256(abi.encode(seed, i))) % 1e24;
            hkt.mint(pocket, amount);
            in_ += amount;
            body.gather(list(9));
            later(bound(waits[i], 0, 1000 days));
            if (waits[i] % 3 == 0) body.claim(artist, list(9));
        }
        (uint256 fed, uint256 had) = brought(9);
        assertEq(fed + had + hkt.balanceOf(address(fire)), in_);
        assertEq(hkt.balanceOf(address(body)), fed + had - hkt.balanceOf(artist));
    }

    function _up(uint256 species) private returns (address) {
        return _go(idea(species, address(hkt)));
    }

    function _go(Idea memory it) private returns (address coin_) {
        coin_ = up(alice, it);
        opened();
    }
}
