// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

/// @title Bits
/// @notice Sets of creatures: one bit for each of the 10,000, in 40 words. Number n is bit n, and bit 0 is never used.
library Bits {
    uint256 internal constant WORDS = 40;

    struct Set {
        uint256[WORDS] words;
    }

    function has(Set storage set, uint256 id) internal view returns (bool) {
        return set.words[id >> 8] >> (id & 255) & 1 != 0;
    }

    function add(Set storage set, uint256 id) internal {
        set.words[id >> 8] |= 1 << (id & 255);
    }

    function remove(Set storage set, uint256 id) internal {
        set.words[id >> 8] &= ~(1 << (id & 255));
    }

    /// @dev Whether nothing from `first` to `last` is in the set. They may lie at most one word apart.
    function hasNone(Set storage set, uint256 first, uint256 last) internal view returns (bool) {
        (uint256 one, uint256 two) = stretch(first, last);
        return set.words[first >> 8] & one == 0 && (two == 0 || set.words[last >> 8] & two == 0);
    }

    /// @dev What of the numbers from `first` to `last` is not in the set, as bits of the word of the first and, if that is
    /// another one, of the word of the last.
    function without(Set storage set, uint256 first, uint256 last) internal view returns (uint256 one, uint256 two) {
        (one, two) = stretch(first, last);
        one &= ~set.words[first >> 8];
        if (two != 0) two &= ~set.words[last >> 8];
    }

    /// @dev All bits from `first` to `last`, in the word of the first and in the next one. The second is 0 if they share one.
    function stretch(uint256 first, uint256 last) internal pure returns (uint256 one, uint256 two) {
        one = type(uint256).max << (first & 255);
        two = type(uint256).max >> (255 - (last & 255));
        if (first >> 8 == last >> 8) (one, two) = (one & two, 0);
    }

    /// @dev How many bits are set.
    function count(uint256 x) internal pure returns (uint256) {
        unchecked {
            uint256 all = type(uint256).max;
            x -= (x >> 1) & (all / 3);
            x = (x & (all / 5)) + ((x >> 2) & (all / 5));
            x = (x + (x >> 4)) & (all / 17);
            // Adding up all bytes in the top one would run over for a word that is full, so its two halves go apart.
            return ((x & type(uint128).max) * (all / 255) >> 248) + ((x >> 128) * (all / 255) >> 248);
        }
    }

    /// @dev Where the bit is that has `before` set bits below it.
    function nth(uint256 x, uint256 before) internal pure returns (uint256 at) {
        unchecked {
            for (uint256 half = 128; half != 0; half >>= 1) {
                uint256 low = count(x & ((1 << half) - 1));
                if (before >= low) {
                    before -= low;
                    x >>= half;
                    at += half;
                } else {
                    x &= (1 << half) - 1;
                }
            }
        }
    }
}
