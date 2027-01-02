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

/// Sells HKT for ETH, and remembers the way that somebody wanted.
contract StandRouter {
    StandCoin private immutable HKT;
    bool public shut;
    bytes32 public way;

    constructor(StandCoin hkt) {
        HKT = hkt;
    }

    function shutIt(bool yes) external {
        shut = yes;
    }

    function swapExactIn(address from, address to, uint256 amount, uint256, Hop[] calldata hops, address whom, address, uint256)
        external
        payable
        returns (uint256 got)
    {
        require(!shut && from == address(0) && to == address(HKT) && msg.value == amount && amount != 0);
        got = amount * 270_000;
        HKT.mint(whom, got);
        way = keccak256(abi.encode(hops));
    }
}

contract SpringTest is Sea {
    StandWeth private weth = new StandWeth();
    StandRouter private router;
    Spring private spring;

    function setUp() public override {
        super.setUp();
        router = new StandRouter(hkt);
        spring = new Spring(address(altar), IHKT(address(hkt)), IWETH(address(weth)), IRouter(address(router)));
        open();
        call(alice, 1);
        call(bob, 1);
        vm.deal(alice, 100 ether);
    }

    /// Whatever marketplaces pay in, ETH or WETH, becomes HKT for all gods, a bite at a time.
    function test_SalesAreForTheGods() public {
        vm.startPrank(alice);
        (bool ok,) = address(spring).call{value: 0.03 ether}("");
        assertTrue(ok);
        weth.deposit{value: 0.06 ether}();
        weth.transfer(address(spring), 0.06 ether);
        vm.stopPrank();
        assertEq(spring.turn(), 0.05 ether * 270_000);
        assertEq(hkt.balanceOf(address(altar)), 0.05 ether * 270_000);
        assertEq(spring.turn(), 0, "twice within a minute");
        pass(60);
        assertEq(spring.turn(), 0.04 ether * 270_000);
        assertEq(address(spring).balance, 0);
        pass(60);
        assertEq(spring.turn(), 0);
        Hop[] memory hops = new Hop[](1);
        hops[0] = Hop(address(0), 1, 0, 0);
        assertEq(router.way(), keccak256(abi.encode(hops)));
        // and it goes out to everybody, with what Hookit has paid
        holders.add(address(altar), 700e18);
        uint256[] memory both = new uint256[](2);
        (both[0], both[1]) = (1, 2);
        assertApproxEqAbs(altar.pay(both), 0.09 ether * 270_000 + 700e18, 10);
        uint256 a = altar.siphonOf(1);
        uint256 b = altar.siphonOf(2);
        assertApproxEqAbs(hkt.balanceOf(alice), (uint256(0.09 ether) * 270_000 + 700e18) * a / (a + b), 1000);
        assertEq(altar.pot(), altar.kept(), "no SIPHON comes from that");
    }

    /// What is paid in HKT goes on at once, all of it, however often somebody asks.
    function test_WhatIsPaidInHktGoesOnAtOnce() public {
        hkt.mint(address(spring), 20_000e18);
        vm.deal(address(spring), 1 ether);
        assertEq(spring.turn(), 20_000e18 + 0.05 ether * 270_000);
        hkt.mint(address(spring), 5_000e18);
        assertEq(spring.turn(), 5_000e18);
        assertEq(hkt.balanceOf(address(spring)), 0);
        assertEq(hkt.balanceOf(address(altar)), 25_000e18 + 0.05 ether * 270_000);
    }

    /// If nobody sells right now, the ETH waits, and can be asked again at once. HKT does not have to wait with it.
    function test_IfItDoesNotWorkItWaits() public {
        vm.deal(address(spring), 1 ether);
        hkt.mint(address(spring), 7e18);
        router.shutIt(true);
        assertEq(spring.turn(), 7e18);
        assertEq(spring.turn(), 0);
        assertEq(address(spring).balance, 1 ether);
        router.shutIt(false);
        assertEq(spring.turn(), 0.05 ether * 270_000);
    }
}
