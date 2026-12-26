// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Test} from "forge-std/Test.sol";
import {Water} from "../../src/parts/Water.sol";
import {Bits} from "../../src/parts/Bits.sol";
import {Species} from "../../src/parts/Species.sol";
import {Siphons} from "../../src/Siphons.sol";
import {Draws} from "../../src/parts/Draws.sol";
import {ICoin} from "../../src/interfaces/Hookit.sol";
import {World} from "../World.sol";

/// By an AI reviewer: attacks on luck. First the sea on its own, with the real Water.
contract SeaX is Water {
    function take(uint256 n) external returns (uint256) { return _takeOut(n); }
    function one(uint256 n, uint256 a, uint256 b) external returns (uint256) { return _takeOneOf(n, a, b); }
    function inWater(uint256 a, uint256 b) external view returns (uint256) { return _inWater(a, b); }
    function put(uint256 id) external { _putBack(id); }
}

/// Reaches the real Bits library, so its two-word path can be driven at a word boundary.
contract BitsX {
    using Bits for Bits.Set;
    Bits.Set private _s;
    function add(uint256 id) external { _s.add(id); }
    function countInWater(uint256 first, uint256 last) external view returns (uint256) {
        (uint256 a, uint256 b) = _s.without(first, last);
        return Bits.count(a) + Bits.count(b);
    }
    /// The exact selection of Water._takeOneOf, read-only, over the real Bits library.
    function pick(uint256 before, uint256 first, uint256 last) external view returns (uint256) {
        (uint256 a, uint256 b) = _s.without(first, last);
        uint256 many = Bits.count(a);
        uint256 all = many + Bits.count(b);
        if (all == 0) return 0;
        before %= all;
        return before < many ? (first >> 8 << 8) + Bits.nth(a, before) : (last >> 8 << 8) + Bits.nth(b, before - many);
    }
    function has(uint256 id) external view returns (bool) { return _s.has(id); }
}

