// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {World} from "../World.sol";

/// Written by an AI reviewer, about answers when the water is nearly empty. An answer has to get through with the gas that was
/// paid for, whatever the number is and however many are left. If it did not, everybody would know the number and somebody could
/// pick the moment to bring it.
contract LastTest is World {
    function setUp() public override {
        super.setUp();
        start();
        coin.mint(address(router), 1000e18);
    }

    /// Leaves so many in the water.
    function _empty(uint256 left) private {
        for (uint256 i; i < (10_000 - left) / 100; ++i) dive(bob, 100);
        answer();
        assertEq(siphons.totalSupply(), 10_000 - left);
        fees.add(1000e18);
        siphons.claim(bob);
    }

    /// The first number of a plain list that points a hundred times at somebody who is out, for the first creature of a dive.
    function _worst() private view returns (bytes32 number) {
        uint256[40] memory held = siphons.held();
        for (uint256 k;; ++k) {
            number = keccak256(abi.encode(k));
            uint256 n = uint256(keccak256(abi.encode(number, uint256(0))));
            uint256 i;
            while (i < 100) {
                uint256 id = uint256(keccak256(abi.encode(n, i))) % 10_000 + 1;
                if (held[id >> 8] >> (id & 255) & 1 == 0) break;
                ++i;
            }
            if (i == 100) return number;
        }
    }

    function _getsThrough(uint256 left, uint256 many) private {
        _empty(left);
        uint64 draw = dive(alice, many);
        bytes32 number = _worst();
        vm.cool(address(siphons));
        assertTrue(entropy.reveal(draw, number), "the answer ran out of gas");
        emit log_named_uint("gas", entropy.used());
        assertLt(entropy.used(), (750_000 + 250_000 * many) * 3 / 4, "less than what every answer has to bring along");
        assertEq(ids(alice).length, many);
    }

    function test_one_with100Left() public { _getsThrough(100, 1); }
    function test_one_with300Left() public { _getsThrough(300, 1); }
    function test_one_with600Left() public { _getsThrough(600, 1); }
    function test_one_with900Left() public { _getsThrough(900, 1); }
    function test_two_with600Left() public { _getsThrough(600, 2); }
    function test_eight_with100Left() public { _getsThrough(100, 8); }

    /// Nobody is left. There are never more creatures out than coins, so this cannot happen, and nothing comes of it if it does.
    function test_theLastHundred() public {
        _empty(100);
        dive(alice, 100);
        answer();
        assertEq(siphons.totalSupply(), 10_000);
        assertEq(ids(alice).length, 100);
    }
}
