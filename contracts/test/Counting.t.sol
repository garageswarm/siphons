// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Collection} from "../src/parts/Collection.sol";
import {Species} from "../src/parts/Species.sol";
import {Bits} from "../src/parts/Bits.sol";
import {Water} from "../src/parts/Water.sol";
import {World} from "./World.sol";
import {MockValidator} from "./mocks/Mocks.sol";
import {Test} from "forge-std/Test.sol";

/// What the published table says about every number, and what the contract makes of it.
contract SpeciesTest is Test {
    function test_everyNumberHasTheSpeciesOfTheTable() public view {
        bytes memory table = vm.readFileBinary("table.bin");
        assertEq(table.length, 10_000);
        uint256 first = 1;
        for (uint256 id = 1; id <= 10_000; ++id) {
            uint256 want = uint8(table[id - 1]);
            if (id > 1 && uint8(table[id - 2]) != want) {
                assertEq(want, uint8(table[id - 2]) + 1, "one species after the other");
                first = id;
            }
            (uint256 species, uint256 from, uint256 to) = Species.at(id);
            assertEq(species, want);
            assertEq(from, first);
            assertTrue(to >= id && to - from < 256, "never more than one word apart");
            if (id == to && id < 10_000) assertEq(uint8(table[id]), want + 1);
        }
        (uint256 last,, uint256 end) = Species.at(10_000);
        assertEq(last, 150);
        assertEq(end, 10_000);
    }
}

contract BitsTest is Test {
    using Bits for Bits.Set;

    Bits.Set private _set;

    function testFuzz_count(uint256 x) public pure {
        uint256 n;
        for (uint256 i; i < 256; ++i) n += x >> i & 1;
        assertEq(Bits.count(x), n);
    }

    function test_countEdges() public pure {
        assertEq(Bits.count(0), 0);
        assertEq(Bits.count(type(uint256).max), 256);
        assertEq(Bits.count(1 << 255), 1);
    }

    function testFuzz_lowest(uint256 x, uint8 at) public pure {
        x = (x | 1) << at;
        assertEq(Bits.lowest(x), at);
    }

    function test_lowestEdges() public pure {
        assertEq(Bits.lowest(1), 0);
        assertEq(Bits.lowest(1 << 255), 255);
        assertEq(Bits.lowest(type(uint256).max), 0);
    }

    function testFuzz_hasNone(uint256 first, uint256 length, uint256 one) public {
        first = bound(first, 1, 9_800);
        uint256 last = first + bound(length, 0, 199);
        one = bound(one, first > 300 ? first - 300 : 1, last + 100);
        assertTrue(_set.hasNone(first, last));
        _set.add(one);
        assertEq(_set.hasNone(first, last), one < first || one > last);
        assertTrue(_set.has(one));
        _set.remove(one);
        assertTrue(_set.hasNone(first, last));
    }
}

/// The sea on its own.
contract Sea is Water {
    function take(uint256 number) external returns (uint256) { return _takeOut(number); }
    function back(uint256 id) external { _putBack(id); }
}

