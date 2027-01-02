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
