// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {ICoin, IHKT, IHolders} from "siphons/interfaces/Hookit.sol";
import {World} from "siphons-test/World.sol";
import {MockToken} from "siphons-test/mocks/Mocks.sol";
import {Ink as Around, LowTide, Terms} from "../src/LowTide.sol";
import {IFeeForward, ILaunchpads, IRail} from "../src/interfaces/Hookit.sol";
import {IMoney} from "../src/interfaces/Money.sol";
import {IBuilders, ITerminals} from "../src/interfaces/Quotrons.sol";
import {Fire} from "../src/Fire.sol";
import {Rounds} from "../src/Rounds.sol";
import {Idea} from "../src/parts/Idea.sol";
import {BuysCreatures} from "../src/recipes/BuysCreatures.sol";
import {PaysHolders} from "../src/recipes/PaysHolders.sol";
import {Tap} from "../src/Tap.sol";
import {StandCoin, StandPads, StandPrices, StandRail, StandStock} from "./stand/Hookit.sol";
import {StandBuilders, StandTerminals} from "./stand/Quotrons.sol";

/// Our real creatures, a Hookit that does what Hookit does, some stocks, Quotrons, and the body.
abstract contract Sea is World {
    StandPrices internal prices = new StandPrices();
    StandRail internal rail;
    StandPads internal pads;
    StandStock internal stockA = new StandStock();
    StandStock internal stockB = new StandStock();
    StandStock internal stockC = new StandStock();
    StandStock internal stockD = new StandStock();
    /// More of them, when a test needs many.
    address[12] internal stocks;
    MockToken internal btc = new MockToken();
    /// Something that Hookit does not take.
    MockToken internal odd = new MockToken();
    /// Collections that a coin can buy NFTs of.
    address internal wired = makeAddr("wired");
    address internal another = makeAddr("another");
    StandTerminals internal terminals = new StandTerminals(weth);
    StandBuilders internal builders = new StandBuilders(weth, terminals);
    Tap internal tap;
    Fire internal fire;
    Rounds internal rounds;
    address internal keeper = makeAddr("keeper");
    LowTide internal body;
    uint256 internal begins;
    address internal artist = makeAddr("artist");
    address internal trader = makeAddr("trader");

    function setUp() public virtual override {
        super.setUp();
        start();
        prices.set(address(hkt), 0.00793e18, 18);
        prices.set(address(stockA), 137.378e18, 18);
        prices.set(address(stockB), 136.283e18, 18);
        prices.set(address(stockC), 384.86e18, 18);
        prices.set(address(stockD), 745.5e18, 18);
        prices.set(address(btc), 46_189e18, 8);
        prices.set(address(0), 1_541e18, 18);
        rail = new StandRail(prices);
        pads = new StandPads(rail);
        tap = new Tap(IMoney(address(weth)), IBuilders(address(builders)), ITerminals(address(terminals)), address(booth));
        begins = vm.getBlockTimestamp() + 7 days;
        rounds = new Rounds(keeper, opening(), new PaysHolders(), onTheList());
        if (keeper != address(0)) {
            address[] memory collections = new address[](2);
            (collections[0], collections[1]) = (wired, another);
            BuysCreatures buys = new BuysCreatures();
            vm.prank(keeper);
            rounds.add(buys, collections);
        }
        fire = new Fire(IMoney(address(hkt)), ICoin(address(coin)));
        body = new LowTide{value: 0.005 ether}(
            around(), rounds, address(tap), address(fire), Terms(each(), least(), first(), burns()), "the pad"
        );
        vm.warp(begins);
    }

    /// When the first round begins: a week before the tests do, because the second one follows a week later.
    function opening() internal virtual returns (uint256) {
        return begins - 7 days;
    }

    /// What there can be a coin for in the first round. Here that is a bit of everything, and a second round, which begins a week later,
    /// when the tests do, has two collections.
    function onTheList() internal virtual returns (address[] memory subjects) {
        subjects = new address[](20);
        (subjects[0], subjects[1], subjects[2], subjects[3]) = (address(stockA), address(stockB), address(stockC), address(stockD));
        (subjects[4], subjects[5], subjects[6], subjects[7]) = (address(btc), address(hkt), address(0), address(odd));
        for (uint256 i; i < stocks.length; ++i) {
            prices.set(stocks[i] = address(new StandStock()), 100e18, 18);
            subjects[8 + i] = stocks[i];
        }
    }

    /// What the first coin takes, and every later one once the tide is back down.
    function each() internal pure virtual returns (uint256) {
        return 50e18;
    }

    /// What one takes at least after a long quiet time.
    function least() internal pure virtual returns (uint256) {
        return 1e18;
    }

    /// The same for the very first one.
    function first() internal pure virtual returns (uint256) {
        return each();
    }

    /// How many of those burn.
    function burns() internal pure virtual returns (uint256) {
        return each();
    }

    function around() internal view returns (Around memory) {
        return Around(
            ICoin(address(coin)),
            IHKT(address(hkt)),
            address(siphons),
            IHolders(address(holders)),
            ILaunchpads(address(pads)),
            IRail(address(rail)),
            IFeeForward(address(rail.FORWARD()))
        );
    }

    function idea(uint256 species, address pair) internal view returns (Idea memory) {
        return Idea(species, 0, pair, artist, "An Idea", "IDEA", "ar://card");
    }

    /// An idea for a coin that buys NFTs of a collection.
    function buyer(uint256 species, address collection) internal view returns (Idea memory it) {
        it = idea(species, collection);
        it.round = 1;
    }

    /// SIPHON for somebody who lets the body take it.
    function coins(address who, uint256 amount) internal {
        vm.prank(address(router));
        coin.transfer(who, amount);
        vm.prank(who);
        coin.approve(address(body), type(uint256).max);
    }

    /// What it has burned altogether to post ideas.
    uint256 internal posts;

    /// Whose idea it is shows it to everybody, if that has not happened yet.
    function post(Idea memory it) internal {
        if (body.isPosted(keccak256(abi.encode(it)))) return;
        posts += body.TO_POST();
        coins(it.author, body.TO_POST());
        vm.prank(it.author);
        body.post(it);
    }

    function put(address who, Idea memory it, uint256 amount) internal returns (bytes32) {
        post(it);
        coins(who, amount);
        vm.prank(who);
        return body.put(it, amount);
    }

    /// Somebody puts whatever is missing on an idea and brings it up.
    function up(address who, Idea memory it) internal returns (address made) {
        post(it);
        uint256 level = body.level(it.round);
        coins(who, level);
        uint256 fee = rail.launchFee();
        vm.deal(who, who.balance + fee);
        vm.prank(who);
        return body.surface{value: fee}(it, level);
    }

    /// Lets the first ten minutes go by, in which a wallet can only spend so much.
    function opened() internal {
        vm.warp(vm.getBlockTimestamp() + 10 minutes);
    }

    /// Buys with that much of whatever a coin is paired with, in as many bites as it takes.
    function trade(address made, uint256 amount) internal {
        (, MockToken quote,,,,,,,) = rail.pools(made);
        bool eth = address(quote) == address(0);
        if (eth) vm.deal(trader, trader.balance + amount);
        else quote.mint(trader, amount);
        vm.startPrank(trader, trader);
        if (!eth) quote.approve(address(rail), type(uint256).max);
        while (amount != 0) {
            (,, uint256 paid,,,,,,) = rail.pools(made);
            uint256 bite = paid / 200;
            if (bite > amount) bite = amount;
            vm.roll(vm.getBlockNumber() + 1);
            rail.buy{value: eth ? bite : 0}(made, bite);
            amount -= bite;
        }
        vm.stopPrank();
    }

    /// What is known about a species.
    function kind(uint256 species)
        internal
        view
        returns (address made, address agent, address pocket, address pair, bytes32 id)
    {
        uint256[9] memory all = _kind(species);
        return (_address(all[0]), _address(all[1]), _address(all[2]), _address(all[3]), bytes32(all[5]));
    }

    /// When a coin came up.
    function upSince(uint256 species) internal view returns (uint256) {
        return _kind(species)[6];
    }

    /// HKT that a coin has brought to those who fed it and to whoever had the idea, whether it is open yet or not.
    function brought(uint256 species) internal view returns (uint256 fed, uint256 had) {
        uint256[9] memory all = _kind(species);
        return (all[7], all[8]);
    }

    function _kind(uint256 species) private view returns (uint256[9] memory) {
        (bool ok, bytes memory all) = address(body).staticcall(abi.encodeCall(body.kinds, (species)));
        require(ok);
        return abi.decode(all, (uint256[9]));
    }

    function _address(uint256 word) private pure returns (address) {
        return address(uint160(word));
    }

    function list(uint256 a) internal pure returns (uint256[] memory all) {
        all = new uint256[](1);
        all[0] = a;
    }
}
