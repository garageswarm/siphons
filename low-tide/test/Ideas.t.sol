// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Idea} from "../src/parts/Idea.sol";
import {Ideas} from "../src/parts/Ideas.sol";
import {Sea} from "./Sea.sol";

contract IdeasTest is Sea {
    function test_PostingOneBurnsALittle() public {
        Idea memory it = idea(9, address(stockA));
        bytes32 id = body.idOf(it);
        vm.expectRevert(); // nobody posts without it
        vm.prank(artist);
        body.post(it);
        coins(artist, 1e18);
        uint256 before = coin.totalSupply();
        vm.expectEmit(address(body));
        emit Ideas.Posted(id, artist, 9, it);
        vm.prank(artist);
        body.post(it);
        assertTrue(body.isPosted(id));
        assertEq(body.on(id), 0, "that is not on the idea");
        assertEq(coin.balanceOf(artist), 0.849e18);
        assertEq(before - coin.totalSupply(), 0.151e18, "it is burned");
        assertEq(coin.balanceOf(address(body)), 0);
        vm.prank(artist);
        body.put(it, 0.5e18);
        assertEq(coin.balanceOf(artist), 0.349e18, "once is enough");
    }

    /// Whoever puts SIPHON on an idea of their own that nobody knows yet posts it by that, and pays for that as well.
    function test_PuttingSiphonOnANewOnePostsIt() public {
        coins(artist, 1e18);
        uint256 before = coin.totalSupply();
        Idea memory it = idea(9, address(stockA));
        vm.prank(artist);
        bytes32 id = body.put(it, 0.8e18);
        assertEq(body.on(id), 0.8e18);
        assertEq(coin.balanceOf(artist), 0.049e18);
        assertEq(before - coin.totalSupply(), 0.151e18);
    }

    /// Whose idea it is has to show it first, so nobody can lend it somebody else's name.
    function test_NobodyCanUseSomebodyElsesName() public {
        Idea memory it = idea(9, address(stockA));
        coins(bob, 50.151e18);
        vm.deal(bob, 1 ether);
        vm.startPrank(bob);
        vm.expectRevert(Ideas.NotYours.selector);
        body.post(it);
        vm.expectRevert(Ideas.NotYours.selector);
        body.put(it, 1e18);
        vm.expectRevert(Ideas.NotYours.selector);
        body.surface{value: 0.0005 ether}(it, 50e18);
        it.author = bob;
        body.surface{value: 0.0005 ether}(it, 50e18); // showing it, paying for it and bringing it up in one go
        vm.stopPrank();
        assertTrue(body.isPosted(_ideaOf(9)));
    }

    function test_SiphonOnAnIdeaCanBeTakenBack() public {
        Idea memory it = idea(9, address(stockA));
        bytes32 id = put(alice, it, 5e18);
        put(bob, it, 3e18);
        assertEq(body.on(id), 8e18);
        assertEq(body.onBy(id, alice), 5e18);
        assertEq(coin.balanceOf(address(body)), 8e18);
        vm.prank(alice);
        body.takeBack(id, 2e18);
        assertEq(coin.balanceOf(alice), 2e18);
        vm.prank(alice);
        body.takeBack(id, type(uint256).max);
        assertEq(coin.balanceOf(alice), 5e18, "asking for more gives everything");
        assertEq(body.on(id), 3e18);
        vm.prank(carol);
        body.takeBack(id, 1e18);
        assertEq(coin.balanceOf(carol), 0, "nobody gets what is not theirs");
        assertEq(body.on(id), 3e18);
    }

    function test_NoMoreThanIsMissingIsTaken() public {
        up(carol, idea(3, address(stockB)));
        later(63 hours); // 56.25 now
        Idea memory it = idea(9, address(stockA));
        bytes32 id = put(alice, it, 60e18);
        assertEq(body.on(id), 56.25e18);
        assertEq(coin.balanceOf(alice), 3.75e18);
        later(1 days);
        coins(bob, 1e18);
        vm.expectRevert(Ideas.Full.selector);
        vm.prank(bob);
        body.put(it, 1e18);
        assertEq(body.on(id), 56.25e18, "it has enough already");
        assertEq(coin.balanceOf(bob), 1e18);
    }

    function test_EverythingAboutAnIdeaMakesItAnotherOne() public view {
        Idea memory a = idea(9, address(stockA));
        bytes32 first = body.idOf(a);
        a.species = 10;
        bytes32 second = body.idOf(a);
        a.species = 9;
        a.subject = address(stockB);
        bytes32 third = body.idOf(a);
        a.subject = address(stockA);
        a.author = address(1);
        bytes32 fourth = body.idOf(a);
        a.author = artist;
        a.card = "ar://other";
        bytes32 fifth = body.idOf(a);
        assertTrue(first != second && first != third && first != fourth && first != fifth);
    }

    function test_SomeAreNoIdeas() public {
        Idea memory it = idea(151, address(stockA));
        _refused(it);
        it = idea(0, address(stockA));
        it.author = address(0);
        _refused(it);
        it = idea(0, address(stockA));
        it.name = "";
        _refused(it);
        it.name = "a name that goes on for much too long";
        _refused(it);
        it = idea(0, address(stockA));
        it.symbol = "THIRTEENCHARS";
        _refused(it);
        it = idea(0, address(stockA));
        it.card = "";
        _refused(it);
        it.card = string(new bytes(257));
        _refused(it);
    }

    /// Whoever wants to put SIPHON on an idea whose species has got a coin by now is told, and the others get theirs back.
    function test_ASpeciesHasOneCoinAtMost() public {
        Idea memory it = idea(9, address(stockA));
        Idea memory other = idea(9, address(stockA));
        other.name = "Sea Cow";
        bytes32 id = put(bob, other, 4e18);
        up(alice, it);
        vm.expectRevert(Ideas.HasOne.selector);
        body.idOf(other);
        coins(carol, 1e18);
        vm.expectRevert(Ideas.HasOne.selector);
        vm.prank(carol);
        body.put(other, 1e18);
        vm.prank(bob);
        body.takeBack(id, 4e18);
        assertEq(coin.balanceOf(bob), 4e18);
    }

    /// There can be any number of coins for a stock. An idea does not lose anything when another one for the same stock comes up.
    function test_AStockCanHaveManyCoins() public {
        Idea memory next = idea(10, address(stockA));
        bytes32 id = put(bob, next, 1e18);
        address[] memory made = new address[](5);
        for (uint256 i; i < 5; ++i) {
            made[i] = up(alice, i == 1 ? next : idea(11 + i, address(stockA)));
            for (uint256 j; j < i; ++j) assertTrue(made[i] != made[j]);
            assertEq(body.countOf(0), i + 1);
            (,,, address pair,) = kind(i == 1 ? 10 : 11 + i);
            assertEq(pair, address(stockA));
        }
        assertTrue(body.isUp(id), "bob's is one of them");
    }

    /// Each of the 151 has a coin, all of them for the same stock. After that it is over, and whoever has SIPHON on an idea that has
    /// lost its species takes it back.
    function test_WhenAll151AreUpItIsOver() public {
        Idea memory late = idea(40, address(stockB));
        late.name = "Late";
        bytes32 id = put(bob, late, 0.5e18);
        for (uint256 i; i < 151; ++i) {
            up(alice, idea(i, address(stockA)));
            later(3 days);
        }
        assertEq(body.countOf(0), 151);
        for (uint256 i; i < 151; ++i) {
            vm.expectRevert(Ideas.HasOne.selector);
            body.idOf(idea(i, address(stockB)));
        }
        vm.expectRevert(Ideas.NoIdea.selector);
        body.idOf(idea(151, address(stockA)));
        vm.prank(bob);
        body.takeBack(id, type(uint256).max);
        assertEq(coin.balanceOf(bob), 0.5e18);
    }

    /// Whoever was on an idea that has no way up any more goes on with another one, in one step.
    function test_SiphonMovesFromOneIdeaToAnother() public {
        Idea memory lost = idea(10, address(stockA));
        bytes32 from = put(bob, lost, 1e18);
        put(alice, lost, 0.5e18);
        up(carol, idea(9, address(stockA)));
        Idea memory next = idea(11, address(stockB));
        post(next);
        bytes32 to = body.idOf(next);
        uint256 all = coin.balanceOf(address(body));
        vm.expectEmit(address(body));
        emit Ideas.Put(to, bob, 0.4e18, 0.4e18);
        vm.expectEmit(address(body));
        emit Ideas.TakenBack(from, bob, 0.4e18, 1.1e18);
        vm.prank(bob);
        assertEq(body.move(from, next, 0.4e18), to);
        vm.prank(bob);
        body.move(from, next, type(uint256).max);
        assertEq(body.onBy(to, bob), 1e18, "more than there is is not moved");
        assertEq(body.onBy(from, bob), 0);
        assertEq(body.on(from), 0.5e18);
        assertEq(body.on(to), 1e18);
        assertEq(coin.balanceOf(address(body)), all, "it stays where it is");
        assertEq(coin.balanceOf(bob), 0);
        vm.prank(carol);
        body.move(from, next, 1e18);
        assertEq(body.on(from), 0.5e18, "nobody moves what is not theirs");
    }

    function test_NoMoreMovesThanIsMissing() public {
        up(carol, idea(9, address(stockA)));
        later(61 hours);
        uint256 level = body.level(0); // about 58
        Idea memory it = idea(10, address(stockB));
        bytes32 from = put(alice, it, 8e18);
        Idea memory next = idea(11, address(stockC));
        bytes32 to = put(bob, next, level - 5e18);
        vm.startPrank(alice);
        body.move(from, next, 8e18);
        assertEq(body.on(to), level);
        assertEq(body.onBy(from, alice), 3e18, "the rest stays where it was");
        vm.deal(alice, 1 ether);
        body.surface{value: 0.0005 ether}(next, 0);
        body.move(to, it, 1e18); // that is burned
        assertEq(body.on(from), 3e18);
        vm.expectRevert(Ideas.HasOne.selector);
        body.move(from, next, 1e18); // and that one takes no more
        body.move(from, it, 3e18); // from itself to itself changes nothing
        assertEq(body.on(from), 3e18);
        assertEq(body.onBy(from, alice), 3e18);
        body.takeBack(from, 3e18);
        vm.stopPrank();
        assertEq(coin.balanceOf(alice), 3e18);
    }

    function test_WhatIsBurnedCannotBeTakenBack() public {
        Idea memory it = idea(9, address(stockA));
        bytes32 id = body.idOf(it);
        up(alice, it);
        assertEq(body.kept(id), 0);
        assertEq(body.freeOf(id, alice), 0);
        vm.prank(alice);
        body.takeBack(id, type(uint256).max);
        assertEq(coin.balanceOf(alice), 0);
        assertEq(body.onBy(id, alice), 50e18, "it stays known who had how much on it");
    }

    function _ideaOf(uint256 species) private view returns (bytes32 id) {
        (,,,, id) = kind(species);
    }

    function _refused(Idea memory it) private {
        vm.expectRevert(Ideas.NoIdea.selector);
        body.idOf(it);
    }
}