contract WaterTest is Test {
    Sea private _sea = new Sea();

    /// Everything comes up exactly once, down to the very last one.
    function test_allOfThemComeUpOnce() public {
        for (uint256 i; i < 10_000; ++i) {
            uint256 id = _sea.take(uint256(keccak256(abi.encode(i))));
            assertTrue(id != 0 && id <= 10_000);
            assertFalse(_sea.inTheWater(id));
        }
        assertEq(_sea.totalSupply(), 10_000);
        for (uint256 id = 1; id <= 10_000; ++id) assertFalse(_sea.inTheWater(id));
        assertFalse(_sea.inTheWater(0) || _sea.inTheWater(10_001));
        // the only one left is the one that comes up
        _sea.back(1);
        assertEq(_sea.take(7), 1);
        _sea.back(10_000);
        assertEq(_sea.take(8), 10_000);
        _sea.back(256);
        assertEq(_sea.take(9), 256);
    }

    /// Any of them is as likely as every other, also when most are gone: the rare ones are not harder to hit than their
    /// number says, and none is easier.
    function test_everyOneIsAsLikely() public {
        for (uint256 i; i < 9_500; ++i) _sea.take(uint256(keccak256(abi.encode(i))));
        uint256[] memory left = new uint256[](500);
        uint256 n;
        for (uint256 id = 1; id <= 10_000; ++id) if (_sea.inTheWater(id)) left[n++] = id;
        assertEq(n, 500);
        uint256[] memory hits = new uint256[](10_001);
        uint256 rounds = 50_000;
        for (uint256 i; i < rounds; ++i) {
            uint256 id = _sea.take(uint256(keccak256(abi.encode("x", i))));
            ++hits[id];
            _sea.back(id);
        }
        // chi squared over 500 of them, 100 hits expected each: 499 on average, 32 to either side
        uint256 sum;
        for (uint256 i; i < 500; ++i) {
            uint256 off = hits[left[i]] > 100 ? hits[left[i]] - 100 : 100 - hits[left[i]];
            sum += off * off;
        }
        emit log_named_uint("chi squared, 499 expected", sum / 100);
        assertLt(sum / 100, 499 + 32 * 4);
        assertGt(sum / 100, 499 - 32 * 4);
    }

    /// While everybody is in the water, the very first and the very last one come up like all the others, 10 times each here.
    function test_theFirstAndTheLastOneAsWell() public {
        uint256 first;
        uint256 last;
        for (uint256 i; i < 100_000; ++i) {
            uint256 id = _sea.take(i);
            _sea.back(id);
            if (id == 1) ++first;
            else if (id == 10_000) ++last;
        }
        assertApproxEqAbs(first, 10, 8);
        assertApproxEqAbs(last, 10, 8);
    }
}

