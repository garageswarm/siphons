// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {MockHolders, MockToken} from "siphons-test/mocks/Mocks.sol";
import {IRouter} from "../../src/interfaces/Hookit.sol";

/// Hookit's router with everything that the page asks it: which pools of others it knows, what a trade brings, and the trade. Any two things
/// trade at a fixed price, over four pools at most.
contract StandMarket {
    struct Key {
        address c0;
        address c1;
        uint24 fee;
        int24 spacing;
        address hooks;
    }

    struct Bridge {
        address manager;
        Key key;
        bool passHint;
        bool enabled;
    }

    mapping(address token => uint256) public usd; // of the smallest unit, times 1e18
    Bridge[] private bridges;

    function price(address token, uint256 worth) external {
        usd[token] = worth;
    }

    function bridge(address c0, address c1) external {
        bridges.push(Bridge(address(this), Key(c0, c1, 0, 1, address(0)), false, true));
    }

    function allBridges() external view returns (Bridge[] memory) {
        return bridges;
    }

    function quoteExactIn(address from, address to, uint256 amount, IRouter.Hop[] calldata hops, address, uint256) public view returns (uint256) {
        require(hops.length != 0 && hops.length <= 4);
        return amount * usd[from] / usd[to] * 99 / 100;
    }

    function swapExactIn(address from, address to, uint256 amount, uint256 atLeast, IRouter.Hop[] calldata hops, address receiver, address, uint256 deadline)
        external
        payable
        returns (uint256 out)
    {
        require(block.timestamp <= deadline);
        if (from == address(0)) require(msg.value == amount);
        else MockToken(from).transferFrom(msg.sender, address(this), amount);
        out = quoteExactIn(from, to, amount, hops, address(0), 0);
        require(out >= atLeast);
        MockToken(to).mint(receiver, out);
    }
}

/// What holders of a coin have been paid, and how much of that waits for one of them.
contract StandVault is MockHolders {
    constructor(MockToken hkt) MockHolders(hkt) {}

    function withdrawableOf(address, address, address who) external view returns (uint256) {
        return owed[who];
    }
}
