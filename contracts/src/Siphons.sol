// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Booth} from "./Booth.sol";
import {Looks} from "./Looks.sol";
import {Till} from "./Till.sol";
import {ICoin, IFactory, IFeeForward, IHKT, IHolders, IRouter} from "./interfaces/Hookit.sol";
import {IWETH} from "./interfaces/Markets.sol";
import {IEntropy} from "./interfaces/Pyth.sol";
import {Bits} from "./parts/Bits.sol";
import {Collection} from "./parts/Collection.sol";
import {Draws} from "./parts/Draws.sol";
import {Once} from "./parts/Once.sol";
import {Pots} from "./parts/Pots.sol";
import {Species} from "./parts/Species.sol";
import {Water} from "./parts/Water.sol";

/// Somebody that does something with coins as soon as it gets them, see `surface`.
interface ITakesCoins {
    function onCoins(address diver, uint256 coins, bytes calldata wish) external;
}

/// What is already on Ink.
struct Ink {
    IHKT hkt;
    IWETH weth;
    IFactory factory;
    IFeeForward fees;
    IHolders holders;
    IRouter router;
    IEntropy entropy;
    address provider;
}

/// @title Siphons
/// @notice 10,000 creatures of 151 species, and the deeper one lives the fewer there are. One coin is one creature: give a
/// coin and a random creature comes up out of the water, throw the creature back and the coin is yours again. All of
/// them are in the water from the first second on, and any dive can bring up any of them.
///
/// Trading, rerolling and marketplace sales pay the holders in HKT, and the more different species a wallet holds, the
/// deeper it is paid. That counts by itself: with every creature that comes, goes or changes hands.
///
/// Nobody can change anything here, take anything out that is not theirs, or stop it.
contract Siphons is Once, Collection, Water, Pots, Draws {
    using Bits for Bits.Set;

    uint256 private constant COIN = 1e18;
    /// @dev Who controls where a coin's fees go if nobody does.
    address private constant LOCKED = address(0xdEaD);
    /// @notice The part of its coin that is burned with every creature that is thrown back.
    uint256 public constant TOLL = 0.05e18;
    /// @notice For this long after the launch throwing back costs more, so that nobody can sift through the water while the
    /// crowd is still coming in. It starts at 95% and sinks in a straight line, like the coin's own opening fee.
    uint256 public constant OPENING = 10 minutes;
    /// @dev So often somebody who dives also collects what trading has brought in the meantime.
    uint256 private constant PAUSE = 5 minutes;
    /// @dev The most gas that collecting from one of Hookit's contracts may take. They need about a tenth of it.
    uint256 private constant GAS_TO_COLLECT = 3_000_000;
    /// @dev The same for the booth. Its trade takes about 600,000, and a million more every few hours, when HKT pays its holders
    /// on the way. Should it ever need more than this, anybody can still ask it to trade without going through here.
    uint256 private constant GAS_TO_TRADE = 3_500_000;

    IFactory public immutable FACTORY;
    IFeeForward public immutable FEES;
    IHolders public immutable HOLDERS;
    /// @notice Collects what marketplaces pay and turns it into HKT for the pots.
    Booth public immutable BOOTH;
    /// @notice Buys coins and dives in one go, and the other way round.
    Till public immutable TILL;

    ICoin public coin;
    uint256 public launchId;
    uint256 public launchedAt;
    uint256 private _gathered; // when that was done last

    /// @notice Coins that belong to a wallet and are not in a creature: what a purchase left over, or a creature thrown back.
    mapping(address diver => uint256) public changeOf;
    /// @notice How many creatures of a wallet are on their way up right now.
    mapping(address diver => uint256) public risingOf;
    mapping(address diver => Standing) private _standings;
    mapping(address diver => Bits.Set) private _holds;

    event Opened(address coin);

    error AlreadyOpen();
    error WrongCoin();
    error NotEnough();
    error NoOtherOne();

    constructor(Ink memory ink, string memory name, string memory symbol, string memory folder, Looks looks, bytes32 list)
        Collection(name, symbol, folder, looks, list)
        Pots(ink.hkt)
        Draws(ink.entropy, ink.provider)
    {
        FACTORY = ink.factory;
        FEES = ink.fees;
        HOLDERS = ink.holders;
        BOOTH = new Booth(ink.hkt, ink.weth, ink.router);
        TILL = new Till(ink.hkt, ink.router, ink.factory);
    }

    /// @notice Names the coin. Works once, for anyone, and only with a coin that Hookit launched for the wallet that put this
    /// up, that is priced in HKT, sends its part of the fees here without anybody being able to point it elsewhere at Fee
    /// Forward, and has no more whole coins than there are creatures.
    function open(ICoin coin_) external {
        if (address(coin) != address(0)) revert AlreadyOpen();
        uint256 id = FACTORY.tokenLaunchId(address(coin_));
        IFactory.Launch memory launch = FACTORY.launches(id);
        if (launch.coin != address(coin_) || launch.maker != MAKER) revert WrongCoin();
        (, address controller, address quote,,,,, address[] memory to,,) = FEES.state(address(coin_));
        if (controller != LOCKED || quote != address(HKT)) revert WrongCoin();
        if (to.length != 1 || to[0] != address(this)) revert WrongCoin();
        if (coin_.totalSupply() > CREATURES * COIN) revert WrongCoin();
        (coin, launchId, launchedAt) = (coin_, id, launch.at);
        emit Opened(address(coin_));
    }

    // ---- diving

    /// @notice Gives coins for creatures. This contract has to be allowed to take the coins.
    /// @param coins How many coins to take, in the smallest unit. What is not needed for creatures stays here as change.
    /// @param many How many creatures to bring up, with these coins and whatever change there is. Pyth wants `fee(many)`.
    /// @param diver Who gets the creatures and the change. Nobody can spend the change of somebody else.
    function dive(uint256 coins, uint256 many, address diver) external payable once {
        _checkReceiver(diver);
        _gatherNowAndThen();
        if (many * COIN > coins && msg.sender != diver && msg.sender != address(TILL)) revert NotEnough();
        require(coin.transferFrom(msg.sender, address(this), coins));
        changeOf[diver] += coins;
        _spend(diver, many * COIN);
        _dive(diver, many);
    }

    /// @notice Throws creatures back and dives again. The coins for that come out of the ones thrown back and the change.
    /// @param many How many to bring up. `fee(many)` has to be sent along.
    function reroll(uint256[] calldata back, uint256 many) external payable once {
        _gatherNowAndThen();
        _throwBack(back);
        _spend(msg.sender, many * COIN);
        _dive(msg.sender, many);
    }

    /// @notice Throws one creature back for another of the same species, with other looks. It costs the toll, out of the
    /// change, and `fee(1)`. Nobody can lose a species by it: while the dive is under way the creature is kept for its
    /// diver, and should all others be gone by then, it comes back.
    function restyle(uint256 id) external payable once {
        if (ownerOf(id) != msg.sender) revert NotYours();
        (, uint256 first, uint256 last) = Species.at(id);
        if (_inWater(first, last) == 0) revert NoOtherOne();
        uint256 burned = toll();
        _spend(msg.sender, burned);
        coin.burn(burned);
        _pass(msg.sender, address(0), id);
        ++risingOf[msg.sender];
        _ask(msg.sender, 1, id);
    }

    /// @notice Throws creatures back and takes coins out.
    /// @param coins How many coins, or the highest number there is for everything.
    /// @param to Who gets them.
    /// @param wish Nothing, or something for `to` to do with them right away. The till sells them for you.
    function surface(uint256[] calldata back, uint256 coins, address to, bytes calldata wish) external once {
        if (wish.length == 0) _checkReceiver(to);
        _gatherNowAndThen();
        _throwBack(back);
        if (coins == type(uint256).max) coins = changeOf[msg.sender];
        _spend(msg.sender, coins);
        require(coin.transfer(to, coins));
        if (wish.length != 0) ITakesCoins(to).onCoins(msg.sender, coins, wish);
    }

    /// @notice The part of its coin that is burned with a creature that is thrown back right now.
    function toll() public view returns (uint256) {
        uint256 end = launchedAt + OPENING;
        return block.timestamp < end ? TOLL + 0.9e18 * (end - block.timestamp) / OPENING : TOLL;
    }

    // ---- being paid

    /// @notice Pays a wallet everything that it has earned, and collects whatever has come together for the pots. Anyone can
    /// do that for anyone. Buying and throwing back do the second part now and then, so nobody has to think of it.
    function claim(address diver) external once returns (uint256 paid) {
        try BOOTH.turn{gas: GAS_TO_TRADE}() {} catch {}
        _gather();
        _settle(diver, _standings[diver]);
        paid = _pay(diver);
    }

    /// @notice HKT that waits for a wallet, as of the last time anything happened here. Ask `claim` without sending it for
    /// what it would be right now.
    function waiting(address diver) external view returns (uint256) {
        return _waiting(diver, _standings[diver]);
    }

    // ---- looking

    function balanceOf(address diver) external view returns (uint256) {
        return _standings[diver].creatures;
    }

    /// @notice Which creatures a wallet holds, one bit each: number n is bit n % 256 of word n / 256.
    function creaturesOf(address diver) external view returns (uint256[40] memory) {
        return _holds[diver].words;
    }

    /// @notice How many different species a wallet holds, and which ones, one bit each.
    function logOf(address diver) external view returns (uint256 species, uint256 which) {
        species = _standings[diver].species;
        for (uint256 id = 1; id <= CREATURES;) {
            (uint256 one, uint256 first, uint256 last) = Species.at(id);
            if (!_holds[diver].hasNone(first, last)) which |= 1 << one;
            id = last + 1;
        }
    }

    /// @notice The species of a creature, from 0 at the surface to 150 at the bottom.
    function speciesOf(uint256 id) external pure returns (uint256 species) {
        if (id == 0 || id > CREATURES) revert Nobody();
        (species,,) = Species.at(id);
    }

    // ---- how it works

    /// @dev Takes in what trading has brought: the pots' part of the fees, and the holders' part for all the coins that are
    /// held here.
    function _gather() private {
        _flow();
        _gathered = block.timestamp;
        if (address(coin) != address(0)) {
            _collect(address(FEES), abi.encodeCall(IFeeForward.forward, (address(coin))));
            _collect(address(HOLDERS), abi.encodeCall(IHolders.withdraw, (address(coin), address(HKT), address(this))));
        }
        _takeIn();
    }

    /// @dev Whether it works does not matter, nor what it answers: `_takeIn` counts what has come. Whatever cannot be
    /// collected right now can wait. Nobody's pay should, nobody's dive, and nobody who wants to leave.
    function _collect(address from, bytes memory what) private {
        uint256 most = GAS_TO_COLLECT;
        assembly ("memory-safe") {
            pop(call(most, from, 0, add(what, 32), mload(what), 0, 0))
        }
    }

    /// @dev The booth stays out of this. It buys HKT, and Hookit does not let anybody sell in a block in which they bought.
    function _gatherNowAndThen() private {
        if (block.timestamp >= _gathered + PAUSE) _gather();
    }

    function _dive(address diver, uint256 many) private {
        risingOf[diver] += many;
        _ask(diver, many, 0);
    }

    function _comeUp(Dive memory trip, uint256 number) internal override {
        risingOf[trip.diver] -= trip.many;
        if (trip.looksOf != 0) {
            (, uint256 first, uint256 last) = Species.at(trip.looksOf);
            uint256 other = _takeOneOf(number, first, last);
            if (other != 0) _putBack(trip.looksOf);
            _pass(address(0), trip.diver, other == 0 ? trip.looksOf : other);
            return;
        }
        for (uint256 i; i < trip.many; ++i) {
            _pass(address(0), trip.diver, _takeOut(uint256(keccak256(abi.encode(number, i)))));
        }
    }

    function _callOff(Dive memory trip) internal override {
        risingOf[trip.diver] -= trip.many;
        if (trip.looksOf == 0) _giveBack(trip.many);
        else _pass(address(0), trip.diver, trip.looksOf); // the toll for this one is burned already
    }

    function _throwBack(uint256[] calldata back) private {
        if (back.length == 0) return;
        for (uint256 i; i < back.length; ++i) {
            if (ownerOf(back[i]) != msg.sender) revert NotYours();
            _putBack(back[i]);
            _pass(msg.sender, address(0), back[i]);
        }
        _giveBack(back.length);
    }

    /// @dev Turns so many creatures of whoever is asking into change, less the toll.
    function _giveBack(uint256 many) private {
        uint256 burned = many * toll();
        changeOf[msg.sender] += many * COIN - burned;
        coin.burn(burned);
    }

    function _spend(address diver, uint256 coins) private {
        uint256 change = changeOf[diver];
        if (change < coins) revert NotEnough();
        changeOf[diver] = change - coins;
    }

    function _came(address diver, uint256 id) internal override {
        Bits.Set storage holds = _holds[diver];
        bool first = _isOnlyOne(holds, id);
        holds.add(id);
        _change(diver, first, true);
    }

    function _left(address diver, uint256 id) internal override {
        Bits.Set storage holds = _holds[diver];
        holds.remove(id);
        _change(diver, _isOnlyOne(holds, id), false);
    }

    /// @dev Whether a wallet holds no other creature of this one's species.
    function _isOnlyOne(Bits.Set storage holds, uint256 id) private view returns (bool) {
        (, uint256 first, uint256 last) = Species.at(id);
        return holds.hasNone(first, last);
    }

    /// @dev Pays a wallet up to now, then counts it anew.
    function _change(address diver, bool species, bool more) private {
        _flow();
        Standing memory before = _standings[diver];
        Standing memory now_ = more
            ? Standing(before.creatures + 1, before.species + (species ? 1 : 0))
            : Standing(before.creatures - 1, before.species - (species ? 1 : 0));
        _settle(diver, before);
        _restand(diver, before, now_);
        _standings[diver] = now_;
    }

    function _feeGoesTo() internal view override returns (address) {
        return address(BOOTH);
    }

    /// @dev Nobody could ever get a creature out of these places again, or coins that nobody has wished anything for.
    function _checkReceiver(address to) internal view override {
        if (to == address(0) || to == address(this) || to == address(TILL) || to == address(BOOTH)) revert Nobody();
    }
}
