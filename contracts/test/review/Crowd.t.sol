// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Test} from "forge-std/Test.sol";
import {Siphons} from "../../src/Siphons.sol";
import {Booth} from "../../src/Booth.sol";
import {Till} from "../../src/Till.sol";
import {ICoin} from "../../src/interfaces/Hookit.sol";
import {Bits} from "../../src/parts/Bits.sol";
import {Pots} from "../../src/parts/Pots.sol";
import {Species} from "../../src/parts/Species.sol";
import {World} from "../World.sol";
import {MockEntropy, MockFees, MockHolders, MockRouter, MockToken, MockWETH} from "../mocks/Mocks.sol";

/// HKT that also remembers who has sent how much to whom. The first three places are those of MockToken.
contract Ledger {
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;
    uint256 public totalSupply;
    mapping(address => mapping(address => uint256)) public sent;

    error Short();

    function mint(address to, uint256 amount) public { balanceOf[to] += amount; totalSupply += amount; }
    function approve(address who, uint256 amount) external returns (bool) { allowance[msg.sender][who] = amount; return true; }
    function transfer(address to, uint256 amount) external returns (bool) { _move(msg.sender, to, amount); return true; }
    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        if (allowance[from][msg.sender] < amount) revert Short();
        if (allowance[from][msg.sender] != type(uint256).max) allowance[from][msg.sender] -= amount;
        _move(from, to, amount);
        return true;
    }
    function burn(uint256 amount) external { if (balanceOf[msg.sender] < amount) revert Short(); balanceOf[msg.sender] -= amount; totalSupply -= amount; }
    function _move(address from, address to, uint256 amount) private {
        if (balanceOf[from] < amount) revert Short();
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        sent[from][to] += amount;
    }
}

/// A wallet with code. Whenever it gets control it works through a plan: up to three things out of everything there is.
contract Hostile {
    Siphons private immutable S;
    MockEntropy private immutable P;
    Mob private immutable M;
    uint256 public plan;
    uint256 public turns; // how often it got control
    uint256 public did; // and how many of the things it tried worked

    constructor(Siphons siphons, MockEntropy pyth) { (S, P, M) = (siphons, pyth, Mob(payable(msg.sender))); }

    function arm(uint256 plan_) external { plan = plan_; }

    receive() external payable { _go(); }
    function onCoins(address, uint256, bytes calldata) external { _go(); }
    function onERC721Received(address, address, uint256, bytes calldata) external returns (bytes4) { _go(); return this.onERC721Received.selector; }

    function _go() private {
        for (uint256 step; step < 3 && plan != 0; ++step) {
            uint256 one = plan & type(uint64).max;
            plan >>= 64;
            if (step == 0) ++turns;
            if (_do(one & 15, one >> 4)) ++did;
        }
    }

    function _do(uint256 what, uint256 seed) private returns (bool ok) {
        uint256[] memory some = M.some(address(this), 1 + seed % 3, seed);
        address other = M.person(seed >> 8);
        if (what == 0) try S.claim(address(this)) { ok = true; } catch {}
        else if (what == 1) { if (some.length != 0) try S.transferFrom(address(this), other, some[0]) { ok = true; } catch {} }
        else if (what == 2) { if (some.length != 0) try S.safeTransferFrom(address(this), other, some[0]) { ok = true; } catch {} }
        else if (what == 3) try S.giveUp(M.anyDraw(seed)) { ok = true; } catch {}
        else if (what == 4 || what == 5) try P.reveal(M.anyDraw(seed), keccak256(abi.encode(seed))) { ok = true; } catch {}
        else if (what == 6) try S.surface(some, type(uint256).max, address(this), "more") { ok = true; } catch {}
        else if (what == 7) try S.reroll{value: address(this).balance / 10}(some, some.length / 2) { ok = true; } catch {}
        else if (what == 8) { if (some.length != 0) try S.restyle{value: address(this).balance / 10}(some[0]) { ok = true; } catch {} }
        else if (what == 9) try S.dive{value: address(this).balance / 10}(M.coin().balanceOf(address(this)), 1 + seed % 3, other) { ok = true; } catch {}
        else if (what == 10) { if (some.length != 0) try S.transferFrom(address(this), address(this), some[0]) { ok = true; } catch {} }
        else if (what == 11) try M.booth().turn() { ok = true; } catch {}
        else if (what == 12) try M.fees().forward(address(0)) { ok = true; } catch {}
        else if (what == 13) try S.claim(other) { ok = true; } catch {}
        else if (what == 14) try M.till().buy{value: address(this).balance / 100}(ICoin(address(M.coin())), false, address(this).balance / 100_000, 0, 2, block.timestamp) { ok = true; } catch {}
        else if (what == 15) { uint256 has = M.hkt().balanceOf(address(this)); if (has != 0) { M.hkt().transfer(address(S), has / 2); ok = true; } }
    }
}

