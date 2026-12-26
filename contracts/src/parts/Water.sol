// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Bits} from "./Bits.sol";

/// @title Water
/// @notice All 10,000 creatures are in the water from the first second on, except for those that somebody holds. Whoever
/// dives gets any one of them, each as likely as every other.
abstract contract Water {
    using Bits for Bits.Set;

    uint256 public constant CREATURES = 10_000;
    uint256 private constant TRIES = 24;

    /// @notice How many creatures are held.
    uint256 public totalSupply;
    /// @notice The last sixteen that came up, two bytes each, the latest in the lowest ones.
    uint256 public latest;
    Bits.Set private _held;

    /// @notice Whether nobody holds this creature, so that the next dive can bring it up.
    function inTheWater(uint256 id) public view returns (bool) {
        return id != 0 && id <= CREATURES && !_held.has(id);
    }

    /// @notice All that are held, one bit each: number n is bit n % 256 of word n / 256.
    function held() external view returns (uint256[40] memory) {
        return _held.words;
    }

    /// @dev Turns a random number into a creature that is in the water, and takes it out. Points at random until it hits
    /// one that is there, so it does not matter in what order dives come up or what anybody throws back in between. Only
    /// if the water is nearly empty and nothing was hit it counts through those that are left.
    function _takeOut(uint256 number) internal returns (uint256 id) {
        for (uint256 i; i < TRIES; ++i) {
            id = uint256(keccak256(abi.encode(number, i))) % CREATURES + 1;
            if (!_held.has(id)) return _take(id);
        }
        uint256 before = number % (CREATURES - totalSupply);
        for (uint256 word; ; ++word) {
            uint256 there = ~_held.words[word];
            if (word == 0) there &= ~uint256(1); // there is no creature 0
            uint256 many = Bits.count(there);
            if (before < many) return _take((word << 8) + Bits.nth(there, before));
            before -= many;
        }
    }

    /// @dev The same among the numbers from `first` to `last` only, which lie at most one word apart. 0 if all are held.
    function _takeOneOf(uint256 number, uint256 first, uint256 last) internal returns (uint256 id) {
        (uint256 one, uint256 two) = _held.without(first, last);
        uint256 many = Bits.count(one);
        uint256 all = many + Bits.count(two);
        if (all == 0) return 0;
        uint256 before = number % all;
        return _take(before < many ? (first >> 8 << 8) + Bits.nth(one, before) : (last >> 8 << 8) + Bits.nth(two, before - many));
    }

    /// @dev How many of the numbers from `first` to `last` are in the water.
    function _inWater(uint256 first, uint256 last) internal view returns (uint256) {
        (uint256 one, uint256 two) = _held.without(first, last);
        return Bits.count(one) + Bits.count(two);
    }

    function _putBack(uint256 id) internal {
        _held.remove(id);
        --totalSupply;
    }

    function _take(uint256 id) private returns (uint256) {
        _held.add(id);
        ++totalSupply;
        latest = latest << 16 | id;
        return id;
    }
}
