// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Plugin} from "../interfaces/Hookit.sol";
import {IRecipe} from "../interfaces/Recipe.sol";
import {Bits} from "./Bits.sol";

/// @title BuysCreatures
/// @notice Hookit's NFT Strategy: 0.7% of what was traded buys NFTs of one collection off the floor, and Hookit raffles each of them
/// among those who hold the coin. The collection has to be one that Hookit has approved. Such a coin is always paired with ETH. All
/// the rest makes the pool deeper for good.
contract BuysCreatures is IRecipe {
    /// @dev The number of that plugin at Hookit.
    uint32 private constant STRATEGY = 32;
    uint16 private constant NFTS = 3_500;

    function pairOf(address) external pure returns (address) {
        return address(0);
    }

    function own(address collection, uint256 left) external pure returns (uint256 modules, Plugin[] memory plugins) {
        plugins = new Plugin[](1);
        plugins[0] = Plugin(STRATEGY, NFTS, abi.encode(collection));
        return (Bits.deepen(left - NFTS), plugins);
    }
}
