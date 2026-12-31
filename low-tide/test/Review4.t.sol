// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

// What the reviewer wanted to know (review4/). Three more of its tests were about the first lot of a coin, an eleventh stock and what
// creatures in the water save up. The first two have been settled since, see Stall.t.sol and Rounds.t.sol, and creatures save nothing now.

import {Idea} from "../src/parts/Idea.sol";
import {Sea} from "./Sea.sol";

contract Review4Test is Sea {
    /// 4. Nobody feeds the first one enough: it takes as much a year later as on the first day, while every later coin gets cheaper
    /// after a quiet week. In my crowds this is what decides whether there is a first coin at all (tables/pace-parts.md).
    function test_TheFirstOneNeverGetsCheaper() public {
        uint256 first = body.level(0);
        later(365 days);
        assertEq(body.level(0), first);
        up(alice, idea(9, address(stockA)));
        later(14 days);
        assertLt(body.level(0), first, "the second one does");
    }

}

/// Rule B as the contracts that were being written on 30 December have it: 151 on an idea, 51 of them burn, the rest comes back.
contract Review4BTest is Sea {
    function each() internal pure override returns (uint256) {
        return 151e18;
    }

    function least() internal pure override returns (uint256) {
        return 15.1e18;
    }

    function burns() internal pure override returns (uint256) {
        return 51e18;
    }

    /// 5. What comes back adds up, nobody gets it twice, and whose part of the coin it is does not change by taking it.
    function testFuzz_WhatComesBackAddsUp(uint256 a, uint256 b) public {
        Idea memory it = idea(9, address(stockA));
        a = bound(a, 1, 100e18);
        b = bound(b, 1, 50e18);
        bytes32 id = put(bob, it, a);
        put(carol, it, b);
        up(alice, it);
        assertEq(body.on(id), 151e18);
        assertEq(body.kept(id), 100e18, "51 of 151 have burned");
        later(1);
        address[3] memory who = [alice, bob, carol];
        uint256 back;
        for (uint256 i; i < 3; ++i) {
            uint256 free = body.freeOf(id, who[i]);
            uint256 had = coin.balanceOf(who[i]);
            vm.prank(who[i]);
            body.takeBack(id, type(uint256).max);
            assertEq(coin.balanceOf(who[i]) - had, free);
            assertEq(body.freeOf(id, who[i]), 0, "only once");
            back += free;
        }
        assertLe(back, 100e18);
        assertLt(100e18 - back, 3, "what stays behind is dust");
        assertEq(body.onBy(id, bob), a, "his part of what the coin earns is what it was");
    }

    /// 6. What has come back from one coin can go straight onto the next idea, which is the point of B.
    function test_WhatComesBackFeedsTheNextOne() public {
        Idea memory one = idea(9, address(stockA));
        Idea memory two = idea(10, address(stockB));
        post(two);
        bytes32 id = keccak256(abi.encode(one));
        up(alice, one);
        later(1);
        uint256 free = body.freeOf(id, alice);
        assertEq(free, 100e18);
        vm.prank(alice);
        bytes32 next = body.move(id, two, free);
        assertEq(body.onBy(next, alice), free);
        assertEq(body.freeOf(id, alice), 0);
    }
}