/// By an AI reviewer. Four people and three hostile contracts do everything there is to do, from the first second of the launch
/// on, with Pyth answering late, twice, too poorly or in any order. Next to the contract it keeps books of its own.
contract Mob is Test {
    uint256 private constant COIN = 1e18;
    uint256 public constant N = 7;

    Siphons public immutable S;
    Till public immutable till;
    Booth public immutable booth;
    MockToken public immutable coin;
    Ledger public immutable hkt;
    MockWETH private immutable WETH;
    MockEntropy private immutable PYTH;
    MockFees public immutable fees;
    MockHolders private immutable HOLDERS;

    address[N] public people;
    uint256 private _luck;
    mapping(bytes32 => uint256) public done;

    // books of our own
    uint256 public strayed; // coins that were sent straight to Siphons
    mapping(address => uint256) public earned; // HKT times 1e18 that each has a right to, by who held what for how long
    uint256 public flows;
    uint256 public actions;
    uint64 public low = 2; // all dives before this one are done

    struct Before { uint256 since; Pots.Pot[6] pots; uint256[N] creatures; uint256[N] species; }

    constructor(Siphons siphons, MockToken coin_, Ledger hkt_, MockWETH weth, MockEntropy pyth, MockFees fees_, MockHolders holders) {
        (S, till, booth, coin, hkt, WETH, PYTH, fees, HOLDERS) = (siphons, siphons.TILL(), siphons.BOOTH(), coin_, hkt_, weth, pyth, fees_, holders);
        for (uint256 i; i < N; ++i) {
            people[i] = i < 4 ? makeAddr(string.concat("person ", vm.toString(i))) : address(new Hostile(siphons, pyth));
            vm.startPrank(people[i]);
            coin_.approve(address(siphons), type(uint256).max);
            hkt_.approve(address(till), type(uint256).max);
            vm.stopPrank();
            vm.deal(people[i], 1000 ether);
        }
    }

    /// Everybody has something: one all 151 species, others just over or under a depth, and all of them change.
    function begin() external {
        uint16[7] memory many = [uint16(2400), 300, 95, 12, 1100, 42, 3];
        for (uint256 i; i < N; ++i) {
            address one = people[i];
            uint256 coins = (uint256(many[i]) + 15) * COIN;
            vm.prank(address(till.ROUTER()));
            coin.transfer(one, coins + 5 * COIN);
            uint256 value = S.fee(many[i]);
            vm.prank(one);
            S.dive{value: value}(coins, many[i], one);
        }
        for (uint64 draw = 2; draw <= PYTH.last(); ++draw) require(PYTH.reveal(draw, keccak256(abi.encode("begin", draw))));
        for (uint256 id = 1; id <= 10_000;) {
            (, uint256 first, uint256 last) = Species.at(id);
            bool has;
            for (uint256 k = first; k <= last && !has; ++k) has = S.ownersOf(k, k)[0] == people[0];
            for (uint256 k = first; k <= last && !has; ++k) {
                address other = S.ownersOf(k, k)[0];
                if (other == address(0)) continue;
                vm.prank(other);
                S.transferFrom(other, people[0], k);
                has = true;
            }
            id = last + 1;
        }
        low = PYTH.last() + 1;
    }

    // ---- looking

    function person(uint256 seed) public view returns (address) { return people[seed % N]; }
    function since() public view returns (uint256) { return uint256(vm.load(address(S), bytes32(uint256(68)))); }
    function known() public view returns (uint256) { return uint256(vm.load(address(S), bytes32(uint256(67)))); }
    function standing(address who) public view returns (uint256 creatures, uint256 species) {
        uint256 both = uint256(vm.load(address(S), keccak256(abi.encode(who, uint256(77)))));
        return (both & type(uint128).max, both >> 128);
    }

    /// Up to so many creatures of somebody, starting somewhere.
    function some(address who, uint256 most, uint256 seed) public view returns (uint256[] memory list) {
        uint256 has = S.balanceOf(who);
        list = new uint256[](most < has ? most : has);
        if (list.length == 0) return list;
        uint256[40] memory words = S.creaturesOf(who);
        uint256 found;
        for (uint256 k; k < 40 && found < list.length; ++k) {
            uint256 at = (seed % 40 + k) % 40;
            for (uint256 word = words[at]; word != 0 && found < list.length; word &= word - 1) {
                list[found++] = at * 256 + Bits.count((word & (~word + 1)) - 1);
            }
        }
    }

    /// Any draw, preferably one that is still open.
    function anyDraw(uint256 seed) public view returns (uint64 draw) {
        uint64 last = PYTH.last();
        if (low > last) return uint64(seed % last) + 1;
        uint64 span = last - low + 1;
        draw = low + uint64(seed % span);
        for (uint256 i; i < 40; ++i) {
            (,, uint16 many,) = S.dives(draw);
            if (many != 0) return draw;
            draw = low + (draw - low + 1) % span;
        }
    }

    // ---- our own books: before anything happens we note who has what, and if the pots have run in it we share out ourselves

    function _look() private view returns (Before memory b) {
        b.since = since();
        b.pots = S.pots();
        for (uint256 i; i < N; ++i) (b.creatures[i], b.species[i]) = standing(people[i]);
    }

    function _depth(uint256 pot) private pure returns (uint256) { return [uint256(1), 3, 10, 30, 75, 151][pot]; }

    modifier noted() {
        Before memory b = _look();
        for (uint256 i = 4; i < N; ++i) {
            uint256 plan = uint256(keccak256(abi.encode("plan", ++_luck)));
            Hostile(payable(people[i])).arm(plan >> 254 == 0 ? 0 : plan & type(uint192).max);
        }
        _;
        ++actions;
        for (uint64 last = PYTH.last(); low <= last; ++low) {
            (,, uint16 many,) = S.dives(low);
            if (many != 0) break;
        }
        uint256 now_ = since();
        if (now_ != b.since) {
            assertEq(now_, block.timestamp);
            ++flows;
            uint256 passed = now_ - b.since;
            for (uint256 p; p < 6; ++p) {
                if (b.pots[p].inside == 0 || b.pots[p].shares == 0) continue;
                uint256 out = b.pots[p].inside * passed / (passed + (p == 0 ? 1 days : 10 days));
                for (uint256 i; i < N; ++i) {
                    uint256 share = b.species[i] >= _depth(p) ? b.creatures[i] : 0;
                    earned[people[i]] += out * share * 1e18 / b.pots[p].shares;
                }
            }
        }
    }

    // ---- doing

    function buy(uint256 who, uint256 spend, uint256 many, bool withHkt, uint256 extra) external noted {
        address one = person(who);
        spend = bound(spend, 1e6, withHkt ? 9_000e18 : 0.018 ether);
        many = bound(many, 0, 60);
        uint256 worth = withHkt ? spend : spend * 500_000;
        if (worth * 97 / 100 / 100 > coin.balanceOf(address(till.ROUTER()))) return;
        if (withHkt) hkt.mint(one, spend);
        uint256 value = (withHkt ? 0 : spend) + S.fee(many) + (extra % 3 != 0 ? 0.01 ether : 0);
        vm.prank(one);
        till.buy{value: value}(ICoin(address(coin)), withHkt, spend, 0, many, block.timestamp);
        ++done["buy"];
    }

    function dive(uint256 who, uint256 amount, uint256 many, uint256 to, uint256 extra) external noted {
        address one = person(who);
        amount = bound(amount, 0, coin.balanceOf(one));
        many = bound(many, 0, amount / COIN);
        uint256 value = S.fee(many) + (extra % 3 != 0 ? 0.01 ether : 0);
        vm.prank(one);
        S.dive{value: value}(amount, many, person(to));
        ++done["dive"];
    }

    function reroll(uint256 who, uint256 most, uint256 seed, uint256 extra) external noted {
        address one = person(who);
        uint256[] memory back = some(one, most % 16, seed);
        uint256 have = S.changeOf(one) + back.length * (COIN - S.toll());
        uint256 many = bound(seed, 0, have / COIN < 50 ? have / COIN : 50);
        uint256 value = S.fee(many) + (extra % 3 != 0 ? 0.01 ether : 0);
        vm.prank(one);
        S.reroll{value: value}(back, many);
        ++done["reroll"];
    }

    function restyle(uint256 who, uint256 seed, uint256 extra) external noted {
        address one = person(who);
        uint256[] memory it = some(one, 1, seed);
        if (it.length == 0 || S.changeOf(one) < S.toll()) return;
        (, uint256 first, uint256 last) = Species.at(it[0]);
        while (first <= last && !S.inTheWater(first)) ++first;
        if (first > last) return;
        uint256 value = S.fee(1) + (extra % 3 != 0 ? 0.01 ether : 0);
        vm.prank(one);
        S.restyle{value: value}(it[0]);
        ++done["restyle"];
    }

    function surface(uint256 who, uint256 most, uint256 seed, uint256 part, uint256 to) external noted {
        address one = person(who);
        uint256[] memory back = some(one, most % 16, seed);
        uint256 have = S.changeOf(one) + back.length * (COIN - S.toll());
        uint256 coins = part % 4 == 0 ? type(uint256).max : bound(part, 0, have);
        address where = to % 3 == 0 ? address(till) : person(to);
        bytes memory wish;
        if (where == address(till)) {
            if (have < 1e6 || coins < 1e6) return;
            wish = abi.encode(to % 2 == 0, 0, block.timestamp);
        } else if (where.code.length != 0 && part % 2 == 0) {
            wish = "do something";
        }
        vm.prank(one);
        S.surface(back, coins, where, wish);
        ++done["surface"];
    }

    function send(uint256 who, uint256 to, uint256 most, uint256 seed, bool safely) external noted {
        address one = person(who);
        address other = person(to);
        uint256[] memory it = some(one, most % 16, seed);
        for (uint256 i; i < it.length; ++i) {
            // a hostile one may have moved the next already
            if (S.ownersOf(it[i], it[i])[0] != one) continue;
            vm.prank(one);
            if (safely) S.safeTransferFrom(one, other, it[i]);
            else S.transferFrom(one, other, it[i]);
        }
        ++done["send"];
    }

    /// Back and forth in one block, across every depth there is on the way.
    function pingPong(uint256 who, uint256 to, uint256 most, uint256 seed) external noted {
        address one = person(who);
        address other = person(to);
        uint256[] memory it = some(one, most % 40, seed);
        for (uint256 round; round < 2; ++round) {
            for (uint256 i; i < it.length; ++i) { vm.prank(one); S.transferFrom(one, other, it[i]); }
            S.claim(one);
            S.claim(other);
            for (uint256 i; i < it.length; ++i) { vm.prank(other); S.transferFrom(other, one, it[i]); }
        }
        ++done["pingPong"];
    }

    function answer(uint256 which, uint256 times) external noted {
        for (times = 1 + times % 6; times != 0; --times) {
            uint64 draw = which % 5 == 0 ? uint64(which % PYTH.last()) + 1 : anyDraw(which);
            which = uint256(keccak256(abi.encode(which)));
            (,, uint16 many,) = S.dives(draw);
            (,, uint8 status) = PYTH.requests(draw);
            if (status == 3) continue;
            require(PYTH.reveal(draw, keccak256(abi.encode(++_luck, "mob"))), "the answer failed");
            ++done[many == 0 ? bytes32("answer too late") : bytes32("answer")];
        }
    }

    /// What does not happen every day.
    function odd(uint256 what, uint256 a, uint256 b) external noted {
        if (what % 5 < 2) _answerPoorly(a, b);
        else if (what % 5 == 2) _answerAgain(a);
        else if (what % 5 == 3) _stray(a, b);
        else fees.setBroken(b % 3 == 0);
    }

    /// Pyth's answer with too little gas: it fails, and nothing may have moved.
    function _answerPoorly(uint256 which, uint256 gas_) private {
        if (PYTH.last() < 2) return;
        uint64 draw = anyDraw(which);
        (,, uint16 many,) = S.dives(draw);
        if (many == 0) return;
        gas_ = bound(gas_, 5_000, 60_000);
        vm.prank(address(PYTH));
        try S._entropyCallback{gas: gas_}(draw, address(PYTH), keccak256("poor")) { ++done["poor, and enough"]; } catch { ++done["poor"]; }
    }

    /// The same answer once more, or one for a dive that was called off.
    function _answerAgain(uint256 which) private {
        uint64 draw = uint64(which % PYTH.last()) + 1;
        (,, uint16 many,) = S.dives(draw);
        if (many != 0) return;
        uint256 out = S.totalSupply();
        vm.prank(address(PYTH));
        S._entropyCallback(draw, address(PYTH), keccak256("again"));
        assertEq(S.totalSupply(), out);
        ++done["again"];
    }

    function giveUp(uint256 which) external noted {
        if (PYTH.last() < 2) return;
        uint64 draw = anyDraw(which);
        (address one, uint40 at, uint16 many, uint16 looksOf) = S.dives(draw);
        if (many == 0) return;
        try S.giveUp(draw) { revert("not his"); } catch {}
        vm.startPrank(one);
        if (block.timestamp < at + 1 hours) {
            try S.giveUp(draw) { revert("too early"); } catch {}
        } else {
            uint256 change = S.changeOf(one);
            S.giveUp(draw);
            assertEq(S.changeOf(one) - change, looksOf == 0 ? many * 0.95e18 : 0, "less the toll");
            ++done["giveUp"];
        }
        vm.stopPrank();
    }

    function earn(uint256 amount, uint256 how) external noted {
        amount = how % 7 == 6 ? amount % 100 : bound(amount, 0, 1e25);
        if (how % 6 == 0) fees.add(amount);
        else if (how % 6 == 1) HOLDERS.add(address(S), amount);
        else if (how % 6 == 2) hkt.mint(address(S), amount);
        else if (how % 6 == 3) hkt.mint(address(booth), amount);
        else if (how % 6 == 4) vm.deal(address(booth), address(booth).balance + amount % 1 ether);
        else {
            vm.deal(address(this), amount % 1 ether);
            (bool ok,) = address(WETH).call{value: amount % 1 ether}("");
            require(ok);
            WETH.transfer(address(booth), amount % 1 ether);
        }
        ++done["earn"];
    }

    function _stray(uint256 who, uint256 amount) private {
        address one = person(who);
        amount = bound(amount, 0, coin.balanceOf(one) / 20);
        vm.prank(one);
        coin.transfer(address(S), amount);
        strayed += amount;
        ++done["stray"];
    }

    function claim(uint256 who) external noted {
        address one = person(who);
        uint256 before = hkt.sent(address(S), one);
        uint256 said = S.claim(one);
        assertEq(hkt.sent(address(S), one) - before, said);
        assertLt(hkt.balanceOf(address(S)) - known(), 25, "a claim takes in all but the smallest rest");
        assertEq(S.waiting(one), 0);
        ++done["claim"];
    }

    function wait_(uint256 time, uint256 kind) external {
        kind %= 8;
        time = kind < 4 ? bound(time, 1, 30) : kind < 6 ? bound(time, 30, 10 minutes) : kind == 6 ? bound(time, 1 hours, 3 hours) : bound(time, 1 days, 9 days);
        vm.warp(vm.getBlockTimestamp() + time);
    }

    receive() external payable {}
}

