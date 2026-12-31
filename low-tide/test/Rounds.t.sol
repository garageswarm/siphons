// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {MockToken} from "siphons-test/mocks/Mocks.sol";
import {Plugin} from "../src/interfaces/Hookit.sol";
import {IRecipe} from "../src/interfaces/Recipe.sol";
import {Rounds} from "../src/Rounds.sol";
import {Pad} from "../src/parts/Pad.sol";
import {Idea} from "../src/parts/Idea.sol";
import {Ideas} from "../src/parts/Ideas.sol";
import {Stocks} from "../src/parts/Stocks.sol";
import {Tide} from "../src/parts/Tide.sol";
import {Bits} from "../src/recipes/Bits.sol";
import {BuysCreatures} from "../src/recipes/BuysCreatures.sol";
import {PaysHolders} from "../src/recipes/PaysHolders.sol";
import {Sea} from "./Sea.sol";
import {StandPrices, StandRail, StandStock} from "./stand/Hookit.sol";

/// Does as it is told.
contract AnyRecipe is IRecipe {
    uint256 private _modules;
    uint32 private _plugin;
    uint16 private _bps;

    constructor(uint256 modules, uint32 plugin, uint16 bps) {
        (_modules, _plugin, _bps) = (modules, plugin, bps);
    }

    function pairOf(address subject) external pure returns (address) {
        return subject;
    }

    function own(address, uint256) external view returns (uint256 modules, Plugin[] memory plugins) {
        modules = _modules;
        if (_plugin == 0) return (modules, plugins);
        plugins = new Plugin[](1);
        plugins[0] = Plugin(_plugin, _bps, abi.encode(address(this)));
    }
}

/// A vault coin like those of Hookit on Nado: a share of something, but no stock.
contract VaultCoin is MockToken {
    address public asset;

    constructor(address inside) {
        asset = inside;
    }
}

contract Asks {
    function isStock(address pair) external view returns (bool) {
        return Stocks.isStock(pair);
    }
}

