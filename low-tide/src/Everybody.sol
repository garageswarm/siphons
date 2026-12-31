// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

/// @title Everybody
/// @notice Hookit can limit what a wallet spends on a new coin, but only together with a list of who may buy at all: whoever has
/// enough of some token. This is that token, and everybody has one of it.
contract Everybody {
    function balanceOf(address) external pure returns (uint256) {
        return 1;
    }
}
