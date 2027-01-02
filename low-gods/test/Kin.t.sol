// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Altar} from "../src/Altar.sol";
import {Kin} from "../src/Kin.sol";
import {Reader} from "../src/Reader.sol";
import {Sea} from "./Stand.sol";

/// Those that nobody has called in three days.
contract KinTest is Sea {
    Reader private reader;
    uint256 private constant MOST = 1_510;

    function setUp() public override {
        super.setUp();
        reader = new Reader(altar);
        siphon.mint(alice, 1e30);
        siphon.mint(bob, 1e30);
        siphon.mint(carol, 1e30);
    }

    /// So many calls, each for some gods, spread over the three days.
    function _days(uint256 calls, uint256 seed) private {
        vm.warp(opens);
        for (uint256 i; i < calls; ++i) {
            uint256 dice = uint256(keccak256(abi.encode(seed, i)));
            call([alice, bob, carol][dice % 3], 1 + dice / 1e6 % 4);
            pass(1 + dice / 1e9 % (2 * (3 days - 1 hours) / calls));
            if (altar.isOver()) break;
        }
        _end();
    }

    function _end() private {
        if (vm.getBlockTimestamp() < opens + 3 days) pass(opens + 3 days - vm.getBlockTimestamp());
        pass(3);
        while (altar.settled() != altar.count()) {
            altar.settle(500);
            pass(2);
        }
    }

    function _rise(uint256 atOnce) private {
        while (altar.count() < MOST) {
            altar.rise(atOnce);
            pass(3);
        }
        altar.settle(MOST);
    }

    /// Nobody could have got one more instead of somebody else: whoever has the least for each head of its kin has at least as much as
    /// anybody would have who had got one more.
    function _isFair(uint256[] memory given) private view {
        uint256 called = altar.called();
        uint256[] memory heads = new uint256[](called + 1);
        for (uint256 god = 1; god <= called; ++god) heads[god] = 1;
        for (uint256 god = called + 1; god <= MOST; ++god) {
            uint256 head = altar.kinOf(god);
            assertTrue(head != 0 && head <= called);
            ++heads[head];
        }
        uint256 least = type(uint256).max; // for each head, among those that have kin
        uint256 next; // what somebody would have with one more
        for (uint256 god = 1; god <= called; ++god) {
            if (heads[god] > 1 && given[god] / heads[god] < least) least = given[god] / heads[god];
            if (given[god] / (heads[god] + 1) > next) next = given[god] / (heads[god] + 1);
        }
        assertGe(least + 1, next); // a wei is a wei
    }

    function _given() private view returns (uint256[] memory given) {
        given = new uint256[](altar.count() + 1);
        for (uint256 god = 1; god < given.length; ++god) given[god] = altar.siphonOf(god);
    }

    // ---------------------------------------------------------------- who gets one

    function test_InTheEndThereAre1510() public {
        _days(150, 1);
        uint256[] memory given = _given();
        uint256 called = altar.count();
        assertLt(called, 600);
        altar.share(reader.fair());
        assertEq(altar.called(), called);
        _rise(70);
        assertEq(altar.count(), MOST);
        assertEq(altar.settled(), MOST);
        assertEq(altar.found(), 10, "all of the ten are there");
        _isFair(given);
        uint256 sum;
        for (uint256 god = 1; god <= MOST; ++god) sum += altar.siphonOf(god);
        assertEq(sum, altar.kept());
        assertEq(gods.totalSupply(), MOST);
        vm.expectRevert(Altar.NotOpen.selector);
        call(alice, 1);
    }

    /// Whoever gave ten times as much for a god has about ten times as many in the end, so for each of them everybody has given about the same.
    function test_EverybodyHasGivenAboutTheSame() public {
        vm.warp(opens);
        call(alice, 20); // dear
        pass(20 hours);
        for (uint256 i; i < 300; ++i) { // cheap
            call(bob, 1);
            pass(10 minutes);
        }
        uint256 dear = altar.siphonOf(1);
        uint256 cheap = altar.siphonOf(300);
        assertGt(dear, 4 * cheap);
        _end();
        altar.share(reader.fair());
        _rise(100);
        uint256 a = altar.siphonOf(1);
        uint256 b = altar.siphonOf(300);
        assertApproxEqRel(a, b, 0.5e18);
        assertGt(gods.balanceOf(alice), 20 * 12);
    }

    /// A god takes its kin along if it is sold before they come, and not after.
    function test_TheyComeToWhoeverHasTheGodThen() public {
        vm.warp(opens);
        call(alice, 2);
        _end();
        altar.share(reader.fair());
        altar.rise(10);
        assertEq(gods.ownerOf(12), alice);
        address dave = makeAddr("dave");
        vm.prank(alice);
        gods.transferFrom(alice, dave, 1);
        altar.rise(1_000);
        assertEq(altar.kinOf(13), 1);
        assertEq(gods.ownerOf(13), dave);
        assertEq(gods.ownerOf(12), alice);
        uint256 last = altar.count();
        assertEq(altar.kinOf(last), 2);
        assertEq(gods.ownerOf(last), alice);
    }

    /// One god alone gets everybody, however often somebody has to ask.
    function test_OneAloneGetsAllOfThem() public {
        vm.warp(opens + 5 hours);
        call(carol, 1);
        uint256 given = altar.siphonOf(1);
        _end();
        altar.share(reader.fair());
        _rise(99);
        assertEq(gods.balanceOf(carol), MOST);
        assertApproxEqAbs(altar.siphonOf(1), given / MOST, MOST);
        assertEq(altar.siphonOf(2), given / MOST);
        assertEq(altar.found(), 10);
    }

    // ---------------------------------------------------------------- when

    function test_NotBeforeItIsOverAndNotTwice() public {
        vm.warp(opens);
        vm.expectRevert(Kin.NotYet.selector);
        altar.share(1e18);
        call(alice, 5);
        vm.expectRevert(Kin.NotYet.selector);
        altar.share(1e18);
        vm.expectRevert(Kin.NotYet.selector);
        altar.rise(1);
        pass(3 days);
        uint256 fair = reader.fair();
        vm.expectRevert(Kin.NotYet.selector); // nobody has written down what they look like
        altar.share(fair);
        _end();
        vm.expectRevert(Kin.NotYet.selector);
        altar.rise(1);
        altar.share(fair);
        vm.expectRevert(Kin.NotYet.selector);
        altar.share(fair);
        _rise(300);
        altar.rise(5); // there is nobody left, and that is no mistake
        assertEq(altar.count(), MOST);
    }

    /// There is exactly one number that it takes, so whoever counts first decides nothing.
    function test_OnlyOneNumberIsFair() public {
        _days(120, 7);
        uint256 fair = reader.fair();
        uint256[6] memory wrong = [fair - 1, fair + 1, fair / 2, fair * 2, 1, type(uint256).max];
        for (uint256 i; i < 6; ++i) {
            vm.expectRevert();
            altar.share(wrong[i]);
        }
        vm.expectRevert();
        altar.share(0);
        altar.share(fair);
        assertEq(altar.fair(), fair);
    }

    function test_IfEverybodyHasBeenCalledThereIsNobodyLeft() public {
        vm.warp(opens);
        for (uint256 i; i < 15; ++i) {
            call(alice, 100);
            pass(4 hours);
        }
        call(alice, 10);
        assertTrue(altar.isOver());
        _end();
        assertEq(reader.fair(), 0);
        vm.expectRevert(Kin.NotYet.selector);
        altar.share(1e18);
        vm.expectRevert(Kin.NotYet.selector);
        altar.rise(1);
    }

    function test_IfNobodyHasCalledThereIsNobodyToComeTo() public {
        vm.warp(opens + 3 days);
        assertEq(reader.fair(), 0);
        vm.expectRevert(Kin.NotYet.selector);
        altar.share(1e18);
        assertEq(altar.count(), 0);
    }

    // ---------------------------------------------------------------- what they earn

    /// A god and its kin get exactly as much together as the god would have got alone, and nobody else gets less because of them. That holds
    /// for what was there before they came, for what comes while only some of them are there, and for everything after that.
    function test_TogetherTheyEarnWhatTheOneWouldHaveEarned() public {
        _days(60, 3);
        uint256 called = altar.count();
        holders.add(address(altar), 5_000e18);
        uint256 fair = reader.fair();

        uint256 snap = vm.snapshotState();
        for (uint256 i; i < 3; ++i) {
            holders.add(address(altar), 1_000e18);
            altar.settle(0);
        }
        uint256[] memory alone = new uint256[](called + 1);
        for (uint256 god = 1; god <= called; ++god) alone[god] = altar.dueTo(god);
        uint256 ones = altar.found();
        vm.revertToState(snap);

        altar.share(fair);
        holders.add(address(altar), 1_000e18);
        altar.rise(333);
        holders.add(address(altar), 1_000e18);
        altar.rise(250);
        holders.add(address(altar), 1_000e18);
        altar.rise(1); // shares it out
        altar.rise(MOST); // and nobody has found another one of the ten yet, because no block has gone by
        assertEq(altar.found(), ones);
        altar.settle(0);
        uint256[] memory together = new uint256[](called + 1);
        for (uint256 god = 1; god <= MOST; ++god) together[god <= called ? god : altar.kinOf(god)] += altar.dueTo(god);
        for (uint256 god = 1; god <= called; ++god) {
            assertLe(together[god], alone[god] + 1e3);
            assertApproxEqAbs(together[god], alone[god], 1e6);
        }
    }

    /// Early gods count more, and so do their kin. What one of the ten counts on top stays with it alone.
    function test_KinCountLikeTheGodTheyComeTo() public {
        _days(330, 11);
        uint256 called = altar.count();
        assertGt(called, 510);
        uint256[] memory before = new uint256[](called + 1);
        for (uint256 god = 1; god <= called; ++god) (before[god],) = altar.partOf(god);
        altar.share(reader.fair());
        altar.rise(MOST);
        uint256[] memory heads = new uint256[](called + 1);
        uint256[] memory sum = new uint256[](called + 1);
        for (uint256 god = 1; god <= MOST; ++god) {
            uint256 head = god <= called ? god : altar.kinOf(god);
            (uint256 counts,) = altar.partOf(god);
            ++heads[head];
            sum[head] += counts;
            assertEq(altar.quartersOf(god), head <= 151 ? 6 : head <= 510 ? 5 : 4);
            if (god > called) assertApproxEqAbs(counts, altar.siphonOf(god) * altar.quartersOf(god) / 4, 2);
        }
        for (uint256 god = 1; god <= called; ++god) {
            assertEq(sum[god], before[god]);
            (uint256 counts,) = altar.partOf(god);
            uint256 whole = heads[god] * altar.siphonOf(god) * altar.quartersOf(god) / 4;
            uint256 onTop = altar.isOne(god) ? whole / 2 : 0;
            assertApproxEqAbs(counts, altar.siphonOf(god) * altar.quartersOf(god) / 4 + onTop, 4 * MOST);
        }
    }

    /// One of the ten can be among them, and then it counts one and a half times like all of the ten.
    function test_OneOfTheTenCanBeKin() public {
        _days(100, 5);
        uint256 called = altar.count();
        uint256 before = altar.found();
        altar.share(reader.fair());
        _rise(64);
        uint256 more;
        for (uint256 god = called + 1; god <= MOST; ++god) {
            if (!altar.isOne(god)) continue;
            ++more;
            (uint256 counts,) = altar.partOf(god);
            assertApproxEqAbs(counts, altar.siphonOf(god) * altar.quartersOf(god) * 3 / 8, 4);
        }
        assertEq(before + more, 10);
        assertGt(more, 0);
    }

    // ---------------------------------------------------------------- anything at all, and what it takes

    /// forge-config: default.fuzz.runs = 60
    function testFuzz_ItIsAlwaysFair(uint256 seed) public {
        _days(1 + seed % 180, seed);
        if (altar.count() == MOST) return;
        uint256[] memory given = _given();
        altar.share(reader.fair());
        while (altar.count() < MOST) altar.rise(1 + uint256(keccak256(abi.encode(seed, altar.count()))) % 500);
        _isFair(given);
        uint256 sum;
        uint256 counts;
        for (uint256 god = 1; god <= MOST; ++god) {
            sum += altar.siphonOf(god);
            (uint256 each,) = altar.partOf(god);
            counts += each;
        }
        assertEq(sum, altar.kept());
        assertEq(counts, altar.counts());
    }

    /// Ink takes at most 16.7 million gas for a transaction.
    function test_ItFitsIntoTransactions() public {
        vm.warp(opens);
        uint256 snap = vm.snapshotState();
        uint256 start = gasleft();
        call(alice, 100);
        emit log_named_uint("gas for a call of 100", start - gasleft());
        assertLt(start - gasleft(), 14_000_000);
        pass(3);
        start = gasleft();
        reader.gods(1, 100); // nobody has written any of them down
        emit log_named_uint("gas to read 100 that nobody has written down", start - gasleft());
        assertLt(start - gasleft(), 8_000_000);
        vm.revertToState(snap);
        for (uint256 i; i < 140; ++i) {
            call([alice, bob, carol][i % 3], 10);
            pass(30 minutes);
        }
        _end();
        assertEq(altar.count(), 1_400);
        uint256 before = gasleft();
        uint256 fair = reader.fair();
        emit log_named_uint("gas to look for what is fair", before - gasleft());
        assertLt(before - gasleft(), 30_000_000);
        before = gasleft();
        altar.share(fair);
        emit log_named_uint("gas to count 1,400", before - gasleft());
        assertLt(before - gasleft(), 8_000_000);
        before = gasleft();
        altar.rise(55);
        emit log_named_uint("gas for 55", before - gasleft());
        assertLt(before - gasleft(), 14_000_000);
        pass(3);
        before = gasleft();
        altar.rise(55);
        emit log_named_uint("gas for 55 more", before - gasleft());
        assertLt(before - gasleft(), 14_000_000);
    }
}
