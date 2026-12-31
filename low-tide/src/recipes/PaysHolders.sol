// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Plugin} from "../interfaces/Hookit.sol";
import {IRecipe} from "../interfaces/Recipe.sol";
import {Bits} from "./Bits.sol";

/// @title PaysHolders
/// @notice Every hour whoever holds the coin gets 0.7% of what was traded, in what it is paired with, whatever that is: a stock, a
/// vault, HKT. 0.1% buys the coin and burns it. All the rest makes the pool deeper for good, which is 0.5% if it is a stock, and 0.8%
/// if not.
contract PaysHolders is IRecipe {
    uint256 private constant HOLDERS = 3_500;
    uint256 private constant BURNED = 500;

    function pairOf(address subject) external pure returns (address) {
        return subject;
    }

    function own(address, uint256 left) external pure returns (uint256 modules, Plugin[] memory plugins) {
        return (Bits.holders(HOLDERS, 1 hours) | Bits.burn(BURNED) | Bits.deepen(left - HOLDERS - BURNED), plugins);
    }
}
