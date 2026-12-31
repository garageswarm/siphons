// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Idea} from "../src/parts/Idea.sol";
import {Sea} from "./Sea.sol";
import {StandStock} from "./stand/Hookit.sol";

/// 420 days in one go: ten stocks, as many owners with as many creatures as on Ink on December 29, 2026, and a crowd that puts SIPHON
/// on ideas, loses, moves on and trades. What people like and trade is made up (record/plan.py), everything else is the contracts.
contract LifeTest is Sea {
    string private constant FILE = "record/run.jsonl";
    uint256 private constant HKT_USD = 0.0086e18;
    uint256 private constant DAYS = 420;
    uint256 private constant ROOM = 12; // so many ideas are open at once at most
    address[] private _people;
    address[10] private _stocks;
    uint256[10] private _usd = [uint256(155e18), 142e18, 384e18, 154e18, 281e18, 206e18, 643e18, 63e18, 745e18, 680e18];
    uint256[] private _first;
    uint256[] private _wish;
    uint256[] private _order;
    uint256[] private _open; // species with an idea that can still come up, the one with most SIPHON first
    uint256[] private _awake;
    mapping(uint256 species => uint256) private _stock;
    mapping(uint256 species => address[]) private _backers;
    mapping(uint256 species => uint256) private _born;
    uint256 private _next; // which species somebody has an idea for next
    uint256 private _burned;
    uint256 private _late; // of it more than it took, because somebody came two minutes later
    uint256 private _ties; // how often a second one had enough within those two minutes
    uint256 private _moved;
    uint256 private _left; // taken home after a launch
    uint256 private _sold;
    uint256 private _worth;
    uint256 private _volume; // dollars

    function each() internal pure override returns (uint256) {
        return 151e18;
    }

    function least() internal pure override returns (uint256) {
        return 15.1e18;
    }

    function burns() internal pure override returns (uint256) {
        return 30.2e18;
    }

    function test_AYearOfRacesAndTheBooksAreRight() public {
        string memory plan = vm.readFile("record/plan.json");
        _crowd(vm.parseJsonUintArray(plan, ".counts"));
        (_first, _wish, _order) = (vm.parseJsonUintArray(plan, ".first"), vm.parseJsonUintArray(plan, ".wish"), vm.parseJsonUintArray(plan, ".order"));
        (_stocks[0], _stocks[1], _stocks[2], _stocks[8]) = (address(stockA), address(stockB), address(stockC), address(stockD));
        for (uint256 i; i < 10; ++i) {
            if (_stocks[i] == address(0)) _stocks[i] = stocks[i];
            if (i != 0) prices.set(_stocks[i], _usd[i], 18);
        }
        uint256[] memory day = vm.parseJsonUintArray(plan, ".day");
        uint256[] memory who = vm.parseJsonUintArray(plan, ".who");
        uint256[] memory place = vm.parseJsonUintArray(plan, ".place");
        uint256[] memory amount = vm.parseJsonUintArray(plan, ".amount");
        if (vm.exists(FILE)) vm.removeFile(FILE);
        uint256 supply = coin.totalSupply();
        uint256 i;
        for (uint256 today; today < DAYS; ++today) {
            for (; i < day.length && day[i] == today; ++i) _like(_people[who[i]], place[i], amount[i] * 1e16);
            uint256 evening = begins + (today + 1) * 1 days;
            while (_look(today, evening)) {}
            vm.warp(evening);
            _trades(today);
            _sales();
        }
        _end(supply);
    }

    /// Somebody likes one of the ideas, or has a new one if there are not that many.
    function _like(address who, uint256 place, uint256 amount) private {
        if (place >= _open.length && _open.length < ROOM) _fresh();
        if (_open.length == 0) return;
        if (place >= _open.length) place = _open.length - 1;
        uint256 species = _open[place];
        if (_on(species) >= body.level(0)) return; // it is full
        put(who, _idea(species), amount);
        _note(species, who);
        _sort(place);
    }

    /// The next idea is for the stock that whoever has it likes best.
    function _fresh() private {
        if (_next == 151) return;
        uint256 species = _order[_next++];
        _stock[species] = _wish[species];
        _open.push(species);
    }

    /// The better ones to the front.
    function _sort(uint256 place) private {
        for (; place != 0 && _on(_open[place]) > _on(_open[place - 1]); --place) (_open[place], _open[place - 1]) = (_open[place - 1], _open[place]);
    }

    /// Somebody brings the best one up two minutes after it has enough, if that is before the evening.
    function _look(uint256 today, uint256 evening) private returns (bool) {
        uint256 place;
        for (; body.countOf(0) == 0 && place < _open.length && _stock[_open[place]] != 0; ++place) {} // the first one is for the first stock
        if (place >= _open.length) return false;
        uint256 species = _open[place];
        uint256 on = _on(species);
        uint256 when = _enough(on, evening) + 2 minutes;
        if (when > evening) return false;
        vm.warp(when);
        uint256 level = body.level(0);
        _late += on - level;
        for (uint256 i; i < _open.length; ++i) if (i != place && (body.countOf(0) != 0 || _stock[_open[i]] == 0) && _on(_open[i]) >= level) ++_ties;
        Idea memory it = _idea(species);
        vm.deal(trader, 1 ether);
        vm.prank(trader);
        body.surface{value: 0.0005 ether}(it, 0);
        _burned += level * burns() / each();
        _awake.push(species);
        _born[species] = today;
        vm.writeLine(FILE, string.concat('{"day":', vm.toString(today), ',"species":', vm.toString(species), ',"stock":', vm.toString(_stock[species]), ',"burned":', vm.toString(level / 1e16), "}"));
        _afterwards(species);
        return true;
    }

    /// Everybody has what has not been burned back. One in five takes it home, everybody else puts it on one of the best four that are
    /// left.
    function _afterwards(uint256 winner) private {
        for (uint256 i; i < _open.length; ++i) {
            if (_open[i] != winner) continue;
            for (; i + 1 < _open.length; ++i) _open[i] = _open[i + 1];
            _open.pop();
        }
        later(1);
        bytes32 from = keccak256(abi.encode(_idea(winner)));
        address[] memory all = _backers[winner];
        for (uint256 j; j < all.length; ++j) this.movesOn(from, all[j], j);
    }

    /// From outside, so that it has a stack of its own.
    function movesOn(bytes32 from, address who, uint256 number) external {
        uint256 many = _open.length;
        uint256 start = many == 0 ? 0 : number % (many < 4 ? many : 4);
        for (uint256 i; number % 5 != 4 && i < many && body.freeOf(from, who) != 0; ++i) {
            uint256 species = _open[(start + i) % many];
            uint256 had = body.freeOf(from, who);
            Idea memory next = _idea(species);
            post(next);
            vm.prank(who);
            body.move(from, next, had);
            _moved += had - body.freeOf(from, who);
            _note(species, who);
        }
        for (uint256 i = 1; i < _open.length; ++i) _sort(i);
        _left += body.freeOf(from, who);
        vm.prank(who);
        body.takeBack(from, type(uint256).max);
    }

    function _note(uint256 species, address who) private {
        address[] storage all = _backers[species];
        for (uint256 i; i < all.length; ++i) if (all[i] == who) return;
        all.push(who);
    }

    /// From when on there is enough on an idea, or the evening if there is not before that.
    function _enough(uint256 on, uint256 evening) private returns (uint256 when) {
        when = vm.getBlockTimestamp();
        if (body.level(0) <= on) return when;
        vm.warp(evening);
        if (body.level(0) > on) return evening;
        for (uint256 end = evening; end - when > 1;) {
            uint256 middle = (when + end) / 2;
            vm.warp(middle);
            if (body.level(0) > on) when = middle;
            else end = middle;
        }
        return when + 1;
    }

    function _trades(uint256 today) private {
        for (uint256 i; i < _awake.length; ++i) {
            uint256 age = today - _born[_awake[i]];
            if (age == 0) continue; // the first ten minutes are not over for sure
            uint256 usd = _first[_awake[i]] * 1e18 / (age * age);
            if (usd < 5e18) continue;
            (address made,,,,) = kind(_awake[i]);
            _volume += usd;
            trade(made, usd * 1e18 / _usd[_stock[_awake[i]]]);
            body.gather(list(_awake[i]));
        }
    }

    /// Everything on sale goes to whoever gives what it is worth, as soon as the price is down to 99.5% of that, one after the other.
    function _sales() private {
        uint256 now_ = vm.getBlockTimestamp();
        while (true) {
            uint256 first = now_ + 1;
            uint256 next;
            for (uint256 i; i < _awake.length; ++i) {
                uint256 when = _sellsAt(_awake[i], now_);
                if (when < first) (first, next) = (when, _awake[i]);
            }
            if (first > now_) break;
            vm.warp(first);
            _sell(next);
        }
        vm.warp(now_);
        for (uint256 i; i < _awake.length; ++i) if (body.priceOf(_awake[i]) == 0) body.gather(list(_awake[i]));
    }

    function _worthOf(uint256 species, uint256 amount) private view returns (uint256) {
        return amount * _usd[_stock[species]] / HKT_USD * 995 / 1000;
    }

    /// When a lot is down at what it is worth, or never.
    function _sellsAt(uint256 species, uint256 now_) private view returns (uint256) {
        (uint120 amount, uint96 start, uint40 since) = body.lots(species);
        uint256 worth = _worthOf(species, amount);
        if (worth < 1e16) return type(uint256).max;
        uint256 waits = _until(start, worth);
        if (since + 36 hours <= now_ && waits >= 36 hours) return type(uint256).max; // it is worth less than half of what it was
        // a launch on the same day can have asked Hookit for a price since then, and here time never goes back behind that
        (,, uint40 known) = body.lastSale(_stocks[_stock[species]]);
        if (since + waits > known) return since + waits;
        return known < since + 36 hours ? known : type(uint256).max;
    }

    function _sell(uint256 species) private {
        (uint120 amount, uint96 start,) = body.lots(species);
        uint256 worth = _worthOf(species, amount);
        uint256 price = body.priceOf(species);
        (,, uint40 known) = body.lastSale(_stocks[_stock[species]]);
        if (start > worth && known != vm.getBlockTimestamp()) assertApproxEqRel(price, worth, 0.001e18);
        hkt.mint(trader, price);
        vm.startPrank(trader);
        hkt.approve(address(body), price);
        body.buy(species, 0, price, trader, "");
        vm.stopPrank();
        (_sold, _worth) = (_sold + price, _worth + worth);
    }

    /// How long it takes until a lot costs that much.
    function _until(uint256 start, uint256 price) private view returns (uint256) {
        if (start <= price) return 0;
        uint256 half = start == body.TOP() ? 1 hours : 12 hours;
        (uint256 value, uint256 times) = (start, 0);
        for (; value / 2 > price; ++times) value /= 2;
        return times * half + 2 * half * (value - price) / value + 1;
    }

    function _end(uint256 supply) private {
        _siphonIsRight(supply);
        assertEq(rail.launchCount(), _awake.length, "nothing else has come up");
        uint256 most;
        uint256[10] memory each_;
        for (uint256 i; i < _awake.length; ++i) if (++each_[_stock[_awake[i]]] > most) most = each_[_stock[_awake[i]]];
        assertGt(most, 1, "some stocks have more than one");
        uint256 all = _hktIsRight();
        // and three dollars of every thousand have gone to Quotrons
        uint256 given;
        for (uint256 i; i < 10; ++i) given += StandStock(_stocks[i]).balanceOf(address(tap)) * _usd[i] / 1e18;
        assertApproxEqRel(given, _volume * 3 / 1_000, 0.001e18, "Quotrons");
        string memory line = string.concat('{"end":true,"coins":', vm.toString(_awake.length), ',"burned":', vm.toString(_burned / 1e16), ',"late":', vm.toString(_late / 1e16), ',"ties":', vm.toString(_ties));
        line = string.concat(line, ',"moved":', vm.toString(_moved / 1e16), ',"left":', vm.toString(_left / 1e16), ',"volume":', vm.toString(_volume / 1e18), ',"hkt":', vm.toString(all / 1e18));
        vm.writeLine(FILE, string.concat(line, ',"sold":', vm.toString(_sold / 1e18), ',"quotrons":', vm.toString(given / 1e18), "}"));
    }

    function _siphonIsRight(uint256 supply) private view {
        assertEq(supply - coin.totalSupply(), _burned + posts, "burned");
        uint256 waiting;
        for (uint256 i; i < _open.length; ++i) waiting += _on(_open[i]);
        assertGe(coin.balanceOf(address(body)), waiting, "what is on ideas that never came up can be taken back");
        assertLt(coin.balanceOf(address(body)) - waiting, 1e6, "and next to nothing else has stayed: what nobody gets when parts are rounded down");
        for (uint256 i; i < _open.length; ++i) assertEq(body.idOf(_idea(_open[i])), keccak256(abi.encode(_idea(_open[i]))), "and all of them can still come up");
    }

    /// @return all What everybody got together.
    function _hktIsRight() private returns (uint256 all) {
        later(10 days);
        uint256 made;
        for (uint256 i; i < _awake.length; ++i) {
            (uint256 fed, uint256 had) = brought(_awake[i]);
            made += fed + had;
        }
        uint256 burns_ = hkt.balanceOf(address(fire));
        all = made + burns_;
        assertEq(all, _sold, "everything that was sold");
        assertApproxEqRel(made, _sold * 7 / 11, 1e12, "six for those who fed them and one for whoever had the idea");
        assertApproxEqRel(burns_, _sold * 4 / 11, 1e12, "and four that buy SIPHON and burn it");
        // everybody takes what is theirs, and nothing is left
        for (uint256 i; i < _people.length; ++i) body.claim(_people[i], _awake);
        body.claim(artist, _awake);
        assertLt(hkt.balanceOf(address(body)), 1e6, "nothing but what cannot be divided");
    }

    function _crowd(uint256[] memory counts) private {
        for (uint256 i; i < counts.length; ++i) {
            address who = address(uint160(0xFACE0000 + i));
            _people.push(who);
            for (uint256 left = counts[i]; left != 0;) {
                uint256 now_ = left > 80 ? 80 : left;
                diver(who, now_);
                left -= now_;
            }
        }
    }

    function _idea(uint256 species) private view returns (Idea memory) {
        return idea(species, _stocks[_stock[species]]);
    }

    function _on(uint256 species) private view returns (uint256) {
        return body.on(keccak256(abi.encode(_idea(species))));
    }
}
