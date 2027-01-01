// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Hop, IHKT, IRouter} from "siphons/interfaces/Hookit.sol";
import {IWETH} from "siphons/interfaces/Markets.sol";

/// @title Spring
/// @notice Where marketplaces send their part of a sale of a god. It buys SIPHON with all of it and puts that into the pot of the gods, from
/// where it never comes back. So every sale makes all gods earn more. Nobody can take anything out of here or send it anywhere else.
///
/// Like the booth of Siphons it buys in small bites and never two within a minute. Moving the price of SIPHON for one bite costs more than
/// there is to gain by it, because every trade pays Hookit's fee, so it needs nobody to tell it what SIPHON is worth.
contract Spring {
    uint256 public constant BITE = 0.05 ether;
    /// @notice The same if something was paid in HKT.
    uint256 public constant BITE_OF_HKT = 15_000e18;
    uint256 public constant PAUSE = 1 minutes;

    /// @notice The altar, where the pot is.
    address public immutable POT;
    address public immutable SIPHON;
    IHKT public immutable HKT;
    IWETH public immutable WETH;
    IRouter public immutable ROUTER;
    /// @dev Where SIPHON trades against HKT: Hookit's factory, and the number of its launch there.
    address private immutable FACTORY;
    uint256 private immutable LAUNCH;

    uint256 private _last;

    constructor(address pot, address siphon, IHKT hkt, IWETH weth, IRouter router, address factory, uint256 launch) {
        (POT, SIPHON, HKT, WETH, ROUTER, FACTORY, LAUNCH) = (pot, siphon, hkt, weth, router, factory, launch);
    }

    receive() external payable {}

    /// @notice Buys the next bite, if it is time and there is anything to spend. Anyone can ask for that.
    /// @return bought SIPHON that went into the pot
    function turn() external returns (uint256 bought) {
        if (block.timestamp < _last + PAUSE) return 0;
        uint256 wrapped = WETH.balanceOf(address(this));
        if (wrapped != 0) WETH.withdraw(wrapped);
        uint256 eth = _bite(address(this).balance, BITE);
        uint256 hkt = eth == 0 ? _bite(HKT.balanceOf(address(this)), BITE_OF_HKT) : 0;
        if (eth + hkt == 0) return 0;
        Hop memory last = Hop(FACTORY, LAUNCH, 0, 0);
        Hop[] memory hops = new Hop[](eth == 0 ? 1 : 2);
        hops[hops.length - 1] = last;
        if (eth != 0) hops[0] = Hop(address(0), 1, 0, 0); // the router's own way from ETH to HKT
        else HKT.approve(address(ROUTER), hkt);
        // If that does not work right now, it waits.
        try ROUTER.swapExactIn{value: eth}(
            eth == 0 ? address(HKT) : address(0), SIPHON, eth + hkt, 1, hops, POT, address(0), block.timestamp
        ) returns (uint256 got) {
            (bought, _last) = (got, block.timestamp);
        } catch {}
    }

    function _bite(uint256 here, uint256 most) private pure returns (uint256) {
        return here < most ? here : most;
    }
}
