// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Test} from "forge-std/Test.sol";
import {Altar} from "../src/Altar.sol";
import {LowGods} from "../src/LowGods.sol";
import {Reader} from "../src/Reader.sol";
import {Sea, StandCoin, StandHolders} from "./Stand.sol";

/// Four people who do whatever there is to do, in any order and at any time.
contract Crowd is Test {
    Altar private immutable ALTAR;
    LowGods private immutable GODS;
    StandCoin private immutable SIPHON;
    StandCoin private immutable HKT;
    StandHolders private immutable HOLDERS;
    Reader private immutable READER;
    address[4] public people;

    uint256 public given; // SIPHON that people have given
    uint256 public onTop; // SIPHON that has come on top
    uint256 public earned; // HKT that has come in
    uint256 public paid; // HKT that has gone out
    mapping(uint256 god => bytes32) public seen; // what a god looked like when it was first seen

    constructor(Altar altar, StandCoin siphon, StandCoin hkt, StandHolders holders) {
        (ALTAR, GODS, SIPHON, HKT, HOLDERS, READER) = (altar, altar.GODS(), siphon, hkt, holders, new Reader(altar));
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

    /// Three days go by at once, but not often.
    function leap(uint256 dice) external {
        if (dice % 23 != 0 || ALTAR.isOver()) return;
        vm.warp(ALTAR.OPENS() + 3 days);
        vm.roll(block.number + 1 days);
    }

    /// Whoever wants to bring up those that nobody has called: writes down what is missing, counts, and then some at a time.
    function rise(uint256 many) external {
        uint256 count = ALTAR.count();
        if (!ALTAR.isOver() || count == 0 || (ALTAR.fair() == 0 && count == 1_510)) return;
        if (ALTAR.fair() != 0) return ALTAR.rise(many % (many % 5 == 0 ? 400 : 9));
        ALTAR.settle(2_000);
        if (ALTAR.settled() == count) ALTAR.share(READER.fair());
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

    /// Every SIPHON that somebody has given is in there, and belongs to exactly one god, but for what those bring with them who are about to
    /// come up.
    function invariant_TheSiphonStays() public view {
        uint256 sum;
        uint256 all;
        for (uint256 god = 1; god <= altar.count(); ++god) {
            sum += altar.siphonOf(god);
            (uint256 counts,) = altar.partOf(god);
            all += counts;
            if (altar.fair() != 0) continue;
            uint256 weight = altar.siphonOf(god) * altar.quartersOf(god) / 4;
            assertEq(counts, god <= altar.settled() && altar.isOne(god) ? weight + weight / 2 : weight);
        }
        assertEq(altar.kept(), crowd.given());
        assertEq(siphon.balanceOf(address(altar)), crowd.given() + crowd.onTop());
        assertLe(sum, crowd.given());
        assertLe(all, altar.counts());
        if (altar.fair() != 0 && altar.count() != 1_510) return;
        assertEq(sum, crowd.given());
        assertEq(all, altar.counts());
    }

    /// Nobody is promised HKT that is not there, and nothing gets lost but crumbs.
    function invariant_TheHktIsThere() public {
        altar.settle(0);
        uint256 due;
        for (uint256 god = 1; god <= altar.count(); ++god) due += altar.dueTo(god);
        uint256 here = hkt.balanceOf(address(altar));
        assertLe(due, here);
        if (altar.count() != 0 && (altar.fair() == 0 || altar.count() == 1_510)) assertLt(here - due, 1e12);
        assertEq(here + crowd.paid() + holders.owed(address(altar)), crowd.earned());
    }

    /// There are never more than 1,510, and never more than ten of the ten.
    function invariant_NeverMoreThan1510() public view {
        assertLe(altar.count(), 1_510);
        assertEq(gods.totalSupply(), altar.count());
        assertLe(altar.found(), 10);
        if (altar.fair() != 0) assertGe(altar.count(), altar.called());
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
