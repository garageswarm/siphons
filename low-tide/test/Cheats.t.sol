// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Species} from "siphons/parts/Species.sol";
import {MockToken} from "siphons-test/mocks/Mocks.sol";
import {LowTide} from "../src/LowTide.sol";
import {Pocket} from "../src/Pocket.sol";
import {Idea} from "../src/parts/Idea.sol";
import {Ideas} from "../src/parts/Ideas.sol";
import {ITakesGoods} from "../src/parts/Clock.sol";
import {Sea} from "./Sea.sol";
import {StandCoin, StandPads, StandPrices} from "./stand/Hookit.sol";

/// Gets the goods and tries something with the launchpad before it pays.
contract Sneak is ITakesGoods {
    LowTide private immutable _body;
    MockToken private immutable _hkt;
    bytes private _what;
    bool public worked;

    constructor(LowTide body, MockToken hkt) {
        (_body, _hkt) = (body, hkt);
    }

    function go(uint256 species, bytes calldata what) external {
        _what = what;
        _body.buy(species, 0, type(uint256).max, address(this), "x");
    }

    function onGoods(uint256, address, uint256, uint256 price, bytes calldata) external {
        (worked,) = address(_body).call(_what);
        _hkt.mint(address(this), price);
        _hkt.approve(address(_body), price);
    }
}

/// Brings one up and tries to bring up the next one while its change comes back.
contract Twice {
    LowTide private immutable _body;
    bytes private _what;
    bool public tried;
    bool public worked;

    constructor(LowTide body) {
        _body = body;
        body.SIPHON().approve(address(body), type(uint256).max);
    }

    function go(Idea calldata a, Idea calldata b) external payable {
        _body.post(a);
        _body.post(b);
        _what = abi.encodeCall(_body.surface, (b, type(uint128).max));
        _body.surface{value: msg.value}(a, type(uint128).max);
    }

    receive() external payable {
        if (tried) return;
        tried = true;
        (worked,) = address(_body).call{value: msg.value}(_what);
    }
}

/// What somebody might try who wants more than their share.
contract CheatsTest is Sea {
    function test_NothingCanBeDoneInTheMiddleOfASale() public {
        diver(alice, 20);
        address made = up(alice, idea(9, address(stockA)));
        opened();
        Idea memory next = idea(10, address(stockB));
        post(next);
        bytes[6] memory what = [
            abi.encodeCall(body.gather, (list(9))),
            abi.encodeCall(body.claim, (alice, list(9))),
            abi.encodeCall(body.buy, (9, 0, type(uint256).max, bob, "")),
            abi.encodeCall(body.takeBack, (bytes32(0), 1)),
            abi.encodeCall(body.move, (bytes32(0), next, 1)),
            abi.encodeCall(body.passOn, ())
        ];
        for (uint256 i; i < what.length; ++i) {
            trade(made, 5e18);
            body.gather(list(9));
            later(35 hours);
            Sneak sneak = new Sneak(body, hkt);
            sneak.go(9, what[i]);
            assertFalse(sneak.worked());
        }
    }

    function test_NothingCanBeDoneWhileTheChangeComesBack() public {
        Twice twice = new Twice(body);
        coins(address(twice), 200e18);
        Idea memory a = idea(9, address(stockA));
        Idea memory b = idea(10, address(stockB));
        (a.author, b.author) = (address(twice), address(twice));
        twice.go{value: 0.01 ether}(a, b);
        assertTrue(twice.tried());
        assertFalse(twice.worked());
        assertEq(body.countOf(0), 1);
        assertEq(address(body).balance, 0);
        assertEq(address(twice).balance, 0.0095 ether);
    }

    /// Whoever wants the part of the makers has to have burned for it. Taking SIPHON back in time leaves nothing.
    function test_TakingBackLeavesNoShare() public {
        Idea memory it = idea(9, address(hkt));
        up(alice, idea(3, address(stockA)));
        bytes32 id = put(bob, it, 10e18);
        vm.prank(bob);
        body.takeBack(id, 10e18);
        address made = up(alice, it);
        opened();
        trade(made, 1_000e18);
        body.gather(list(9));
        later(1 days);
        assertEq(body.dueTo(9, bob), 0);
        assertGt(body.dueTo(9, alice), 0);
    }

    /// Whoever wants all coins for themselves pays twice as much for every next one, or gives everybody else three days each time.
    function test_TakingAllCoinsIsDear() public {
        uint256 before = coin.totalSupply();
        for (uint256 i; i < 3; ++i) up(bob, idea(20 + i, stocks[i]));
        assertEq(before - coin.totalSupply() - posts, 350e18, "50, 100 and 200");
        assertEq(body.level(0), 400e18, "and so on");
        later(3 days);
        assertEq(body.level(0), 50e18);
    }

    /// Whoever copies an idea for the same species has nothing of it: the species goes to one of the two.
    function test_ACopyOfAnIdeaComesTooLate() public {
        Idea memory it = idea(9, address(stockA));
        Idea memory copy = idea(9, address(stockA));
        copy.author = bob;
        put(alice, it, 1e18);
        put(carol, copy, 1e18);
        up(alice, it);
        vm.deal(bob, 1 ether);
        vm.expectRevert(Ideas.HasOne.selector);
        vm.prank(bob);
        body.surface{value: 0.0005 ether}(copy, 0);
    }

    /// Nobody can add to an idea that has no way up, or lose anything by it.
    function test_AnIdeaWithAPairThatHookitDoesNotTakeOnlyWaits() public {
        up(alice, idea(3, address(stockA)));
        Idea memory it = idea(9, address(odd));
        bytes32 id = put(bob, it, 100e18);
        vm.deal(carol, 1 ether);
        vm.expectRevert();
        vm.prank(carol);
        body.surface{value: 0.0005 ether}(it, 0);
        vm.prank(bob);
        body.takeBack(id, 100e18);
        assertEq(coin.balanceOf(bob), 100e18);
    }

    /// While Hookit has no fresh price for a stock nothing launches with it, but ideas for it can be posted, backed and left.
    function test_WithoutAPriceAnIdeaOnlyWaits() public {
        Idea memory it = idea(9, address(stockB));
        up(alice, idea(3, address(stockA)));
        prices.set(address(stockB), 0, 18);
        bytes32 id = put(bob, it, 100e18);
        vm.deal(carol, 1 ether);
        vm.expectRevert(abi.encodeWithSelector(StandPrices.QuoteNotAllowed.selector, address(stockB)));
        vm.prank(carol);
        body.surface{value: 0.0005 ether}(it, 0);
        prices.set(address(stockB), 136.283e18, 18);
        vm.prank(carol);
        body.surface{value: 0.0005 ether}(it, 0);
        assertTrue(body.isUp(id));
    }

    function test_PocketsOpenForTheBodyOnly() public {
        up(alice, idea(9, address(stockA)));
        (,, address pocket,,) = kind(9);
        stockA.mint(pocket, 1e18);
        vm.expectRevert();
        Pocket(payable(pocket)).send(address(stockA), address(this), 1e18);
        assertEq(stockA.balanceOf(pocket), 1e18);
    }

    function test_NobodyCanTakeEthFromIt() public {
        vm.deal(address(body), 1 ether); // somebody has sent it some by mistake
        up(alice, idea(9, address(stockA)));
        assertEq(address(body).balance, 0, "whoever comes next gets it, and that harms nobody");
    }
}
