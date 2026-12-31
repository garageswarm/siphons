// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {ICoin} from "siphons/interfaces/Hookit.sol";
import {ILaunchpads} from "../src/interfaces/Hookit.sol";
import {LowTide} from "../src/LowTide.sol";
import {Idea} from "../src/parts/Idea.sol";
import {Sea} from "./Sea.sol";
import {StandCoin, StandPads, StandPrices} from "./stand/Hookit.sol";

/// Lends SIPHON to somebody who has to give it back before the call ends, like a pool does.
contract Lender {
    ICoin private immutable _siphon;

    constructor(ICoin siphon) {
        _siphon = siphon;
    }

    function lend(uint256 amount) external {
        uint256 had = _siphon.balanceOf(address(this));
        _siphon.transfer(msg.sender, amount);
        Borrower(payable(msg.sender)).onLoan();
        require(_siphon.balanceOf(address(this)) >= had, "not paid back");
    }
}

/// Brings an idea up with whatever it has at that moment, takes back what it can and gives all of that to whoever has lent it some.
contract Borrower {
    LowTide private immutable _body;
    bytes private _surface;
    bytes32 private immutable _id;

    constructor(LowTide body, Idea memory it) {
        _body = body;
        _surface = abi.encodeCall(body.surface, (it, type(uint128).max));
        _id = keccak256(abi.encode(it));
        body.SIPHON().approve(address(body), type(uint256).max);
    }

    function go(Lender lender, uint256 amount) external {
        lender.lend(amount);
    }

    function onLoan() external {
        (bool worked,) = address(_body).call{value: 0.0005 ether}(_surface);
        require(worked, "not up");
        _body.takeBack(_id, type(uint256).max);
        ICoin siphon = _body.SIPHON();
        siphon.transfer(msg.sender, siphon.balanceOf(address(this)));
    }

    receive() external payable {}
}

