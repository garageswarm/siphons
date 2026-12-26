// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Siphons} from "../src/Siphons.sol";
import {ICoin} from "../src/interfaces/Hookit.sol";
import {World} from "./World.sol";
import {MockToken} from "./mocks/Mocks.sol";

contract OpeningTest is World {
    function test_anyoneCanNameTheRightCoinOnce() public {
        vm.prank(bob);
        siphons.open(ICoin(address(coin)));
        assertEq(address(siphons.coin()), address(coin));
        assertEq(siphons.launchedAt(), block.timestamp);
        assertEq(siphons.launchId(), 1);
        vm.expectRevert(Siphons.AlreadyOpen.selector);
        siphons.open(ICoin(address(coin)));
    }

    function test_noOtherCoin() public {
        MockToken other = new MockToken();
        vm.expectRevert(Siphons.WrongCoin.selector);
        siphons.open(ICoin(address(other))); // Hookit does not know it
        factory.list(address(other), bob);
        vm.expectRevert(Siphons.WrongCoin.selector);
        siphons.open(ICoin(address(other))); // somebody else launched it
    }

    function test_onlyIfItPaysHereInHKT() public {
        fees.point(address(weth), one(address(siphons)));
        vm.expectRevert(Siphons.WrongCoin.selector);
        siphons.open(ICoin(address(coin)));
        fees.point(address(hkt), one(bob));
        vm.expectRevert(Siphons.WrongCoin.selector);
        siphons.open(ICoin(address(coin)));
        address[] memory two = new address[](2);
        (two[0], two[1]) = (address(siphons), bob);
        fees.point(address(hkt), two);
        vm.expectRevert(Siphons.WrongCoin.selector);
        siphons.open(ICoin(address(coin)));
        fees.point(address(hkt), new address[](0));
        vm.expectRevert(Siphons.WrongCoin.selector);
        siphons.open(ICoin(address(coin)));
        // and not while anybody could still point it somewhere else
        fees.point(address(hkt), one(address(siphons)));
        fees.control(maker);
        vm.expectRevert(Siphons.WrongCoin.selector);
        siphons.open(ICoin(address(coin)));
        fees.control(address(0xdEaD));
        siphons.open(ICoin(address(coin)));
    }

    function test_neverMoreCoinsThanCreatures() public {
        coin.mint(bob, 1);
        vm.expectRevert(Siphons.WrongCoin.selector);
        siphons.open(ICoin(address(coin)));
        vm.prank(bob);
        coin.burn(1);
        siphons.open(ICoin(address(coin)));
    }

    function test_nothingWorksBefore() public {
        vm.deal(alice, 1 ether);
        vm.prank(alice);
        vm.expectRevert();
        siphons.dive{value: 0.1 ether}(1e18, 1, alice);
        siphons.claim(alice); // harmless
    }
}