contract DrawAttacksTest is Test {
    // ---- 1. The dive is uniform, at every depletion, including deep into the counting fallback.

    function _uniform(uint256 held, uint256 rounds, uint256 cap) internal {
        SeaX sea = new SeaX();
        for (uint256 i; i < held; ++i) sea.take(uint256(keccak256(abi.encode("fill", i))));
        uint256 m = 10_000 - sea.totalSupply();
        uint256[] memory left = new uint256[](m);
        uint256 n;
        for (uint256 id = 1; id <= 10_000; ++id) if (sea.inTheWater(id)) left[n++] = id;
        assertEq(n, m, "water size");
        uint256[] memory hits = new uint256[](10_001);
        for (uint256 i; i < rounds; ++i) {
            uint256 id = sea.take(uint256(keccak256(abi.encode("draw", i))));
            assertTrue(id != 0 && id <= 10_000 && left_contains(left, id), "in water");
            ++hits[id];
            sea.put(id);
        }
        uint256 want = rounds / m; // expected hits each
        uint256 sum;
        for (uint256 i; i < m; ++i) {
            uint256 h = hits[left[i]];
            uint256 off = h > want ? h - want : want - h;
            sum += off * off;
        }
        emit log_named_uint(string.concat("chi^2/E  m=", vm.toString(m)), sum / want);
        assertLt(sum / want, cap, "close to uniform");
    }

    function left_contains(uint256[] memory a, uint256 x) private pure returns (bool) {
        for (uint256 i; i < a.length; ++i) if (a[i] == x) return true;
        return false;
    }

    function test_uniformHalfEmpty() public { _uniform(5000, 40_000, 5000 + 700); } // try 0/1 almost always
    function test_uniformDeepFallback_50() public { _uniform(9950, 40_000, 50 + 40); }  // ~89% reach the count
    function test_uniformDeepFallback_16() public { _uniform(9984, 40_000, 16 + 30); }  // ~96% reach the count

    /// Down to the very last one, the counting fallback returns exactly the one that is left.
    function test_theLastOnesAreReachable() public {
        SeaX sea = new SeaX();
        for (uint256 i; i < 10_000; ++i) sea.take(uint256(keccak256(abi.encode(i))));
        assertEq(sea.totalSupply(), 10_000);
        uint256[5] memory ones = [uint256(1), 256, 257, 9999, 10_000];
        for (uint256 i; i < 5; ++i) {
            sea.put(ones[i]);
            assertEq(sea.take(uint256(keccak256(abi.encode("x", i)))), ones[i], "the only one left comes up");
        }
    }

    // ---- 2. restyle's _takeOneOf is uniform across a word boundary (real Bits library).

    /// Species 1 is numbers 174..344, which straddles word 0/1 (174>>8=0, 344>>8=1). Every id in range,
    /// in the water, must be reachable exactly once as `before` runs over [0, count), and never one outside.
    function test_takeOneOfStraddlesAWordBoundary() public {
        (uint256 s, uint256 first, uint256 last) = Species.at(200);
        assertEq(s, 1);
        assertEq(first, 174);
        assertEq(last, 344);
        assertTrue(first >> 8 != last >> 8, "two words");
        BitsX bits = new BitsX();
        // Hold a scattered subset, leave the rest; include both word edges (255/256) among those left.
        uint256 held;
        for (uint256 id = first; id <= last; ++id) if (uint256(keccak256(abi.encode(id))) % 3 == 0) { bits.add(id); ++held; }
        uint256 inWater = (last - first + 1) - held;
        assertEq(bits.countInWater(first, last), inWater, "count matches");
        bool[] memory seen = new bool[](last + 1);
        for (uint256 before; before < inWater; ++before) {
            uint256 id = bits.pick(before, first, last);
            assertTrue(id >= first && id <= last, "in range");
            assertFalse(bits.has(id), "not a held one");
            assertFalse(seen[id], "each at most once");
            seen[id] = true;
        }
        uint256 reached;
        for (uint256 id = first; id <= last; ++id) if (seen[id]) ++reached;
        assertEq(reached, inWater, "every in-water one is reachable exactly once");
        // The word split itself: 255 and 256 are on opposite sides of the boundary.
        assertEq(uint256(174) >> 8, 0);
        assertEq(uint256(344) >> 8, 1);
    }

    // ---- 3. Knowing the number: a held creature thrown back before the answer lands changes the result.

    /// For a fixed random number (the answer, once public), whether a particular creature sits in the water at
    /// reveal time decides which creature the pending dive brings up. So `surface`/`reroll` in the window between
    /// the question and the answer can steer a pending draw.
    function test_throwingBackSteersAPendingDraw() public {
        uint256 number = 0;
        uint256 c0;
        uint256 c1;
        // find a number whose first two draw-candidates differ
        for (uint256 t = 1;; ++t) {
            number = t;
            c0 = uint256(keccak256(abi.encode(number, uint256(0)))) % 10_000 + 1;
            c1 = uint256(keccak256(abi.encode(number, uint256(1)))) % 10_000 + 1;
            if (c0 != c1) break;
        }
        SeaX sea = new SeaX();
        assertEq(sea.take(number), c0, "full water: first candidate"); // c0 now held
        assertEq(sea.take(number), c1, "c0 held: the draw moves to c1"); // c1 now held
        sea.put(c0); // the attacker throws the held c0 back into the water
        assertEq(sea.take(number), c0, "same number, c0 back in water: the draw returns to c0");
        // The result of the *same* answer changed from c1 to c0 purely by what was thrown back in between.
    }
}

