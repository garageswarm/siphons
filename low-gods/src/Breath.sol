// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

/// @title Breath
/// @notice What a god costs. Every god makes the next one 1% dearer, and while nobody calls it gets cheaper, by half in three hours. So it
/// evens out at one god every three and a half minutes, whatever people want to give. That is about 1,200 in three days, so there are nearly
/// always some left in the end for those who have given the most (Kin). It starts high and sinks until somebody calls, so there is nothing
/// to win by being faster than others, and nobody can grab a lot of them cheaply.
abstract contract Breath {
    /// @notice How much SIPHON it starts with, and what a god costs at least.
    uint256 public constant START = 0.755e18;
    uint256 public constant LEAST = 0.151e18;
    /// @notice After that long without anybody the price is half, after as long again a quarter, and so on, in straight lines.
    uint256 public constant HALF = 3 hours;

    /// @notice What the last one cost, one percent more, and when that was. The price sinks from there.
    uint256 public last = START;
    uint256 public lastAt;

    constructor(uint256 opens) {
        lastAt = opens;
    }

    /// @notice What the next god costs at some time, if nobody calls one before.
    function priceAt(uint256 time) public view returns (uint256 siphon) {
        uint256 quiet = time > lastAt ? time - lastAt : 0;
        uint256 halves = quiet / HALF;
        siphon = halves < 128 ? last >> halves : 0;
        siphon -= siphon * (quiet % HALF) / (2 * HALF);
        if (siphon < LEAST) siphon = LEAST;
    }

    /// @notice What the next god costs right now.
    function price() public view returns (uint256) {
        return priceAt(block.timestamp);
    }

    /// @dev Takes the price of so many gods, one after the other. @return each what each of them costs, and all together
    function _breathe(uint256 many) internal returns (uint256[] memory each, uint256 all) {
        each = new uint256[](many);
        uint256 next = price();
        for (uint256 i; i < many; ++i) {
            each[i] = next;
            all += next;
            next += next / 100;
        }
        (last, lastAt) = (next, block.timestamp);
    }
}
