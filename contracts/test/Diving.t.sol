// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Siphons} from "../src/Siphons.sol";
import {Collection} from "../src/parts/Collection.sol";
import {Draws} from "../src/parts/Draws.sol";
import {Once} from "../src/parts/Once.sol";
import {ICoin} from "../src/interfaces/Hookit.sol";
import {World} from "./World.sol";
import {MockEntropy, MockToken} from "./mocks/Mocks.sol";

contract DivingTest is World {
    function setUp() public override {
        super.setUp();
        start();
    }

    function test_oneCoinIsOneCreature() public {
        dive(alice, 3);
        assertEq(coin.balanceOf(alice), 0);
        assertEq(siphons.balanceOf(alice), 0, "nothing until Pyth has answered");
        assertEq(siphons.risingOf(alice), 3);
        answer();
        assertEq(siphons.balanceOf(alice), 3);
        assertEq(siphons.risingOf(alice), 0);
        assertEq(siphons.totalSupply(), 3);
        uint256[] memory all = ids(alice);
        for (uint256 i; i < 3; ++i) {
            assertEq(siphons.ownerOf(all[i]), alice);
            assertFalse(siphons.inTheWater(all[i]));
        }
        assertCovered(one(alice));
    }

    function test_changeStaysYours() public {
        give(alice, 5.3e18);
        uint256 cost = siphons.fee(3);
        vm.prank(alice);
        siphons.dive{value: cost}(5.3e18, 3, alice);
        assertEq(siphons.changeOf(alice), 2.3e18);
        answer();
        vm.prank(alice);
        siphons.surface(new uint256[](0), type(uint256).max, alice, "");
        assertEq(coin.balanceOf(alice), 2.3e18);
        assertCovered(one(alice));
    }

    function test_onlyCoinsAsChangeWithoutADive() public {
        give(alice, 0.4e18);
        uint64 last = entropy.last();
        vm.prank(alice);
        siphons.dive(0.4e18, 0, bob);
        assertEq(siphons.changeOf(bob), 0.4e18);
        assertEq(entropy.last(), last);
    }

    /// Parts of coins add up, and as soon as they make a whole one it can come up.
    function test_changeHelpsToMakeAWholeOne() public {
        give(alice, 1.5e18);
        vm.startPrank(alice);
        siphons.dive(0.7e18, 0, alice);
        uint256 cost = siphons.fee(1);
        siphons.dive{value: cost}(0.4e18, 1, alice);
        vm.stopPrank();
        assertEq(siphons.changeOf(alice), 0.1e18);
        assertEq(siphons.risingOf(alice), 1);
        assertCovered(one(alice));
    }

    function test_nobodyDivesWithCoinsTheyDoNotHave() public {
        give(alice, 10e18);
        vm.startPrank(alice);
        siphons.dive(5e18, 0, alice); // five as change
        uint256 cost = siphons.fee(10);
        vm.expectRevert(Siphons.NotEnough.selector);
        siphons.dive{value: cost}(4.9e18, 10, alice);
        vm.stopPrank();
    }

    /// Whoever dives for somebody else pays for it and leaves their change alone.
    function test_nobodySpendsTheChangeOfSomebodyElse() public {
        give(alice, 5.5e18);
        vm.prank(alice);
        siphons.dive(5.5e18, 0, alice);
        give(bob, 2e18);
        uint256 cost = siphons.fee(1);
        vm.startPrank(bob);
        vm.expectRevert(Siphons.NotEnough.selector);
        siphons.dive{value: cost}(0, 1, alice);
        vm.expectRevert(Siphons.NotEnough.selector);
        siphons.dive{value: cost}(0.9e18, 1, alice);
        siphons.dive{value: cost}(1.2e18, 1, alice);
        vm.stopPrank();
        assertEq(siphons.changeOf(alice), 5.7e18);
        assertEq(siphons.risingOf(alice), 1);
        assertCovered(one(alice));
    }

    function test_pythIsPaidExactlyAndTheRestComesBack() public {
        give(alice, 100e18);
        uint256 cost = siphons.fee(83); // ten times 8, and 3
        assertEq(cost, 10 * uint256(entropy.getFeeV2(address(0), 750_000 + 8 * 250_000)) + entropy.getFeeV2(address(0), 750_000 + 3 * 250_000));
        (uint256 before, uint256 paid, uint64 last) = (alice.balance, address(entropy).balance, entropy.last());
        vm.prank(alice);
        siphons.dive{value: 0.5 ether}(83e18, 83, alice);
        assertEq(before - alice.balance, cost);
        assertEq(address(entropy).balance - paid, cost);
        assertEq(address(siphons).balance, 0);
        assertEq(entropy.last(), last + 11);
        answer();
        assertEq(siphons.balanceOf(alice), 83);
    }

    function test_tooLittleForPyth() public {
        give(alice, 1e18);
        uint256 cost = siphons.fee(1);
        vm.prank(alice);
        vm.expectRevert(abi.encodeWithSelector(Draws.FeeTooLow.selector, cost));
        siphons.dive{value: cost - 1}(1e18, 1, alice);
    }

    function test_onlyPythAnswers() public {
        uint64 draw = dive(alice, 1);
        vm.expectRevert(Draws.NotPyth.selector);
        siphons._entropyCallback(draw, address(entropy), bytes32(uint256(1)));
        vm.prank(address(entropy));
        vm.expectRevert(Draws.NotPyth.selector);
        siphons._entropyCallback(draw, address(1), bytes32(uint256(1)));
    }

    function test_anAnswerCountsOnce() public {
        uint64 draw = dive(alice, 2);
        answer();
        vm.prank(address(entropy));
        siphons._entropyCallback(draw, address(entropy), luck());
        assertEq(siphons.balanceOf(alice), 2);
        assertEq(siphons.totalSupply(), 2);
    }

    /// The order in which answers come makes no difference to what they bring up.
    /// As long as no two of them meet at the same creature, see the README.
    function test_answersCanComeInAnyOrder() public {
        uint64[4] memory draws = [dive(alice, 3), dive(alice, 5), dive(alice, 1), dive(alice, 4)];
        bytes32[4] memory numbers = [luck(), luck(), luck(), luck()];
        uint256 state = vm.snapshotState();
        for (uint256 i; i < 4; ++i) assertTrue(entropy.reveal(draws[i], numbers[i]));
        uint256[40] memory one_ = siphons.creaturesOf(alice);
        vm.revertToState(state);
        for (uint256 i = 4; i > 0; --i) assertTrue(entropy.reveal(draws[i - 1], numbers[i - 1]));
        uint256[40] memory other = siphons.creaturesOf(alice);
        assertEq(keccak256(abi.encode(one_)), keccak256(abi.encode(other)));
    }

    function test_reroll() public {
        diver(alice, 4);
        uint256[] memory all = ids(alice);
        uint256[] memory back = new uint256[](2);
        (back[0], back[1]) = (all[0], all[3]);
        give(alice, 0.1e18);
        uint256 supply = coin.totalSupply();
        vm.startPrank(alice);
        siphons.dive(0.1e18, 0, alice);
        uint256 cost = siphons.fee(2);
        siphons.reroll{value: cost}(back, 2);
        vm.stopPrank();
        assertTrue(siphons.inTheWater(all[0]) && siphons.inTheWater(all[3]));
        assertEq(siphons.balanceOf(alice), 2);
        assertEq(siphons.changeOf(alice), 0);
        assertEq(supply - coin.totalSupply(), 0.1e18, "a twentieth of a coin is burned for each");
        answer();
        assertEq(siphons.balanceOf(alice), 4);
        assertCovered(one(alice));
    }

    function test_rerollPaysTheTollFromOneOfThem() public {
        diver(alice, 20);
        uint256[] memory all = ids(alice);
        uint256 cost = siphons.fee(20);
        vm.startPrank(alice);
        vm.expectRevert(Siphons.NotEnough.selector);
        siphons.reroll{value: cost}(all, 20);
        cost = siphons.fee(19);
        siphons.reroll{value: cost}(all, 19); // 20 go back, 19 come up, and nothing is left over
        vm.stopPrank();
        answer();
        assertEq(siphons.balanceOf(alice), 19);
        assertEq(siphons.changeOf(alice), 0);
        assertCovered(one(alice));
    }

    // ---- other looks

    /// Everything out of the water that belongs to one species, except for so many.
    function _leaveInTheWater(uint256 first, uint256 last, uint256 many) private returns (uint256 mine) {
        coin.mint(address(router), 1000e18); // for change, on top of all that can become creatures
        for (uint256 i; i < 100; ++i) dive(bob, 100);
        answer();
        vm.prank(bob);
        siphons.transferFrom(bob, alice, first);
        for (uint256 i; i < many; ++i) {
            uint256[] memory back = only(last - i);
            vm.prank(bob);
            siphons.surface(back, 0, bob, "");
        }
        give(alice, 1e18);
        vm.prank(alice);
        siphons.dive(1e18, 0, alice);
        return first;
    }

    function test_otherLooksButTheSameSpecies() public {
        // the Leviathans have the numbers 9969 to 9984
        uint256 id = _leaveInTheWater(9969, 9984, 5);
        assertEq(siphons.speciesOf(id), 149);
        for (uint256 i; i < 20; ++i) {
            uint256 supply = coin.totalSupply();
            uint256 cost = siphons.fee(1);
            vm.prank(alice);
            siphons.restyle{value: cost}(id);
            assertEq(supply - coin.totalSupply(), 0.05e18);
            assertEq(siphons.balanceOf(alice), 0);
            assertEq(siphons.risingOf(alice), 1);
            assertFalse(siphons.inTheWater(id), "nobody else can get it meanwhile");
            answer();
            uint256[] memory all = ids(alice);
            assertEq(all.length, 1);
            assertTrue(all[0] != id, "always another one");
            assertEq(siphons.speciesOf(all[0]), 149);
            assertTrue(siphons.inTheWater(id));
            id = all[0];
            if (i == 18) break;
        }
        assertEq(siphons.changeOf(alice), 1e18 - 19 * 0.05e18);
        address[] memory people = new address[](2);
        (people[0], people[1]) = (alice, bob);
        assertCovered(people);
    }

    function test_noOtherOneToTurnInto() public {
        uint256 id = _leaveInTheWater(9985, 10_000, 0);
        uint256 cost = siphons.fee(1);
        vm.prank(alice);
        vm.expectRevert(Siphons.NoOtherOne.selector);
        siphons.restyle{value: cost}(id);
        vm.prank(alice);
        vm.expectRevert(Collection.NotYours.selector);
        siphons.restyle{value: cost}(9986); // bob's
    }

    /// If somebody else brings up the last other one in the meantime, the creature comes back as it was.
    function test_nobodyLosesASpeciesByIt() public {
        uint256 id = _leaveInTheWater(9985, 10_000, 1); // number 10,000 is the only one in the water
        uint256 cost = siphons.fee(1);
        vm.prank(alice);
        siphons.restyle{value: cost}(id);
        uint64 hers = entropy.last();
        uint64 his = dive(carol, 1);
        assertTrue(entropy.reveal(his, luck()));
        assertEq(siphons.ownerOf(10_000), carol);
        assertTrue(entropy.reveal(hers, luck()));
        assertEq(siphons.ownerOf(id), alice);
        assertEq(siphons.risingOf(alice), 0);
    }

    function test_givingUpOnOtherLooks() public {
        uint256 id = _leaveInTheWater(9985, 10_000, 3);
        uint256 cost = siphons.fee(1);
        vm.prank(alice);
        siphons.restyle{value: cost}(id);
        later(1 hours);
        uint64 draw = entropy.last();
        vm.prank(alice);
        siphons.giveUp(draw);
        assertEq(siphons.ownerOf(id), alice);
        assertEq(siphons.risingOf(alice), 0);
        assertEq(siphons.changeOf(alice), 0.95e18);
    }

    function test_otherLooksNeedChange() public {
        diver(alice, 1);
        uint256 id = ids(alice)[0];
        uint256 cost = siphons.fee(1);
        vm.prank(alice);
        vm.expectRevert(Siphons.NotEnough.selector);
        siphons.restyle{value: cost}(id);
        assertEq(siphons.ownerOf(id), alice);
    }

    /// Among the others of its kind each is as likely.
    function test_otherLooksAreFair() public {
        uint256 id = _leaveInTheWater(1, 173, 20);
        give(alice, 400e18);
        vm.prank(alice);
        siphons.dive(400e18, 0, alice);
        uint256[] memory hits = new uint256[](174);
        uint256 cost = siphons.fee(1);
        for (uint256 i; i < 4000; ++i) {
            vm.prank(alice);
            siphons.restyle{value: cost}(id);
            require(entropy.reveal(entropy.last(), luck()));
            uint256 now_ = siphons.latest() & 0xffff;
            assertEq(siphons.ownerOf(now_), alice);
            ++hits[now_];
            id = now_;
        }
        // 21 of them take turns, each is hit about 190 times
        uint256 sum;
        for (uint256 k = 1; k <= 173; ++k) {
            if (k != 1 && k < 154) { assertEq(hits[k], 0); continue; }
            uint256 off = hits[k] > 190 ? hits[k] - 190 : 190 - hits[k];
            sum += off * off;
        }
        emit log_named_uint("chi squared, 20 expected", sum / 190);
        assertLt(sum / 190, 50);
    }

    function test_theLatest() public {
        diver(alice, 3);
        uint256 said = siphons.latest();
        uint256[3] memory last = [said & 0xffff, said >> 16 & 0xffff, said >> 32 & 0xffff];
        for (uint256 i; i < 3; ++i) assertEq(siphons.ownerOf(last[i]), alice);
        assertEq(said >> 48, 0);
        diver(alice, 20);
        assertGt(siphons.latest() >> 240, 0);
    }

    function test_onlyYourOwnGoBack() public {
        diver(alice, 1);
        diver(bob, 1);
        uint256 id = ids(bob)[0];
        vm.prank(alice);
        vm.expectRevert(Collection.NotYours.selector);
        siphons.surface(only(id), 0, alice, "");
        vm.prank(bob);
        siphons.setApprovalForAll(alice, true);
        vm.prank(alice);
        vm.expectRevert(Collection.NotYours.selector);
        siphons.reroll(only(id), 0);
        // and not twice
        uint256[] memory twice = new uint256[](2);
        (twice[0], twice[1]) = (id, id);
        vm.prank(bob);
        vm.expectRevert(Collection.InTheWater.selector);
        siphons.surface(twice, 0, bob, "");
    }

    function test_surface() public {
        diver(alice, 2);
        uint256[] memory all = ids(alice);
        vm.prank(alice);
        siphons.surface(all, type(uint256).max, bob, "");
        assertEq(coin.balanceOf(bob), 1.9e18);
        assertEq(siphons.totalSupply(), 0);
        assertEq(coin.balanceOf(address(siphons)), 0);
        vm.expectRevert(Collection.InTheWater.selector);
        siphons.ownerOf(all[0]);
    }

    function test_nobodyTakesMoreThanTheyHave() public {
        diver(alice, 1);
        diver(bob, 5);
        uint256[] memory all = ids(alice);
        vm.prank(alice);
        vm.expectRevert(Siphons.NotEnough.selector);
        siphons.surface(all, 0.96e18, alice, "");
        vm.prank(alice);
        vm.expectRevert(Collection.Nobody.selector);
        siphons.surface(all, 0.5e18, address(0), "");
    }

    /// Nothing can be sent to where it could never come out again.
    function test_nothingGetsStuck() public {
        diver(alice, 2);
        uint256[] memory all = ids(alice);
        give(alice, 1e18);
        address[4] memory traps = [address(0), address(siphons), address(till), address(booth)];
        uint256 cost = siphons.fee(1);
        for (uint256 i; i < 4; ++i) {
            vm.startPrank(alice);
            vm.expectRevert(Collection.Nobody.selector);
            siphons.transferFrom(alice, traps[i], all[0]);
            vm.expectRevert(Collection.Nobody.selector);
            siphons.dive{value: cost}(1e18, 1, traps[i]);
            vm.expectRevert(Collection.Nobody.selector);
            siphons.surface(all, 1e18, traps[i], "");
            vm.stopPrank();
        }
    }

    /// In the opening throwing back is dear, so nobody can sift through the water while the crowd is still coming in.
    function test_theTollSinksDuringTheOpening() public {
        MockToken other = new MockToken();
        vm.prank(maker);
        Siphons fresh = new Siphons(ink(), "", "", "", looks, LIST);
        fees.point(address(hkt), one(address(fresh)));
        factory.list(address(other), maker);
        fresh.open(ICoin(address(other)));
        assertEq(fresh.toll(), 0.95e18);
        later(5 minutes);
        assertEq(fresh.toll(), 0.5e18);
        later(299);
        assertEq(fresh.toll(), 0.05e18 + 0.9e18 / uint256(600));
        later(1);
        assertEq(fresh.toll(), 0.05e18);
        later(365 days);
        assertEq(fresh.toll(), 0.05e18);
    }

    function test_givingUp() public {
        uint64 draw = dive(alice, 3);
        vm.startPrank(alice);
        later(1 hours - 1);
        vm.expectRevert(Draws.StillTime.selector);
        siphons.giveUp(draw);
        later(1);
        siphons.giveUp(draw);
        assertEq(siphons.changeOf(alice), 2.85e18);
        assertEq(siphons.risingOf(alice), 0);
        vm.expectRevert(Draws.NotYourDive.selector);
        siphons.giveUp(draw);
        vm.stopPrank();
        assertTrue(entropy.reveal(draw, luck()), "a late answer changes nothing");
        assertEq(siphons.balanceOf(alice), 0);
        vm.prank(alice);
        siphons.surface(new uint256[](0), 2.85e18, alice, "");
        assertEq(coin.balanceOf(alice), 2.85e18);
    }

    /// By the time somebody can call a dive off, the number may be known. So it costs as much as throwing back what came up,
    /// and there is nothing to be gained by looking first. Only the diver can do it.
    function test_nobodySkipsADrawForLess() public {
        dive(alice, 8);
        uint64 last = dive(bob, 8);
        later(1 hours);
        vm.expectRevert(Draws.NotYourDive.selector);
        siphons.giveUp(last);
        uint256 supply = coin.totalSupply();
        vm.prank(bob);
        siphons.giveUp(last);
        answer();
        uint256[] memory hers = ids(alice);
        vm.prank(alice);
        siphons.surface(hers, 0, alice, "");
        assertEq(siphons.changeOf(bob), siphons.changeOf(alice), "the same for both");
        assertEq(coin.totalSupply(), supply - 0.8e18, "a twentieth of a coin for each creature is burned");
    }

    /// Pyth's machine tries an answer out and then gives it no more gas than it took. If somebody lets the pots run in between,
    /// or takes the first creature that the number points at, the answer needs more. It must get through all the same.
    function test_anAnswerGetsThroughWhateverHappensBefore() public {
        fees.add(1e24);
        diver(alice, 30);
        siphons.claim(alice);
        later(1 days);
        siphons.claim(alice);
        for (uint256 many = 1; many <= 8; many += 7) {
            uint64 draw = dive(bob, many);
            bytes32 number = luck();
            siphons.claim(alice); // the pots have just run, so this answer looks cheap
            uint256 state = vm.snapshotState();
            uint256 tried = _least(draw, number);
            vm.revertToState(state);
            later(3); // and now they have to run once more
            vm.cool(address(siphons));
            vm.prank(address(entropy));
            siphons._entropyCallback{gas: tried}(draw, address(entropy), number);
            assertEq(siphons.risingOf(bob), 0);
        }
    }

    /// The least gas with which an answer works, as eth_estimateGas finds it.
    function _least(uint64 draw, bytes32 number) private returns (uint256) {
        (uint256 low, uint256 high) = (0, 5_000_000);
        while (high - low > 500) {
            uint256 middle = (low + high) / 2;
            uint256 state = vm.snapshotState();
            vm.cool(address(siphons));
            vm.prank(address(entropy));
            try siphons._entropyCallback{gas: middle}(draw, address(entropy), number) { high = middle; } catch { low = middle; }
            vm.revertToState(state);
        }
        return high;
    }

    /// Somebody who gets control in the middle of something can neither start anything else nor spoil a dive of others.
    function test_nothingFromInside() public {
        diver(alice, 2);
        uint64 draw = dive(bob, 2);
        Meddler meddler = new Meddler(siphons, entropy, draw);
        uint256[] memory all = ids(alice);
        vm.prank(alice);
        siphons.surface(all, type(uint256).max, address(meddler), "x");
        assertEq(meddler.busy(), 4, "dive, reroll, surface and claim are shut");
        assertEq(siphons.balanceOf(bob), 2, "and the dive of somebody else came up all the same");
    }

    /// A contract that wants only good ones cannot undo a dive: what comes up is not known yet when it could.
    function test_aPickyContractGetsNowhere() public {
        Picky picky = new Picky(siphons);
        give(address(picky), 1e18);
        vm.deal(address(picky), 1 ether);
        picky.approve(coin);
        picky.dive();
        assertEq(siphons.balanceOf(address(picky)), 0, "nothing to look at yet");
        answer();
        assertEq(siphons.balanceOf(address(picky)), 1);
    }

    /// The answer needs less than half of the gas that it is given: for somebody new, for somebody with every pot, and in a sea that is
    /// nearly empty. Run this with --isolate, so that every call pays for looking things up itself.
    function test_gasOfAnswers() public {
        _measure("one creature, somebody new", alice, 1);
        _measure("eight, somebody new", carol, 8);
        for (uint256 i; i < 95; ++i) diver(alice, 100);
        diver(alice, 6);
        for (uint256 i; i < 4; ++i) diver(alice, 100);
        assertGt(species(alice), 150, "every pot");
        assertEq(siphons.totalSupply(), 9915);
        fees.add(1e24);
        siphons.claim(alice);
        later(1 days);
        _measure("eight, nearly empty sea, every pot", alice, 8);
        later(1 days);
        _measure("one, nearly empty sea, every pot", alice, 1);
        _measure("eight, nearly empty sea, somebody new", bob, 8);
        diver(bob, 67);
        _measure("the last one", bob, 1);
        assertEq(siphons.totalSupply(), 10_000);
    }

    function _measure(string memory what, address who, uint256 many) private {
        dive(who, many);
        uint64 draw = entropy.last();
        (, uint32 given,) = entropy.requests(draw);
        assertTrue(entropy.reveal(draw, luck()));
        uint256 used = entropy.used();
        emit log_named_string(what, string.concat(vm.toString(used), " of ", vm.toString(given)));
        assertLt(used * 2, given, what);
    }
}

