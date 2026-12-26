// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Siphons} from "../src/Siphons.sol";
import {Till} from "../src/Till.sol";
import {ICoin} from "../src/interfaces/Hookit.sol";
import {World} from "./World.sol";
import {MockRouter, MockToken} from "./mocks/Mocks.sol";

contract TradingTest is World {
    // One coin is 100 HKT and one ETH is 500,000 HKT, and a trade costs 3%.
    uint256 private constant COST = 0.000207e18; // ETH for a little more than one coin

    function _buy(address who, bool withHkt, uint256 spend, uint256 atLeast, uint256 many, uint256 value) private returns (uint256) {
        vm.prank(who);
        return till.buy{value: value}(ICoin(address(coin)), withHkt, spend, atLeast, many, block.timestamp);
    }

    /// The very first purchase names the coin, so nobody has to do anything after the launch.
    function test_theFirstPurchaseOpensIt() public {
        vm.deal(alice, 1 ether);
        assertEq(address(siphons.coin()), address(0));
        uint256 before = alice.balance;
        uint256 got = _buy(alice, false, 3 * COST, 3e18, 3, 3 * COST + 0.01 ether);
        assertEq(address(siphons.coin()), address(coin));
        assertEq(before - alice.balance, 3 * COST + siphons.fee(3), "everything else came back");
        assertGt(got, 3e18);
        assertEq(siphons.changeOf(alice), got - 3e18);
        answer();
        assertEq(siphons.balanceOf(alice), 3);
        assertEq(coin.balanceOf(address(till)), 0);
        assertEq(address(till).balance, 0);
        _buy(alice, false, COST, 1e18, 1, COST + 0.01 ether); // and the next one just buys
        assertCovered(one(alice));
    }

    function test_withHkt() public {
        hkt.mint(alice, 1000e18);
        vm.deal(alice, 1 ether);
        vm.prank(alice);
        hkt.approve(address(till), 500e18);
        uint256 got = _buy(alice, true, 500e18, 4e18, 4, 0.01 ether);
        assertEq(got, 4.85e18);
        assertEq(hkt.balanceOf(alice), 500e18);
        assertEq(hkt.balanceOf(address(till)), 0);
        answer();
        assertEq(siphons.balanceOf(alice), 4);
        assertEq(siphons.changeOf(alice), 0.85e18);
    }

    /// Asking for more creatures than the money brings gets as many as it does.
    function test_asManyAsTheMoneyBrings() public {
        vm.deal(alice, 1 ether);
        _buy(alice, false, 2 * COST, 0, 100, 0.5 ether);
        assertEq(siphons.risingOf(alice), 2);
        _buy(bob, true, 0, 0, 0, 0); // nothing for nothing
    }

    function test_justAPartOfACoin() public {
        vm.deal(alice, 1 ether);
        uint256 got = _buy(alice, false, COST / 2, 0, 5, 0.1 ether);
        assertLt(got, 1e18);
        assertEq(siphons.changeOf(alice), got);
        assertEq(siphons.risingOf(alice), 0);
    }

    /// Somebody who buys a little at a time gets a creature as soon as it is enough for one.
    function test_partsAddUp() public {
        vm.deal(alice, 1 ether);
        uint256 got;
        while (siphons.risingOf(alice) == 0) got += _buy(alice, false, COST * 2 / 5, 0, 5, 0.1 ether);
        assertGe(got, 1e18);
        assertLt(got, 1.5e18);
        assertEq(siphons.changeOf(alice), got - 1e18);
    }

    function test_noOtherCoin() public {
        vm.deal(alice, 1 ether);
        MockToken other = new MockToken();
        factory.list(address(other), bob);
        vm.prank(alice);
        vm.expectRevert(Siphons.WrongCoin.selector);
        till.buy{value: 0.1 ether}(ICoin(address(other)), false, COST, 0, 1, block.timestamp);
        siphons.open(ICoin(address(coin)));
        vm.prank(alice);
        vm.expectRevert(Till.WrongCoin.selector);
        till.buy{value: 0.1 ether}(ICoin(address(other)), false, COST, 0, 1, block.timestamp);
    }

    function test_orNothing() public {
        vm.deal(alice, 1 ether);
        vm.prank(alice);
        vm.expectRevert(MockRouter.TooLittle.selector);
        till.buy{value: 0.1 ether}(ICoin(address(coin)), false, COST, 1.1e18, 1, block.timestamp);
        vm.prank(alice);
        vm.expectRevert(MockRouter.Expired.selector);
        till.buy{value: 0.1 ether}(ICoin(address(coin)), false, COST, 1e18, 1, block.timestamp - 1);
        assertEq(alice.balance, 1 ether);
    }

    /// One signature from creatures to money.
    function test_selling() public {
        start();
        diver(alice, 5);
        uint256[] memory all = ids(alice);
        uint256[] memory two = new uint256[](2);
        (two[0], two[1]) = (all[0], all[1]);
        uint256 worth = 1.9e18 * 100 * 97 / 100;
        bytes memory wish = abi.encode(false, worth / 500_000, block.timestamp);
        uint256 before = alice.balance;
        vm.prank(alice);
        siphons.surface(two, type(uint256).max, address(till), wish);
        assertEq(alice.balance - before, worth / 500_000);
        assertEq(siphons.balanceOf(alice), 3);
        assertEq(coin.balanceOf(address(till)), 0);

        wish = abi.encode(true, 0.95e18 * 97, block.timestamp);
        vm.prank(alice);
        siphons.surface(only(all[2]), type(uint256).max, address(till), wish);
        assertEq(hkt.balanceOf(alice), 0.95e18 * 97);
        assertCovered(one(alice));

        wish = abi.encode(true, 0.96e18 * 97, block.timestamp);
        vm.prank(alice);
        vm.expectRevert(MockRouter.TooLittle.selector);
        siphons.surface(only(all[3]), type(uint256).max, address(till), wish);
        assertEq(siphons.ownerOf(all[3]), alice, "and nothing has happened");
    }

    function test_onlySiphonsSellsThroughTheTill() public {
        start();
        vm.expectRevert(Till.NotSiphons.selector);
        till.onCoins(alice, 1, abi.encode(true, 0, block.timestamp));
    }

    // ---- what marketplaces pay

    function test_theBoothBuysHktForThePots() public {
        start();
        vm.deal(address(this), 10 ether);
        (bool ok,) = address(booth).call{value: 0.12 ether}("");
        assertTrue(ok);
        diver(alice, 1);
        siphons.claim(alice);
        assertEq(router.sold(), 0.05 ether, "one bite");
        assertEq(siphons.pots()[0].inside, 0.05 ether * 500_000 * 3 / uint256(5));
        siphons.claim(alice);
        assertEq(booth.turn(), 0);
        later(59);
        assertEq(booth.turn(), 0);
        later(1);
        booth.turn();
        later(60);
        booth.turn();
        assertEq(router.sold(), 0.12 ether, "and the rest a minute later each");
        later(60);
        assertEq(booth.turn(), 0);
        assertEq(address(booth).balance, 0);
    }

    function test_theBoothTakesWrappedEtherToo() public {
        start();
        vm.deal(bob, 1 ether);
        vm.prank(bob);
        (bool ok,) = address(weth).call{value: 0.03 ether}("");
        assertTrue(ok);
        vm.prank(bob);
        weth.transfer(address(booth), 0.03 ether);
        siphons.claim(address(0));
        assertEq(router.sold(), 0.03 ether);
        assertEq(weth.balanceOf(address(booth)), 0);
    }

    function test_theBoothPassesHktOn() public {
        start();
        siphons.claim(address(0)); // whatever trading has brought is in the pots now
        uint256 before = siphons.pots()[0].inside;
        hkt.mint(address(booth), 100 ether);
        siphons.claim(address(0));
        assertEq(hkt.balanceOf(address(booth)), 0);
        assertEq(siphons.pots()[0].inside, before + 60 ether);
        assertEq(router.sold(), 0, "nothing had to be bought for it");
    }
}
