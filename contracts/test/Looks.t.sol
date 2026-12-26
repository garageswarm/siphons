// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Looks} from "../src/Looks.sol";
import {Siphons} from "../src/Siphons.sol";
import {IEntropy} from "../src/interfaces/Pyth.sol";
import {Collection} from "../src/parts/Collection.sol";
import {World} from "./World.sol";

/// The code that draws, and the one number that Pyth draws for it.
contract LooksTest is World {
    function fresh(address[] memory pieces) internal returns (Looks) {
        return new Looks{value: 15e12}(IEntropy(address(entropy)), address(entropy), pieces);
    }

    /// Puts data into a contract the way the desk does, by the same few bytes.
    function piece(bytes memory data) internal returns (address at) {
        bytes memory maker_ = abi.encodePacked(hex"61", uint16(data.length + 1), hex"80600a3d393df300", data);
        assembly {
            at := create(0, add(maker_, 32), mload(maker_))
        }
    }

    function test_oneNumberAndNoOther() public {
        Looks one_ = fresh(one(address(hkt)));
        uint64 draw = entropy.last();
        assertEq(one_.DRAW(), draw);
        assertEq(one_.seed(), 0);
        vm.expectRevert(Looks.NotPyth.selector);
        one_._entropyCallback(draw, address(entropy), "mine");
        assertTrue(entropy.reveal(draw, "a number"));
        assertEq(one_.seed(), "a number");
        vm.startPrank(address(entropy));
        vm.expectRevert(Looks.NotPyth.selector);
        one_._entropyCallback(draw, address(entropy), "another");
        vm.stopPrank();
        assertEq(one_.seed(), "a number");
    }

    function test_onlyItsOwnDraw() public {
        Looks one_ = fresh(one(address(hkt)));
        uint64 draw = one_.DRAW();
        vm.startPrank(address(entropy));
        vm.expectRevert(Looks.NotPyth.selector);
        one_._entropyCallback(draw + 1, address(entropy), "a number");
        vm.expectRevert(Looks.NotPyth.selector);
        one_._entropyCallback(draw, alice, "a number");
        one_._entropyCallback(draw, address(entropy), "a number");
        vm.stopPrank();
        assertEq(one_.seed(), "a number");
    }

    function test_theCodeComesFirst() public {
        vm.expectRevert(Looks.NoCode.selector);
        fresh(one(makeAddr("nothing there")));
    }

    function test_noCreaturesBeforeTheDeal() public {
        Looks waiting = fresh(one(address(hkt)));
        vm.expectRevert(Collection.NotDealt.selector);
        new Siphons(ink(), "", "", "", waiting, LIST);
    }

    function test_theCreaturesKnowTheirLooks() public view {
        assertEq(address(siphons.LOOKS()), address(looks));
        assertEq(siphons.LIST(), LIST);
        assertEq(looks.seed(), "a number");
    }

    function test_theCodeComesBackAsItWas() public {
        bytes memory whole = new bytes(24_575 * 2 + 1234);
        for (uint256 i; i < whole.length; ++i) whole[i] = bytes1(uint8(uint256(keccak256(abi.encode(i / 32))) >> (i % 32) * 8));
        address[] memory pieces = new address[](3);
        for (uint256 k; k < 3; ++k) {
            bytes memory part = new bytes(k < 2 ? 24_575 : 1234);
            for (uint256 i; i < part.length; ++i) part[i] = whole[k * 24_575 + i];
            pieces[k] = piece(part);
            assertEq(pieces[k].code.length, part.length + 1);
        }
        Looks one_ = fresh(pieces);
        assertEq(keccak256(one_.code()), keccak256(whole));
    }

    /// Against Foundry's own way to write base64, for every kind of ending.
    function test_thePage() public {
        for (uint256 length = 30; length < 36; ++length) {
            bytes memory part = new bytes(length);
            for (uint256 i; i < length; ++i) part[i] = bytes1(uint8(255 - i * 7));
            Looks one_ = fresh(one(piece(part)));
            vm.expectRevert(Looks.NotDealt.selector);
            one_.page(1);
            entropy.reveal(entropy.last(), bytes32(uint256(0xabc)));
            string memory page = one_.page(7777);
            assertTrue(contains(page, string.concat("atob('", vm.toBase64(part), "')")), page);
            assertTrue(contains(page, string.concat("Siphons.page('", vm.toString(bytes32(uint256(0xabc))), "',0x1e61)")), page);
            vm.expectRevert(Looks.Nobody.selector);
            one_.page(0);
            vm.expectRevert(Looks.Nobody.selector);
            one_.page(10_001);
        }
    }

    function contains(string memory text, string memory part) private pure returns (bool) {
        return vm.contains(text, part);
    }
}
