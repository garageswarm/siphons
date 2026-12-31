// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {IMoney} from "./interfaces/Money.sol";
import {IRouter} from "./interfaces/Hookit.sol";
import {Clock, ITakesGoods} from "./parts/Clock.sol";

/// One trade at Hookit, over four pools at most.
struct Leg {
    address to;
    IRouter.Hop[] hops;
}

/// @title Ferry
/// @notice Buys a lot and pays for it by selling it at Hookit, all in one go. Whoever asks for that needs neither money nor a
/// wallet that may hold stocks: they get what is left over, and if nothing would be, nothing happens. There is one for the
/// stall, which wants HKT, and one for the tap, which wants WETH.
contract Ferry is ITakesGoods {
    Clock public immutable FROM;
    IMoney public immutable MONEY;
    IRouter public immutable ROUTER;

    error NotWorthIt(uint256 left);

    constructor(Clock from, IMoney money, IRouter router) {
        (FROM, MONEY, ROUTER) = (from, money, router);
    }

    receive() external payable {}

    /// @param way How to get from what is on sale to the money.
    /// @param atLeast What has to be left over.
    function carry(uint256 what, Leg[] calldata way, uint256 atLeast) external returns (uint256 left) {
        FROM.buy(what, 0, type(uint256).max, address(this), abi.encode(way));
        left = MONEY.balanceOf(address(this));
        if (left < atLeast) revert NotWorthIt(left);
        require(MONEY.transfer(msg.sender, left));
    }

    /// @dev If the trades bring less than the price, it cannot be paid, and everything is as it was.
    function onGoods(uint256, address goods, uint256 amount, uint256 price, bytes calldata data) external {
        require(msg.sender == address(FROM));
        Leg[] memory way = abi.decode(data, (Leg[]));
        for (uint256 i; i < way.length; ++i) {
            uint256 eth = goods == address(0) ? amount : 0;
            if (eth == 0) IMoney(goods).approve(address(ROUTER), amount);
            amount = ROUTER.swapExactIn{value: eth}(
                goods, way[i].to, amount, 1, way[i].hops, address(this), address(0), block.timestamp
            );
            goods = way[i].to;
        }
        MONEY.approve(address(FROM), price);
    }
}
