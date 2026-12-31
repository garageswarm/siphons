// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Falling} from "../src/parts/Falling.sol";
import {Idea} from "../src/parts/Idea.sol";
import {LowTide} from "../src/LowTide.sol";
import {Tide} from "../src/parts/Tide.sol";
import {Sea} from "./Sea.sol";

contract TideTest is Sea {
    /// Here nothing has begun yet.
    function opening() internal view override returns (uint256) {
        return begins;
    }

    function test_TheFirstOneNeverGetsCheaper() public {
        assertEq(body.level(0), 50e18);
        later(7 days);
        assertEq(body.level(0), 50e18);
        later(3650 days);
        assertEq(body.level(0), 50e18);
    }

    function test_ItComesDownEvenlyWithinThreeDays() public {
        up(alice, idea(9, address(stockA)));
        assertEq(body.level(0), 100e18);
        later(18 hours);
        assertEq(body.level(0), 87.5e18);
        later(18 hours);
        assertEq(body.level(0), 75e18, "the same every day");
        later(1);
        assertEq(body.level(0), 75e18 - uint256(50e18) / 3 days - 1, "and a little with every block");
        later(36 hours - 1);
        assertEq(body.level(0), 50e18);
    }

    function test_NothingComesUpBeforeItBegins() public {
        vm.warp(begins - 1 days + 1);
        assertEq(body.level(0), 50e18);
        Idea memory it = idea(9, address(stockA));
        post(it);
        coins(alice, 50e18);
        vm.deal(alice, 1 ether);
        vm.startPrank(alice);
        body.put(it, 50e18);
        vm.expectRevert(Tide.NotYet.selector);
        body.surface{value: 0.0005 ether}(it, 0);
        vm.warp(begins);
        body.surface{value: 0.0005 ether}(it, 0);
        vm.stopPrank();
        assertEq(body.countOf(0), 1);
    }

    /// Whoever is in a hurry pays for that alone. Three days later it is where it was.
    function test_AHurryDoesNotMakeItDearerForTheOthers() public {
        up(alice, idea(9, address(stockA)));
        up(alice, idea(10, address(stockB)));
        up(alice, idea(11, address(stockC)));
        assertEq(body.level(0), 400e18);
        later(3 days - 1);
        assertGt(body.level(0), 50e18);
        later(1);
        assertEq(body.level(0), 50e18);
    }

    /// It only ever goes down on its own, by exactly half in every step.
    function testFuzz_Falling(uint96 start, uint32 passed, uint32 more) public pure {
        uint256 now_ = Falling.at(start, passed, 1 days);
        assertLe(Falling.at(start, uint256(passed) + more, 1 days), now_);
        assertApproxEqAbs(Falling.at(start, uint256(passed) + 1 days, 1 days), now_ / 2, 1);
        assertEq(Falling.at(start, 256 days, 1 days), 0);
    }

    /// Whatever was on one, and whenever: from twice that it goes down only, stands still, and then sinks to its lowest at most.
    function testFuzz_ItOnlyGoesDownUntilTheNextOne(uint96 extra, uint32 wait, uint32 passed, uint32 more) public {
        Tide_ tide = new Tide_(151e18, 15.1e18, 151e18);
        later(wait);
        uint256 taken = tide.level(0) + extra;
        assertEq(tide.level(0), 151e18);
        tide.rise(taken);
        assertEq(tide.level(0), 2 * taken);
        later(passed);
        uint256 now_ = tide.level(0);
        if (passed < 3 days) assertGe(now_, 151e18);
        else if (passed <= 7 days) assertEq(now_, 151e18);
        else assertLe(now_, 151e18);
        assertGe(now_, 15.1e18);
        assertLe(now_, 2 * taken);
        later(more);
        assertLe(tide.level(0), now_);
        now_ = tide.level(0);
        tide.rise(now_);
        assertEq(tide.level(0), 2 * now_, "twice what that one took");
        later(3 days);
        assertEq(tide.level(0), now_ < 151e18 ? now_ : 151e18, "and back down to that, or to 151");
    }

    function test_ThereHasToBeALowest() public {
        vm.expectRevert();
        new Tide_(151e18, 0, 151e18);
        vm.expectRevert();
        new Tide_(151e18, 1e18, 151e18 + 1);
        vm.expectRevert();
        new Tide_(151e18, 60e18, 51e18);
    }
}

