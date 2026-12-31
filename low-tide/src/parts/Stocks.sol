// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

/// @title Stocks
/// @notice Knows a stock when it sees one, those that do not exist yet too. At Hookit coins are paired with wrapped stocks of Backed: a
/// wrapper says what is in it, and a stock of Backed has a multiplier, by which it follows splits and dividends. Nothing else
/// that Hookit lists has both.
library Stocks {
    uint256 private constant ENOUGH_GAS = 100_000;

    function isStock(address pair) internal view returns (bool) {
        (bool knows, uint256 inside) = _ask(pair, "asset()");
        if (!knows || inside == 0 || inside > type(uint160).max) return false;
        (knows,) = _ask(address(uint160(inside)), "multiplier()");
        return knows;
    }

    function _ask(address who, string memory what) private view returns (bool knows, uint256 answer) {
        bytes memory data;
        (knows, data) = who.staticcall{gas: ENOUGH_GAS}(abi.encodeWithSignature(what));
        knows = knows && data.length == 32;
        if (knows) answer = abi.decode(data, (uint256));
    }
}
