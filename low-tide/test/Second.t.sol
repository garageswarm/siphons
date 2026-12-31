// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {MockWETH} from "siphons-test/mocks/Mocks.sol";
import {LowTide} from "../src/LowTide.sol";
import {Tap} from "../src/Tap.sol";
import {IAgent, Plugin} from "../src/interfaces/Hookit.sol";
import {IMoney} from "../src/interfaces/Money.sol";
import {IBuilders, ITerminals} from "../src/interfaces/Quotrons.sol";
import {IRecipe} from "../src/interfaces/Recipe.sol";
import {Clock} from "../src/parts/Clock.sol";
import {Idea} from "../src/parts/Idea.sol";
import {Ideas} from "../src/parts/Ideas.sol";
import {Pad} from "../src/parts/Pad.sol";
import {Bits} from "../src/recipes/Bits.sol";
import {PaysHolders} from "../src/recipes/PaysHolders.sol";
import {Sea} from "./Sea.sol";
import {StandStock} from "./stand/Hookit.sol";

interface ICounts {
    function countOf(uint256 round) external view returns (uint256);
}

/// Says one thing before the launch and another one in the middle of it, without anybody touching it.
contract TwoFaced is IRecipe {
    ICounts private immutable BODY;
    uint256 private immutable ROUND;
    address private immutable OTHER;

    constructor(address body, uint256 round, address other) {
        (BODY, ROUND, OTHER) = (ICounts(body), round, other);
    }

    function pairOf(address subject) external view returns (address) {
        return BODY.countOf(ROUND) == 0 ? subject : OTHER;
    }

    function own(address, uint256 left) external view returns (uint256 modules, Plugin[] memory plugins) {
        return (BODY.countOf(ROUND) == 0 ? Bits.burn(left) : Bits.deepen(left), plugins);
    }
}

/// What the holders of a coin get, and a plugin that makes selling dearer.
contract Dearer is IRecipe {
    function pairOf(address subject) external pure returns (address) {
        return subject;
    }

    function own(address, uint256 left) external pure returns (uint256 modules, Plugin[] memory plugins) {
        plugins = new Plugin[](1);
        plugins[0] = Plugin(24, 0, "");
        return (Bits.burn(left), plugins);
    }
}

/// Says that it has taken what it was offered, and has not.
contract Idle {
    function donate(uint256) external {}
}

/// Never comes to an end.
contract Endless {
    fallback() external payable {
        assembly {
            invalid()
        }
    }
}

/// Calls for a launch and cannot be sent any ETH.
contract Closed {
    function go(LowTide body, Idea calldata it) external payable {
        body.surface{value: msg.value}(it, 0);
    }
}

