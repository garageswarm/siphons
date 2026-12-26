// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Bits} from "./Bits.sol";

/// @title Water
/// @notice All 10,000 creatures are in the water from the first second on, except for those that somebody holds. Whoever
/// dives gets any one of them, each as likely as every other.
abstract contract Water {
    using Bits for Bits.Set;

    uint256 public constant CREATURES = 10_000;
    uint256 private constant TRIES = 100;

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
    /// one that is there, and only if the water is nearly empty and nothing was hit it ranks those that are left.
    ///
    /// Either way it does not matter what comes back into the water before the number is used. A creature that does can
    /// only come up itself. It never makes another one come up, so nobody can choose by throwing something back.
    function _takeOut(uint256 number) internal returns (uint256 id) {
        for (uint256 i; i < TRIES; ++i) {
            id = _mix(number, i) % CREATURES + 1;
            if (!_held.has(id)) return _take(id);
        }
        uint256 rank = type(uint256).max;
        for (uint256 word; word < Bits.WORDS; ++word) {
            uint256 there = ~_held.words[word];
            if (word == 0) there &= ~uint256(1); // there is no creature 0
            if (word == CREATURES >> 8) there &= type(uint256).max >> (255 - (CREATURES & 255)); // and none after the last
            (id, rank) = _first(number, word, there, id, rank);
        }
        require(rank != type(uint256).max); // there is somebody, as there are never more creatures out than coins
        return _take(id);
    }

    /// @dev The same among the numbers from `first` to `last` only, which lie at most one word apart. 0 if all are held.
    function _takeOneOf(uint256 number, uint256 first, uint256 last) internal returns (uint256 id) {
        (uint256 one, uint256 two) = _held.without(first, last);
        if (one | two == 0) return 0;
        uint256 rank = type(uint256).max;
        (id, rank) = _first(number, first >> 8, one, id, rank);
        (id,) = _first(number, last >> 8, two, id, rank);
        return _take(id);
    }

    /// @dev Every number puts all creatures into an order of its own. This finds the first one in it among those of a word,
    /// and among whatever has been found before.
    function _first(uint256 number, uint256 word, uint256 there, uint256 id, uint256 rank)
        private
        pure
        returns (uint256, uint256)
    {
        while (there != 0) {
            uint256 one = word << 8 | Bits.lowest(there);
            uint256 its = _mix(number, ~one); // the lowest numbers are what `_takeOut` points with
            if (its < rank) (id, rank) = (one, its);
            there &= there - 1;
        }
        return (id, rank);
    }

    function _mix(uint256 one, uint256 other) private pure returns (uint256 mixed) {
        assembly ("memory-safe") {
            mstore(0, one)
            mstore(32, other)
            mixed := keccak256(0, 64)
        }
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
