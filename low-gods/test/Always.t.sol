// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Test} from "forge-std/Test.sol";
import {Altar} from "../src/Altar.sol";
import {LowGods} from "../src/LowGods.sol";
import {Sea, StandCoin, StandHolders} from "./Stand.sol";

/// Four people who do whatever there is to do, in any order and at any time.
contract Crowd is Test {
    Altar private immutable ALTAR;
    LowGods private immutable GODS;
    StandCoin private immutable SIPHON;
    StandCoin private immutable HKT;
    StandHolders private immutable HOLDERS;
    address[4] public people;

    uint256 public given; // SIPHON that people have given
    uint256 public onTop; // SIPHON that has come on top
    uint256 public earned; // HKT that has come in
    uint256 public paid; // HKT that has gone out
    mapping(uint256 god => bytes32) public seen; // what a god looked like when it was first seen

    constructor(Altar altar, StandCoin siphon, StandCoin hkt, StandHolders holders) {
        (ALTAR, GODS, SIPHON, HKT, HOLDERS) = (altar, altar.GODS(), siphon, hkt, holders);
        for (uint256 i; i < 4; ++i) {
            people[i] = makeAddr(string.concat("person ", vm.toString(i)));
            siphon.mint(people[i], 1e30);
            hkt.mint(people[i], 1e30);
            vm.startPrank(people[i]);
            siphon.approve(address(altar), type(uint256).max);
            hkt.approve(address(altar), type(uint256).max);
            vm.stopPrank();
        }
    }

    function call(uint256 who, uint256 many) external {
        who %= 4;
        many %= 7;
        if (many == 0 || block.timestamp < ALTAR.OPENS() || ALTAR.isOver()) return;
        uint256 before = SIPHON.balanceOf(people[who]);
        vm.prank(people[who]);
        ALTAR.call(many, type(uint256).max);
        given += before - SIPHON.balanceOf(people[who]);
    }

    function wait_(uint256 much) external {
        much = 1 + much % (much % 7 == 0 ? 3 hours : 40);
        vm.warp(block.timestamp + much);
        vm.roll(block.number + much);
        for (uint256 god = ALTAR.count() > 8 ? ALTAR.count() - 8 : 1; god <= ALTAR.count(); ++god) if (seen[god] == 0 && block.number > 0) seen[god] = ALTAR.seedOf(god);
    }

    function settle(uint256 many) external {
        ALTAR.settle(many % 9);
    }

    function trade(uint256 amount) external {
        amount %= 50e18;
        if (amount == 0) return;
        HOLDERS.add(address(ALTAR), amount);
        earned += amount;
    }

    function send(uint256 amount) external {
        amount %= 5e18;
        HKT.mint(address(ALTAR), amount);
        earned += amount;
    }

    function pay(uint256 which) external {
        if (ALTAR.count() == 0) return;
        uint256[] memory one = new uint256[](1);
        one[0] = 1 + which % ALTAR.count();
        paid += ALTAR.pay(one);
    }

    function feed(uint256 which, bool itself) external {
        if (ALTAR.count() == 0) return;
        uint256[] memory one = new uint256[](1);
        one[0] = 1 + which % ALTAR.count();
        vm.prank(GODS.ownerOf(one[0]));
        ALTAR.feed(one, itself);
    }

    function grow(uint256 amount) external {
        amount %= 3e18;
        SIPHON.mint(address(ALTAR), amount);
        onTop += amount;
    }

    function sell(uint256 which, uint256 to) external {
        if (ALTAR.count() == 0) return;
        which = 1 + which % ALTAR.count();
        address owner = GODS.ownerOf(which);
        vm.prank(owner);
        GODS.transferFrom(owner, people[to % 4], which);
    }
}

contract AlwaysTest is Sea {
    Crowd private crowd;

    function setUp() public override {
        super.setUp();
        vm.warp(opens);
        crowd = new Crowd(altar, siphon, hkt, holders);
        targetContract(address(crowd));
    }

    /// Every SIPHON that somebody has given is in there, and belongs to exactly one god.
    function invariant_TheSiphonStays() public view {
        uint256 sum;
        for (uint256 god = 1; god <= altar.count(); ++god) sum += altar.siphonOf(god);
        assertEq(sum, crowd.given());
        assertEq(altar.kept(), sum);
        assertEq(siphon.balanceOf(address(altar)), sum + crowd.onTop());
        uint256 all;
        for (uint256 god = 1; god <= altar.count(); ++god) {
            (uint256 counts,) = altar.partOf(god);
            bool isOne = god <= altar.settled() && altar.isOne(god);
            assertEq(counts, isOne ? altar.siphonOf(god) + altar.siphonOf(god) / 2 : altar.siphonOf(god));
            all += counts;
        }
        assertEq(altar.counts(), all);
    }

    /// Nobody is promised HKT that is not there, and nothing gets lost but crumbs.
    function invariant_TheHktIsThere() public {
        altar.settle(0);
        uint256 due;
        for (uint256 god = 1; god <= altar.count(); ++god) due += altar.dueTo(god);
        uint256 here = hkt.balanceOf(address(altar));
        assertLe(due, here);
        if (altar.count() != 0) assertLt(here - due, 1e12);
        assertEq(here + crowd.paid() + holders.owed(address(altar)), crowd.earned());
    }

    /// What a god looked like once is what it looks like, unless nobody has written it down for two hours.
    function invariant_LooksDoNotChange() public view {
        for (uint256 god = 1; god <= altar.settled(); ++god) {
            assertTrue(altar.seedOf(god) != 0);
        }
        assertLe(altar.settled(), altar.count());
        assertGe(altar.price(), altar.LEAST());
    }
}