contract SurfaceTest is Sea {
    function test_OnePersonCanDoItAtOnce() public {
        uint256 before = coin.totalSupply();
        Idea memory it = idea(9, address(stockA));
        post(it);
        coins(alice, 60e18);
        vm.deal(alice, 1 ether);
        vm.prank(alice);
        StandCoin made = StandCoin(body.surface{value: 1 ether}(it, 60e18));
        assertEq(coin.balanceOf(alice), 10e18, "no more than it takes");
        assertEq(coin.balanceOf(address(body)), 0);
        assertEq(coin.totalSupply(), before - 50e18 - posts, "it is burned, not kept");
        assertEq(alice.balance, 1 ether - 0.0005 ether, "the ETH that Hookit does not need comes back");
        assertEq(address(body).balance, 0);
        assertEq(made.name(), "An Idea");
        assertEq(made.symbol(), "IDEA");
        assertEq(made.metadataURI(), "ar://card");
        assertEq(made.totalSupply(), 1e27);
        assertEq(made.balanceOf(address(rail)), 1e27, "all of them are in the pool");
        assertEq(body.countOf(0), 1);
    }

    /// Many people put a little on it, the level sinks, and as soon as the two meet anybody can bring it up.
    function test_ACrowdLiftsItAndTheLevelComesDown() public {
        up(alice, idea(3, address(stockB)));
        Idea memory it = idea(9, address(stockA));
        bytes32 id = put(alice, it, 20e18);
        put(bob, it, 40e18);
        put(carol, it, 10e18);
        later(36 hours); // it is at 75
        vm.deal(trader, 1 ether);
        vm.expectRevert(abi.encodeWithSelector(LowTide.TooDeep.selector, 5e18));
        vm.prank(trader);
        body.surface{value: 0.0005 ether}(it, 0);
        later(9 hours);
        assertEq(body.level(0), 68.75e18);
        vm.prank(trader);
        address made = body.surface{value: 0.0005 ether}(it, 0);
        (address known,,,, bytes32 same) = kind(9);
        assertEq(known, made);
        assertEq(same, id);
        assertTrue(body.isUp(id));
        assertEq(body.level(0), 137.5e18, "twice what it took, not twice what was on it");
        assertEq(body.onBy(id, bob), 40e18, "it remembers who had how much on it");
    }

    /// It does not matter whose stock it is: whoever has enough first is first.
    function test_AnyStockCanBeFirst() public {
        Idea memory it = idea(9, address(stockB));
        post(it);
        coins(alice, 50e18);
        put(bob, idea(3, address(stockA)), 49e18);
        vm.deal(alice, 1 ether);
        vm.prank(alice);
        body.surface{value: 0.0005 ether}(it, 50e18);
        (,,, address pair,) = kind(9);
        assertEq(pair, address(stockB));
        assertEq(body.countOf(0), 1);
        assertEq(body.level(0), 100e18, "and everybody else is under water again");
    }

    /// The level doubles from what was on it, not from where it stood in that second. So whoever waits does not make the next one cheaper.
    function test_WhoeverIsLateBurnsNoMoreThanItTakes() public {
        up(carol, idea(3, address(stockB)));
        Idea memory it = idea(9, address(stockA));
        bytes32 id = put(alice, it, 90e18);
        later(2 days); // the level is at 67 by now, and nobody has brought it up yet
        uint256 before = coin.totalSupply();
        uint256 needed = body.level(0);
        vm.deal(trader, 1 ether);
        vm.prank(trader);
        body.surface{value: 0.0005 ether}(it, 0);
        assertEq(before - coin.totalSupply(), needed, "what it took burns, and not what was on it");
        assertEq(body.level(0), 2 * needed);
        later(1);
        assertEq(body.freeOf(id, alice), 90e18 - needed, "and the rest is hers");
    }

    function test_IfHookitSaysNoNothingHappens() public {
        Idea memory it = idea(9, address(stockA));
        post(it);
        coins(alice, 50e18);
        vm.deal(alice, 1 ether);
        prices.set(address(stockA), 0, 18);
        vm.expectRevert(abi.encodeWithSelector(StandPrices.QuoteNotAllowed.selector, address(stockA)));
        vm.prank(alice);
        body.surface{value: 0.0005 ether}(it, 50e18);
        assertEq(coin.balanceOf(alice), 50e18);
        assertEq(body.level(0), 50e18);
        prices.set(address(stockA), 150e18, 18);
        vm.prank(alice);
        body.surface{value: 0.0005 ether}(it, 50e18);
    }

    function test_TheFeeForALaunchCanChange() public {
        rail.setLaunchFee(0.02 ether);
        Idea memory it = idea(9, address(stockA));
        post(it);
        coins(alice, 50e18);
        vm.deal(alice, 1 ether);
        vm.expectRevert();
        vm.prank(alice);
        body.surface{value: 0.0005 ether}(it, 50e18);
        vm.prank(alice);
        body.surface{value: 0.03 ether}(it, 50e18);
        assertEq(alice.balance, 0.98 ether);
    }

    /// Nothing else can ever come out of our launchpad.
    function test_ThePadIsShutForEverybodyElse() public {
        uint256 pad = body.PAD();
        assertTrue(pads.pausedOf(pad));
        up(alice, idea(9, address(stockA)));
        assertTrue(pads.pausedOf(pad));
        ILaunchpads.Launch memory p;
        ILaunchpads.Open memory o;
        vm.expectRevert(StandPads.LaunchpadPaused.selector);
        pads.launch(pad, p, o, address(this), 5_000, 0, "");
        vm.expectRevert(StandPads.NotOperator.selector);
        pads.setPaused(pad, false);
        assertEq(pads.operatorOf(pad), address(body));
    }

    function test_NobodyCanSendTheFeesElsewhere() public {
        address made = up(alice, idea(9, address(stockA)));
        (address quote, address controller, address[] memory to, uint16[] memory shares) = rail.FORWARD().route(made);
        (, address agent, address pocket,,) = kind(9);
        assertEq(quote, address(stockA));
        assertEq(controller, address(0xdEaD));
        assertEq(to.length, 2);
        assertEq(to[0], pocket);
        assertEq(to[1], address(tap));
        assertEq(shares[0], 5_714);
        assertEq(shares[1], 4_286, "0.3% of a trade next to our 0.4%, for Quotrons, and never less");
        (bool ok, bytes memory who) = agent.staticcall(abi.encodeWithSignature("controller()"));
        assertTrue(ok);
        assertEq(abi.decode(who, (address)), address(body), "and the body has nothing that calls it");
    }
}

