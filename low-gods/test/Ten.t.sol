// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Sea} from "./Stand.sol";

/// The ten that there is only one of.
contract TenTest is Sea {
    /// Calls so many gods, some at a time, evenly over so many seconds.
    function _many(uint256 many, uint256 seconds_) private {
        open();
        uint256 step = 11;
        for (uint256 done; done < many; done += step) {
            if (done + step > many) step = many - done;
            call(done / 11 % 2 == 0 ? alice : bob, step);
            pass(1 + seconds_ * 11 / many);
        }
        pass(3);
        altar.settle(200);
        assertEq(altar.settled(), many);
    }

    function _theyFit() private view returns (uint256 found) {
        for (uint256 water; water < 10; ++water) {
            uint256 god = altar.oneOf(water);
            if (god == 0) continue;
            ++found;
            assertEq(altar.waterOf(god), water);
            assertTrue(altar.isOne(god));
            assertFalse(altar.isOne(god == 1 ? 2 : god - 1) && altar.waterOf(god == 1 ? 2 : god - 1) == water);
        }
        assertEq(altar.found(), found);
    }

    /// If everybody comes, all ten are found.
    function test_AllOfThemHide() public {
        _many(1_510, 240_000);
        uint256 found = _theyFit();
        assertGe(found, 9);
        uint256 ones;
        for (uint256 god = 1; god <= 1_510; ++god) if (altar.isOne(god)) ++ones;
        assertEq(ones, found);
    }

    /// A few hundred gods in three days, and still most of the ten come up.
    function test_FewPeopleFindThemToo() public {
        _many(700, 250_000);
        assertGe(_theyFit(), 6);
    }

    /// Nobody can tell from a god whether it is one before its look is there, and then everybody can at once.
    function test_ItShowsRightAway() public {
        open();
        uint256 checked;
        for (uint256 i; i < 400; ++i) {
            uint256 god = call(alice, 3);
            assertFalse(altar.isOne(god));
            pass(700);
            bool[3] memory was;
            for (uint256 k; k < 3; ++k) was[k] = altar.isOne(god + k);
            altar.settle(9);
            for (uint256 k; k < 3; ++k) {
                assertEq(altar.isOne(god + k), was[k]);
                if (was[k]) ++checked;
            }
            if (altar.isOver()) break;
        }
        assertGe(checked, 5);
        assertEq(altar.found(), checked);
    }

    /// Each of the ten counts for half as much SIPHON again as somebody has given for it, from the moment on in which it is found.
    function test_OneOfTheTenCountsOneAndAHalfTimes() public {
        _many(700, 250_000);
        (uint256 one, uint256 water) = _first();
        uint256 other = one == 1 ? 2 : one - 1;
        while (altar.isOne(other)) --other;
        uint256[2] memory before = [altar.dueTo(one), altar.dueTo(other)];
        holders.add(address(altar), 1_000e18);
        altar.settle(0);
        uint256 all = altar.kept();
        for (uint256 w; w < 10; ++w) all += altar.siphonOf(altar.oneOf(w)) / 2;
        assertEq(altar.counts(), all);
        assertApproxEqAbs(altar.dueTo(other) - before[1], 1_000e18 * altar.siphonOf(other) / all, 1e6);
        assertApproxEqAbs(altar.dueTo(one) - before[0], 1_500e18 * altar.siphonOf(one) / all, 1e6);
        assertEq(altar.waterOf(one), water);

        // and it goes out once
        address owner = gods.ownerOf(one);
        uint256 due = altar.dueTo(one);
        uint256 had = hkt.balanceOf(owner);
        assertEq(pay(one), due);
        assertEq(hkt.balanceOf(owner), had + due);
        assertEq(altar.dueTo(one), 0);
    }

    /// What one of the ten had earned before anybody knew that it is one stays what it was, and nobody is promised a crumb that is not there.
    function test_BeingFoundChangesNothingBefore(uint96 first, uint96 second) public {
        open();
        call(alice, 1);
        uint256 god = 1;
        while (!altar.isOne(god)) {
            pass(600);
            god = call(bob, 1);
            pass(3);
        }
        holders.add(address(altar), first);
        uint256 snap = vm.snapshotState();
        uint256 found = altar.found();
        altar.settle(0); // shares it out, and does not write down what the god looks like
        uint256 before = altar.dueTo(god);
        altar.settle(1);
        assertEq(altar.found(), found + 1);
        assertLe(altar.dueTo(god), before);
        assertApproxEqAbs(altar.dueTo(god), before, 100);
        holders.add(address(altar), second);
        altar.settle(0);
        uint256 due;
        for (uint256 g = 1; g <= altar.count(); ++g) due += altar.dueTo(g);
        assertLe(due, hkt.balanceOf(address(altar)));
        vm.revertToState(snap);
    }

    /// What somebody earned before one was found stays what it was.
    function test_FindingOneTakesNothingAway() public {
        open();
        call(alice, 60);
        pass(3);
        altar.settle(60);
        uint256 found = altar.found();
        holders.add(address(altar), 600e18);
        altar.settle(0);
        uint256[] memory due = new uint256[](61);
        for (uint256 god = 1; god <= 60; ++god) due[god] = altar.dueTo(god);
        while (altar.found() == found) {
            pass(2_000);
            call(bob, 2);
        }
        for (uint256 god = 1; god <= 60; ++god) assertEq(altar.dueTo(god), due[god]);
    }

    function _first() private view returns (uint256 god, uint256 water) {
        while (altar.oneOf(water) == 0) ++water;
        god = altar.oneOf(water);
    }
}