/// What a coin does with its own part of the fee, and what goes to Quotrons.
contract RecipesTest is Sea {
    function setUp() public override {
        super.setUp();
        rail.approveCollection(wired);
        up(carol, idea(149, address(stockA)));
        later(1 days);
    }

    /// Of a thousand dollars that are traded with a stock three go to Quotrons, seven to whoever holds the coin, five into the
    /// pool, and one buys the coin and burns it.
    function test_AStockPaysQuotrons() public {
        address made = _traded(idea(9, address(stockB)), 1_000e18);
        assertApproxEqRel(stockB.balanceOf(address(tap)), 3e18, 2e14);
        _split(made, 7e18, 5e18, 1e18, 0);
        (,, address pocket,,) = kind(9);
        (uint120 lot,,) = body.lots(9);
        assertEq(stockB.balanceOf(pocket), lot);
        assertApproxEqRel(uint256(lot), 11e18, 2e14, "and eleven are ours all the same");
    }

    /// Everything else pays nothing there, and that goes into the pool.
    function test_NothingButAStockPaysQuotrons() public {
        address[2] memory pairs = [address(hkt), address(btc)];
        for (uint256 i; i < pairs.length; ++i) {
            uint256 one = i == 1 ? 1e5 : 1e18;
            address made = _traded(idea(9 + i, pairs[i]), 1_000 * one);
            assertEq(MockToken(pairs[i]).balanceOf(address(tap)), 0);
            _split(made, 7 * one, 8 * one, one, 0);
        }
    }

    function test_CoinsCanBePairedWithEth() public {
        address made = _traded(idea(9, address(0)), 100 ether);
        _split(made, 0.7 ether, 0.8 ether, 0.1 ether, 0);
        (uint120 lot,,) = body.lots(9);
        assertApproxEqAbs(lot, 1.1 ether, 1e4);
        later(30 hours);
        uint256 price = body.priceOf(9);
        hkt.mint(bob, price);
        uint256 before = carol.balance;
        vm.startPrank(bob);
        hkt.approve(address(body), price);
        body.buy(9, 0, price, carol, "");
        vm.stopPrank();
        assertEq(carol.balance - before, lot);
        (uint256 fed,) = brought(9);
        assertEq(fed, price / 11 * 6);
    }

    /// The other recipe: what holders would get buys NFTs of a collection that Hookit has approved. Such a coin is paired with ETH.
    function test_ACoinCanBuyNfts() public {
        address made = _traded(buyer(9, wired), 100 ether);
        _split(made, 0, 0.9 ether, 0, 0.7 ether);
        (,,,,,,,, address collection) = rail.pools(made);
        assertEq(collection, wired);
        (,,, address pair,) = kind(9);
        assertEq(pair, address(0));
        (uint120 lot,,) = body.lots(9);
        assertApproxEqAbs(lot, 1.1 ether, 1e4, "our part is the same");
        _staysDown(buyer(10, another), abi.encodeWithSelector(StandRail.CollectionNotListed.selector, another));
    }

    /// Any number for each collection, and any number that are only paired with ETH.
    function test_ThereCanBeManyForACollection() public {
        rail.approveCollection(another);
        up(alice, buyer(9, wired));
        up(alice, buyer(10, wired));
        up(alice, buyer(12, another));
        up(alice, idea(11, address(0)));
        up(alice, idea(13, address(0)));
        (,,,,,,,, address collection) = rail.pools(up(alice, buyer(14, wired)));
        assertEq(collection, wired);
    }

    /// Nothing that a recipe says can touch what is the same for every coin.
    function test_ARecipeCannotTakeWhatIsNotItsOwn() public {
        IRecipe[7] memory bad = [
            IRecipe(new AnyRecipe(Bits.burn(6_500) | 1 << 4, 0, 0)), // sends the fee to the creator
            IRecipe(new AnyRecipe(Bits.burn(6_500) | 1 << 162, 0, 0)), // takes our half of Hookit's percent
            IRecipe(new AnyRecipe(Bits.burn(6_500) | 1 << 40, 0, 0)), // limits how much one trade can move
            IRecipe(new AnyRecipe(Bits.burn(5_500), 37, 1_000)), // sends a part somewhere else
            IRecipe(new AnyRecipe(Bits.burn(6_500), 4, 0)), // changes who can buy at first, and how much
            IRecipe(new AnyRecipe(Bits.burn(6_400), 0, 0)), // does not add up
            IRecipe(new AnyRecipe(Bits.burn(6_500) | 1 << 252, 0, 0))
        ];
        address[] memory vaults = new address[](bad.length);
        for (uint256 i; i < bad.length; ++i) {
            vaults[i] = address(new VaultCoin(address(hkt)));
            prices.set(vaults[i], 0.97e18, 18);
            vm.prank(keeper);
            rounds.add(bad[i], _one(vaults[i]));
        }
        later(bad.length * 7 days);
        for (uint256 i; i < bad.length; ++i) {
            Idea memory it = idea(9, vaults[i]);
            it.round = 2 + i;
            if (i == 5) _staysDown(it, abi.encodeWithSelector(StandRail.InvalidHookConfig.selector));
            else _cannotBePosted(it, abi.encodeWithSelector(Pad.NotUpToTheRecipe.selector));
        }
    }

    /// A stock is known by what it is, not by a list.
    function test_AStockIsKnownWhenItIsSeen() public {
        Asks asks = new Asks();
        assertTrue(asks.isStock(address(stockA)));
        assertTrue(asks.isStock(address(stockB)));
        assertFalse(asks.isStock(address(0)));
        assertFalse(asks.isStock(address(hkt)));
        assertFalse(asks.isStock(address(btc)));
        assertFalse(asks.isStock(address(new VaultCoin(address(hkt)))));
        assertFalse(asks.isStock(address(new VaultCoin(address(0)))));
        assertFalse(asks.isStock(address(new VaultCoin(makeAddr("nobody")))));
        assertFalse(asks.isStock(makeAddr("nobody")));
    }

    function _traded(Idea memory it, uint256 amount) private returns (address made) {
        made = up(alice, it);
        opened();
        trade(made, amount);
        body.gather(list(it.species));
    }

    function _split(address made, uint256 held, uint256 deeper, uint256 burned, uint256 nfts) private view {
        uint256[5] memory elsewhere = rail.elsewhere(made);
        assertApproxEqAbs(elsewhere[1], held, 1e6, "whoever holds the coin");
        assertApproxEqAbs(elsewhere[2], deeper, 1e6, "into the pool");
        assertApproxEqAbs(elsewhere[3], burned, 1e6, "buys the coin and burns it");
        assertApproxEqAbs(elsewhere[4], nfts, 1e6, "NFTs");
    }

    function _cannotBePosted(Idea memory it, bytes memory why) private {
        vm.expectRevert(why);
        vm.prank(it.author);
        body.post(it);
    }

    /// Nothing is wrong with it as far as we know, but Hookit does not take it.
    function _staysDown(Idea memory it, bytes memory why) private {
        post(it);
        uint256 level = body.level(it.round);
        coins(alice, level);
        vm.deal(alice, 1 ether);
        vm.expectRevert(why);
        vm.prank(alice);
        body.surface{value: 0.0005 ether}(it, level);
        assertEq(coin.balanceOf(address(body)), 0);
    }

    function _one(address subject) private pure returns (address[] memory subjects) {
        subjects = new address[](1);
        subjects[0] = subject;
    }
}

