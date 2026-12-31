// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Plugin} from "./Hookit.sol";

/// What the coins of one round do with the part of the fee that is their own. Everything else about a coin is fixed in Pad, and Pad
/// checks that a recipe leaves that alone.
interface IRecipe {
    /// @param subject What the coin is for, from the list of its round.
    /// @return What it trades against. The address 0 stands for ETH.
    function pairOf(address subject) external view returns (address);

    /// @param left Hundredths of a percent of the coin's fee that the recipe has to give out, to the last one.
    /// @return modules Bits for Hookit's word: what is burned, goes into the pool, to holders, or into a floor.
    /// @return plugins Plugins of Hookit that get a part.
    function own(address subject, uint256 left) external view returns (uint256 modules, Plugin[] memory plugins);
}
