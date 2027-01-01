// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Altar} from "../src/Altar.sol";
import {ILooks} from "../src/Interfaces.sol";
import {Sea} from "./Stand.sol";

/// What the review of January 1 found.
contract Review2Test is Sea {
    address private mallory = makeAddr("mallory");

    /// A god that nobody writes down for 8,191 blocks gets a later block, and that is a new draw for the ten as well. Whoever holds the
    /// last gods of the three days can let them lapse again and again, every two hours and a quarter, for as long as nobody else settles,
    /// and each time every one of them has the best odds there are of being one of the ten. Forty gods from the floor cost 7.4 SIPHON.
    function test_NobodyFishesForTheTenByLettingLooksLapse() public {
        siphon.mint(mallory, 1_000e18);
        vm.prank(mallory);
        siphon.approve(address(altar), type(uint256).max);
        open();
        for (uint256 i; i < 30; ++i) { // a small crowd on the first day: 300 gods
            call(alice, 10);
            pass(40 minutes);
        }
        altar.settle(50);
        uint256 foundByTheCrowd = altar.found();
        vm.warp(opens + 3 days - 30);
        vm.roll(vm.getBlockNumber() + 2 days);
        uint256 before = siphon.balanceOf(mallory);
        vm.prank(mallory);
        uint256 first = altar.call(40, type(uint256).max);
        emit log_named_decimal_uint("SIPHON for the last forty", before - siphon.balanceOf(mallory), 18);
        pass(2);
        uint256 firstLooks;
        for (uint256 god = first; god < first + 40; ++god) if (altar.isOne(god)) ++firstLooks;
        pass(60); // it is over, and nobody writes anything down
        assertTrue(altar.isOver());

        for (uint256 round; round < 12; ++round) {
            pass(8_193); // the chain has forgotten the block that they waited for
            altar.settle(40); // so they get the next one
            pass(2);
            uint256 keep; // up to the last one that is one of the ten now
            for (uint256 god = altar.settled() + 1; god < first + 40; ++god) if (altar.isOne(god)) keep = god - altar.settled();
            if (keep != 0) altar.settle(keep);
        }
        emit log_named_uint("of the ten, found by the crowd", foundByTheCrowd);
        emit log_named_uint("by the last forty at their first look", firstLooks);
        emit log_named_uint("by the last forty in a day of letting them lapse", altar.found() - foundByTheCrowd);
        assertLe(altar.found() - foundByTheCrowd, firstLooks, "letting looks lapse is a way to find the ten");
    }

    /// Where the ten are hidden goes by how much of the three days is over. That was counted in blocks, as if a block were a second, which
    /// it is on Ink today. Whoever runs Ink has said that blocks will come faster. With five in a second "three days of blocks" are over
    /// after fourteen hours, and from then on every god had the best odds that there are, one in twenty, with most of the time still to come.
    function test_TheTenGoByTheClockNotByTheBlocks() public {
        vm.warp(opens);
        for (uint256 i; i < 330; ++i) { // a god every five minutes and a bit, for 28.8 hours
            call(alice, 1);
            vm.warp(vm.getBlockTimestamp() + 314);
            vm.roll(vm.getBlockNumber() + 1_570); // five blocks in every second
        }
        altar.settle(10);
        assertEq(altar.settled(), 330);
        uint256 missing = 10 - altar.found();
        uint256 snap = vm.snapshotState();
        uint256 ones;
        uint256 tries = 3_000;
        for (uint256 i; i < tries; ++i) {
            vm.revertToState(snap);
            vm.roll(vm.getBlockNumber() + i);
            call(bob, 1);
            vm.roll(vm.getBlockNumber() + 2);
            vm.setBlockhash(vm.getBlockNumber() - 1, keccak256(abi.encode("a block", i)));
            if (altar.isOne(331)) ++ones;
        }
        emit log_named_uint("of the ten, not found after 40% of the three days", missing);
        emit log_named_uint("gods that were one of them then, of 3,000, with five blocks a second", ones);
        // by the clock it is one in 50 for a god whose water still has its one, by the count of blocks it was one in 20
        assertLt(ones * 32 * 10, tries * missing, "the ten are found by the count of blocks, not by the clock");
        assertGt(ones * 80 * 10, tries * missing, "a god is one of the ten far less often than one in 50");
    }

    /// Low Gods goes up with two signatures, and the time at which it opens is in the second one. If that is signed too late, the altar
    /// would open at once with a price that has been sinking since then, and with less than three days to go. It does not go up at all,
    /// and whoever signs can do it again with a later time.
    function test_AnAltarThatIsLateDoesNotGoUp() public {
        ILooks looks = altar.GODS().looks();
        vm.warp(opens);
        vm.expectRevert(Altar.TooLate.selector);
        make(looks);
        vm.warp(opens - 1);
        assertEq(make(looks).OPENS(), opens);
    }
}
