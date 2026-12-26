// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Test} from "forge-std/Test.sol";
import {Siphons} from "../src/Siphons.sol";
import {Till} from "../src/Till.sol";
import {ICoin} from "../src/interfaces/Hookit.sol";
import {Pots} from "../src/parts/Pots.sol";
import {World} from "./World.sol";
import {MockEntropy, MockFees, MockHolders, MockRouter, MockToken} from "./mocks/Mocks.sol";

/// Five people who do everything there is to do, in any order, with Pyth answering whenever it likes and money coming in.
contract Crowd is Test {
    Siphons public immutable SIPHONS;
    Till private immutable TILL;
    MockToken private immutable COIN_;
    MockToken private immutable HKT;
    MockEntropy private immutable PYTH;
    MockFees private immutable FEES;
    MockHolders private immutable HOLDERS;

    address[] public people;
    uint256 public came; // HKT, from everywhere
    uint256 public paid;
    uint64[] private _open;
    uint256 private _luck;
    mapping(bytes32 => uint256) public done;

    constructor(Siphons siphons, MockToken coin, MockToken hkt, MockEntropy pyth, MockFees fees, MockHolders holders) {
        (SIPHONS, TILL, COIN_, HKT, PYTH, FEES, HOLDERS) = (siphons, siphons.TILL(), coin, hkt, pyth, fees, holders);
        for (uint256 i; i < 5; ++i) people.push(makeAddr(string.concat("diver ", vm.toString(i))));
        for (uint256 i; i < 5; ++i) {
            vm.startPrank(people[i]);
            coin.approve(address(siphons), type(uint256).max);
            hkt.approve(address(siphons.TILL()), type(uint256).max);
            vm.stopPrank();
            vm.deal(people[i], 1000 ether);
        }
    }

    function everybody() external view returns (address[] memory) { return people; }
    function _who(uint256 seed) private view returns (address) { return people[seed % 5]; }

    function _some(address who, uint256 most, uint256 seed) private view returns (uint256[] memory some) {
        uint256 has = SIPHONS.balanceOf(who);
        uint256 n = bound(seed, 0, has < most ? has : most);
        some = new uint256[](n);
        uint256[40] memory bits = SIPHONS.creaturesOf(who);
        uint256 start = uint256(keccak256(abi.encode(seed))) % 10_000;
        uint256 found;
        for (uint256 i; i < 10_000 && found < n; ++i) {
            uint256 id = (start + i) % 10_000 + 1;
            if (bits[id >> 8] >> (id & 255) & 1 != 0) some[found++] = id;
        }
    }

    function _remember(uint64 before) private {
        for (uint64 draw = before + 1; draw <= PYTH.last(); ++draw) _open.push(draw);
    }

    function buy(uint256 who, uint256 spend, uint256 many, bool withHkt) external {
        address one = _who(who);
        spend = bound(spend, 0, withHkt ? 6_000e18 : 0.012 ether);
        many = bound(many, 0, 60);
        if (withHkt) HKT.mint(one, spend);
        uint256 worth = withHkt ? spend : spend * 500_000;
        if (worth * 97 / 100 / 100 > COIN_.balanceOf(address(TILL.ROUTER()))) return; // sold out
        uint64 before = PYTH.last();
        ICoin coin = ICoin(address(COIN_));
        uint256 value = (withHkt ? 0 : spend) + SIPHONS.fee(many);
        vm.prank(one);
        TILL.buy{value: value}(coin, withHkt, spend, 0, many, block.timestamp);
        _remember(before);
        ++done["buy"];
    }

    function reroll(uint256 who, uint256 most, uint256 seed) external {
        address one = _who(who);
        uint256[] memory back = _some(one, most % 12, seed);
        uint256 have = SIPHONS.changeOf(one) + back.length * (1e18 - SIPHONS.toll());
        uint256 many = bound(seed, 0, have / 1e18 < 50 ? have / 1e18 : 50);
        uint64 before = PYTH.last();
        uint256 value = SIPHONS.fee(many);
        vm.prank(one);
        SIPHONS.reroll{value: value}(back, many);
        _remember(before);
        ++done["reroll"];
    }

    function surface(uint256 who, uint256 most, uint256 seed, uint256 part, bool sell) external {
        address one = _who(who);
        uint256[] memory back = _some(one, most % 12, seed);
        uint256 have = SIPHONS.changeOf(one) + back.length * (1e18 - SIPHONS.toll());
        uint256 coins = part % 4 == 0 ? type(uint256).max : bound(part, 0, have);
        vm.prank(one);
        if (sell && have > 1e6 && (coins > 1e6)) SIPHONS.surface(back, coins, address(TILL), abi.encode(true, 0, block.timestamp));
        else SIPHONS.surface(back, coins, one, "");
        ++done["surface"];
    }

    function redive(uint256 who, uint256 amount, uint256 many, uint256 to) external {
        address one = _who(who);
        amount = bound(amount, 0, COIN_.balanceOf(one));
        many = bound(many, 0, amount / 1e18);
        uint64 before = PYTH.last();
        uint256 value = SIPHONS.fee(many);
        address other = _who(to);
        vm.prank(one);
        SIPHONS.dive{value: value}(amount, many, other);
        _remember(before);
        ++done["dive"];
    }

    function restyle(uint256 who, uint256 seed) external {
        address one = _who(who);
        uint256[] memory some = _some(one, 1, seed | 1);
        if (some.length == 0 || SIPHONS.changeOf(one) < SIPHONS.toll()) return;
        (uint256 kind, uint256 held, uint256 last) = (SIPHONS.speciesOf(some[0]), 0, some[0]);
        while (last < 10_000 && SIPHONS.speciesOf(last + 1) == kind) ++last;
        for (uint256 id = last; id > 0 && SIPHONS.speciesOf(id) == kind; --id) if (SIPHONS.inTheWater(id)) ++held;
        if (held == 0) return;
        uint64 before = PYTH.last();
        uint256 value = SIPHONS.fee(1);
        vm.prank(one);
        SIPHONS.restyle{value: value}(some[0]);
        _remember(before);
        ++done["restyle"];
    }

    function send(uint256 who, uint256 to, uint256 most, uint256 seed) external {
        address one = _who(who);
        uint256[] memory some = _some(one, most % 12, seed);
        for (uint256 i; i < some.length; ++i) {
            vm.prank(one);
            SIPHONS.transferFrom(one, _who(to), some[i]);
        }
        ++done["send"];
    }

    /// Pyth answers one of the open dives, any of them.
    function answer(uint256 which) external {
        if (_open.length == 0) return;
        which %= _open.length;
        uint64 draw = _open[which];
        _open[which] = _open[_open.length - 1];
        _open.pop();
        require(PYTH.reveal(draw, keccak256(abi.encode(++_luck, "crowd"))), "the answer failed");
        ++done["answer"];
    }

    function giveUp(uint256 which) external {
        if (_open.length == 0) return;
        uint64 draw = _open[which % _open.length];
        (address one, uint40 at, uint16 many,) = SIPHONS.dives(draw);
        if (many == 0 || block.timestamp < at + 1 hours) return;
        vm.prank(one);
        SIPHONS.giveUp(draw);
        ++done["giveUp"];
    }

    function earn(uint256 amount, uint256 how) external {
        amount = bound(amount, 0, 1e24);
        came += amount;
        if (how % 3 == 0) FEES.add(amount);
        else if (how % 3 == 1) HOLDERS.add(address(SIPHONS), amount);
        else HKT.mint(address(SIPHONS), amount);
        ++done["earn"];
    }

    function claim(uint256 who) external {
        address one = _who(who);
        uint256 before = HKT.balanceOf(one);
        uint256 said = SIPHONS.claim(one);
        assertEq(HKT.balanceOf(one) - before, said);
        paid += said;
        ++done["claim"];
    }

    function wait_(uint256 time) external {
        vm.warp(vm.getBlockTimestamp() + bound(time, 0, 5 days));
    }
}

