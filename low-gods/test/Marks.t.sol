// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {IERC721Errors} from "@openzeppelin/contracts/interfaces/draft-IERC6093.sol";
import {ILooks} from "../src/Interfaces.sol";
import {LowGods} from "../src/LowGods.sol";
import {Sea, StandMarks} from "./Stand.sol";

/// What gods go through later may leave marks on them. There is a place for that, and it is as small as it can be: it is named once, it
/// draws only the gods whose holders want it to, and nothing it does can leave a god without a page.
contract MarksTest is Sea {
    StandMarks private marks;

    event MetadataUpdate(uint256 god);
    event BatchMetadataUpdate(uint256 from, uint256 to);
    event MarksNamed(ILooks marks);

    function setUp() public override {
        super.setUp();
        marks = new StandMarks(gods);
        open();
        call(alice, 2);
        call(bob, 1);
    }

    function _name() private {
        vm.prank(mat);
        gods.nameMarks(ILooks(address(marks)));
    }

    /// Only the owner names it, only once, and only something that is there. Locking the drawing has nothing to do with it.
    function test_ThePlaceForMarksIsNamedOnce() public {
        assertEq(address(gods.marks()), address(0));
        vm.expectRevert();
        vm.prank(alice);
        gods.nameMarks(ILooks(address(marks)));
        vm.startPrank(mat);
        vm.expectRevert();
        gods.nameMarks(ILooks(makeAddr("nothing there")));
        gods.lockLooks();
        vm.expectEmit();
        emit MarksNamed(ILooks(address(marks)));
        gods.nameMarks(ILooks(address(marks)));
        StandMarks other = new StandMarks(gods);
        vm.expectRevert(LowGods.NamedAlready.selector);
        gods.nameMarks(ILooks(address(other)));
        vm.stopPrank();
        assertEq(address(gods.marks()), address(marks));
    }

    /// Naming it changes nothing for anybody. Every god is drawn as before until its own holder says otherwise.
    function test_NamingItChangesNoGod() public {
        string memory before = gods.tokenURI(1);
        _name();
        for (uint256 god = 1; god <= 3; ++god) {
            assertFalse(gods.marked(god));
            assertEq(gods.tokenURI(god), before);
        }
    }

    /// Before there is such a place nobody can show marks, and nothing is in the way of taking them off.
    function test_NoMarksBeforeThereIsAPlace() public {
        vm.expectRevert(LowGods.NoMarksYet.selector);
        vm.prank(alice);
        gods.mark(1, true);
        vm.prank(alice);
        gods.mark(1, false);
    }

    /// Whoever holds a god shows its marks and takes them off again. Nobody else can: not a stranger, not the owner of the collection,
    /// and not the place for marks on its own.
    function test_OnlyItsHolderShowsItsMarks() public {
        _name();
        address[3] memory others = [bob, mat, address(marks)];
        for (uint256 i; i < 3; ++i) {
            vm.expectRevert(abi.encodeWithSelector(IERC721Errors.ERC721InsufficientApproval.selector, others[i], 1));
            vm.prank(others[i]);
            gods.mark(1, true);
        }
        vm.expectRevert(abi.encodeWithSelector(IERC721Errors.ERC721InsufficientApproval.selector, address(marks), 1));
        marks.fight(1);
        vm.expectRevert(abi.encodeWithSelector(IERC721Errors.ERC721NonexistentToken.selector, 9));
        vm.prank(alice);
        gods.mark(9, true);

        vm.expectEmit();
        emit MetadataUpdate(1);
        vm.prank(alice);
        gods.mark(1, true);
        assertTrue(gods.marked(1));
        assertEq(gods.tokenURI(1), "a god with a scar, number 1");
        assertEq(gods.tokenURI(2), "a god");
        assertEq(gods.tokenURI(3), "a god");

        vm.expectRevert(abi.encodeWithSelector(IERC721Errors.ERC721InsufficientApproval.selector, bob, 1));
        vm.prank(bob);
        gods.mark(1, false);
        vm.expectEmit();
        emit MetadataUpdate(1);
        vm.prank(alice);
        gods.mark(1, false);
        assertEq(gods.tokenURI(1), "a god");
    }

    /// A holder can let the place for marks do it for them, the way one lets a marketplace move a god, or hand the god over for a fight.
    function test_ItsHolderCanLetThePlaceForMarksDoIt() public {
        _name();
        vm.prank(alice);
        gods.approve(address(marks), 1);
        vm.expectEmit();
        emit MetadataUpdate(1);
        vm.expectEmit();
        emit BatchMetadataUpdate(1, 1);
        marks.fight(1);
        assertEq(gods.tokenURI(1), "a god with a scar, number 1");
        vm.expectRevert(abi.encodeWithSelector(IERC721Errors.ERC721InsufficientApproval.selector, address(marks), 2));
        marks.fight(2);

        vm.prank(bob);
        gods.transferFrom(bob, address(marks), 3);
        marks.fight(3);
        assertTrue(gods.marked(3));
    }

    /// The marks go with the god when it is sold, and whoever holds it then can take them off. The one before can not put them back.
    function test_TheNextHolderDecidesAgain() public {
        _name();
        vm.startPrank(alice);
        gods.mark(1, true);
        gods.transferFrom(alice, carol, 1);
        vm.expectRevert(abi.encodeWithSelector(IERC721Errors.ERC721InsufficientApproval.selector, alice, 1));
        gods.mark(1, false);
        vm.stopPrank();
        assertEq(gods.tokenURI(1), "a god with a scar, number 1");
        vm.prank(carol);
        gods.mark(1, false);
        assertEq(gods.tokenURI(1), "a god");
        vm.expectRevert(abi.encodeWithSelector(IERC721Errors.ERC721InsufficientApproval.selector, address(marks), 1));
        marks.fight(1);
    }

    /// Whatever the place for marks does, a god has a page: if it fails, says nothing, or says something that is no text, the god is
    /// drawn as it came up. And it can never do anything but draw: not make a god, not take one.
    function test_WhateverItDoesAGodHasAPage() public {
        _name();
        vm.prank(alice);
        gods.mark(1, true);
        for (uint256 way = 1; way < 6; ++way) {
            marks.breakDown(StandMarks.Way(way));
            assertEq(gods.tokenURI(1), "a god");
            assertEq(gods.tokenURI(2), "a god");
        }
        marks.breakDown(StandMarks.Way.FINE);
        assertEq(gods.tokenURI(1), "a god with a scar, number 1");

        vm.expectRevert(LowGods.OnlyTheAltar.selector);
        vm.prank(address(marks));
        gods.give(address(marks), 7);
        vm.expectRevert();
        vm.prank(address(marks));
        gods.transferFrom(alice, address(marks), 1);
        vm.expectRevert();
        vm.prank(address(marks));
        gods.setLooks(ILooks(address(marks)));
        assertEq(gods.ownerOf(1), alice);
    }

    /// The place for marks may say that pictures have changed, like the altar and the place for bonds, and nobody else may.
    function test_ItMaySayThatPicturesHaveChanged() public {
        vm.expectRevert(LowGods.OnlyTheAltar.selector);
        vm.prank(address(marks));
        gods.show(1, 3);
        _name();
        vm.expectEmit();
        emit BatchMetadataUpdate(1, 3);
        vm.prank(address(marks));
        gods.show(1, 3);
    }
}