/// How it begins, with a list of ten stocks and nothing else, and what can follow later.
contract RoundsTest is Sea {
    address internal gold;
    address internal oil;

    function onTheList() internal override returns (address[] memory subjects) {
        address[] memory all = super.onTheList();
        subjects = new address[](10);
        (subjects[0], subjects[1], subjects[2], subjects[3]) = (address(stockA), address(stockB), address(stockC), address(stockD));
        for (uint256 i = 4; i < 10; ++i) subjects[i] = all[i + 4];
    }

    function setUp() public override {
        super.setUp();
        (gold, oil) = (address(new VaultCoin(address(hkt))), address(new VaultCoin(address(hkt))));
        prices.set(gold, 0.96e18, 18);
        prices.set(oil, 0.97e18, 18);
    }

    function test_OnlyWhatIsOnTheList() public {
        address stock = address(new StandStock());
        prices.set(stock, 100e18, 18);
        address[5] memory others = [address(0), address(hkt), address(btc), gold, stock];
        for (uint256 i; i < others.length; ++i) {
            _cannotBePosted(idea(9, others[i]), abi.encodeWithSelector(Rounds.NotOnTheList.selector, others[i]));
        }
        Idea memory it = idea(9, address(stockA));
        it.round = 1;
        _cannotBePosted(it, abi.encodeWithSelector(Rounds.NotOnTheList.selector, address(stockA)));
        it.round = 2;
        _cannotBePosted(it, abi.encodeWithSelector(Rounds.NoSuchRound.selector));
        it.round = type(uint256).max;
        _cannotBePosted(it, abi.encodeWithSelector(Rounds.NoSuchRound.selector));
        address[] memory ten = rounds.all()[0].subjects;
        assertEq(ten.length, 10);
        for (uint256 i; i < 10; ++i) {
            up(carol, idea(9 + i, ten[i]));
            later(3 days);
        }
        assertEq(body.countOf(0), 10, "one for each of them");
        for (uint256 i; i < 10; ++i) {
            up(carol, idea(29 + i, ten[i]));
            later(3 days);
        }
        assertEq(body.countOf(0), 20, "and a second one for each");
    }

    /// Whatever is on one list can never be on another one, and not twice on the same one either.
    function test_NothingIsOnTwoLists() public {
        IRecipe pays = new PaysHolders();
        address[] memory subjects = new address[](2);
        (subjects[0], subjects[1]) = (gold, address(stockA));
        vm.startPrank(keeper);
        vm.expectRevert(abi.encodeWithSelector(Rounds.OnAList.selector, address(stockA)));
        rounds.add(pays, subjects);
        subjects[1] = gold;
        vm.expectRevert(abi.encodeWithSelector(Rounds.OnAList.selector, gold));
        rounds.add(pays, subjects);
        vm.expectRevert();
        rounds.add(pays, new address[](0));
        vm.expectRevert();
        rounds.add(IRecipe(makeAddr("nobody")), _two());
        rounds.add(pays, _two());
        vm.expectRevert(abi.encodeWithSelector(Rounds.OnAList.selector, gold));
        rounds.add(pays, _two());
        vm.stopPrank();
        assertEq(rounds.all().length, 3);
    }

    /// A round that comes later: everybody sees it for a week, can have ideas for it and feed them, but nothing comes up before.
    function test_AnotherRoundCanFollow() public {
        address made = up(carol, idea(149, address(stockA)));
        opened();
        trade(made, 1_000e18);
        uint256[5] memory before = rail.elsewhere(made);
        IRecipe pays = new PaysHolders();
        vm.expectRevert(Rounds.NotTheKeeper.selector);
        rounds.add(pays, _two());
        uint256 round = _add();
        assertEq(rounds.beginsAt(round), vm.getBlockTimestamp() + 7 days);
        Idea memory it = _in(round, 9, gold);
        put(bob, it, 50e18);
        vm.deal(bob, 1 ether);
        later(7 days - 1);
        vm.expectRevert(Tide.NotYet.selector);
        vm.prank(bob);
        body.surface{value: 0.0005 ether}(it, 0);
        later(1);
        vm.prank(bob);
        address second = body.surface{value: 0.0005 ether}(it, 0);
        opened();
        trade(second, 1_000e18);
        uint256[5] memory its = rail.elsewhere(second);
        assertApproxEqAbs(its[1], 7e18, 1e6, "whoever holds it gets that vault");
        assertApproxEqAbs(its[2], 8e18, 1e6, "without Quotrons its pool gets more");
        assertEq(MockToken(gold).balanceOf(address(tap)), 0, "Quotrons only gets stocks");
        body.gather(list(9));
        (uint120 lot,,) = body.lots(9);
        assertApproxEqRel(uint256(lot), 11e18, 1e14, "Siphons get as much as from any other coin");
        trade(made, 1_000e18);
        uint256[5] memory now_ = rail.elsewhere(made);
        for (uint256 i; i < 5; ++i) assertApproxEqAbs(now_[i], 2 * before[i], 1e6, "coins that are up do not notice");
    }

    /// New stocks are stocks like the first ten: they pay Quotrons, whatever anybody wants.
    function test_NewStocksCanFollow() public {
        address[] memory subjects = new address[](1);
        subjects[0] = address(new StandStock());
        prices.set(subjects[0], 22e18, 18);
        IRecipe pays = new PaysHolders();
        vm.prank(keeper);
        rounds.add(pays, subjects);
        later(7 days);
        address made = up(alice, _in(2, 9, subjects[0]));
        opened();
        trade(made, 1_000e18);
        body.gather(list(9));
        assertApproxEqRel(StandStock(subjects[0]).balanceOf(address(tap)), 3e18, 2e14);
    }

    /// Every round has a tide of its own. It starts where the first one has started, and neither of the two moves the other.
    function test_EveryRoundHasItsOwnTide() public {
        up(alice, idea(9, address(stockA)));
        uint256 round = _add();
        assertEq(body.level(round), 50e18, "before it begins");
        later(7 days);
        up(alice, idea(10, address(stockB)));
        assertEq(body.level(0), 100e18);
        assertEq(body.level(round), 50e18);
        assertEq(body.countOf(round), 0);
        up(alice, _in(round, 11, gold));
        assertEq(body.level(round), 100e18);
        assertEq(body.countOf(round), 1);
        later(1 days);
        assertEq(body.level(0), body.level(round));
        up(alice, idea(12, address(stockC)));
        assertApproxEqAbs(body.level(0), 2 * body.level(round), 2, "one of them has just come back in");
        later(3 days);
        assertEq(body.level(0), 50e18);
        assertEq(body.level(round), 50e18);
        assertEq(body.countOf(0), 3);
        vm.expectRevert(Rounds.NoSuchRound.selector);
        body.level(round + 1);
    }

    /// A creature has one coin, whatever round that is from. It works both ways, and while both are open.
    function test_ACreatureHasOneCoinInAllRounds() public {
        uint256 round = _add();
        later(7 days);
        up(alice, idea(9, address(stockA)));
        _cannotBePosted(_in(round, 9, gold), abi.encodeWithSelector(Ideas.HasOne.selector));
        up(alice, _in(round, 10, gold));
        _cannotBePosted(idea(10, address(stockB)), abi.encodeWithSelector(Ideas.HasOne.selector));
    }

    /// Whoever is on an idea that has lost in one round can go on in another one, in one step.
    function test_SiphonMovesOnToAnotherRound() public {
        Idea memory lost = idea(9, address(stockA));
        bytes32 from = put(bob, lost, 20e18);
        uint256 round = _add();
        up(alice, idea(10, address(stockA)));
        Idea memory next = _in(round, 11, oil);
        post(next);
        vm.prank(bob);
        bytes32 to = body.move(from, next, type(uint256).max);
        assertEq(body.onBy(to, bob), 20e18);
        assertEq(body.onBy(from, bob), 0);
    }

    function test_TheKeeperCanLetGo() public {
        IRecipe pays = new PaysHolders();
        vm.prank(keeper);
        rounds.handOver(bob);
        vm.expectRevert(Rounds.NotTheKeeper.selector);
        vm.prank(keeper);
        rounds.add(pays, _two());
        vm.startPrank(bob);
        rounds.add(pays, _two());
        rounds.handOver(address(0));
        vm.expectRevert(Rounds.NotTheKeeper.selector);
        rounds.add(pays, _two());
        vm.stopPrank();
    }

    function _two() private view returns (address[] memory subjects) {
        subjects = new address[](2);
        (subjects[0], subjects[1]) = (gold, oil);
    }

    /// Two vaults, a week from now.
    function _add() private returns (uint256 round) {
        IRecipe pays = new PaysHolders();
        round = rounds.all().length;
        vm.prank(keeper);
        rounds.add(pays, _two());
    }

    function _in(uint256 round, uint256 species, address subject) private view returns (Idea memory it) {
        it = idea(species, subject);
        it.round = round;
    }

    function _cannotBePosted(Idea memory it, bytes memory why) private {
        vm.expectRevert(why);
        vm.prank(it.author);
        body.post(it);
    }
}

/// And if nobody keeps it, there is never another round.
contract NobodyKeepsItTest is Sea {
    function setUp() public override {
        keeper = address(0);
        super.setUp();
    }

    function test_ThereIsNoKey() public {
        IRecipe pays = new PaysHolders();
        address[] memory subjects = new address[](1);
        subjects[0] = makeAddr("vault");
        vm.expectRevert(Rounds.NotTheKeeper.selector);
        rounds.add(pays, subjects);
        vm.expectRevert(Rounds.NotTheKeeper.selector);
        rounds.handOver(address(this));
        assertEq(rounds.all().length, 1);
    }
}
