// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Clock} from "./Clock.sol";
import {Shares} from "./Shares.sol";

/// @title Stall
/// @notice Turns whatever coins earn into HKT. What a coin has earned lies in its pocket and goes up as one lot, by the number of
/// its species. The first one starts at a billion HKT, which is more than there is.
abstract contract Stall is Shares, Clock {
    constructor() Clock(1e27, 2_000e18) {}

    function _sell(uint256 species, uint256 amount) internal override {
        _ask(kinds[species].pair);
        _putUp(species, amount);
    }

    /// @dev If nobody knows what something goes for, somebody else may.
    function _ask(address pair) internal virtual;

    function _goodsOf(uint256 species) internal view override returns (address) {
        return kinds[species].pair;
    }

    function _move(uint256 species, address to, uint256 amount) internal override returns (bool) {
        Kind storage kind = kinds[species];
        return kind.pocket.send(kind.pair, to, amount);
    }

    function _canMove(uint256 species, uint256 amount) internal override returns (bool) {
        return _move(species, address(kinds[species].pocket), amount);
    }

    function _paid(uint256 species, uint256, uint256 price) internal override {
        require(HKT.transferFrom(msg.sender, address(this), price));
        _share(species, price);
    }
}