/// Nothing but the level.
contract Tide_ is Tide {
    uint256 private immutable _from = block.timestamp;

    constructor(uint256 each, uint256 least, uint256 first) Tide(each, least, first) {}

    function rise(uint256 taken) external {
        _rise(0, taken);
    }

    function _begins(uint256) internal view override returns (uint256) {
        return _from;
    }
}

/// With the numbers that it is meant to go up with: 151 at first, twice that after a coin, 151 again three days later, and never
/// under 15.1.
contract NumbersTest is Sea {
    function each() internal pure override returns (uint256) {
        return 151e18;
    }

    function least() internal pure override returns (uint256) {
        return 15.1e18;
    }

    function test_TheFirstOneTakes151HoweverLongThatTakes() public {
        assertEq(body.level(0), 151e18);
        later(10 days);
        assertEq(body.level(0), 151e18, "and there it stays");
        later(3650 days);
        assertEq(body.level(0), 151e18);
        Idea memory it = idea(9, address(stockA));
        put(alice, it, 100e18);
        put(bob, it, 50e18);
        vm.deal(carol, 1 ether);
        vm.expectRevert(abi.encodeWithSelector(LowTide.TooDeep.selector, 1e18));
        vm.prank(carol);
        body.surface{value: 0.0005 ether}(it, 0);
        uint256 supply = coin.totalSupply();
        put(bob, it, 40e18);
        assertEq(coin.balanceOf(bob), 39e18, "one was missing, and no more than that is taken");
        vm.prank(carol);
        body.surface{value: 0.0005 ether}(it, 0);
        assertEq(supply - coin.totalSupply(), 151e18);
        assertEq(body.level(0), 302e18, "the next one is twice as high");
        later(3 days);
        assertEq(body.level(0), 151e18, "and three days later it is the same again");
    }

    /// One stock after the other, and everybody waits for three days: 151 every time.
    function test_WhoeverWaitsPaysTheSameAsEverybodyBefore() public {
        address[5] memory pairs = [address(stockA), address(stockB), address(stockC), address(stockD), address(btc)];
        uint256 supply = coin.totalSupply();
        for (uint256 i; i < pairs.length; ++i) {
            later(3 days);
            assertEq(body.level(0), 151e18);
            up(alice, idea(9 + i, pairs[i]));
            assertEq(body.level(0), 302e18);
        }
        assertEq(supply - coin.totalSupply() - posts, 755e18);
    }

    /// Whoever does not want to wait pays more, and the next one starts from there. It ends at 151 all the same.
    function test_WhoeverIsInAHurryPaysMore() public {
        up(alice, idea(9, address(stockA)));
        later(1 days);
        uint256 level = body.level(0);
        assertApproxEqAbs(level, 151e18 + uint256(151e18) * 2 / 3, 1);
        up(alice, idea(10, address(stockB)));
        assertEq(body.level(0), 2 * level, "about 503");
        later(3 days);
        assertEq(body.level(0), 151e18);
    }

    /// A crowd that has become smaller still gets its next coin, but it has to wait for it, and it takes 51 at least.
    function test_AfterAQuietWeekItSinksUntilSomebodyTakesIt() public {
        up(alice, idea(9, address(stockA)));
        later(7 days);
        assertEq(body.level(0), 151e18, "for a week it stands still");
        later(3.5 days);
        assertEq(body.level(0), 113.25e18);
        later(3.5 days);
        assertEq(body.level(0), 75.5e18, "half of it a week later");
        up(alice, idea(10, address(stockB)));
        assertEq(body.level(0), 151e18, "twice that");
        later(3 days);
        assertEq(body.level(0), 75.5e18, "and back down to what that one took");
        later(3650 days);
        assertEq(body.level(0), 15.1e18, "never for less");
        up(alice, idea(11, address(stockC)));
        assertEq(body.level(0), 30.2e18);
        later(3 days);
        assertEq(body.level(0), 15.1e18);
    }

    /// If there are more of them again, who do not wait, it takes more again. But after three days never more than it was meant to be.
    function test_ItGrowsWithTheCrowdAgain() public {
        up(alice, idea(9, address(stockA)));
        later(3650 days);
        up(alice, idea(10, address(stockB)));
        assertEq(body.level(0), 30.2e18);
        up(alice, idea(11, address(stockC)));
        assertEq(body.level(0), 60.4e18);
        uint256 now_ = vm.snapshotState();
        later(3 days);
        assertEq(body.level(0), 30.2e18, "what the last one took");
        vm.revertToState(now_);
        up(alice, idea(12, address(stockD)));
        up(alice, idea(13, address(btc)));
        up(alice, idea(14, address(hkt)));
        assertEq(body.level(0), 483.2e18);
        later(3 days);
        assertEq(body.level(0), 151e18);
    }

    /// Several of them are full when the first one comes up. Whoever puts a little more on theirs is up earlier than the others, so
    /// it is SIPHON that decides, not who is quickest.
    function test_OfThoseThatAreEquallyFarALittleMoreDecides() public {
        Idea memory one = idea(20, address(stockB));
        Idea memory two = idea(21, address(stockC));
        put(alice, one, 151e18);
        put(bob, two, 151e18);
        up(carol, idea(9, address(stockA)));
        put(bob, two, 1e18);
        vm.deal(trader, 1 ether);
        later(3 days - 28 minutes); // 151 SIPHON in three days, so one more is there 28 minutes earlier
        vm.startPrank(trader);
        vm.expectRevert();
        body.surface{value: 0.0005 ether}(one, 0);
        body.surface{value: 0.0005 ether}(two, 0);
        vm.stopPrank();
        assertEq(body.countOf(0), 2);
    }

    /// Until there is enough on one of them, everybody can take theirs back.
    function test_NobodyIsStuckWhileItWaits() public {
        Idea memory it = idea(9, address(stockA));
        bytes32 id = put(alice, it, 150e18);
        later(400 days);
        vm.prank(alice);
        body.takeBack(id, 150e18);
        assertEq(coin.balanceOf(alice), 150e18);
    }

    /// Nobody launches ten in one go: every one of them takes twice as much as the one before, and the fifth more than 2,400.
    function test_NobodyLaunchesTenInOneGo() public {
        for (uint256 i; i < 4; ++i) up(alice, idea(20 + i, stocks[i]));
        assertEq(body.level(0), 2_416e18);
        later(3 days);
        assertEq(body.level(0), 151e18, "but after three days it is as easy as ever");
    }
}

/// If the first one may get cheaper too: after a quiet week it sinks like all the others, but never under 51.
contract FirstSinksTest is Sea {
    /// Here nothing has begun yet.
    function opening() internal view override returns (uint256) {
        return begins;
    }

    function each() internal pure override returns (uint256) {
        return 151e18;
    }

    function least() internal pure override returns (uint256) {
        return 15.1e18;
    }

    function first() internal pure override returns (uint256) {
        return 51e18;
    }

    function test_TheFirstOneSinksTooIfNobodyComes() public {
        vm.warp(begins - 1 hours);
        assertEq(body.level(0), 151e18, "it stands still until it begins");
        vm.warp(begins + 7 days);
        assertEq(body.level(0), 151e18);
        later(7 days);
        assertEq(body.level(0), 75.5e18);
        later(3650 days);
        assertEq(body.level(0), 51e18);
        up(alice, idea(9, address(stockA)));
        assertEq(body.level(0), 102e18);
        later(3650 days);
        assertEq(body.level(0), 15.1e18, "the later ones go lower");
    }
}
