// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Altar} from "../src/Altar.sol";
import {Fate} from "../src/Fate.sol";
import {LowGods} from "../src/LowGods.sol";
import {Purse} from "../src/Purse.sol";
import {IBonds, ILooks} from "../src/Interfaces.sol";
import {Sea, StandBonds} from "./Stand.sol";

/// Calls a god and gives it back at once if it does not like it, or tries to.
contract Picky {
    Altar private immutable ALTAR;

    constructor(Altar altar, address siphon) {
        ALTAR = altar;
        (bool ok,) = siphon.call(abi.encodeWithSignature("approve(address,uint256)", altar, type(uint256).max));
        require(ok);
    }

    function pick() external returns (bytes32) {
        return ALTAR.seedOf(ALTAR.call(1, type(uint256).max));
    }
}

contract AltarTest is Sea {
    // ---------------------------------------------------------------- what it costs

    function test_ItStartsHighAndSinksUntilSomebodyCalls() public {
        assertEq(altar.price(), 0.755e18);
        vm.warp(opens - 3 days);
        assertEq(altar.price(), 0.755e18);
        vm.warp(opens);
        assertEq(altar.price(), 0.755e18);
        vm.warp(opens + 3 hours);
        assertEq(altar.price(), 0.3775e18);
        vm.warp(opens + 4 hours + 30 minutes);
        assertEq(altar.price(), 0.283125e18);
        assertEq(call(alice, 1), 1);
        assertEq(altar.siphonOf(1), 0.283125e18);
        assertEq(altar.price(), uint256(0.283125e18) * 101 / 100);
    }

    function test_AfterSevenAndAQuarterQuietHoursItIsAsLowAsItGets() public {
        vm.warp(opens + 430 minutes);
        assertGt(altar.price(), 0.151e18);
        vm.warp(opens + 435 minutes);
        assertEq(altar.price(), 0.151e18);
    }

    function test_OnePercentUpAndHalfOfItGoneInThreeHours() public {
        open();
        call(alice, 300);
        uint256 next = altar.price();
        pass(216 seconds);
        assertApproxEqAbs(altar.price(), next - next / 100, 1);
        pass(3 hours - 216 seconds);
        assertApproxEqAbs(altar.price(), next / 2, 1);
        pass(90 minutes);
        assertApproxEqAbs(altar.price(), next / 2 - next / 8, 1);
        pass(90 minutes);
        assertApproxEqAbs(altar.price(), next / 4, 1);
    }

    function test_ItNeverCostsLess() public {
        vm.warp(opens + 2 days);
        assertEq(altar.price(), 0.151e18);
        assertEq(altar.priceAt(type(uint128).max), 0.151e18);
        call(alice, 1);
        assertEq(altar.siphonOf(1), 0.151e18);
        assertEq(altar.price(), 0.151e18 * 101 / 100);
    }

    /// That is about 1,200 in three days. Whoever is missing in the end comes up for nothing (Kin).
    function test_OneEvery214SecondsKeepsThePrice() public {
        open();
        siphon.mint(alice, 1e30);
        call(alice, 200);
        uint256 before = altar.price();
        for (uint256 i; i < 360; ++i) {
            pass(214);
            call(alice, 1);
        }
        assertApproxEqRel(altar.price(), before, 0.04e18); // hours later it is where it was
    }

    function test_ManyAtOnceCostWhatTheyCostOneByOne() public {
        open();
        uint256 snap = vm.snapshotState();
        call(alice, 25);
        uint256 together = altar.kept();
        uint256 price = altar.price();
        vm.revertToState(snap);
        for (uint256 i; i < 25; ++i) call(alice, 1);
        assertEq(altar.kept(), together);
        assertEq(altar.price(), price);
    }

    function test_AHundredAtOnceAreExpensive() public {
        open();
        uint256 price = altar.price();
        call(alice, 100);
        assertGt(altar.price(), price * 26 / 10);
        assertGt(altar.kept(), price * 169);
    }

    function test_NobodyPaysMoreThanTheyWantTo() public {
        open();
        uint256 price = altar.price();
        vm.expectRevert(abi.encodeWithSelector(Altar.TooDear.selector, price));
        vm.prank(alice);
        altar.call(1, price - 1);
        vm.prank(alice);
        altar.call(1, price);
        assertEq(siphon.balanceOf(alice), 1_000_000e18 - price);
    }

    // ---------------------------------------------------------------- who can call, and when

    function test_NobodyCallsBeforeItOpens() public {
        vm.warp(opens - 1);
        vm.expectRevert(Altar.NotOpen.selector);
        call(alice, 1);
    }

    function test_EverybodyCanCallFromTheFirstSecond() public {
        vm.warp(opens);
        assertEq(call(carol, 1), 1);
        assertEq(call(alice, 1), 2);
    }

    function test_NothingIsNothing() public {
        open();
        vm.expectRevert(Altar.Nothing.selector);
        call(alice, 0);
    }

    function test_AfterThreeDaysItIsOver() public {
        open();
        call(alice, 1);
        vm.warp(opens + 3 days - 1);
        assertFalse(altar.isOver());
        call(alice, 1);
        vm.warp(opens + 3 days);
        assertTrue(altar.isOver());
        vm.expectRevert(Altar.NotOpen.selector);
        call(alice, 1);
    }

    function test_ThereAreNever1511() public {
        open();
        siphon.mint(alice, 1e30);
        for (uint256 i; i < 15; ++i) {
            call(alice, 100);
            pass(4 hours + 30 minutes);
        }
        vm.expectRevert(Altar.NotOpen.selector);
        call(bob, 11);
        call(bob, 10);
        assertEq(altar.count(), 1_510);
        assertTrue(altar.isOver());
        vm.expectRevert(Altar.NotOpen.selector);
        call(bob, 1);
        assertEq(gods.ownerOf(1_510), bob);
        uint256 all;
        for (uint256 god = 1; god <= 1_510; ++god) all += altar.siphonOf(god);
        assertEq(all, altar.kept());
        assertEq(siphon.balanceOf(address(altar)), all);
    }

    function test_WithASignatureItIsOneTransaction() public {
        open();
        address dave = makeAddr("dave");
        siphon.mint(dave, 1e18);
        vm.prank(dave);
        vm.expectRevert();
        altar.callWithPermit(1, 1e18, block.timestamp, 27, bytes32(0), 0);
        vm.prank(dave);
        altar.callWithPermit(1, 1e18, block.timestamp, 27, keccak256(abi.encode(dave, "yes")), 0);
        assertEq(gods.ownerOf(1), dave);
    }

    // ---------------------------------------------------------------- what it looks like

    function test_NobodyKnowsItBeforeItIsPaid() public {
        open();
        uint256 god = call(alice, 1);
        assertEq(altar.seedOf(god), 0);
        pass(1);
        assertEq(altar.seedOf(god), 0);
        pass(1);
        bytes32 seed = altar.seedOf(god);
        assertTrue(seed != 0);
        pass(1);
        assertEq(altar.seedOf(god), seed);
    }

    function test_WhoeverWantsToPickSeesNothing() public {
        open();
        Picky picky = new Picky(altar, address(siphon));
        siphon.mint(address(picky), 10e18);
        assertEq(picky.pick(), 0);
    }

    function test_WrittenDownItStaysWhatItWas() public {
        open();
        call(alice, 5);
        pass(2);
        bytes32[5] memory seeds;
        for (uint256 i; i < 5; ++i) seeds[i] = altar.seedOf(1 + i);
        for (uint256 i; i < 4; ++i) assertTrue(seeds[i] != seeds[i + 1]);
        call(bob, 1); // writes down three of them
        assertEq(altar.settled(), 3);
        altar.settle(100);
        assertEq(altar.settled(), 5); // the sixth is too young
        pass(100_000);
        for (uint256 i; i < 5; ++i) assertEq(altar.seedOf(1 + i), seeds[i]);
    }

    function test_TheChainRemembersTwoHours() public {
        open();
        call(alice, 1);
        pass(200);
        bytes32 near = altar.seedOf(1);
        assertTrue(near != 0);
        pass(7_900); // now it comes from the longer memory
        bytes32 far = altar.seedOf(1);
        uint256 number = vm.getBlockNumber() - 8_099;
        assertEq(far, keccak256(abi.encode(keccak256(abi.encode("block", number)), number, 1)));
        pass(200); // and now the chain has forgotten: no look, until somebody settles, and then from a block that nobody knew
        assertEq(altar.seedOf(1), 0);
        assertFalse(altar.isOne(1));
        altar.settle(1);
        assertEq(altar.settled(), 0);
        assertEq(altar.seedOf(1), 0);
        pass(2);
        number = vm.getBlockNumber() - 1;
        bytes32 late = altar.seedOf(1);
        assertEq(late, keccak256(abi.encode(blockhash(number), number, 1)));
        assertTrue(late != keccak256(abi.encode(bytes32(0), number, 1)));
        altar.settle(1);
        assertEq(altar.settled(), 1);
        pass(100_000);
        assertEq(altar.seedOf(1), late);
    }

    /// Many that were forgotten together wait for the same later block, and those behind them are not held up.
    function test_ForgottenOnesAllGetALaterBlock() public {
        open();
        call(alice, 30);
        pass(9_000);
        call(bob, 2); // writes down five at most, but all of them were forgotten
        assertEq(altar.settled(), 0);
        pass(2);
        altar.settle(100);
        assertEq(altar.settled(), 5);
        pass(9_000);
        altar.settle(100); // the other 25 and bob's two were forgotten again
        pass(2);
        altar.settle(100);
        assertEq(altar.settled(), 32);
        for (uint256 god = 1; god <= 32; ++god) assertTrue(altar.seedOf(god) != 0);
    }

    function test_EveryCallKeepsUp() public {
        open();
        call(alice, 40);
        for (uint256 i; i < 20; ++i) {
            pass(7);
            call(bob, 1);
        }
        assertEq(altar.settled(), 59); // all but the last one
    }

    function test_ThereIsNoGodThatIsNotThere() public view {
        assertEq(altar.seedOf(0), 0);
        assertEq(altar.seedOf(1), 0);
        assertEq(altar.seedOf(4_000), 0);
    }

    // ---------------------------------------------------------------- what it earns

    function test_AGodEarnsByWhatIsInIt() public {
        open();
        call(alice, 1);
        pass(100);
        call(bob, 1);
        uint256 a = altar.siphonOf(1);
        uint256 b = altar.siphonOf(2);
        holders.add(address(altar), 100e18);
        altar.settle(0);
        assertApproxEqAbs(altar.dueTo(1), 100e18 * a / (a + b), 100);
        assertApproxEqAbs(altar.dueTo(2), 100e18 * b / (a + b), 100);
        assertEq(pay(1), hkt.balanceOf(alice));
        assertApproxEqAbs(hkt.balanceOf(alice), 100e18 * a / (a + b), 100);
        assertEq(altar.paid(), hkt.balanceOf(alice));
        assertEq(pay(1), 0);
    }

    function test_LateOnesGetNothingOfWhatWasThereBefore() public {
        open();
        call(alice, 1);
        holders.add(address(altar), 10e18);
        call(bob, 1);
        assertEq(altar.dueTo(2), 0);
        assertApproxEqAbs(altar.dueTo(1), 10e18, 100);
    }

    function test_HktThatSomebodySendsIsForAll() public {
        open();
        call(alice, 1);
        hkt.mint(address(altar), 5e18);
        assertApproxEqAbs(pay(1), 5e18, 100);
    }

    /// Anybody can send a god what it has earned, and it goes to nobody but whoever has the god right then.
    function test_ItOnlyGoesToWhoeverHasTheGod() public {
        open();
        call(alice, 2);
        holders.add(address(altar), 10e18);
        vm.prank(carol);
        uint256 first = altar.pay(one(1));
        assertEq(hkt.balanceOf(alice), first);
        assertGt(first, 4e18);
        vm.prank(alice);
        gods.transferFrom(alice, bob, 2);
        vm.prank(carol);
        assertGt(altar.pay(one(2)), 4e18);
        assertEq(hkt.balanceOf(alice), first);
        assertGt(hkt.balanceOf(bob), 4e18);
        assertEq(hkt.balanceOf(carol), 0);
    }

    /// Everybody is paid in one go, each once, however the gods are sorted and even if one of them stands there twice.
    function test_EverybodyIsPaidTogether() public {
        open();
        call(alice, 3);
        call(bob, 2);
        call(carol, 1);
        holders.add(address(altar), 60e18);
        uint256[] memory list = new uint256[](8);
        (list[0], list[1], list[2], list[3], list[4], list[5], list[6], list[7]) = (1, 4, 2, 3, 6, 5, 1, 1);
        uint256 snap = vm.snapshotState();
        altar.settle(0);
        uint256 a = altar.dueTo(1) + altar.dueTo(2) + altar.dueTo(3);
        uint256 b = altar.dueTo(4) + altar.dueTo(5);
        vm.revertToState(snap);
        assertApproxEqAbs(altar.pay(list), 60e18, 1000);
        assertEq(hkt.balanceOf(alice), a);
        assertEq(hkt.balanceOf(bob), b);
        assertEq(altar.pay(list), 0);
    }

    function test_AGodThatIsNotThereCannotBePaid() public {
        open();
        call(alice, 1);
        vm.expectRevert();
        altar.pay(one(2));
    }

    /// A god can have its HKT for itself. Its owner decides that, and it stays like that if the god is sold, because its wallet goes with it.
    function test_AGodFeedsItself() public {
        open();
        call(alice, 2);
        address wallet = altar.walletOf(1);
        vm.expectRevert(Purse.NotYours.selector);
        vm.prank(bob);
        altar.feed(one(1), true);
        vm.prank(alice);
        altar.feed(one(1), true);
        holders.add(address(altar), 10e18);
        uint256[] memory both = new uint256[](2);
        (both[0], both[1]) = (1, 2);
        altar.pay(both);
        assertGt(hkt.balanceOf(wallet), 4e18);
        assertGt(hkt.balanceOf(alice), 4e18);
        vm.prank(alice);
        gods.transferFrom(alice, bob, 1);
        (, bool feeds) = altar.partOf(1);
        assertTrue(feeds);
        vm.expectRevert(Purse.NotYours.selector);
        vm.prank(alice);
        altar.feed(one(1), false);
        vm.prank(bob);
        altar.feed(one(1), false);
        holders.add(address(altar), 10e18);
        altar.pay(one(1));
        assertGt(hkt.balanceOf(bob), 4e18);
    }

    /// SIPHON that comes on top belongs to nobody in particular, never comes out, and changes nobody's part.
    function test_ThePotCanGrow() public {
        open();
        call(alice, 1);
        call(bob, 1);
        uint256 kept = altar.kept();
        siphon.mint(address(altar), 50e18);
        assertEq(altar.pot(), kept + 50e18);
        assertEq(altar.kept(), kept);
        call(carol, 1);
        assertEq(altar.pot(), altar.kept() + 50e18);
        holders.add(address(altar), 30e18);
        altar.settle(0);
        assertApproxEqAbs(altar.dueTo(1), 30e18 * altar.siphonOf(1) / altar.kept(), 1000);
    }

    // ---------------------------------------------------------------- the collection

    function test_OnlyTheAltarMakesGods() public {
        vm.expectRevert(LowGods.OnlyTheAltar.selector);
        vm.prank(mat);
        gods.give(mat, 1);
        vm.expectRevert(LowGods.OnlyTheAltar.selector);
        gods.show(1, 2);
    }

    function test_FivePercentGoToTheSpring() public {
        open();
        call(alice, 1);
        (address to, uint256 much) = gods.royaltyInfo(1, 1e18);
        assertEq(to, booth);
        assertEq(much, 0.05e18);
    }

    function test_MatCanOnlyChangeTheDrawingUntilItIsLocked() public {
        open();
        call(alice, 1);
        vm.startPrank(mat);
        gods.setLooks(ILooks(address(this)));
        gods.lockLooks();
        vm.expectRevert(LowGods.Locked.selector);
        gods.setLooks(ILooks(address(0)));
        vm.stopPrank();
        vm.expectRevert();
        vm.prank(alice);
        gods.setLooks(ILooks(address(0)));
    }

    /// The place for bonds is named once. It may only say that pictures have changed.
    function test_ThePlaceForBondsIsNamedOnce() public {
        open();
        call(alice, 1);
        assertEq(address(gods.bonds()), address(0));
        StandBonds bonds = new StandBonds(gods);
        vm.expectRevert();
        vm.prank(alice);
        gods.nameBonds(bonds);
        vm.expectRevert(LowGods.OnlyTheAltar.selector);
        bonds.bond(1, 5);
        vm.startPrank(mat);
        vm.expectRevert();
        gods.nameBonds(IBonds(makeAddr("nothing there")));
        gods.lockLooks(); // that has nothing to do with it
        gods.nameBonds(bonds);
        StandBonds other = new StandBonds(gods);
        vm.expectRevert(LowGods.NamedAlready.selector);
        gods.nameBonds(other);
        vm.stopPrank();
        bonds.bond(1, 5);
        vm.expectRevert(LowGods.OnlyTheAltar.selector);
        vm.prank(address(bonds));
        gods.give(address(bonds), 2);
        vm.expectRevert();
        vm.prank(address(bonds));
        gods.transferFrom(alice, address(bonds), 1);
        assertEq(gods.ownerOf(1), alice);
    }

    // ---------------------------------------------------------------- anything at all

    function testFuzz_ThePriceOnlyFallsWhileNobodyCalls(uint256 a, uint256 b, uint8 many) public {
        open();
        siphon.mint(alice, 1e36);
        call(alice, 1 + uint256(many) % 60);
        a = bound(a, 0, 3 days);
        b = bound(b, a, 4 days);
        uint256 now_ = vm.getBlockTimestamp();
        assertGe(altar.priceAt(now_ + a), altar.priceAt(now_ + b));
        assertGe(altar.priceAt(now_ + b), 0.151e18);
    }

    function testFuzz_AnyOrderOfCalls(uint256 dice) public {
        vm.warp(opens);
        uint256 sum;
        for (uint256 i; i < 30; ++i) {
            dice = uint256(keccak256(abi.encode(dice)));
            address who = [alice, bob, carol][dice % 3];
            uint256 many = dice / 1e6 % 5;
            if (many != 0) {
                uint256 before = siphon.balanceOf(who);
                vm.prank(who);
                altar.call(many, type(uint256).max);
                sum += before - siphon.balanceOf(who);
            }
            pass(1 + dice / 1e9 % 900);
        }
        assertEq(altar.kept(), sum);
        assertEq(siphon.balanceOf(address(altar)), sum);
        assertEq(gods.balanceOf(alice) + gods.balanceOf(bob) + gods.balanceOf(carol), altar.count());
        assertGe(altar.settled() + 8, altar.count()); // the last four, and four from the block before, which are still too young for them
    }
}