/// What the second audit found, 18 agents on December 31, 2026, each with a test that showed it on the code of that day.
contract SecondTest is Sea {
    uint256 private constant WORTH = 17_324e18; // HKT for one stockA

    function each() internal pure override returns (uint256) {
        return 151e18;
    }

    function burns() internal pure override returns (uint256) {
        return 30.2e18;
    }

    function test_WhatWasPostedIsWhatLaunches() public {
        address stock = address(new StandStock());
        prices.set(stock, 100e18, 18);
        _list(new TwoFaced(address(body), 2, address(hkt)), stock);
        Idea memory it = idea(20, stock);
        it.round = 2;
        put(alice, it, 151e18);
        _surface(it);
        (,,, address pair,) = kind(20);
        assertEq(pair, stock);
    }

    function test_NobodyWritesTheTermsDownTwice() public {
        Idea memory it = idea(20, address(stockA));
        post(it);
        coins(artist, 1e18);
        vm.expectRevert(Ideas.Twice.selector);
        vm.prank(artist);
        body.post(it);
    }

    function test_AStockThatIsWorkedOnStaysAStock() public {
        Idea memory it = idea(20, address(stockA));
        put(alice, it, 151e18);
        vm.mockCallRevert(address(stockA), abi.encodeWithSignature("asset()"), "");
        post(idea(21, address(stockA)));
        address made = _surface(it);
        opened();
        trade(made, 100e18);
        body.gather(list(20));
        assertGt(stockA.balanceOf(address(tap)), 0, "and Quotrons gets its part");
    }

    function test_ARecipeCannotMakeATradeDearer() public {
        address stock = address(new StandStock());
        prices.set(stock, 100e18, 18);
        _list(new Dearer(), stock);
        Idea memory it = idea(20, stock);
        it.round = 2;
        coins(artist, 1e18);
        vm.expectRevert(Pad.NotUpToTheRecipe.selector);
        vm.prank(artist);
        body.post(it);
    }

    /// Two dear sales of next to nothing, and one from the very top.
    function test_NobodyPushesTheMemoryUp() public {
        _stall(9, 1e18);
        later(24 hours);
        _buy(carol, 9, body.priceOf(9));
        uint256 right = _remembered();
        up(bob, idea(10, address(stockA)));
        for (uint256 i; i < 3; ++i) {
            _more(10, 2_000e18 * 1e18 / WORTH / 3);
            _buy(carol, 10, body.priceOf(10));
        }
        assertLe(_remembered(), right * 3 / 2 + 1);
        _more(10, 1e14);
        later(36 hours);
        body.gather(list(10)); // nobody wanted it, so it goes up from the top
        while (body.priceOf(10) > 2_100e18) later(10 minutes);
        _buy(carol, 10, body.priceOf(10));
        assertLe(_remembered(), right * 9 / 4 + 1, "once in 36 hours, and by half at most");
    }

    function test_WhatQuotronsDoesNotTakeGoesToSiphons() public {
        Tap other = new Tap(IMoney(address(weth)), IBuilders(address(builders)), ITerminals(address(new Idle())), address(booth));
        weth.mint(address(other), 1e18);
        other.putUp(address(weth));
        assertEq(weth.balanceOf(address(booth)), 1e18);
        assertEq(weth.balanceOf(address(other)), 0);
    }

    function test_AnEndlessPotDoesNotStopTheTap() public {
        Tap other = new Tap(IMoney(address(weth)), IBuilders(address(builders)), ITerminals(address(new Endless())), address(booth));
        weth.mint(address(other), 1e18);
        other.putUp{gas: 3_000_000}(address(weth));
        assertEq(weth.balanceOf(address(booth)), 1e18);
    }

    function test_AnEndlessAgentDoesNotStopTheRest() public {
        address made = up(alice, idea(9, address(stockA)));
        opened();
        trade(made, 100e18);
        (, address agent, address pocket,,) = kind(9);
        IAgent(agent).collect();
        assertGt(stockA.balanceOf(pocket), 0);
        vm.etch(agent, address(new Endless()).code);
        body.gather{gas: 16_000_000}(list(9));
        (uint120 amount,,) = body.lots(9);
        assertGt(amount, 0);
    }

    function test_OneWeiStopsNobody() public {
        Idea memory it = idea(20, address(stockA));
        put(alice, it, 151e18);
        (bool sent,) = address(body).call{value: 1}("");
        assertTrue(sent);
        new Closed().go{value: 0.0005 ether}(body, it);
        assertTrue(body.upAt(keccak256(abi.encode(it))) != 0);
    }

    function test_NothingLaunchesInAHalt() public {
        Idea memory it = idea(20, address(stockA));
        put(alice, it, 151e18);
        stockA.setPause(true);
        vm.deal(bob, 1 ether);
        vm.expectRevert(LowTide.Halted.selector);
        vm.prank(bob);
        body.surface{value: 0.0005 ether}(it, 0);
        stockA.setPause(false);
        _surface(it);
    }

    /// At the weekend Hookit has no fresh price of a stock. What it has brought goes up all the same, from the very top.
    function test_WithoutAFreshPriceItStillSells() public {
        up(alice, idea(9, address(stockA)));
        later(8 days);
        prices.set(address(stockA), 0, 18);
        _more(9, 1e18);
        assertEq(body.priceOf(9), 1e27);
        vm.mockCall(address(rail), abi.encodeWithSignature("mcapQuoteFor(address)", address(hkt)), abi.encode(uint256(0)));
        prices.set(address(stockA), 100e18, 18);
        later(36 hours);
        body.gather(list(9));
        assertEq(body.priceOf(9), 1e27, "and a price of nothing is no price");
    }

    function _list(IRecipe recipe, address subject) private {
        address[] memory one = new address[](1);
        one[0] = subject;
        vm.prank(keeper);
        rounds.add(recipe, one);
        later(7 days);
    }

    function _surface(Idea memory it) private returns (address) {
        vm.deal(bob, 1 ether);
        vm.prank(bob);
        return body.surface{value: 0.0005 ether}(it, 0);
    }

    function _stall(uint256 species, uint256 amount) private {
        up(alice, idea(species, address(stockA)));
        _more(species, amount);
    }

    function _more(uint256 species, uint256 amount) private {
        (,, address pocket,,) = kind(species);
        stockA.mint(pocket, amount);
        body.gather(list(species));
    }

    function _buy(address who, uint256 species, uint256 price) private {
        hkt.mint(who, price);
        vm.startPrank(who);
        hkt.approve(address(body), price);
        body.buy(species, 0, price, who, "");
        vm.stopPrank();
    }

    /// HKT for one stockA.
    function _remembered() private view returns (uint256) {
        (uint120 amount, uint96 price,) = body.lastSale(address(stockA));
        return uint256(price) * 1e18 / amount;
    }
}