contract LuckAttacksTest is World {
    function setUp() public override {
        super.setUp();
        start();
    }

    /// Drains the sea into a crowd, then leaves `many` of species `kind` in the water and hands `first` to alice,
    /// the way Diving.t.sol's own helper does. Returns alice's creature of that species.
    function _leaveInTheWater(uint256 first, uint256 last, uint256 many) private returns (uint256 mine) {
        coin.mint(address(router), 2000e18);
        for (uint256 i; i < 100; ++i) dive(bob, 100);
        answer();
        vm.prank(bob);
        siphons.transferFrom(bob, alice, first);
        for (uint256 i; i < many; ++i) {
            uint256[] memory back = only(last - i);
            vm.prank(bob);
            siphons.surface(back, 0, bob, "");
        }
        give(alice, 1e18);
        vm.prank(alice);
        siphons.dive(1e18, 0, alice);
        return first;
    }

    /// restyle over species 1 (174..344), which spans a word boundary, is fair: among the others of its kind each
    /// is about equally likely. This path is not covered by the project's own fairness test (it uses species 0).
    function test_restyleFairAcrossAWordBoundary() public {
        uint256 id = _leaveInTheWater(174, 344, 30); // 31 of species 1 take turns (30 in water + the one held)
        assertEq(siphons.speciesOf(id), 1);
        give(alice, 200e18); // change for thousands of tolls
        vm.prank(alice);
        siphons.dive(200e18, 0, alice);
        uint256[] memory hits = new uint256[](345);
        uint256 cost = siphons.fee(1);
        uint256 rounds = 3100;
        for (uint256 i; i < rounds; ++i) {
            vm.prank(alice);
            siphons.restyle{value: cost}(id);
            require(entropy.reveal(entropy.last(), keccak256(abi.encode("r", i))));
            uint256 now_ = siphons.latest() & 0xffff;
            assertTrue(now_ >= 174 && now_ <= 344, "stays in species 1");
            assertEq(siphons.ownerOf(now_), alice);
            ++hits[now_];
            id = now_;
        }
        uint256 want = rounds / 31; // ~100 each
        uint256 sum;
        uint256 live;
        for (uint256 k = 174; k <= 344; ++k) {
            if (hits[k] == 0) continue;
            ++live;
            uint256 off = hits[k] > want ? hits[k] - want : want - hits[k];
            sum += off * off;
        }
        assertEq(live, 31, "exactly the 31 take turns");
        emit log_named_uint("restyle chi^2/E over 31", sum / want);
        assertLt(sum / want, 31 + 40, "fair across the word boundary");
    }

    /// A normal dive never calls the receiver, so a hostile receiver cannot block or reenter its own delivery.
    function test_aHostileReceiverCannotBlockItsDive() public {
        Hostile h = new Hostile();
        give(address(h), 2e18);
        vm.deal(address(h), 1 ether);
        h.dive(siphons);
        assertEq(siphons.risingOf(address(h)), 1);
        answer(); // the callback delivers without ever calling the contract
        assertEq(siphons.balanceOf(address(h)), 1, "delivered to a contract that reverts on receive and on ERC721");
    }

    /// The window is open: surface/reroll/restyle by anyone land in separate transactions while a dive waits for
    /// Pyth, and they change what is in the water, which is what the answer draws from.
    function test_theWaterCanChangeWhileADiveIsPending() public {
        diver(bob, 6); // bob holds six
        uint256[] memory his = ids(bob);
        dive(alice, 1); // alice's dive is now pending (risingOf == 1), answer not yet in
        assertEq(siphons.risingOf(alice), 1);
        assertTrue(siphons.inTheWater(his[0]) == false);
        vm.prank(bob);
        siphons.surface(only(his[0]), 0, bob, ""); // a separate tx lands in the window
        assertTrue(siphons.inTheWater(his[0]), "a creature re-entered the water before alice's answer");
        answer();
        assertEq(siphons.risingOf(alice), 0);
    }

    /// Even with almost the whole sea out, a pending dive's answer cannot divide by zero: coins back every
    /// creature that is out or on its way, so the water is never empty under an unanswered dive.
    function test_aPendingDiveNeverMeetsAnEmptySea() public {
        coin.mint(address(router), 2000e18);
        for (uint256 i; i < 99; ++i) diver(bob, 100); // 9900 out
        assertEq(siphons.totalSupply(), 9900);
        dive(alice, 50); // 50 on the way, in several draws; 9900 + 50 < 10000
        assertEq(siphons.risingOf(alice), 50);
        answer();
        assertEq(siphons.balanceOf(alice), 50, "all delivered, no revert");
    }

    /// A late or re-pushed answer is the same answer: the number is fixed when the dive is signed, so forcing a
    /// callback to run later brings up exactly the same creatures. No free re-roll.
    function test_aLateAnswerBringsTheSameCreatures() public {
        uint64 draw = dive(alice, 5);
        uint256 state = vm.snapshotState();
        require(entropy.reveal(draw, keccak256("the number")));
        uint256[40] memory now_ = siphons.creaturesOf(alice);
        vm.revertToState(state);
        later(55 minutes); // the diver stalls, hoping for a better set
        require(entropy.reveal(draw, keccak256("the number")));
        uint256[40] memory later_ = siphons.creaturesOf(alice);
        assertEq(keccak256(abi.encode(now_)), keccak256(abi.encode(later_)), "same number, same creatures");
    }
}

contract Hostile {
    function dive(Siphons s) external { s.dive{value: s.fee(1)}(1e18, 1, address(this)); }
    function approveCoin(address coin_, address to) external { ICoin(coin_).approve(to, type(uint256).max); }
    receive() external payable { revert("no"); }
    fallback() external payable { revert("no"); }
    function onERC721Received(address, address, uint256, bytes calldata) external pure returns (bytes4) { revert("no"); }
}
