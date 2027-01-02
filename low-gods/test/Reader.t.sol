// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Reader} from "../src/Reader.sol";
import {Sea} from "./Stand.sol";

contract ReaderTest is Sea {
    Reader private reader;

    function setUp() public override {
        super.setUp();
        reader = new Reader(altar);
    }

    /// Takes what gods() gives back apart, as the page does.
    struct Entry {
        bytes32 seed;
        address owner;
        uint256 siphon;
        uint256 born;
        uint256 kinOf;
        uint256 one;
    }

    function entry(bytes memory list, uint256 i) private pure returns (Entry memory e) {
        (bytes32 seed, uint256 rest) = (0, 0);
        assembly {
            let at := add(add(list, 32), mul(i, 64))
            seed := mload(at)
            rest := mload(add(at, 32))
        }
        return Entry(seed, address(uint160(rest >> 96)), uint40(rest >> 56), uint32(rest >> 24), uint16(rest >> 8), uint8(rest));
    }

    function _asItIs(bytes memory all, uint256 i, uint256 god) private view {
        Entry memory e = entry(all, i);
        assertEq(e.seed, altar.seedOf(god));
        assertEq(e.owner, gods.ownerOf(god));
        assertEq(e.siphon, altar.siphonOf(god) / 1e12);
        assertEq(e.born, altar.bornAt(god));
        assertEq(e.kinOf, altar.kinOf(god));
        assertEq(e.one, altar.isOne(god) ? altar.waterOf(god) + 1 : 0);
    }

    function test_BeforeTheFirstOne() public view {
        Reader.Now memory n = reader.look();
        assertEq(n.opens, opens);
        assertEq(n.last, 0.755e18);
        assertEq(n.lastAt, opens);
        assertEq(n.count, 0);
        assertEq(reader.gods(1, 10).length, 0);
        (uint256[] memory mine,,) = reader.ownedBy(alice);
        assertEq(mine.length, 0);
    }

    function test_ThePriceCanBeWorkedOutFromTheLastOne() public {
        open();
        call(alice, 3);
        pass(500);
        Reader.Now memory n = reader.look();
        assertEq(n.last - n.last * (n.time - n.lastAt) / (2 * altar.HALF()), altar.price());
        assertEq(n.number - altar.bornIn(1), 500);
    }

    function test_EveryGodIsInThereAsItIs() public {
        open();
        call(alice, 40);
        pass(5);
        call(bob, 7);
        pass(5);
        call(carol, 2); // nobody can know these two yet
        vm.prank(alice);
        gods.transferFrom(alice, bob, 5);
        bytes memory all = reader.gods(1, 1000);
        assertEq(all.length, 49 * 64);
        for (uint256 i; i < 49; ++i) _asItIs(all, i, i + 1);
        assertEq(entry(all, 48).seed, 0);
        bytes memory some = reader.gods(41, 3);
        _asItIs(some, 2, 43);
        assertEq(some.length, 192);
    }

    /// The ten are marked, whether that is written down already or not.
    function test_TheTenAreMarked() public {
        open();
        uint256 marked;
        siphon.mint(bob, 1e30);
        for (uint256 i; i < 15; ++i) {
            call(bob, 100);
            pass(2 hours);
        }
        bytes memory all = reader.gods(1, 1500);
        for (uint256 i; i < 1500; ++i) {
            if (entry(all, i).one != 0) ++marked;
            assertEq(entry(all, i).one != 0, altar.isOne(i + 1));
        }
        assertGt(marked, 7);
    }

    /// What it says somebody has earned is what they get if somebody pays it right then.
    function test_WhatOneHasEarnedIsWhatOneGets(uint96 first, uint96 second) public {
        open();
        call(alice, 30);
        call(bob, 200);
        pass(10);
        holders.add(address(altar), first);
        altar.settle(300);
        call(carol, 20);
        pass(10);
        holders.add(address(altar), second);
        for (uint256 i; i < 3; ++i) {
            address who = [alice, bob, carol][i];
            (uint256[] memory mine, uint256[] memory due,) = reader.ownedBy(who);
            assertEq(mine.length, gods.balanceOf(who));
            uint256 sum;
            for (uint256 k; k < mine.length; ++k) {
                assertEq(gods.ownerOf(mine[k]), who);
                sum += due[k];
            }
            uint256 snapshot = vm.snapshotState();
            assertApproxEqAbs(altar.pay(mine), sum, 1e6); // a millionth of a millionth of an HKT, from rounding
            vm.revertToState(snapshot);
        }
    }

    /// HKT from a resale is on its way to everybody as soon as it is there, before anybody has shared it out.
    function test_WhatComesFromSomewhereElseIsOnItsWayToo() public {
        open();
        call(alice, 2);
        hkt.mint(address(altar), 90e18);
        holders.add(address(altar), 10e18);
        assertEq(reader.waiting(), 100e18);
        (uint256[] memory mine, uint256[] memory due,) = reader.ownedBy(alice);
        assertApproxEqAbs(due[0] + due[1], 100e18, 10);
        assertApproxEqAbs(altar.pay(mine), 100e18, 10);
        assertEq(reader.waiting(), 0);
    }

    function test_AllOfThemFitIntoOneQuestionEach() public {
        open();
        siphon.mint(bob, 1e30);
        siphon.mint(carol, 1e30);
        for (uint256 i; i < 15; ++i) {
            pass(2 hours);
            call(i % 2 == 0 ? bob : carol, 100);
        }
        pass(5);
        uint256 before = gasleft();
        reader.gods(1, 500);
        assertLt(before - gasleft(), 12_000_000);
        before = gasleft();
        reader.ownedBy(bob);
        assertLt(before - gasleft(), 40_000_000);
    }
}
