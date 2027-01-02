// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Hop, IHKT, IRouter} from "siphons/interfaces/Hookit.sol";
import {IWETH} from "siphons/interfaces/Markets.sol";

/// @title Spring
/// @notice Where marketplaces send their part of a sale of a god. It makes HKT of all of it and sends that to the altar, where it belongs to
/// all gods and goes out to them with everything else that they earn. So whenever a god is sold, all gods earn something. Nobody can take
/// anything out of here or send it anywhere else.
///
/// Like the booth of Siphons it buys in small bites and never two within a minute. Moving the price of HKT for one bite costs more than
/// there is to gain by it, because every trade pays a fee, so it needs nobody to tell it what HKT is worth.
contract Spring {
    uint256 public constant BITE = 0.05 ether;
    uint256 public constant PAUSE = 1 minutes;
    /// @dev Several times the 600,000 that a purchase takes on Ink. The router trades a few calls further down, and if the gas runs out there,
    /// it looks from here as if the router did not want to. So there has to be enough before it is asked.
    uint256 private constant ENOUGH = 3_000_000;

    /// @notice The altar. All HKT that comes there is for the gods.
    address public immutable ALTAR;
    IHKT public immutable HKT;
    IWETH public immutable WETH;
    IRouter public immutable ROUTER;

    uint256 private _last;

    /// @notice Whoever asks has to send along more gas. What is not needed is not paid for.
    error MoreGas();

    constructor(address altar, IHKT hkt, IWETH weth, IRouter router) {
        (ALTAR, HKT, WETH, ROUTER) = (altar, hkt, weth, router);
    }

    receive() external payable {}

    /// @notice Sends the gods all HKT that is here, and makes HKT of the next bite of everything else if it is time. Anyone can ask for that.
    /// @return sent HKT that the gods have got by that
    function turn() external returns (uint256 sent) {
        sent = HKT.balanceOf(address(this));
        if (sent != 0) require(HKT.transfer(ALTAR, sent));
        if (block.timestamp < _last + PAUSE) return sent;
        uint256 wrapped = WETH.balanceOf(address(this));
        if (wrapped != 0) WETH.withdraw(wrapped);
        uint256 amount = address(this).balance < BITE ? address(this).balance : BITE;
        if (amount != 0) sent += _buy(amount);
    }

    /// @return got 0 if the router does not want to. Then the ETH waits, and the HKT above does not have to wait with it.
    function _buy(uint256 amount) private returns (uint256 got) {
        if (gasleft() < ENOUGH) revert MoreGas();
        Hop[] memory hops = new Hop[](1);
        hops[0] = Hop(address(0), 1, 0, 0); // the router's own way from ETH to HKT
        try ROUTER.swapExactIn{value: amount}(address(0), address(HKT), amount, 1, hops, ALTAR, address(0), block.timestamp) returns (uint256 hkt) {
            (got, _last) = (hkt, block.timestamp);
        } catch {}
    }
}
