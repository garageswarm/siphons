// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Once} from "siphons/parts/Once.sol";
import {Clock, ITakesGoods} from "../src/parts/Clock.sol";
import {Tap} from "../src/Tap.sol";
import {Sea} from "./Sea.sol";
import {StandBuilders} from "./stand/Quotrons.sol";

/// Gets the goods and then does something it should not.
contract Meddler is ITakesGoods {
    Tap private immutable TAP;
    bytes private _what;
    bool public worked;

    constructor(Tap tap) {
        TAP = tap;
    }

    function go(address goods, bytes calldata what) external {
        _what = what;
        TAP.buy(uint160(goods), 0, type(uint256).max, address(this), "x");
    }

    function onGoods(uint256, address, uint256, uint256 price, bytes calldata) external {
        (worked,) = address(TAP).call(_what);
        TAP.WETH().approve(address(TAP), price);
    }
}

contract TapTest is Sea {
    function setUp() public override {
        super.setUp();
        stockA.mint(address(tap), 1e18);
    }

    function test_WhatComesInIsSoldForTheTerminals() public {
        tap.putUp(address(stockA));
        assertEq(_price(), 10_000e18);
        later(17 hours);
        uint256 price = _buy();
        assertEq(stockA.balanceOf(bob), 1e18);
        assertEq(terminals.pot(), price);
        assertEq(terminals.donatedBy(address(tap)), price, "it counts for the tap");
        assertEq(weth.balanceOf(address(tap)), 0);
    }

    /// Anyone can put it into the register of builders, without a signature of anybody.
    function test_ItIsInTheRegisterOfBuilders() public {
        vm.prank(carol);
        tap.enroll();
        assertEq(tap.code(), 175);
        assertEq(builders.projectByCode(175), address(tap));
        tap.putUp(address(stockA));
        later(17 hours);
        uint256 price = _buy();
        assertEq(terminals.pot(), price);
        (,,,,,,,,, uint256 routed,) = builders.projects(address(tap));
        assertEq(routed, price);
        tap.enroll(); // doing that again changes nothing
        assertEq(tap.code(), 175);
    }

    /// Nobody else can make it sign for anything.
    function test_ItSignsForNothingElse() public {
        assertEq(tap.isValidSignature(bytes32(0), ""), bytes4(0xffffffff));
        vm.prank(address(builders));
        assertEq(tap.isValidSignature(bytes32(0), ""), bytes4(0xffffffff));
        vm.expectRevert(StandBuilders.InvalidSignature.selector);
        builders.attestProject(address(tap), type(uint256).max, "");
    }

    /// If the register does not take it, the terminals get it without a number, and if they do not take it, Siphons does.
    function test_NothingGetsStuck() public {
        tap.enroll();
        builders.setBroken(true);
        weth.mint(address(tap), 1e18);
        tap.putUp(address(weth));
        assertEq(terminals.pot(), 1e18);
        terminals.setBroken(true);
        weth.mint(address(tap), 2e18);
        tap.putUp(address(weth));
        assertEq(weth.balanceOf(address(booth)), 2e18);
        assertEq(weth.allowance(address(tap), address(terminals)), 0);
        assertEq(weth.allowance(address(tap), address(builders)), 0);
        builders.setBroken(false);
        terminals.setBroken(false);
        weth.mint(address(tap), 3e18);
        tap.putUp(address(weth));
        assertEq(terminals.pot(), 4e18, "and when it works again it goes there again");
    }

    /// Too little gas cannot be used to make giving fail and send it to Siphons instead.
    function test_NobodyCanStarveIt() public {
        tap.enroll();
        weth.mint(address(tap), 1e18);
        for (uint256 gas_ = 60_000; gas_ < 1_400_000; gas_ += 20_000) {
            uint256 state = vm.snapshotState();
            (bool ok,) = address(tap).call{gas: gas_}(abi.encodeCall(tap.putUp, (address(weth))));
            if (ok) assertEq(terminals.pot(), 1e18);
            assertEq(weth.balanceOf(address(booth)), 0);
            vm.revertToState(state);
        }
    }

    function test_NothingCanBeDoneInTheMiddleOfASale() public {
        bytes[3] memory what = [
            abi.encodeCall(tap.putUp, (address(stockA))),
            abi.encodeCall(tap.buy, (uint160(address(stockA)), 0, type(uint256).max, bob, "")),
            abi.encodeCall(tap.enroll, ())
        ];
        for (uint256 i; i < what.length; ++i) {
            stockA.mint(address(tap), 1e18);
            tap.putUp(address(stockA));
            later(20 hours);
            Meddler meddler = new Meddler(tap);
            weth.mint(address(meddler), 1e22);
            meddler.go(address(stockA), what[i]);
            assertFalse(meddler.worked());
        }
    }

    /// All coins with the same stock pay into one lot, and different stocks never get in each other's way.
    function test_OneLotForEveryStock() public {
        stockB.mint(address(tap), 5e18);
        tap.putUp(address(stockA));
        tap.putUp(address(stockB));
        stockA.setPause(true);
        later(17 hours);
        uint256 price = tap.priceOf(uint160(address(stockB)));
        weth.mint(bob, price);
        vm.startPrank(bob);
        weth.approve(address(tap), price);
        tap.buy(uint160(address(stockB)), 0, price, bob, "");
        vm.expectRevert();
        tap.buy(uint160(address(stockA)), 0, type(uint256).max, bob, "");
        vm.stopPrank();
        assertEq(stockB.balanceOf(bob), 5e18);
        assertEq(terminals.pot(), price);
    }

    function _price() private view returns (uint256) {
        return tap.priceOf(uint160(address(stockA)));
    }

    function _buy() private returns (uint256 price) {
        price = _price();
        weth.mint(bob, price);
        vm.startPrank(bob);
        weth.approve(address(tap), price);
        tap.buy(uint160(address(stockA)), 0, price, bob, "");
        vm.stopPrank();
    }
}
