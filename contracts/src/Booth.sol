// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Hop, IHKT, IRouter} from "./interfaces/Hookit.sol";
import {IWETH} from "./interfaces/Markets.sol";

/// @title Booth
/// @notice Where marketplaces pay the fee. It buys HKT with all ETH that comes in and sends it to the pots. Whatever is paid
/// in HKT goes there as it is.
///
/// It buys in small bites and never two within a minute. Moving the price of HKT for one bite costs far more than there is
/// to gain by it, so it needs nobody to tell it what HKT is worth.
contract Booth {
    uint256 public constant BITE = 0.05 ether;
    uint256 public constant PAUSE = 1 minutes;

    address public immutable SIPHONS = msg.sender;
    IHKT public immutable HKT;
    IWETH public immutable WETH;
    IRouter public immutable ROUTER;

    uint256 private _last;

    constructor(IHKT hkt, IWETH weth, IRouter router) {
        HKT = hkt;
        WETH = weth;
        ROUTER = router;
    }

    receive() external payable {}

    /// @notice Buys the next bite, if it is time and there is anything to spend. Anyone can ask for that.
    function turn() external returns (uint256 bought) {
        uint256 paid = HKT.balanceOf(address(this));
        if (paid != 0) require(HKT.transfer(SIPHONS, paid));
        if (block.timestamp < _last + PAUSE) return 0;
        uint256 wrapped = WETH.balanceOf(address(this));
        if (wrapped != 0) WETH.withdraw(wrapped);
        uint256 amount = address(this).balance;
        if (amount == 0) return 0;
        if (amount > BITE) amount = BITE;
        Hop[] memory hops = new Hop[](1);
        hops[0] = Hop(address(0), 1, 0, 0); // the router's own way from ETH to HKT
        // If that does not work right now, the ETH waits, and the HKT above is on its way all the same.
        try ROUTER.swapExactIn{value: amount}(address(0), address(HKT), amount, 1, hops, SIPHONS, address(0), block.timestamp)
        returns (uint256 got) {
            (bought, _last) = (got, block.timestamp);
        } catch {}
    }
}