/// If not all of it burns: 151 are needed, 30.2 of them burn, and 120.8 go back to those who fed it.
contract BackTest is Sea {
    function each() internal pure override returns (uint256) {
        return 151e18;
    }

    function least() internal pure override returns (uint256) {
        return 15.1e18;
    }

    function burns() internal pure override returns (uint256) {
        return 30.2e18;
    }

    function test_AFifthBurnsAndTheRestGoesBack() public {
        Idea memory it = idea(9, address(stockA));
        bytes32 id = put(alice, it, 90.6e18);
        put(bob, it, 60.4e18);
        assertEq(body.freeOf(id, alice), 90.6e18, "all of it, until it is up");
        uint256 before = coin.totalSupply();
        vm.deal(carol, 1 ether);
        vm.prank(carol);
        body.surface{value: 0.0005 ether}(it, 0);
        assertEq(before - coin.totalSupply(), 30.2e18);
        assertEq(body.kept(id), 120.8e18);
        later(1);
        assertEq(body.freeOf(id, alice), 72.48e18, "three fifths of what has not burned");
        assertEq(body.freeOf(id, bob), 48.32e18);
        assertEq(body.freeOf(id, carol), 0);
        vm.prank(alice);
        body.takeBack(id, 10e18);
        vm.prank(alice);
        body.takeBack(id, type(uint256).max);
        assertEq(coin.balanceOf(alice), 72.48e18, "in two goes, and no more than that");
        vm.prank(alice);
        body.takeBack(id, type(uint256).max);
        assertEq(coin.balanceOf(alice), 72.48e18);
        assertEq(body.onBy(id, alice), 90.6e18, "what the coin brings is still shared by what they had on it");
        assertEq(body.on(id), 151e18);
    }

    /// Whoever has fed one that is up feeds the next one with what is left, in one step.
    function test_TheRestFeedsTheNextOne() public {
        Idea memory first = idea(9, address(stockA));
        bytes32 from = put(alice, first, 100e18);
        put(bob, first, 51e18);
        vm.deal(carol, 1 ether);
        vm.prank(carol);
        body.surface{value: 0.0005 ether}(first, 0);
        Idea memory next = idea(10, address(stockB));
        post(next);
        later(1);
        uint256 free = body.freeOf(from, alice);
        vm.prank(alice);
        bytes32 to = body.move(from, next, type(uint256).max);
        assertEq(body.on(to), free);
        assertEq(body.onBy(to, alice), free);
        assertEq(body.freeOf(from, alice), 0);
        vm.prank(alice);
        body.move(from, next, type(uint256).max);
        assertEq(body.on(to), free, "only once");
        assertEq(coin.balanceOf(address(body)), 120.8e18, "nobody has taken anything out");
    }

    /// Somebody who has 51 and borrows the other 100 for a moment cannot give them back in time.
    function test_NobodyCanDoItWithBorrowedOnes() public {
        Idea memory it = idea(9, address(stockA));
        post(it);
        Lender lender = new Lender(ICoin(address(coin)));
        coins(address(lender), 100e18);
        Borrower borrower = new Borrower(body, it);
        coins(address(borrower), 51e18);
        vm.deal(address(borrower), 1 ether);
        vm.expectRevert("not paid back");
        borrower.go(lender, 100e18);
        coins(address(borrower), 100e18);
        borrower.go(lender, 0);
        assertTrue(body.isUp(keccak256(abi.encode(it))), "with 151 of its own it can");
    }

    /// At a higher tide more of them burn, but always the same part.
    function test_ItIsAlwaysTheSamePart() public {
        up(alice, idea(9, address(stockA)));
        assertEq(body.level(0), 302e18);
        uint256 before = coin.totalSupply();
        Idea memory it = idea(10, address(stockB));
        bytes32 id = keccak256(abi.encode(it));
        up(bob, it);
        later(1);
        assertEq(before - coin.totalSupply() - body.TO_POST(), 60.4e18);
        assertEq(body.freeOf(id, bob), 241.6e18);
    }

    /// Both of them get their part of what the coin brings, whether they have taken their SIPHON or not.
    function test_WhatItBringsDoesNotDependOnThat() public {
        Idea memory it = idea(9, address(stockA));
        bytes32 id = put(alice, it, 75.5e18);
        put(bob, it, 75.5e18);
        vm.deal(carol, 1 ether);
        vm.prank(carol);
        body.surface{value: 0.0005 ether}(it, 0);
        later(1);
        vm.prank(alice);
        body.takeBack(id, type(uint256).max);
        (,, address pocket,,) = kind(9);
        stockA.mint(pocket, 1e18);
        body.gather(list(9));
        later(30 hours);
        uint256 price = body.priceOf(9);
        hkt.mint(carol, price);
        vm.startPrank(carol);
        hkt.approve(address(body), price);
        body.buy(9, 0, price, carol, "");
        vm.stopPrank();
        later(10 days);
        assertGt(body.dueTo(9, alice), 0);
        assertEq(body.dueTo(9, alice), body.dueTo(9, bob));
    }
}
