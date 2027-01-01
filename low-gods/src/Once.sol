// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

/// @title Once
/// @notice One thing at a time: nothing here can be called from inside itself.
abstract contract Once {
    uint256 private constant LOCK = uint256(keccak256("low gods.once"));

    error Busy();

    modifier once() {
        uint256 lock = LOCK;
        bool busy;
        assembly ("memory-safe") {
            busy := tload(lock)
            tstore(lock, 1)
        }
        if (busy) revert Busy();
        _;
        assembly ("memory-safe") {
            tstore(lock, 0)
        }
    }
}
