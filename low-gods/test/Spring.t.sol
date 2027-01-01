// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Hop, IHKT, IRouter} from "siphons/interfaces/Hookit.sol";
import {IWETH} from "siphons/interfaces/Markets.sol";
import {Spring} from "../src/Spring.sol";
import {Sea, StandCoin} from "./Stand.sol";

contract StandWeth is StandCoin {
    function deposit() external payable {
        balanceOf[msg.sender] += msg.value;
    }

    function withdraw(uint256 amount) external {
        balanceOf[msg.sender] -= amount;
        (bool ok,) = msg.sender.call{value: amount}("");
        require(ok);
    }
}

/// Sells SIPHON for ETH and for HKT, and remembers the way that somebody wanted.
contract StandRouter {
    StandCoin private immutable SIPHON;
    StandCoin private immutable HKT;
    bool public shut;
    bytes32 public way;

    constructor(StandCoin siphon, StandCoin hkt) {
        (SIPHON, HKT) = (siphon, hkt);
    }

    function shutIt(bool yes) external {
        shut = yes;
    }

    function swapExactIn(address from, address to, uint256 amount, uint256, Hop[] calldata hops, address whom, address, uint256)
        external
        payable
        returns (uint256 got)
    {
        require(!shut && to == address(SIPHON));
        if (from == address(0)) require(msg.value == amount && amount != 0);
        else require(from == address(HKT) && HKT.transferFrom(msg.sender, address(this), amount));
        got = from == address(0) ? amount * 35 : amount / 14_000;
        SIPHON.mint(whom, got);
        way = keccak256(abi.encode(hops));
    }
}

contract SpringTest is Sea {
    StandWeth private weth = new StandWeth();
    StandRouter private router;
    Spring private spring;
    address private factory = makeAddr("factory");

    function setUp() public override {
        super.setUp();
        router = new StandRouter(siphon, hkt);
        spring = new Spring(address(altar), address(siphon), IHKT(address(hkt)), IWETH(address(weth)), IRouter(address(router)), factory, 111);
        open();
        call(alice, 1);
        vm.deal(alice, 100 ether);
    }

    function _pot() private view returns (uint256) {
        return altar.pot() - altar.kept();
    }

    /// Whatever marketplaces pay in, ETH or WETH, becomes SIPHON in the pot, a bite at a time.
    function test_SalesFillThePot() public {
        vm.startPrank(alice);
        (bool ok,) = address(spring).call{value: 0.03 ether}("");
        assertTrue(ok);
        weth.deposit{value: 0.06 ether}();
        weth.transfer(address(spring), 0.06 ether);
        vm.stopPrank();
        assertEq(spring.turn(), 0.05 ether * 35);
        assertEq(_pot(), 0.05 ether * 35);
        assertEq(spring.turn(), 0, "twice within a minute");
        pass(60);
        assertEq(spring.turn(), 0.04 ether * 35);
        assertEq(address(spring).balance, 0);
        pass(60);
        assertEq(spring.turn(), 0);
        Hop[] memory hops = new Hop[](2);
        (hops[0], hops[1]) = (Hop(address(0), 1, 0, 0), Hop(factory, 111, 0, 0));
        assertEq(router.way(), keccak256(abi.encode(hops)));
    }

    function test_WhatIsPaidInHktToo() public {
        hkt.mint(address(spring), 20_000e18);
        assertEq(spring.turn(), uint256(15_000e18) / 14_000);
        pass(60);
        assertEq(spring.turn(), uint256(5_000e18) / 14_000);
        assertEq(hkt.balanceOf(address(spring)), 0);
        Hop[] memory hops = new Hop[](1);
        hops[0] = Hop(factory, 111, 0, 0);
        assertEq(router.way(), keccak256(abi.encode(hops)));
    }

    /// If nobody sells right now, it waits, and can be asked again at once.
    function test_IfItDoesNotWorkItWaits() public {
        vm.deal(address(spring), 1 ether);
        router.shutIt(true);
        assertEq(spring.turn(), 0);
        assertEq(address(spring).balance, 1 ether);
        router.shutIt(false);
        assertGt(spring.turn(), 0);
    }
}
