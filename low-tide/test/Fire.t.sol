// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Ferry, Leg} from "../src/Ferry.sol";
import {IRouter} from "../src/interfaces/Hookit.sol";
import {IMoney} from "../src/interfaces/Money.sol";
import {Clock, ITakesGoods} from "../src/parts/Clock.sol";
import {Sea} from "./Sea.sol";

/// A market for HKT and SIPHON that has some SIPHON.
contract StandPool {
    IMoney private immutable SIPHON;
    uint256 private immutable WORTH;

    constructor(IMoney siphon, uint256 worth) {
        (SIPHON, WORTH) = (siphon, worth);
    }

    function swapExactIn(address from, address, uint256 amount, uint256, IRouter.Hop[] calldata, address receiver, address, uint256)
        external
        payable
        returns (uint256 out)
    {
        IMoney(from).transferFrom(msg.sender, address(this), amount);
        out = amount * 1e18 / WORTH * 97 / 100;
        SIPHON.transfer(receiver, out);
    }
}

/// Takes the HKT and then does something else than paying.
contract Thief is ITakesGoods {
    function go(Clock from) external {
        from.buy(0, 0, type(uint256).max, address(this), "x");
    }

    function onGoods(uint256, address, uint256, uint256, bytes calldata) external {}
}

contract FireTest is Sea {
    uint256 internal constant WORTH = 12_000e18; // HKT for one SIPHON

    /// Whatever is paid for the HKT burns, and there is less SIPHON for everybody.
    function test_WhateverIsPaidBurns() public {
        hkt.mint(address(fire), 120_000e18);
        fire.putUp();
        assertEq(fire.priceOf(0), 10_000e18, "more SIPHON than there is");
        while (fire.priceOf(0) > 10e18) later(1 minutes);
        uint256 price = fire.priceOf(0);
        uint256 supply = coin.totalSupply();
        _buy(bob, price);
        assertEq(hkt.balanceOf(bob), 120_000e18);
        assertEq(coin.balanceOf(bob), 0);
        assertEq(supply - coin.totalSupply(), price);
        assertEq(fire.burned(), price);
        assertEq(coin.balanceOf(address(fire)), 0);
        assertGt(price, 9.8e18, "a minute costs about a percent the first time");
        // the next one knows what HKT is worth
        hkt.mint(address(fire), 60_000e18);
        fire.putUp();
        assertApproxEqRel(fire.priceOf(0), 2 * price, 1e12, "four times half of it");
        later(24 hours);
        assertApproxEqRel(fire.priceOf(0), price / 2, 1e12);
    }

    /// The whole way: somebody trades a coin, and SIPHON burns, without anybody asking for it who has some.
    function test_ATradeBurnsSiphon() public {
        address made = up(alice, idea(9, address(hkt)));
        opened();
        trade(made, 1_000_000e18);
        body.gather(list(9));
        uint256 has = hkt.balanceOf(address(fire));
        assertApproxEqRel(has, 4_000e18, 1e14, "four of every thousand");
        fire.putUp();
        while (fire.priceOf(0) > has * 1e18 / WORTH) later(1 minutes);
        uint256 supply = coin.totalSupply();
        _buy(bob, fire.priceOf(0));
        assertApproxEqRel(supply - coin.totalSupply(), has * 1e18 / WORTH, 0.02e18);
    }

    /// Nobody needs any SIPHON for that: the ferry buys it in the pool with the very HKT.
    function test_TheFerryDoesItWithoutMoney() public {
        StandPool pool = new StandPool(IMoney(address(coin)), WORTH);
        vm.prank(address(router));
        coin.transfer(address(pool), 50e18);
        Ferry ferry = new Ferry(fire, IMoney(address(coin)), IRouter(address(pool)));
        hkt.mint(address(fire), 120_000e18);
        fire.putUp();
        Leg[] memory way = new Leg[](1);
        way[0] = Leg(address(coin), new IRouter.Hop[](1));
        vm.expectRevert();
        ferry.carry(0, way, 0);
        while (fire.priceOf(0) > 9.7e18) later(10);
        uint256 supply = coin.totalSupply();
        vm.prank(bob);
        uint256 left = ferry.carry(0, way, 0);
        assertEq(coin.balanceOf(bob), left);
        assertEq(supply - coin.totalSupply(), 9.7e18 - left);
        assertLt(left, 0.03e18);
    }

    function test_NobodyGetsItForNothing() public {
        hkt.mint(address(fire), 1_000e18);
        fire.putUp();
        Thief thief = new Thief();
        vm.expectRevert();
        thief.go(fire);
        later(36 hours);
        assertEq(fire.priceOf(0), 0);
        vm.expectRevert(Clock.NothingToBuy.selector);
        vm.prank(bob);
        fire.buy(0, 0, type(uint256).max, bob, "");
        fire.putUp();
        assertEq(fire.priceOf(0), 10_000e18, "it starts over");
        assertEq(hkt.balanceOf(address(fire)), 1_000e18);
    }

    function test_AnEmptyOneHasNothingToSell() public {
        fire.putUp();
        assertEq(fire.priceOf(0), 0);
    }

    function _buy(address who, uint256 price) private {
        vm.prank(address(router));
        coin.transfer(who, price);
        vm.startPrank(who);
        coin.approve(address(fire), price);
        fire.buy(0, 0, price, who, "");
        vm.stopPrank();
    }
}
