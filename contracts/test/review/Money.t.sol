// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Siphons} from "../../src/Siphons.sol";
import {Till} from "../../src/Till.sol";
import {ICoin} from "../../src/interfaces/Hookit.sol";
import {Once} from "../../src/parts/Once.sol";
import {Pots} from "../../src/parts/Pots.sol";
import {Species} from "../../src/parts/Species.sol";
import {VmSafe} from "forge-std/Vm.sol";
import {World} from "../World.sol";
import {MockEntropy, MockToken} from "../mocks/Mocks.sol";

/// By an AI reviewer: attacks on the money, one by one. What they found is fixed, and here is what holds now. The random crowd
/// is in Crowd.t.sol.
contract MoneyAttacksTest is World {
    function setUp() public override {
        super.setUp();
        start();
    }

    // ---- promise 5: splitting up over many wallets earns nothing extra

    /// The same creatures, once in one wallet and once dealt over several, one of each species to a wallet.
    function _split(address from, uint160 to, uint256 wallets) private {
        uint256[] memory all = ids(from);
        uint256 before = type(uint256).max;
        uint256 at; // the next wallet
        uint256 n; // how many of this species were dealt
        for (uint256 i; i < all.length; ++i) {
            uint256 kind = siphons.speciesOf(all[i]);
            if (kind != before) (before, n) = (kind, 0);
            if (++n > wallets) continue; // every wallet has one, the rest stays where it is and earns in the first pot
            address who = address(to + uint160(at++ % wallets));
            vm.prank(from);
            siphons.transferFrom(from, who, all[i]);
        }
    }

    function _splitting(uint256 mine, uint256 wallets) private {
        address collector = address(uint160(0xC0000));
        for (uint256 i; i < 40; ++i) diver(address(uint160(0xC0000 + i)), 50); // forty people with fifty each
        for (uint256 left = mine; left != 0;) {
            uint256 now_ = left < 100 ? left : 100;
            diver(alice, now_);
            left -= now_;
        }
        fees.add(1_000_000e18);
        siphons.claim(address(0));
        uint256 state = vm.snapshotState();
        emit log_named_uint("creatures", mine);
        uint256 species_ = species(alice);
        emit log_named_uint("species in one wallet", species_);

        later(10 days);
        uint256 together = siphons.claim(alice);
        uint256 collectorThen = siphons.claim(collector);
        vm.revertToState(state);

        Pots.Pot[6] memory a = siphons.pots();
        _split(alice, 0xA0000, wallets);
        Pots.Pot[6] memory b = siphons.pots();
        for (uint256 p = 1; p < 5; ++p) {
            if (a[p].shares == 0) continue;
            uint256 others = a[p].shares - (species_ >= siphons.depth(p) ? mine : 0);
            emit log_named_string(
                string.concat("part of the pot that starts at ", vm.toString(siphons.depth(p)), " species"),
                string.concat(vm.toString((a[p].shares - others) * 100 / a[p].shares), "% -> ", vm.toString((b[p].shares - others) * 100 / b[p].shares), "%")
            );
        }
        later(10 days);
        uint256 apart = siphons.claim(alice);
        for (uint256 i; i < wallets; ++i) apart += siphons.claim(address(uint160(0xA0000 + i)));
        uint256 collectorNow = siphons.claim(collector);
        emit log_named_uint("wallets", wallets);
        emit log_named_decimal_uint("HKT in ten days, one wallet", together, 18);
        emit log_named_decimal_uint("HKT in ten days, split up", apart, 18);
        emit log_named_decimal_uint("a collector with fifty, before", collectorThen, 18);
        emit log_named_decimal_uint("a collector with fifty, after", collectorNow, 18);
        assertLe(apart, together, "splitting up earns nothing extra");
        assertGe(collectorNow, collectorThen, "and nobody pays for it");
    }

    function test_splittingAThousand() public { _splitting(1000, 12); }
    function test_splittingThreeHundred() public { _splitting(300, 3); }
    function test_splittingAHundred() public { _splitting(100, 3); }

    /// The smallest case: six creatures of three species.
    function test_splittingSix() public {
        for (uint256 i; i < 100; ++i) dive(address(uint160(0xC0000 + i)), 100);
        answer();
        _hand(alice, 1, 2); // 1 to 173 are one species, 174 to 344 the next
        _hand(alice, 174, 2);
        _hand(alice, 9985, 2);
        assertEq(species(alice), 3);
        assertEq(siphons.balanceOf(alice), 6);
        uint256 shares = siphons.pots()[1].shares;
        vm.startPrank(alice);
        siphons.transferFrom(alice, bob, 2);
        siphons.transferFrom(alice, bob, 175);
        siphons.transferFrom(alice, bob, 9986);
        vm.stopPrank();
        assertEq(species(bob), 3);
        assertEq(siphons.pots()[1].shares, shares, "the same shares for the same creatures");
    }

    function _hand(address who, uint256 first, uint256 many) private {
        for (uint256 id = first; id < first + many; ++id) {
            address has = siphons.ownersOf(id, id)[0];
            if (has == who) continue;
            vm.prank(has);
            siphons.transferFrom(has, who, id);
        }
    }

    // ---- promise 6: if one of Hookit's contracts fails, dives, sales and payouts go on without it

    /// Whatever Hookit's two contracts do instead of paying: say nothing, burn all gas, refuse, never end, or talk too much.
    function test_nothingThatHookitDoesShutsTheDoor() public {
        diver(alice, 2);
        fees.add(1000e18);
        siphons.claim(address(0));
        later(1 hours);
        bytes[5] memory ways = [bytes(hex"00"), hex"fe", hex"60006000fd", hex"5b600056", hex"620fffff6000f3"];
        uint256[] memory hers = ids(alice);
        uint256 cost = siphons.fee(1);
        give(bob, 1e18);
        for (uint256 i; i < 5; ++i) {
            vm.etch(address(holders), ways[i]);
            vm.etch(address(fees), ways[i]);
            uint256 state = vm.snapshotState();
            vm.prank(alice);
            siphons.surface{gas: 10_000_000}(hers, type(uint256).max, alice, "");
            assertEq(coin.balanceOf(alice), 1.9e18);
            vm.revertToState(state);
            vm.prank(alice);
            siphons.reroll{value: cost, gas: 10_000_000}(hers, 1);
            vm.revertToState(state);
            vm.prank(bob);
            siphons.dive{value: cost, gas: 10_000_000}(1e18, 1, bob);
            vm.revertToState(state);
            assertGt(siphons.claim{gas: 10_000_000}(alice), 0);
            vm.revertToState(state);
        }
    }

    /// A vault that burns all the gas that it gets: how much does somebody need to leave with one creature?
    function test_aVaultThatBurnsAllGas() public {
        diver(alice, 1);
        later(1 hours);
        uint256[] memory hers = ids(alice);
        uint256 state = vm.snapshotState();
        emit log_named_uint("gas to leave, all well", _least(hers));
        vm.revertToState(state);
        vm.etch(address(holders), hex"fe");
        emit log_named_uint("gas to leave, one burns it all", _least(hers));
        vm.revertToState(state);
        vm.etch(address(holders), hex"fe");
        vm.etch(address(fees), hex"fe");
        uint256 most = _least(hers);
        emit log_named_uint("gas to leave, both burn it all", most);
        assertLt(most, 7_000_000, "fits into a transaction on Ink");
    }

    function _least(uint256[] memory back) private returns (uint256) {
        (uint256 low, uint256 high) = (0, 2_000_000_000);
        while (high - low > 1000) {
            uint256 middle = (low + high) / 2;
            uint256 state = vm.snapshotState();
            vm.cool(address(siphons));
            vm.prank(alice);
            try siphons.surface{gas: middle}(back, type(uint256).max, alice, "") { high = middle; } catch { low = middle; }
            vm.revertToState(state);
        }
        return high;
    }

    /// Hookit's coin reverts when it cannot pay, like the stand in. One that only said no would bring nobody coins either.
    function test_noCoinsForNothing() public {
        diver(alice, 5);
        vm.mockCall(address(coin), abi.encodeWithSelector(MockToken.transferFrom.selector, bob, address(siphons), 5e18), abi.encode(false));
        vm.startPrank(bob);
        vm.expectRevert();
        siphons.dive(5e18, 0, bob); // he has none, and has allowed nothing
        vm.stopPrank();
        assertEq(siphons.changeOf(bob), 0);
    }

    // ---- how fast a pot lets go

    function test_askingAllTheTimeLetsMoreOut() public {
        diver(alice, 1);
        fees.add(1000e18);
        siphons.claim(address(0));
        uint256 state = vm.snapshotState();
        later(1 days);
        siphons.claim(address(0));
        emit log_named_decimal_uint("first pot after a day, asked once", siphons.pots()[0].inside, 18);
        vm.revertToState(state);
        for (uint256 i; i < 2880; ++i) {
            later(30);
            siphons.claim(address(0));
        }
        emit log_named_decimal_uint("first pot after a day, asked every 30 seconds", siphons.pots()[0].inside, 18);
        assertApproxEqRel(siphons.pots()[0].inside, 600e18 * uint256(367_879) / 1e6, 1e15, "63% are out, and never more");
    }

    // ---- the booth

    /// HKT that a marketplace has paid goes on, whether the ETH in the booth can be sold or not, and a purchase that failed
    /// does not use up the minute.
    function test_theBoothPassesHktOnAndTriesAgain() public {
        diver(alice, 1);
        hkt.mint(address(booth), 100e18);
        vm.deal(address(booth), 1 ether);
        bytes memory code = address(router).code;
        vm.etch(address(router), hex"60006000fd"); // Hookit has closed the bridge or moved to another router
        siphons.claim(alice);
        assertEq(hkt.balanceOf(address(booth)), 0, "it goes on");
        assertEq(address(booth).balance, 1 ether, "and the ETH waits");
        vm.etch(address(router), code);
        siphons.claim(alice);
        assertEq(router.sold(), 0.05 ether);
    }

    // ---- leaving something out of a claim or a dive on purpose

    /// Fee Forward and the vault as costly as on Ink. Is there any amount of gas with which a call works and skips them?
    function test_noGasLeavesOutACollection() public {
        diver(alice, 2);
        later(1 hours);
        fees.add(1000e18);
        siphons.claim(address(0));
        later(1 hours);
        Costly costly = new Costly();
        bytes memory code = address(costly).code;
        vm.etch(address(fees), code);
        vm.etch(address(holders), code);
        vm.store(address(fees), 0, 0); // where the stand in had something else
        uint256[] memory none;
        uint256 skipped;
        uint256 worked;
        for (uint256 gas_ = 60_000; gas_ < 1_600_000; gas_ += 4_000) {
            for (uint256 how; how < 2; ++how) {
                uint256 state = vm.snapshotState();
                vm.cool(address(siphons));
                vm.cool(address(fees));
                vm.cool(address(holders));
                bool ok;
                vm.prank(alice);
                if (how == 0) try siphons.claim{gas: gas_}(alice) { ok = true; } catch {}
                else try siphons.surface{gas: gas_}(none, 0, alice, "") { ok = true; } catch {}
                if (ok) {
                    ++worked;
                    if (Costly(address(fees)).done() == 0 || Costly(address(holders)).done() == 0) {
                        ++skipped;
                        emit log_named_uint(how == 0 ? "claim skipped with" : "surface skipped with", gas_);
                    }
                }
                vm.revertToState(state);
            }
        }
        emit log_named_uint("worked", worked);
        assertGt(worked, 100);
        assertEq(skipped, 0);
    }

    /// Once in five minutes somebody collects for everybody. A wallet that has asked for the gas a moment before does not know.
    function test_gasJumpsWhenItIsTimeToCollect() public {
        bytes memory code = address(new Costly()).code;
        diver(alice, 3);
        give(alice, 4e18);
        fees.add(1000e18);
        siphons.claim(alice);
        later(1 hours);
        fees.add(1000e18);
        siphons.claim(alice);
        vm.etch(address(fees), code);
        vm.etch(address(holders), code);
        // both have worked before, so nothing there is written for the first time
        later(5 minutes);
        vm.prank(alice);
        siphons.surface(new uint256[](0), 0, alice, "");
        later(10);
        hkt.mint(address(siphons), 1000e18);
        string[3] memory names = ["throwing one back", "diving for one", "buying one through the till"];
        for (uint256 how; how < 3; ++how) {
            uint256 before = _need(how);
            uint256 state = vm.snapshotState();
            later(5 minutes);
            uint256 after_ = _need(how);
            emit log_named_string(names[how], string.concat(vm.toString(before), " gas, five minutes later ", vm.toString(after_)));
            assertFalse(_try(how, before * 3 / 2), "half as much again on top does not help");
            vm.revertToState(state);
        }
    }

    function _need(uint256 how) private returns (uint256) {
        (uint256 low, uint256 high) = (0, 10_000_000);
        while (high - low > 500) {
            uint256 middle = (low + high) / 2;
            if (_try(how, middle)) high = middle;
            else low = middle;
        }
        return high;
    }

    function _try(uint256 how, uint256 gas_) private returns (bool ok) {
        uint256 state = vm.snapshotState();
        uint256[] memory it = ids(alice);
        assembly { mstore(it, 1) }
        uint256 cost = siphons.fee(1);
        address[7] memory all = [address(siphons), address(fees), address(holders), address(hkt), address(coin), address(entropy), address(router)];
        for (uint256 i; i < 7; ++i) vm.cool(all[i]);
        vm.prank(alice);
        if (how == 0) try siphons.surface{gas: gas_}(it, type(uint256).max, alice, "") { ok = true; } catch {}
        else if (how == 1) try siphons.dive{value: cost, gas: gas_}(1e18, 1, alice) { ok = true; } catch {}
        else try till.buy{value: 0.01 ether, gas: gas_}(ICoin(address(coin)), false, 0.0003 ether, 0, 1, block.timestamp) { ok = true; } catch {}
        vm.revertToState(state);
    }

    // ---- somebody who gets control in the middle

    /// Everything that is open while something else is going on, from every place where a stranger gets control.
    function test_inTheMiddleOfEverything() public {
        Intruder x = new Intruder(siphons, entropy);
        give(address(x), 40e18);
        vm.deal(address(x), 10 ether);
        diver(address(x), 6);
        diver(bob, 3);
        vm.prank(address(x));
        siphons.dive(10e18, 0, address(x));
        address[] memory people = new address[](3);
        (people[0], people[1], people[2]) = (address(x), bob, carol);
        uint256[] memory hers = ids(address(x));
        // a dive that is late, so that the intruder can call it off from inside
        uint256 cost = siphons.fee(2);
        vm.prank(address(x));
        siphons.dive{value: cost}(0, 2, address(x));
        uint64 old = entropy.last();
        later(1 hours);
        fees.add(1000e18);

        uint256 more = siphons.fee(1) + 1 ether;
        // the change from paying Pyth too much, in a reroll
        x.arm(hers[1], hers[2], carol, old, 1);
        vm.prank(address(x));
        siphons.reroll{value: more}(only(hers[0]), 1);
        assertEq(x.calls(), 1);
        assertCovered(people);
        // the change in a restyle: the creature that waits must not be hers to send
        x.arm(hers[3], hers[3], carol, entropy.last(), 2);
        vm.prank(address(x));
        siphons.restyle{value: more}(hers[3]);
        assertEq(x.calls(), 2);
        assertEq(x.stolen(), 0, "nobody's, so nobody can send it");
        assertCovered(people);
        // coins with a wish
        x.arm(hers[4], hers[5], carol, entropy.last(), 1);
        vm.prank(address(x));
        siphons.surface(new uint256[](0), 1e18, address(x), "x");
        assertEq(x.calls(), 3);
        assertCovered(people);
        answer();
        assertCovered(people);
        // a creature that arrives, with everything open
        uint256[] memory his = ids(bob);
        x.arm(his[0], his[0], carol, 0, 3);
        vm.prank(bob);
        siphons.safeTransferFrom(bob, address(x), his[0]);
        assertEq(x.calls(), 5, "and once more for the coins");
        assertCovered(people);
        assertEq(address(siphons).balance, 0);
    }

    // ---- gas of an answer. Run with --isolate.

    /// As dear as it can get: everybody's pots flow for the very first time, the diver has five marks and a purse that were
    /// never written, reaches the last depth with this creature, and it is the last one in the water.
    function test_gasOfTheDearestAnswer() public {
        for (uint256 i; i < 99; ++i) dive(carol, 100);
        dive(bob, 99);
        answer();
        assertEq(siphons.totalSupply(), 9_999);
        uint256 missing;
        for (uint256 id = 1; id <= COUNT; ++id) if (siphons.inTheWater(id)) missing = id;
        uint256 kind = siphons.speciesOf(missing);
        // alice gets one of every other species, bob one of every species
        for (uint256 id = 1; id <= COUNT;) {
            (uint256 s,, uint256 last) = Species.at(id);
            uint256 n;
            for (uint256 k = id; k <= last && n < 2; ++k) {
                address has = siphons.ownersOf(k, k)[0];
                if (has == address(0)) continue;
                address to = n == 0 ? bob : alice;
                if (to == alice && s == kind) break;
                ++n;
                if (has == to) continue;
                vm.prank(has);
                siphons.transferFrom(has, to, k);
            }
            id = last + 1;
        }
        assertEq(species(alice), 150);
        assertEq(species(bob), 151);
        fees.add(1_000_000e18);
        siphons.claim(address(0));
        dive(alice, 1);
        later(3);
        uint64 draw = entropy.last();
        (, uint32 given,) = entropy.requests(draw);
        assertTrue(entropy.reveal(draw, luck()));
        emit log_named_uint("one creature, the dearest there is", entropy.used());
        emit log_named_uint("of", given);
        assertEq(species(alice), 151);
    }

    /// The same for eight: somebody new, in a sea with fourteen left, with every pot flowing.
    function test_gasOfTheDearestEight() public {
        for (uint256 i; i < 98; ++i) dive(carol, 100);
        for (uint256 i; i < 1; ++i) dive(bob, 186);
        answer();
        assertEq(siphons.totalSupply(), 9_986);
        for (uint256 id = 1; id <= COUNT;) {
            (,, uint256 last) = Species.at(id);
            for (uint256 k = id; k <= last; ++k) {
                address has = siphons.ownersOf(k, k)[0];
                if (has == address(0)) continue;
                if (has != bob) {
                    vm.prank(has);
                    siphons.transferFrom(has, bob, k);
                }
                break;
            }
            id = last + 1;
        }
        fees.add(1_000_000e18);
        siphons.claim(address(0));
        dive(alice, 8);
        later(3);
        uint64 draw = entropy.last();
        (, uint32 given,) = entropy.requests(draw);
        assertTrue(entropy.reveal(draw, luck()));
        emit log_named_uint("eight, the dearest there is", entropy.used());
        emit log_named_uint("of", given);
        assertEq(siphons.totalSupply(), 9_994);
    }

    /// All that can come together on paper: number 10,000 is the only one in the water, so all forty words are looked through,
    /// and the diver has nothing in that last word yet.
    function _lastOneInTheSea(bool paidBefore) private returns (uint256 used, uint256 given, uint64 draw) {
        coin.mint(address(router), 1e18);
        for (uint256 i; i < 100; ++i) dive(carol, 100);
        answer();
        vm.prank(carol);
        siphons.surface(only(10_000), 0, carol, "");
        for (uint256 id = 1; id <= COUNT;) {
            (uint256 s, uint256 first, uint256 last) = Species.at(id);
            vm.prank(carol);
            siphons.transferFrom(carol, bob, first);
            if (s != 150) {
                vm.prank(carol);
                siphons.transferFrom(carol, alice, first + 1);
            }
            id = last + 1;
        }
        assertEq(species(alice), 150);
        assertEq(species(bob), 151);
        fees.add(1_000_000e18);
        siphons.claim(address(0));
        if (paidBefore) {
            later(1 days);
            siphons.claim(bob);
            siphons.claim(alice);
        }
        dive(alice, 1);
        later(3);
        draw = entropy.last();
        uint32 g;
        (, g,) = entropy.requests(draw);
        bool ok = entropy.reveal(draw, luck());
        (used, given) = (entropy.used(), g);
        emit log_named_string("the answer", ok ? "came through" : "ran out of gas");
        emit log_named_uint("used", used);
        emit log_named_uint("of", given);
    }

    /// Nobody has ever been paid and one has 150 species: only on paper.
    function test_gasOfTheVeryDearestAnswer() public {
        (,, uint64 draw) = _lastOneInTheSea(false);
        (,, uint8 status) = entropy.requests(draw);
        assertEq(status, 3, "even this one gets through");
        address[] memory people = new address[](3);
        (people[0], people[1], people[2]) = (alice, bob, carol);
        assertCovered(people);
    }

    /// The same sea once the pots have run and everybody has been paid before.
    function test_gasOfADearAnswerInRealLife() public { _lastOneInTheSea(true); }

    /// Ethereum plans to ask 97,920 instead of 20,000 for every new place in storage (EIP-8037). The gas for an answer can
    /// never be changed here. How many new places does an ordinary answer need, and would it still fit?
    function test_answersIfStorageGetsDearer() public {
        for (uint256 i; i < 10; ++i) diver(carol, 100); // the sea has seen some life, and the pots have run
        fees.add(1_000_000e18);
        siphons.claim(carol);
        later(1 days);
        siphons.claim(carol);
        _dearer("one, somebody new", alice, 1);
        _dearer("four, somebody new", makeAddr("four"), 4);
        _dearer("eight, somebody new", bob, 8);
        _dearer("one, somebody who has a thousand", carol, 1);
        _dearer("eight, somebody who has a thousand", carol, 8);
    }

    function _dearer(string memory what, address who, uint256 many) private {
        dive(who, many);
        later(3);
        uint64 draw = entropy.last();
        (, uint32 given,) = entropy.requests(draw);
        uint256 state = vm.snapshotState();
        vm.startStateDiffRecording();
        assertTrue(entropy.reveal(draw, keccak256(abi.encode(what))));
        uint256 used = entropy.used();
        VmSafe.AccountAccess[] memory all = vm.stopAndReturnStateDiff();
        uint256 fresh;
        for (uint256 i; i < all.length; ++i) {
            for (uint256 k; k < all[i].storageAccesses.length; ++k) {
                VmSafe.StorageAccess memory one_ = all[i].storageAccesses[k];
                if (one_.account == address(siphons) && one_.isWrite && one_.previousValue == 0 && one_.newValue != 0) ++fresh;
            }
        }
        vm.revertToState(state);
        entropy.reveal(draw, keccak256(abi.encode(what)));
        uint256 then = used + fresh * 77_920;
        emit log_named_string(what, string.concat(
            vm.toString(used), " of ", vm.toString(given), " today, ", vm.toString(fresh), " new places, so ", vm.toString(then)
        ));
        assertLt(then * 11 / 10, given, "it fits, with room to spare");
    }

    /// Throwing back many at once, and leaving with them.
    function test_gasOfThrowingBackMany() public {
        for (uint256 i; i < 6; ++i) diver(alice, 100);
        fees.add(1e24);
        siphons.claim(alice);
        later(1 days);
        uint256[] memory all = ids(alice);
        for (uint256 n = 1; n <= 256; n *= 4) {
            uint256[] memory back = new uint256[](n);
            for (uint256 i; i < n; ++i) back[i] = all[i];
            uint256 state = vm.snapshotState();
            vm.prank(alice);
            uint256 before = gasleft();
            siphons.surface(back, type(uint256).max, alice, "");
            emit log_named_uint(string.concat("gas to leave with ", vm.toString(n)), before - gasleft());
            vm.revertToState(state);
        }
    }

    /// A restyle that Pyth never answered: the creature comes back, the toll does not.
    function test_callingOffARestyleKeepsTheToll() public {
        diver(alice, 1);
        give(alice, 1e18);
        uint256 id = ids(alice)[0];
        uint256 cost = siphons.fee(1);
        vm.startPrank(alice);
        siphons.dive(1e18, 0, alice);
        siphons.restyle{value: cost}(id);
        later(1 hours);
        siphons.giveUp(entropy.last());
        vm.stopPrank();
        assertEq(siphons.ownerOf(id), alice);
        assertEq(siphons.changeOf(alice), 0.95e18);
    }

    // ---- small and huge

    /// Whatever is in the pots, and however often somebody asks, nobody's pay can be ground down by asking for them.
    function test_grindingSomebodysPay() public {
        diver(alice, 1);
        fees.add(1e24);
        siphons.claim(address(0));
        uint256 state = vm.snapshotState();
        later(2000);
        uint256 once_ = siphons.claim(alice);
        vm.revertToState(state);
        uint256 often;
        for (uint256 i; i < 2000; ++i) {
            later(1);
            vm.prank(bob);
            often += siphons.claim(alice);
        }
        assertGe(often + 6 * 2000, once_, "at most a few of the smallest units for each");
    }

    function testFuzz_hugeAndTiny(uint256 amount, uint256 time) public {
        amount = bound(amount, 0, 1e45);
        time = bound(time, 0, 1000 * 365 days);
        diver(alice, 3);
        hkt.mint(address(siphons), amount);
        siphons.claim(alice);
        vm.warp(vm.getBlockTimestamp() + time);
        siphons.claim(alice);
        siphons.claim(alice);
        assertCovered(one(alice));
        assertLe(hkt.balanceOf(alice), amount);
    }
}

