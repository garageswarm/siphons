// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {MockToken} from "siphons-test/mocks/Mocks.sol";
import {Idea} from "../src/parts/Idea.sol";
import {Sea} from "./Sea.sol";

/// A crowd that does whatever comes to its mind. Whatever it does, the books have to be right afterwards.
contract BooksTest is Sea {
    uint256 private constant KINDS = 12; // so many species take part, which is few enough for people to meet
    address[] private _people;
    bytes32[] private _ideas;
    mapping(bytes32 => bool) private _known;
    mapping(uint256 species => bool) private _had; // whether it has had a coin
    uint256[] private _awake;
    uint256 private _burned;
    uint256 private _supply;
    mapping(uint256 species => uint256) private _madeOff; // HKT that those who made a coin have taken

    /// A third or so burns, so that there is something to take back from those that are up as well.
    function burns() internal pure override returns (uint256) {
        return 17e18;
    }

    function setUp() public override {
        super.setUp();
        for (uint256 i; i < 5; ++i) {
            address who = address(uint160(0xC0DE0000 + i));
            _people.push(who);
            coins(who, 600e18);
        }
        _supply = coin.totalSupply();
        bytes4[] memory what = new bytes4[](9);
        (what[0], what[1], what[2], what[3]) = (this.doPut.selector, this.doTakeBack.selector, this.doSurface.selector, this.doTrade.selector);
        (what[4], what[5], what[6], what[7]) = (this.doGather.selector, this.doBuy.selector, this.doClaim.selector, this.doWait.selector);
        what[8] = this.doMove.selector;
        targetSelector(FuzzSelector(address(this), what));
        targetContract(address(this));
    }

    function doPut(uint256 seed, uint256 by, uint256 amount) external {
        Idea memory it = _idea(seed);
        if (_isOut(it)) return;
        address me = _who(by);
        amount = bound(amount, 0, 40e18);
        if (coin.balanceOf(me) < amount) return;
        post(it);
        if (body.on(body.idOf(it)) >= body.level(0)) amount = 0; // it is full
        vm.prank(me);
        _note(body.put(it, amount));
    }

    function doTakeBack(uint256 seed, uint256 by, uint256 amount) external {
        if (_ideas.length == 0) return;
        bytes32 id = _ideas[seed % _ideas.length];
        vm.prank(_who(by));
        body.takeBack(id, bound(amount, 0, 100e18));
    }

    function doMove(uint256 seed, uint256 by, uint256 to, uint256 amount) external {
        if (_ideas.length == 0) return;
        bytes32 id = _ideas[seed % _ideas.length];
        Idea memory it = _idea(to);
        if (_isOut(it)) return;
        post(it);
        vm.prank(_who(by));
        _note(body.move(id, it, bound(amount, 0, 100e18)));
    }

    function doSurface(uint256 seed, uint256 by) external {
        Idea memory it = _idea(seed);
        if (body.countOf(0) == 0) (it.subject, it.round) = (address(stockA), 0);
        if (_isOut(it)) return;
        address me = _who(by);
        bytes32 id = body.idOf(it);
        uint256 level = body.level(0);
        uint256 on = body.on(id);
        uint256 missing = level > on ? level - on : 0;
        if (coin.balanceOf(me) < missing) return;
        post(it);
        vm.deal(me, 1 ether);
        vm.prank(me);
        body.surface{value: 0.0005 ether}(it, missing);
        _burned += level * 17 / 50;
        assertFalse(_had[it.species], "one coin for every species");
        _had[it.species] = true;
        _awake.push(it.species);
        _note(id);
        assertEq(body.freeOf(id, me), 0, "not in the same second");
        later(1);
    }

    function doTrade(uint256 seed, uint256 amount) external {
        if (_awake.length == 0) return;
        (address made,,, address pair,) = kind(_awake[seed % _awake.length]);
        (,, uint256 paid,,,,,,) = rail.pools(made);
        if (rail.GATE().endsAt(made) > vm.getBlockTimestamp()) return;
        amount = bound(amount, 1, paid / 200);
        trade(made, amount);
        if (pair == address(0)) assertEq(address(tap).balance, 0);
    }

    function doGather(uint256 seed) external {
        if (_awake.length != 0) body.gather(list(_awake[seed % _awake.length]));
    }

    function doBuy(uint256 seed) external {
        if (_awake.length == 0) return;
        uint256 species = _awake[seed % _awake.length];
        uint256 price = body.priceOf(species);
        if (price == 0) return;
        hkt.mint(trader, price);
        vm.startPrank(trader);
        hkt.approve(address(body), price);
        body.buy(species, 0, price, trader, "");
        vm.stopPrank();
    }

    function doClaim(uint256 seed) external {
        if (_awake.length == 0) return;
        uint256 species = _awake[seed % _awake.length];
        _madeOff[species] += body.claim(seed % 5 == 0 ? artist : _who(seed / 7), list(species));
    }

    /// Mostly a day or two, sometimes so long that the tide goes on sinking, and sometimes far longer.
    function doWait(uint256 time) external {
        later(time % 11 == 0 ? 50 days : time % 11 == 1 ? 151 days : bound(time, 1, 2 days));
    }

    /// Every SIPHON is on an idea, or can be taken back from one that is up, or is burned.
    function invariant_everySiphonIsOnAnIdea() public view {
        uint256 sum;
        for (uint256 i; i < _ideas.length; ++i) {
            if (!body.isUp(_ideas[i])) sum += body.on(_ideas[i]);
            else for (uint256 j; j < _people.length; ++j) sum += body.freeOf(_ideas[i], _people[j]);
        }
        uint256 has = coin.balanceOf(address(body));
        assertGe(has, sum, "whatever somebody can take is there");
        assertLe(has, sum + _ideas.length * _people.length, "and nothing else but what cannot be divided");
        assertEq(_supply - coin.totalSupply(), _burned + posts);
    }

    /// All HKT that is owed is there, and nothing else but what cannot be divided.
    function invariant_everyHktIsSomebodys() public view {
        uint256 sum;
        uint256 open;
        for (uint256 k; k < _awake.length; ++k) {
            (uint256 fed, uint256 had) = brought(_awake[k]);
            sum += fed + had - _madeOff[_awake[k]]; // whether it is open to them yet or not
            for (uint256 i; i < _people.length; ++i) open += body.dueTo(_awake[k], _people[i]);
            open += body.dueTo(_awake[k], artist);
        }
        uint256 has = hkt.balanceOf(address(body));
        assertEq(sum, has, "nothing is lost");
        assertLe(open, has, "and nobody is owed what is not there");
    }

    function invariant_theDoorIsShutAndTheCountIsRight() public view {
        assertTrue(pads.pausedOf(body.PAD()));
        assertEq(body.countOf(0), _awake.length);
        assertEq(rail.launchCount(), _awake.length, "nothing else has ever been launched there");
        assertGe(body.level(0), 1e18);
        assertEq(address(body).balance, 0);
    }

    function _who(uint256 seed) private view returns (address) {
        return _people[seed % _people.length];
    }

    function _idea(uint256 seed) private view returns (Idea memory it) {
        address[7] memory pairs = [address(stockA), address(hkt), address(stockB), address(btc), address(0), address(stockC), address(stockD)];
        it = idea(3 * (seed % KINDS), pairs[seed / 100 % 7]);
        it.name = seed / 1000 % 2 == 0 ? "One" : "Other";
    }

    /// Whether its species has a coin.
    function _isOut(Idea memory it) private view returns (bool) {
        (address made,,,,) = kind(it.species);
        return made != address(0);
    }

    function _note(bytes32 id) private {
        if (_known[id]) return;
        _known[id] = true;
        _ideas.push(id);
    }
}
