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
    function entry(bytes memory list, uint256 i) private pure returns (bytes32 seed, address owner, uint256 siphon, uint256 born, bool isOne) {
        uint256 rest;
        assembly {
            let at := add(add(list, 32), mul(i, 60))
            seed := mload(at)
            rest := shr(32, mload(add(at, 32)))
        }
        return (seed, address(uint160(rest >> 64)), uint32(rest >> 32) & 0x7fffffff, uint32(rest), rest >> 63 & 1 == 1);
    }

    function test_BeforeTheFirstOne() public view {
        Reader.Now memory n = reader.look();
        assertEq(n.opens, opens);
        assertEq(n.last, 1.51e18);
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
        assertEq(n.last - n.last * (n.time - n.lastAt) / (2 * 1 hours), altar.price());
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
        assertEq(all.length, 49 * 60);
        for (uint256 i; i < 49; ++i) {
            (bytes32 seed, address owner, uint256 siphon, uint256 born, bool isOne) = entry(all, i);
            assertEq(seed, altar.seedOf(i + 1));
            assertEq(owner, gods.ownerOf(i + 1));
            assertEq(siphon, altar.siphonOf(i + 1) / 1e15);
            assertEq(born, altar.bornAt(i + 1));
            assertEq(isOne, altar.isOne(i + 1));
        }
        (bytes32 unknown,,,,) = entry(all, 48);
        assertEq(unknown, 0);
        bytes memory some = reader.gods(41, 3);
        (bytes32 a,,,,) = entry(some, 2);
        assertEq(a, altar.seedOf(43));
        assertEq(some.length, 180);
    }

    /// The ten are marked, whether that is written down already or not.
    function test_TheTenAreMarked() public {
        open();
        uint256 marked;
        for (uint256 i; i < 15; ++i) {
            call(bob, 100);
            pass(2 hours);
        }
        bytes memory all = reader.gods(1, 1500);
        for (uint256 i; i < 1500; ++i) {
            (,,,, bool isOne) = entry(all, i);
            if (isOne) ++marked;
            assertEq(isOne, altar.isOne(i + 1));
        }
        assertGt(marked, 2);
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

    function test_AllOfThemFitIntoOneQuestionEach() public {
        open();
        for (uint256 i; i < 15; ++i) {
            pass(2 hours); // or the price would run away
            call(i % 2 == 0 ? bob : carol, 100);
        }
        pass(5);
        uint256 before = gasleft();
        reader.gods(1, 500);
        assertLt(before - gasleft(), 8_000_000);
        before = gasleft();
        reader.ownedBy(bob);
        assertLt(before - gasleft(), 40_000_000);
    }
}