/// Costs about as much as Fee Forward: some of it itself, most of it in a call to itself with a limit, and what is not enough
/// makes the inner one fail while the outer one goes on.
contract Costly {
    uint256 public done;
    mapping(uint256 => uint256) private _books;

    function _pay(address, uint256) private returns (uint256) {
        for (uint256 i; i < 3; ++i) _books[i] = block.timestamp;
        try this.inner{gas: 600_000}() { done = block.timestamp; return 1; } catch { _books[0] = 0; return 0; }
    }

    function forward(address who) external returns (uint256) { return _pay(who, 0); }
    function withdraw(address who, address, address) external returns (uint256) { return _pay(who, 1); }

    function inner() external {
        for (uint256 i = 100; i < 105; ++i) _books[i] = block.timestamp;
    }
}

/// Tries everything from inside.
contract Intruder {
    Siphons private immutable S;
    MockEntropy private immutable P;
    uint256 private _one;
    uint256 private _two;
    address private _to;
    uint64 private _draw;
    uint256 private _how;
    uint256 public calls;
    uint256 public stolen;

    constructor(Siphons siphons, MockEntropy entropy) { (S, P) = (siphons, entropy); }

    function arm(uint256 a, uint256 b, address to, uint64 draw, uint256 how) external { (_one, _two, _to, _draw, _how) = (a, b, to, draw, how); }

    receive() external payable { _go(); }
    function onCoins(address, uint256, bytes calldata) external { _go(); }
    function onERC721Received(address, address, uint256, bytes calldata) external returns (bytes4) { _go(); return this.onERC721Received.selector; }

    function _busy(bytes memory why) private pure { require(bytes4(why) == Once.Busy.selector, "another reason"); }

    function _go() private {
        uint256 how = _how;
        if (how == 0) return;
        _how = 0;
        ++calls;
        uint256[] memory none;
        if (how < 3) {
            try S.claim(address(this)) { revert("claim"); } catch (bytes memory why) { _busy(why); }
            try S.surface(none, type(uint256).max, address(this), "") { revert("surface"); } catch (bytes memory why) { _busy(why); }
            try S.reroll(none, 0) { revert("reroll"); } catch (bytes memory why) { _busy(why); }
            try S.dive(0, 0, address(this)) { revert("dive"); } catch (bytes memory why) { _busy(why); }
            try S.restyle(_two) { revert("restyle"); } catch (bytes memory why) { _busy(why); }
        }
        if (how == 1) {
            // open even now: sending, calling off, answers
            S.transferFrom(address(this), _to, _one);
            S.transferFrom(address(this), address(this), _two);
            (, , uint16 many,) = S.dives(_draw);
            if (many != 0) {
                try S.giveUp(_draw) {} catch { P.reveal(_draw, keccak256("now")); }
            }
        }
        if (how == 2) {
            try S.transferFrom(address(this), _to, _one) { ++stolen; } catch {}
        }
        if (how == 3) {
            // nothing is locked while a creature arrives
            S.claim(address(this));
            uint256[] memory it = new uint256[](1);
            it[0] = _one;
            _how = 4;
            S.surface(it, type(uint256).max, address(this), "again");
            S.claim(address(this));
        }
    }
}
