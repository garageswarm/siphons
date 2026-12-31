// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {MockToken} from "siphons-test/mocks/Mocks.sol";
import {Idea} from "../src/parts/Idea.sol";
import {Sea} from "./Sea.sol";
import {StandGate, StandRail} from "./stand/Hookit.sol";

/// Everybody can buy a coin from the first second. Nobody can have much of it before the others have seen it, and after ten minutes
/// nothing is limited any more.
contract OpenTest is Sea {
    address internal stranger = makeAddr("stranger");
    address internal other = makeAddr("other");

    /// Somebody who has never had anything to do with Siphons buys in the very block in which it comes up.
    function test_EverybodyCanBuyFromTheFirstSecond() public {
        address made = up(alice, idea(9, address(stockA)));
        uint256 block_ = vm.getBlockNumber();
        uint256 time = vm.getBlockTimestamp();
        _buys(stranger, made, 1e18);
        _buys(other, made, 1e18);
        assertEq(vm.getBlockNumber(), block_);
        assertEq(vm.getBlockTimestamp(), time);
        assertGt(MockToken(made).balanceOf(stranger), 0);
        assertGt(MockToken(made).balanceOf(other), 0);
    }

    /// Five times what Hookit starts a coin at: $25,000. So $5,000 buy a sixth of it, not half.
    function test_ItStartsHigherThanOthers() public {
        address made = up(alice, idea(9, address(stockA)));
        (,, uint256 paid, uint256 coins_,,,,,) = rail.pools(made);
        assertEq(paid, 5 * rail.mcapQuoteFor(address(stockA)));
        assertEq(coins_, body.SUPPLY());
        assertApproxEqRel(paid * 137.378e18 / 1e18, 25_000e18, 1e12);
        vm.warp(vm.getBlockTimestamp() + 10 minutes);
        _buys(stranger, made, uint256(5_000e18) * 1e18 / 137.378e18);
        assertApproxEqRel(MockToken(made).balanceOf(stranger), 0.1624e27, 0.001e18, "5,000 less fees of 25,000 and that");
    }

    /// $1,000 a wallet for ten minutes, however often it buys, sells and buys again.
    function test_AWalletSpendsSoMuchAtFirst() public {
        address made = up(alice, idea(9, address(stockA)));
        uint256 most = 5 * rail.mcapQuoteFor(address(stockA)) / 25;
        assertEq(rail.GATE().terms(made).walletCap, most);
        assertApproxEqRel(most * 137.378e18 / 1e18, 1_000e18, 1e12);
        _buys(stranger, made, most);
        uint256 has = MockToken(made).balanceOf(stranger);
        assertGt(has, 0.037e27);
        assertLt(has, 0.04e27, "in one go, and less than 4% of all coins");
        _refused(stranger, made, 1e15);
        vm.startPrank(stranger, stranger);
        MockToken(made).approve(address(rail), type(uint256).max);
        vm.roll(vm.getBlockNumber() + 1);
        rail.sell(made, has);
        vm.stopPrank();
        _refused(stranger, made, 1e15); // selling gives nothing back
        vm.warp(vm.getBlockTimestamp() + 10 minutes - 1);
        _refused(stranger, made, 1e15);
        vm.warp(vm.getBlockTimestamp() + 1);
        _buys(stranger, made, 1e15);
    }

    /// After that a wallet buys and sells as much at once as it likes.
    function test_AfterThatNothingIsLimited() public {
        address made = up(alice, idea(9, address(stockA)));
        vm.warp(vm.getBlockTimestamp() + 10 minutes);
        _buys(stranger, made, 10 * rail.mcapQuoteFor(address(stockA)));
        uint256 has = MockToken(made).balanceOf(stranger);
        assertGt(has, 0.6e27);
        vm.startPrank(stranger, stranger);
        MockToken(made).approve(address(rail), type(uint256).max);
        vm.roll(vm.getBlockNumber() + 1);
        rail.sell(made, has);
        vm.stopPrank();
    }

    /// Only one thing goes for good: nobody trades twice in one block.
    function test_NobodyTradesTwiceInABlock() public {
        address made = up(alice, idea(9, address(stockA)));
        vm.warp(vm.getBlockTimestamp() + 1 days);
        _buys(stranger, made, 1e18);
        stockA.mint(stranger, 1e18);
        vm.startPrank(stranger, stranger);
        vm.expectRevert(StandRail.SandwichBlocked.selector);
        rail.buy(made, 1e18);
        vm.stopPrank();
    }

    /// It is the same part of a coin whatever that is paired with, and whatever Hookit lets coins start at.
    function test_TheLimitFollowsTheStock() public {
        address one = up(alice, idea(9, address(stockA)));
        assertApproxEqRel(uint256(rail.GATE().terms(one).walletCap) * 137.378e18 / 1e18, 1_000e18, 1e12);
        address second = up(alice, idea(10, address(stockC)));
        assertApproxEqRel(uint256(rail.GATE().terms(second).walletCap) * 384.86e18 / 1e18, 1_000e18, 1e12);
        prices.set(address(stockB), 1_000e18, 18);
        address next = up(alice, idea(11, address(stockB)));
        assertApproxEqRel(uint256(rail.GATE().terms(next).walletCap) * 1_000, 1_000e18, 1e12);
    }

    /// Hookit gives the question who may buy 30,000 gas. The answer is always yes.
    function test_AskingTheDoorIsCheap() public {
        address made = up(alice, idea(9, address(stockA)));
        assertEq(rail.GATE().terms(made).communities.length, 1);
        address door = rail.GATE().terms(made).communities[0].token;
        vm.cool(door);
        uint256 before = gasleft();
        (bool ok, bytes memory answer) = door.staticcall{gas: 30_000}(abi.encodeWithSignature("balanceOf(address)", stranger));
        assertLt(before - gasleft(), 5_000);
        assertTrue(ok);
        assertEq(abi.decode(answer, (uint256)), 1);
    }

    /// Whoever puts the last SIPHON on it launches it with the same transaction.
    function test_TheLastSiphonLaunchesIt() public {
        Idea memory it = idea(9, address(stockA));
        put(bob, it, 49e18);
        coins(carol, 5e18);
        vm.deal(carol, 1 ether);
        vm.prank(carol);
        address made = body.surface{value: 0.0005 ether}(it, 5e18);
        assertEq(body.countOf(0), 1);
        assertEq(coin.balanceOf(carol), 4e18, "one was missing");
        _buys(stranger, made, 1e18);
    }

    function _buys(address who, address made, uint256 amount) private {
        stockA.mint(who, amount);
        vm.startPrank(who, who);
        stockA.approve(address(rail), type(uint256).max);
        rail.buy(made, amount);
        vm.stopPrank();
    }

    function _refused(address who, address made, uint256 amount) private {
        stockA.mint(who, amount);
        vm.roll(vm.getBlockNumber() + 1);
        vm.startPrank(who, who);
        vm.expectRevert(abi.encodeWithSelector(StandGate.PluginBlocked.selector, uint16(1)));
        rail.buy(made, amount);
        vm.stopPrank();
    }
}
