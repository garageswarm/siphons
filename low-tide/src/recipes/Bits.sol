// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

/// Where Hookit's hook looks for what a coin does with its own fee.
library Bits {
    /// Buys the coin with it and burns that.
    function burn(uint256 bps) internal pure returns (uint256) {
        return 1 << 111 | bps << 113;
    }

    /// Puts it into the pool for good.
    function deepen(uint256 bps) internal pure returns (uint256) {
        return 1 << 112 | bps << 129;
    }

    /// Pays whoever holds the coin, in what it is paired with.
    function holders(uint256 bps, uint256 every) internal pure returns (uint256) {
        return 1 << 145 | bps << 146 | every << 228;
    }

    /// All that a recipe may touch: these three, and the floor that Hookit has as well.
    uint256 internal constant ALL = uint256(1 << 111 | 1 << 112 | 1 << 145 | 1 << 1) | uint256(0xffff) << 113 | uint256(0xffff) << 129
        | uint256(0xffff) << 146 | uint256(0xffffff) << 228 | uint256(0xffff) << 71;
}
