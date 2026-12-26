// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

/// Pyth Entropy: random numbers that nobody can know, choose or take back. It answers by calling `_entropyCallback` on
/// whoever asked, about three seconds later on Ink.
interface IEntropy {
    function getFeeV2(address provider, uint32 gasLimit) external view returns (uint128);
    function requestV2(address provider, uint32 gasLimit) external payable returns (uint64 draw);
}