contract Meddler {
    Siphons private immutable SIPHONS;
    MockEntropy private immutable ENTROPY;
    uint64 private immutable DRAW;
    uint256 public busy;

    constructor(Siphons siphons, MockEntropy entropy, uint64 draw) {
        (SIPHONS, ENTROPY, DRAW) = (siphons, entropy, draw);
    }

    function onCoins(address, uint256, bytes calldata) external {
        uint256[] memory none;
        try SIPHONS.dive(0, 0, address(this)) {} catch (bytes memory why) { if (bytes4(why) == Once.Busy.selector) ++busy; }
        try SIPHONS.reroll(none, 0) {} catch (bytes memory why) { if (bytes4(why) == Once.Busy.selector) ++busy; }
        try SIPHONS.surface(none, 0, address(this), "") {} catch (bytes memory why) { if (bytes4(why) == Once.Busy.selector) ++busy; }
        try SIPHONS.claim(address(this)) {} catch (bytes memory why) { if (bytes4(why) == Once.Busy.selector) ++busy; }
        require(ENTROPY.reveal(DRAW, keccak256("x")), "it had to come up");
    }
}

contract Picky {
    Siphons private immutable SIPHONS;

    constructor(Siphons siphons) {
        SIPHONS = siphons;
    }

    function approve(MockToken coin) external {
        coin.approve(address(SIPHONS), type(uint256).max);
    }

    function dive() external {
        SIPHONS.dive{value: SIPHONS.fee(1)}(1e18, 1, address(this));
    }

    receive() external payable {}
}
