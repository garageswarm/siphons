// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

/// @title Falling
/// @notice A number that halves again and again at a steady pace. From one half to the next it goes down in a straight line.
library Falling {
    /// @param passed How long it has been falling.
    /// @param half How long it takes to halve.
    function at(uint256 start, uint256 passed, uint256 half) internal pure returns (uint256 value) {
        uint256 times = passed / half;
        if (times > 255) return 0;
        value = start >> times;
        value -= value * (passed % half) / (2 * half);
    }
}
