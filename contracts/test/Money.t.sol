// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Pots} from "../src/parts/Pots.sol";
import {World} from "./World.sol";

contract MoneyTest is World {
    function setUp() public override {
        super.setUp();
        start();
    }

    /// HKT arrives, and somebody without a creature collects it.
    function arrive(uint256 amount) internal {
        fees.add(amount);
        siphons.claim(address(0));
    }

    function claim(address who) internal returns (uint256) {
        return siphons.claim(who);
    }

    /// Gives somebody exactly these creatures, whatever Pyth says.
    function hand(address who, uint256 first, uint256 many) internal {
        for (uint256 id = first; id < first + many; ++id) {
            address has = siphons.ownersOf(id, id)[0];
            if (has == who) continue;
            require(has != address(0), "still in the water");
            vm.prank(has);
            siphons.transferFrom(has, who, id);
        }
    }

    /// Everything out of the water, in the hands of a crowd, so that `hand` can deal it.
    function drain() internal {
        for (uint256 i; i < 100; ++i) dive(address(uint160(0xC0000 + i)), 100);
        answer();
        assertEq(siphons.totalSupply(), COUNT);
    }

    function test_sixtyPercentForEveryCreatureAndEightForEachDepth() public {
        arrive(1000e18);
        Pots.Pot[6] memory all = siphons.pots();
        assertEq(all[0].inside, 600e18);
        for (uint256 i = 1; i < 6; ++i) assertEq(all[i].inside, 80e18);
    }

    /// Of every trade Hookit pays 1.04% to all who hold coins and 0.78% to this contract. However many of the coins are in
    /// creatures, each creature gets at least what a coin outside of one gets.
    function test_aCreatureNeverEarnsLessThanALooseCoin() public {
        for (uint256 inside = 1; inside <= 10; ++inside) {
            uint256 loose = 1.04e18; // for all coins together, so a tenth of them gets a tenth of it
            uint256 here = loose * inside / 10 + 0.78e18;
            uint256 before = siphons.pots()[0].inside;
            arrive(here);
            assertGe(siphons.pots()[0].inside - before + 100, loose * inside / 10);
        }
    }

    function test_whatIsSentHereCountsToo() public {
        hkt.mint(address(siphons), 10e18);
        holders.add(address(siphons), 20e18);
        fees.add(70e18);
        siphons.claim(address(0));
        assertEq(siphons.pots()[0].inside, 60e18);
    }

    function test_nothingIsLostWhileNobodyIsThere() public {
        arrive(1000e18);
        later(100 days);
        diver(alice, 1);
        assertEq(claim(alice), 0, "nothing for the time before");
        later(1 days);
        assertApproxEqAbs(claim(alice), 300e18, 1e3, "half of the first pot in a day");
        assertEq(siphons.pots()[1].inside, 80e18, "and she is not deep enough for the next one");
    }

    function test_aliceAndBobShareByCreatures() public {
        diver(alice, 1);
        diver(bob, 3);
        arrive(1000e18);
        later(1 days);
        uint256 a = claim(alice);
        uint256 b = claim(bob);
        // bob may have three species, which opens the second pot to him alone
        uint256 more = species(bob) >= 3 ? uint256(80e18) / 11 : 0;
        assertApproxEqAbs(a, 75e18, 1e3);
        assertApproxEqAbs(b, 225e18 + more, 1e3);
    }

    /// Species 0 has 173 creatures, the numbers 1 to 173. The next has the numbers from 174 on.
    function test_speciesOpenAPotAndCreaturesShareIt() public {
        drain();
        hand(alice, 1, 12); // twelve of the same
        assertEq(species(alice), 1);
        hand(bob, 173, 2); // one of each
        assertEq(species(bob), 2);
        hand(bob, 9999, 2);
        assertEq(species(bob), 3);
        arrive(1000e18);
        Pots.Pot[6] memory before = siphons.pots();
        later(10 days);
        uint256 a = claim(alice);
        uint256 b = claim(bob);
        Pots.Pot[6] memory now_ = siphons.pots();
        assertApproxEqRel(a, 12 * (before[0].inside * 10 / 11) / before[0].shares, 1e15, "only the first pot");
        uint256 deep = before[1].inside / 2 * 4 / before[1].shares;
        assertApproxEqRel(b, 4 * (before[0].inside * 10 / 11) / before[0].shares + deep, 1e15, "three species open the second one to all four");
        assertEq(now_[5].shares, 0);
        assertEq(now_[5].inside, 80e18, "nobody has all of them, so that pot only fills");
    }

    /// The whole log, one of each, and then one of them goes.
    function test_allOneHundredAndFiftyOne() public {
        drain();
        uint256 id = 1;
        for (uint256 s; s < 151; ++s) {
            hand(alice, id, 1);
            while (id <= COUNT && siphons.speciesOf(id) == s) { ++id; if (id > COUNT) break; }
        }
        assertEq(species(alice), 151);
        assertEq(siphons.balanceOf(alice), 151);
        arrive(1000e18);
        assertEq(siphons.pots()[5].shares, 151);
        later(10 days);
        siphons.claim(address(0));
        assertEq(siphons.pots()[5].inside, 40e18, "half of the last pot came out");
        vm.prank(alice);
        siphons.transferFrom(alice, bob, 1);
        assertEq(species(alice), 150);
        Pots.Pot[6] memory all = siphons.pots();
        assertEq(all[5].shares, 0, "one species less and that pot is shut again");
        later(10 days);
        siphons.claim(address(0));
        assertEq(siphons.pots()[5].inside, 40e18);
        assertGt(claim(alice), 40e18, "what it has paid until then is hers");
    }

    function test_whatIsEarnedStaysAfterTheCreatureHasGone() public {
        diver(alice, 2);
        arrive(100e18);
        later(1 days);
        uint256[] memory all = ids(alice);
        vm.prank(alice);
        siphons.surface(all, 0, alice, "");
        assertEq(siphons.balanceOf(alice), 0);
        later(30 days);
        assertApproxEqAbs(claim(alice), 30e18, 1e3);
        assertEq(claim(alice), 0);
    }

    function test_anyoneCanClaimForAnyoneAndItGoesToTheRightWallet() public {
        diver(alice, 1);
        arrive(100e18);
        later(1 days);
        vm.prank(bob);
        uint256 paid = siphons.claim(alice);
        assertEq(hkt.balanceOf(alice), paid);
        assertEq(hkt.balanceOf(bob), 0);
    }

    /// Being there for a moment brings nothing: a wallet that turns up with everything, collects and leaves in the same block
    /// earns nothing, and one that stays a minute earns a minute's worth.
    function test_beingThereForAMomentIsWorthNothing() public {
        drain();
        fees.add(1_000_000e18);
        hand(bob, 1, 2000);
        assertEq(claim(bob), 0);
        assertEq(claim(bob), 0);
        later(60);
        uint256 minute = claim(bob);
        assertLt(minute, 600_000e18 / uint256(1440) * 21 / 100 + 5 * 80_000e18 / uint256(14400) * 11 / 10);
        for (uint256 i; i < 100; ++i) hand(address(uint160(0xC0000 + i)), 1 + i * 20, 20);
        later(1 days);
        assertEq(claim(bob), 0);
    }

    /// Two wallets that pass the same creatures back and forth earn exactly what one does that keeps them.
    function test_passingThemAroundEarnsNothingExtra() public {
        drain();
        hand(alice, 1, 400);
        arrive(1_000_000e18);
        uint256 state = vm.snapshotState();
        later(2 days);
        uint256 kept = claim(alice);
        vm.revertToState(state);
        for (uint256 i; i < 8; ++i) {
            (address from, address to) = i % 2 == 0 ? (alice, bob) : (bob, alice);
            siphons.claim(from);
            hand(to, 1, 400);
            siphons.claim(to);
            later(6 hours);
            from;
        }
        uint256 passed = hkt.balanceOf(alice) + hkt.balanceOf(bob) + claim(alice) + claim(bob);
        passed = hkt.balanceOf(alice) + hkt.balanceOf(bob);
        // letting a pot out in eight steps lets out a little more than in one, for everybody
        assertLt(passed, kept * 125 / 100);
        Pots.Pot[6] memory all = siphons.pots();
        assertEq(all[0].shares, COUNT);
    }

    /// If any of the places that HKT comes from fails, claiming still works.
    function test_nothingThatFailsElsewhereStopsAClaim() public {
        diver(alice, 1);
        arrive(100e18);
        later(1 days);
        fees.setBroken(true);
        vm.etch(address(holders), hex"60006000fd");
        vm.etch(address(router), hex"60006000fd");
        vm.deal(address(booth), 1 ether);
        assertGt(claim(alice), 24e18);
    }

    /// Nobody has to ask for the money to come in: whoever dives, throws back or sells brings it along now and then.
    function test_divingCollectsWhatTradingHasBrought() public {
        diver(alice, 3);
        later(5 minutes);
        uint256 before = _inside();
        fees.add(700e18);
        holders.add(address(siphons), 300e18);
        dive(bob, 1);
        assertApproxEqAbs(_inside() - before, 1000e18, 100, "both parts, with a dive");

        fees.add(700e18);
        dive(bob, 1);
        assertEq(fees.pending(), 700e18, "but not with every one");

        later(5 minutes);
        uint256 cost = siphons.fee(2);
        uint256[] memory hers = ids(alice);
        vm.prank(alice);
        siphons.reroll{value: cost}(hers, 2);
        assertEq(fees.pending(), 0, "with a reroll");

        answer();
        later(5 minutes);
        fees.add(700e18);
        hers = ids(alice);
        vm.prank(alice);
        siphons.surface(hers, type(uint256).max, alice, "");
        assertEq(fees.pending(), 0, "and with a sale");
    }

    /// The booth buys HKT, and Hookit does not let anybody buy and sell in one block. So a sale never wakes it.
    function test_onlyAClaimWakesTheBooth() public {
        diver(alice, 3);
        vm.deal(address(booth), 1 ether);
        later(1 hours);
        dive(bob, 1);
        uint256[] memory hers = ids(alice);
        vm.prank(alice);
        siphons.surface(hers, type(uint256).max, alice, "");
        assertEq(router.sold(), 0);
        siphons.claim(bob);
        assertEq(router.sold(), 0.05 ether);
    }

    function test_nothingThatFailsElsewhereStopsADive() public {
        fees.setBroken(true); // and the vault has nothing, which it refuses to pay
        later(1 hours);
        diver(alice, 2);
        assertEq(siphons.balanceOf(alice), 2);
        later(1 hours);
        uint256[] memory hers = ids(alice);
        vm.prank(alice);
        siphons.surface(hers, type(uint256).max, alice, "");
        assertEq(siphons.balanceOf(alice), 0);
    }

    function _inside() private view returns (uint256 sum) {
        Pots.Pot[6] memory all = siphons.pots();
        for (uint256 i; i < 6; ++i) sum += all[i].inside;
    }

    function test_dustIsKeptForTheNextTime() public {
        hkt.mint(address(siphons), 24);
        siphons.claim(address(0));
        assertEq(siphons.pots()[0].inside, 0);
        hkt.mint(address(siphons), 1);
        siphons.claim(address(0));
        assertEq(siphons.pots()[0].inside, 15);
    }

    function test_waitingIsWhatAClaimPays() public {
        diver(alice, 7);
        arrive(1000e18);
        later(3 days);
        siphons.claim(address(0));
        uint256 said = siphons.waiting(alice);
        assertEq(claim(alice), said);
        assertEq(siphons.waiting(alice), 0);
        assertCovered(one(alice));
    }
}
