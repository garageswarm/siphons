// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Test} from "forge-std/Test.sol";
import {Ink, Siphons} from "../src/Siphons.sol";
import {Booth} from "../src/Booth.sol";
import {Looks} from "../src/Looks.sol";
import {Till} from "../src/Till.sol";
import {ICoin, IFactory, IFeeForward, IHKT, IHolders, IRouter} from "../src/interfaces/Hookit.sol";
import {IWETH} from "../src/interfaces/Markets.sol";
import {IEntropy} from "../src/interfaces/Pyth.sol";
import {Pots} from "../src/parts/Pots.sol";
import {MockEntropy, MockFactory, MockFees, MockHolders, MockRouter, MockToken, MockWETH} from "./mocks/Mocks.sol";

/// Everything Siphons talks to, Siphons, and a few people with coins.
abstract contract World is Test {
    uint256 internal constant COIN = 1e18;
    uint256 internal constant COUNT = 10_000;

    MockToken internal hkt = new MockToken();
    MockWETH internal weth = new MockWETH();
    MockFactory internal factory = new MockFactory();
    MockFees internal fees = new MockFees(hkt);
    MockHolders internal holders = new MockHolders(hkt);
    MockEntropy internal entropy = new MockEntropy();
    MockRouter internal router = new MockRouter(hkt, address(factory));
    MockToken internal coin = new MockToken();
    Looks internal looks;
    bytes32 internal constant LIST = keccak256("the list");
    Siphons internal siphons;
    Till internal till;
    Booth internal booth;

    address internal maker = makeAddr("maker");
    address internal alice = makeAddr("alice");
    address internal bob = makeAddr("bob");
    address internal carol = makeAddr("carol");

    uint256 private _luck;

    function setUp() public virtual {
        vm.warp(1_800_000_000);
        looks = dealt("a number");
        vm.prank(maker);
        siphons = new Siphons(ink(), "Siphons", "SIPHONS", "ar://folder/", looks, LIST);
        (till, booth) = (siphons.TILL(), siphons.BOOTH());
        coin.mint(address(router), COUNT * COIN);
        router.list(coin, factory.list(address(coin), maker));
        fees.point(address(hkt), one(address(siphons)));
        vm.deal(address(router), 1000 ether);
    }

    function ink() internal view returns (Ink memory) {
        return Ink({
            hkt: IHKT(address(hkt)),
            weth: IWETH(address(weth)),
            factory: IFactory(address(factory)),
            fees: IFeeForward(address(fees)),
            holders: IHolders(address(holders)),
            router: IRouter(address(router)),
            entropy: IEntropy(address(entropy)),
            provider: address(entropy)
        });
    }

    /// Looks as they are once Pyth has answered. Any contract will do for the code.
    function dealt(bytes32 number) internal returns (Looks fresh) {
        fresh = new Looks{value: 15e12}(IEntropy(address(entropy)), address(entropy), one(address(hkt)));
        entropy.reveal(entropy.last(), number);
    }

    function one(address who) internal pure returns (address[] memory all) {
        all = new address[](1);
        all[0] = who;
    }

    function only(uint256 id) internal pure returns (uint256[] memory all) {
        all = new uint256[](1);
        all[0] = id;
    }

    /// Names the coin and lets the opening pass.
    function start() internal {
        siphons.open(ICoin(address(coin)));
        vm.warp(vm.getBlockTimestamp() + 1 hours);
    }

    /// Coins from the pool for somebody, who lets Siphons take them, and ETH for Pyth.
    function give(address who, uint256 amount) internal {
        vm.prank(address(router));
        coin.transfer(who, amount);
        vm.prank(who);
        coin.approve(address(siphons), type(uint256).max);
        vm.deal(who, who.balance + 1 ether);
    }

    /// Dives with new coins without waiting for Pyth.
    function dive(address who, uint256 many) internal returns (uint64 draw) {
        give(who, many * COIN);
        uint256 cost = siphons.fee(many);
        vm.prank(who);
        siphons.dive{value: cost}(many * COIN, many, who);
        return entropy.last();
    }

    /// Pyth answers everything that it has been asked.
    function answer() internal {
        for (uint64 draw = 1; draw <= entropy.last(); ++draw) {
            (,, uint8 status) = entropy.requests(draw);
            if (status == 1) require(entropy.reveal(draw, luck()), "callback");
        }
    }

    function luck() internal returns (bytes32) {
        return keccak256(abi.encode("luck", ++_luck));
    }

    /// Somebody with this many creatures out of the water.
    function diver(address who, uint256 many) internal {
        dive(who, many);
        answer();
    }

    function ids(address who) internal view returns (uint256[] memory all) {
        uint256[40] memory bits = siphons.creaturesOf(who);
        all = new uint256[](siphons.balanceOf(who));
        uint256 n;
        for (uint256 id = 1; id <= COUNT; ++id) if (bits[id >> 8] >> (id & 255) & 1 != 0) all[n++] = id;
        assertEq(n, all.length, "as many bits as creatures");
    }

    function species(address who) internal view returns (uint256 n) {
        (n,) = siphons.logOf(who);
    }

    function later(uint256 time) internal {
        vm.warp(vm.getBlockTimestamp() + time);
    }

    /// What the contract holds must cover everything it owes. people: everybody who has ever had a creature.
    function assertCovered(address[] memory people) internal view {
        uint256 sum;
        Pots.Pot[6] memory all = siphons.pots();
        for (uint256 i; i < 6; ++i) sum += all[i].inside;
        for (uint256 i; i < people.length; ++i) sum += siphons.waiting(people[i]);
        assertGe(hkt.balanceOf(address(siphons)), sum, "HKT covers what is owed");
        uint256 coins;
        for (uint256 i; i < people.length; ++i) {
            coins += (siphons.balanceOf(people[i]) + siphons.risingOf(people[i])) * COIN + siphons.changeOf(people[i]);
        }
        assertEq(coin.balanceOf(address(siphons)), coins, "one coin for every creature, here or on its way, and the change");
    }
}