contract CountingTest is World {
    function setUp() public override {
        super.setUp();
        start();
    }

    function _speciesByHand(address who) internal view returns (uint256 n) {
        uint256[] memory all = ids(who);
        uint256 seen;
        for (uint256 i; i < all.length; ++i) seen |= 1 << siphons.speciesOf(all[i]);
        n = Bits.count(seen);
        (uint256 said, uint256 which) = siphons.logOf(who);
        assertEq(said, n, "the log counts right");
        assertEq(which, seen, "and names the right ones");
    }

    /// The log changes by itself, with everything that can happen to a creature.
    function test_theLogKeepsUp() public {
        diver(alice, 60);
        uint256 before = _speciesByHand(alice);
        assertGt(before, 20);
        uint256[] memory all = ids(alice);
        for (uint256 i; i < 30; ++i) {
            vm.prank(alice);
            siphons.transferFrom(alice, i % 3 == 0 ? carol : bob, all[i]);
            _speciesByHand(alice);
        }
        _speciesByHand(bob);
        _speciesByHand(carol);
        uint256[] memory hers = ids(alice);
        vm.prank(alice);
        siphons.surface(hers, 0, alice, "");
        assertEq(_speciesByHand(alice), 0);
        assertEq(siphons.balanceOf(alice), 0);
    }

    function test_sendingToYourselfChangesNothing() public {
        diver(alice, 5);
        uint256 n = _speciesByHand(alice);
        uint256 id = ids(alice)[2];
        vm.prank(alice);
        siphons.transferFrom(alice, alice, id);
        assertEq(_speciesByHand(alice), n);
        assertEq(siphons.balanceOf(alice), 5);
        assertEq(siphons.pots()[0].shares, 5);
    }

    // ---- as an NFT

    function test_nft() public {
        diver(alice, 2);
        uint256 id = ids(alice)[0];
        assertEq(siphons.tokenURI(id), string.concat("ar://folder/", vm.toString(id)));
        assertEq(siphons.tokenURI(10_000), "ar://folder/10000");
        assertEq(siphons.contractURI(), "ar://folder/collection.json");
        assertEq(siphons.owner(), maker);
        vm.prank(siphons.OPENSEA());
        assertEq(siphons.owner(), address(0), "nobody rules over the list of marketplaces");
        assertEq(siphons.name(), "Siphons");
        bytes4[6] memory all = [bytes4(0x01ffc9a7), 0x80ac58cd, 0x5b5e139f, 0x2a55205a, 0xad0d7f6c, 0xa07d229a];
        for (uint256 i; i < 6; ++i) assertTrue(siphons.supportsInterface(all[i]));
        assertFalse(siphons.supportsInterface(0xffffffff));
        address[] memory who = siphons.ownersOf(id, id + 1);
        assertEq(who[0], alice);
        assertEq(who.length, 2);
    }

    function test_approvals() public {
        diver(alice, 2);
        uint256[] memory all = ids(alice);
        vm.prank(bob);
        vm.expectRevert(Collection.NotYours.selector);
        siphons.transferFrom(alice, bob, all[0]);
        vm.prank(bob);
        vm.expectRevert(Collection.NotYours.selector);
        siphons.approve(bob, all[0]);
        vm.prank(alice);
        siphons.approve(bob, all[0]);
        vm.prank(bob);
        vm.expectRevert(Collection.NotYours.selector);
        siphons.transferFrom(alice, bob, all[1]);
        vm.prank(bob);
        siphons.transferFrom(alice, carol, all[0]);
        assertEq(siphons.getApproved(all[0]), address(0), "an approval ends with the creature moving");
        vm.prank(alice);
        siphons.setApprovalForAll(bob, true);
        vm.prank(bob);
        siphons.transferFrom(alice, carol, all[1]);
        assertEq(siphons.balanceOf(carol), 2);
        vm.prank(bob);
        vm.expectRevert(Collection.NotYours.selector);
        siphons.transferFrom(alice, bob, all[1]); // no longer hers
        vm.prank(carol);
        vm.expectRevert(Collection.Nobody.selector);
        siphons.transferFrom(carol, address(0), all[1]);
    }

    /// An approval from before does not survive a creature that was thrown back and came up for somebody else.
    function test_oldApprovalsAreGone() public {
        diver(alice, 1);
        uint256 id = ids(alice)[0];
        vm.startPrank(alice);
        siphons.approve(bob, id);
        siphons.surface(only(id), 0, alice, "");
        vm.stopPrank();
        assertEq(siphons.getApproved(id), address(0));
    }

    function test_safely() public {
        diver(alice, 3);
        uint256[] memory all = ids(alice);
        Net net = new Net();
        vm.startPrank(alice);
        siphons.safeTransferFrom(alice, address(net), all[0], "hello");
        assertEq(net.said(), "hello");
        assertEq(siphons.ownerOf(all[0]), address(net));
        siphons.safeTransferFrom(alice, bob, all[1]);
        vm.expectRevert();
        siphons.safeTransferFrom(alice, address(hkt), all[2]);
        net.refuse();
        vm.expectRevert(Collection.CannotReceive.selector);
        siphons.safeTransferFrom(alice, address(net), all[2]);
        vm.stopPrank();
    }

    /// With the fee made mandatory only sales that OpenSea vouches for go through. Sending a creature yourself, throwing it
    /// back and diving never ask anybody.
    function test_theMarketFeeCanBeMandatory() public {
        diver(alice, 3);
        uint256[] memory all = ids(alice);
        address opensea = siphons.OPENSEA();
        vm.etch(opensea, address(new MockValidator()).code);
        vm.expectRevert(Collection.NotYours.selector);
        siphons.setTransferValidator(opensea);
        vm.startPrank(maker);
        vm.expectRevert(Collection.NotAnOption.selector);
        siphons.setTransferValidator(bob);
        siphons.setTransferValidator(opensea);
        vm.stopPrank();
        assertEq(siphons.getTransferValidator(), opensea);
        (bytes4 selector, bool isView) = siphons.getTransferValidationFunction();
        assertTrue(selector == 0xcaee23ea && isView);

        vm.prank(alice);
        siphons.setApprovalForAll(bob, true);
        vm.prank(bob);
        vm.expectRevert(MockValidator.Unauthorized.selector);
        siphons.transferFrom(alice, carol, all[0]);
        MockValidator(opensea).allow(all[0]);
        vm.prank(bob);
        siphons.transferFrom(alice, carol, all[0]);
        vm.startPrank(alice);
        siphons.transferFrom(alice, carol, all[1]);
        siphons.surface(only(all[2]), 0, alice, "");
        vm.stopPrank();
        diver(alice, 1);

        vm.prank(maker);
        siphons.setTransferValidator(address(0));
        uint256 id = ids(alice)[0];
        vm.prank(bob);
        siphons.transferFrom(alice, carol, id);
    }

    function test_royalty() public view {
        (address to, uint256 amount) = siphons.royaltyInfo(1, 1 ether);
        assertEq(to, address(booth));
        assertEq(amount, 0.05 ether);
    }
}

contract Net {
    string public said;
    bool private _refuses;

    function refuse() external { _refuses = true; }

    function onERC721Received(address, address, uint256, bytes calldata data) external returns (bytes4) {
        said = string(data);
        return _refuses ? bytes4(0) : this.onERC721Received.selector;
    }
}