contract CrowdTest is World {
    Mob private _mob;

    function setUp() public override {
        super.setUp();
        vm.etch(address(hkt), address(new Ledger()).code);
        siphons.open(ICoin(address(coin))); // and no waiting: the toll is still falling
        _mob = new Mob(siphons, coin, Ledger(address(hkt)), weth, entropy, fees, holders);
        // where the private books are. If the order of the parts ever changes, this fails first.
        assertEq(uint256(vm.load(address(siphons), bytes32(uint256(71)))), uint160(address(coin)));
        _mob.begin();
        (, uint256 all) = _mob.standing(_mob.people(0));
        assertEq(all, 151, "one of them has every species");
        _check();
        targetContract(address(_mob));
        bytes4[] memory what = new bytes4[](13);
        (what[0], what[1], what[2], what[3], what[4], what[5]) = (Mob.buy.selector, Mob.dive.selector, Mob.reroll.selector, Mob.restyle.selector, Mob.surface.selector, Mob.send.selector);
        (what[6], what[7], what[8], what[9], what[10], what[11], what[12]) = (Mob.pingPong.selector, Mob.answer.selector, Mob.odd.selector, Mob.giveUp.selector, Mob.earn.selector, Mob.claim.selector, Mob.wait_.selector);
        targetSelector(FuzzSelector(address(_mob), what));
    }

    function invariant_everyCoinAndEveryHkt() public view { _check(); }

    function _check() private view {
        uint256 n = _mob.N();
        Ledger ledger = Ledger(address(hkt));
        address[] memory people = new address[](n);
        for (uint256 i; i < n; ++i) people[i] = _mob.people(i);

        // ---- the coins, to the last unit
        uint256[] memory rising = new uint256[](n);
        uint256 turning;
        uint256[40] memory out; // everything that is out of the water
        for (uint64 draw = _mob.low(); draw <= entropy.last(); ++draw) {
            (address who,, uint16 many, uint16 looksOf) = siphons.dives(draw);
            if (many == 0) continue;
            for (uint256 i; i < n; ++i) if (people[i] == who) rising[i] += many;
            if (looksOf == 0) continue;
            ++turning;
            assertEq(many, 1);
            assertEq(out[looksOf >> 8] >> (looksOf & 255) & 1, 0, "waits only once");
            out[looksOf >> 8] |= 1 << (looksOf & 255);
            assertEq(siphons.ownersOf(looksOf, looksOf)[0], address(0), "nobody's while it waits");
        }
        uint256 owed;
        uint256 creatures;
        for (uint256 i; i < n; ++i) {
            address who = people[i];
            assertEq(siphons.risingOf(who), rising[i], "what is on its way is what the dives say");
            owed += (siphons.balanceOf(who) + rising[i]) * COIN + siphons.changeOf(who);
            creatures += siphons.balanceOf(who);
        }
        assertEq(coin.balanceOf(address(siphons)), owed + _mob.strayed(), "a coin for every creature, and the change, exactly");

        // ---- who has what: every creature once, and counted right
        uint256[6] memory shares;
        uint256[2][151] memory range;
        for (uint256 s; s < 151; ++s) (, range[s][0], range[s][1]) = Species.at(s == 0 ? 1 : range[s - 1][1] + 1);
        for (uint256 i; i < n; ++i) {
            address who = people[i];
            uint256[40] memory has = siphons.creaturesOf(who);
            (uint256 many, uint256 kinds) = _mob.standing(who);
            uint256 bits;
            for (uint256 k; k < 40; ++k) {
                assertEq(has[k] & out[k], 0, "in one place at a time");
                out[k] |= has[k];
                bits += Bits.count(has[k]);
            }
            assertEq(bits, many, "as many as the standing says");
            uint256 seen;
            for (uint256 s; s < 151; ++s) {
                (uint256 one_, uint256 two) = Bits.stretch(range[s][0], range[s][1]);
                if (has[range[s][0] >> 8] & one_ != 0 || (two != 0 && has[range[s][1] >> 8] & two != 0)) ++seen;
            }
            assertEq(seen, kinds, "and as many species");
            shares[0] += many;
            for (uint256 p = 1; p < 6; ++p) if (kinds >= siphons.depth(p)) shares[p] += many;
        }
        uint256[40] memory held = siphons.held();
        for (uint256 k; k < 40; ++k) assertEq(held[k], out[k], "the water knows what is out of it");
        assertEq(siphons.totalSupply(), creatures + turning);

        // ---- the HKT, to the last unit but for rounding
        Pots.Pot[6] memory pots = siphons.pots();
        uint256 all;
        for (uint256 p; p < 6; ++p) {
            assertEq(pots[p].shares, shares[p], "the pots know who shares them");
            all += pots[p].inside;
        }
        // Every time the pots run, and every time somebody is settled, up to one of the smallest units gets lost for each pot.
        uint256 dust = 6 * (_mob.flows() + 1) + 6 * 400 * (_mob.actions() + 1);
        for (uint256 i; i < n; ++i) {
            address who = people[i];
            uint256 has = siphons.waiting(who);
            all += has;
            has += ledger.sent(address(siphons), who);
            uint256 right = _mob.earned(who) / 1e18;
            assertLe(has, right + 1, "nobody gets more than the time and the species they had");
            assertGe(has + dust, right, "nor less");
        }
        assertGe(hkt.balanceOf(address(siphons)), _mob.known(), "never below what is written down");
        assertGe(_mob.known(), all, "what is written down covers what is owed");
        assertLe(_mob.known(), all + dust, "and nothing gets lost on the way");
        for (uint256 i; i < 5; ++i) {
            address no = [address(0), address(siphons), address(till), address(booth), address(entropy)][i];
            assertEq(ledger.sent(address(siphons), no), 0, "HKT leaves only for those who earned it");
        }

        // ---- nothing stays where it only passes through
        assertEq(address(siphons).balance, 0);
        assertEq(address(till).balance, 0);
        assertEq(coin.balanceOf(address(till)), 0);
        assertEq(hkt.balanceOf(address(till)), 0);
        assertEq(coin.balanceOf(address(booth)), 0);
    }

    /// Everybody leaves with everything, and nothing but what was sent there by mistake stays.
    function afterInvariant() public {
        _check();
        uint256 n = _mob.N();
        for (uint256 i = 4; i < n; ++i) Hostile(payable(_mob.people(i))).arm(0);
        later(1 hours);
        for (uint64 draw = 2; draw <= entropy.last(); ++draw) {
            (address who,, uint16 many,) = siphons.dives(draw);
            if (many == 0) continue;
            vm.prank(who);
            if (draw % 2 == 0) siphons.giveUp(draw);
            else assertTrue(entropy.reveal(draw, luck()));
        }
        for (uint256 i; i < n; ++i) {
            address who = _mob.people(i);
            uint256[] memory all = _mob.some(who, 10_000, 0);
            uint256 want = siphons.changeOf(who) + all.length * (COIN - siphons.toll());
            uint256 before = coin.balanceOf(who);
            vm.prank(who);
            siphons.surface(all, type(uint256).max, who, "");
            assertEq(coin.balanceOf(who) - before, want, "a creature is its coin less the toll");
        }
        assertEq(coin.balanceOf(address(siphons)), _mob.strayed());
        assertEq(siphons.totalSupply(), 0);
        for (uint256 i; i < n; ++i) siphons.claim(_mob.people(i));
        Pots.Pot[6] memory pots = siphons.pots();
        uint256 inside;
        for (uint256 p; p < 6; ++p) { assertEq(pots[p].shares, 0); inside += pots[p].inside; }
        assertLe(_mob.known() - inside, 6 * (_mob.flows() + 20) + 6 * 400 * (_mob.actions() + 100), "all but the rounding is paid or still in a pot");
        if (vm.envOr("SAY", uint256(0)) != 0) {
            bytes32[18] memory kinds = [bytes32("buy"), "dive", "reroll", "restyle", "surface", "send", "pingPong", "answer", "answer too late", "poor", "poor, and enough", "again", "giveUp", "earn", "stray", "claim", "", ""];
            for (uint256 i; i < 16; ++i) emit log_named_uint(string(abi.encodePacked(kinds[i])), _mob.done(kinds[i]));
            for (uint256 i = 4; i < n; ++i) {
                emit log_named_uint("hostile: got control", Hostile(payable(_mob.people(i))).turns());
                emit log_named_uint("hostile: things that worked", Hostile(payable(_mob.people(i))).did());
            }
            emit log_named_uint("flows", _mob.flows());
        }
    }
}