contract BooksTest is World {
    Crowd private _crowd;

    function setUp() public override {
        super.setUp();
        start();
        _crowd = new Crowd(siphons, coin, hkt, entropy, fees, holders);
        targetContract(address(_crowd));
    }

    /// After anything that anybody does: every creature has its coin, everybody's change is there, the HKT covers what is
    /// owed, the shares of the pots are those of the people, and nobody was paid more than has come in.
    function invariant_booksAreRight() public view {
        address[] memory people = _crowd.everybody();
        assertCovered(people);
        uint256 creatures;
        uint256 turning; // creatures that are changing their looks right now: nobody's, and not in the water either
        for (uint64 draw = 1; draw <= entropy.last(); ++draw) {
            (,,, uint16 looksOf) = siphons.dives(draw);
            if (looksOf == 0) continue;
            ++turning;
            assertFalse(siphons.inTheWater(looksOf));
        }
        uint256[6] memory shares;
        for (uint256 i; i < people.length; ++i) {
            uint256 many = siphons.balanceOf(people[i]);
            uint256[] memory all = ids(people[i]);
            uint256 seen;
            for (uint256 k; k < all.length; ++k) {
                assertEq(siphons.ownerOf(all[k]), people[i]);
                seen |= 1 << siphons.speciesOf(all[k]);
            }
            (uint256 n, uint256 which) = siphons.logOf(people[i]);
            assertEq(which, seen, "the log names what is there");
            uint256 bits;
            for (uint256 k; k < 151; ++k) bits += seen >> k & 1;
            assertEq(n, bits, "and counts it");
            creatures += many;
            shares[0] += many;
            for (uint256 p = 1; p < 6; ++p) if (n >= siphons.depth(p)) shares[p] += many;
        }
        assertEq(siphons.totalSupply(), creatures + turning);
        uint256[40] memory held = siphons.held();
        uint256 out;
        for (uint256 k; k < 40; ++k) for (uint256 word = held[k]; word != 0; word &= word - 1) ++out;
        assertEq(out, creatures + turning, "the water knows what is out of it");
        Pots.Pot[6] memory pots = siphons.pots();
        for (uint256 p; p < 6; ++p) assertEq(pots[p].shares, shares[p], "the pots know who shares them");
        assertLe(_crowd.paid(), _crowd.came());
        assertEq(address(siphons).balance, 0);
        assertEq(address(till).balance, 0);
        assertEq(coin.balanceOf(address(till)), 0);
        assertEq(hkt.balanceOf(address(till)), 0);
    }

    /// In the end everybody can leave with everything, and next to nothing stays behind.
    function afterInvariant() public {
        answer();
        address[] memory people = _crowd.everybody();
        later(1);
        for (uint256 i; i < people.length; ++i) {
            siphons.claim(people[i]);
            uint256[] memory all = ids(people[i]);
            uint256 want = siphons.changeOf(people[i]) + all.length * 0.95e18;
            uint256 before = coin.balanceOf(people[i]);
            vm.prank(people[i]);
            siphons.surface(all, type(uint256).max, people[i], "");
            assertEq(coin.balanceOf(people[i]) - before, want);
            siphons.claim(people[i]);
        }
        assertEq(coin.balanceOf(address(siphons)), 0);
        assertEq(siphons.totalSupply(), 0);
        Pots.Pot[6] memory pots = siphons.pots();
        for (uint256 p; p < 6; ++p) assertEq(pots[p].shares, 0);
        string[10] memory kinds = ["buy", "reroll", "restyle", "surface", "dive", "send", "answer", "giveUp", "earn", "claim"];
        for (uint256 i; i < 10; ++i) if (bytes(vm.envOr("SAY", string(""))).length != 0) emit log_named_uint(kinds[i], _crowd.done(bytes32(bytes(kinds[i]))));
    }
}
