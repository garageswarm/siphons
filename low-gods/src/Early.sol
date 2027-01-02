// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

/// @title Early
/// @notice Whoever calls early counts for more, for good: the first 151 gods one and a half times, the next ones up to number 510 one and a
/// quarter times, and all others once. There is no more HKT because of that. It is only shared out differently.
library Early {
    uint256 internal constant FIRST = 151;
    uint256 internal constant NEXT = 510;

    /// @param god The number of a god that somebody has called.
    /// @return How many quarters of what was given for it count: six, five or four.
    function quarters(uint256 god) internal pure returns (uint256) {
        return god <= FIRST ? 6 : god <= NEXT ? 5 : 4;
    }

    /// @return For how much SIPHON a god counts if so much was given for it.
    function weigh(uint256 god, uint256 siphon) internal pure returns (uint256) {
        return siphon * quarters(god) / 4;
    }
}
