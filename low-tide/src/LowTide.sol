// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {ICoin, IHKT, IHolders} from "siphons/interfaces/Hookit.sol";
import {Pocket} from "./Pocket.sol";
import {Rounds} from "./Rounds.sol";
import {IFeeForward, ILaunchpads, IRail} from "./interfaces/Hookit.sol";
import {Idea} from "./parts/Idea.sol";
import {Ideas} from "./parts/Ideas.sol";
import {Pad} from "./parts/Pad.sol";
import {Shares} from "./parts/Shares.sol";
import {Stall} from "./parts/Stall.sol";
import {Tide} from "./parts/Tide.sol";

/// What is on Ink already, from others.
struct Ink {
    ICoin siphon;
    IHKT hkt;
    address creatures; // the 10,000 of them: any HKT that arrives there goes to everybody who has one
    IHolders holders;
    ILaunchpads pads;
    IRail rail;
    IFeeForward forward;
}

/// What it takes, in SIPHON. That is the same in every round.
struct Terms {
    uint256 each; // for the first coin, and for every later one once the tide is back down
    uint256 least; // at least, however long nothing comes up
    uint256 first; // the same for the very first one of a round
    uint256 burns; // so many of every `each` are burned when an idea comes up, everybody has the rest back
}

/// @title Low Tide
/// @notice One coin for every one of the 151 species of Siphons, ever, each paired with a stock from a list, and a race to the surface.
///
/// Anybody can post an idea for a coin: whose it is, what it is called, how it looks and which stock it is paired with. Whoever
/// likes it backs it with SIPHON. The first idea that has enough launches on Hookit, whatever its stock is, has its species to itself
/// for good, and SIPHON is burned for it. There can be any number of coins for the same stock. It trades from the first second, for everybody alike. The next one takes twice as much, or
/// the same again for those who wait three days. From then on every trade pays the coin's holders in the stock, pays those who fed it and
/// whoever had the idea in HKT, slowly, and buys SIPHON and burns it.
///
/// Siphons itself is not touched. Nobody can change anything here, take out what is not theirs, or stop it. All that can ever be added
/// is another round (see Rounds): a list of other things to pair a coin with, which has a tide of its own. A species that has a coin
/// from one round never gets another one.
contract LowTide is Stall, Pad {
    IHolders public immutable HOLDERS;
    address public immutable CREATURES;

    event Up(
        uint256 indexed species, address indexed coin, bytes32 indexed id, uint256 round, uint256 number, uint256 burned
    );

    error TooDeep(uint256 missing);
    error NotAsPosted();

    constructor(Ink memory ink, Rounds rounds, address tap, address fire, Terms memory terms, string memory card)
        payable
        Tide(terms.each, terms.least, terms.first)
        Ideas(ink.siphon, terms.burns)
        Shares(ink.hkt, ink.forward, fire)
        Pad(ink.pads, ink.rail, rounds, tap, card)
    {
        (HOLDERS, CREATURES) = (ink.holders, ink.creatures);
    }

    /// @notice Brings an idea up that has enough SIPHON on it, or gets enough by this. Anyone can do that. Hookit's fee for a
    /// launch, `RAIL.launchFee()`, has to be sent along, whatever is more than that comes back.
    /// @param amount How much SIPHON to put on it before. More than what is missing is not taken.
    function surface(Idea calldata idea, uint256 amount) external payable once returns (address coin) {
        if (block.timestamp < _begins(idea.round)) revert NotYet();
        (bytes32 id, uint256 all) = _put(idea, amount);
        if (_termsOf(idea) != termsOf[id]) revert NotAsPosted();
        uint256 needed = level(idea.round);
        if (all < needed) revert TooDeep(needed - all);
        uint256 number = _rise(idea.round, all);
        uint256 burned = _burn(id, all);
        address pair = _recipeFor(idea).pairOf(idea.subject);
        Kind storage kind = kinds[idea.species];
        (kind.pair, kind.author, kind.idea, kind.pocket, kind.up) = (pair, idea.author, id, new Pocket(), block.timestamp);
        (coin, kind.agent) = _launch(idea, pair, address(kind.pocket));
        kind.coin = coin;
        _ask(pair);
        emit Up(idea.species, coin, id, idea.round, number, burned);
        if (address(this).balance != 0) {
            (bool sent,) = msg.sender.call{value: address(this).balance}("");
            require(sent);
        }
    }

    /// @dev Hookit knows what a pair and HKT are worth. With that the first lot of a coin, which is often its largest, goes up for four
    /// times what it is worth and falls slowly. If Hookit has no fresh price of HKT it falls from the very top, and fast. What somebody
    /// has really paid for the same pair within a week counts more than that.
    function _ask(address pair) private {
        if (_counts(pair)) return;
        try RAIL.mcapQuoteFor(address(HKT)) returns (uint256 price) {
            _learn(pair, RAIL.mcapQuoteFor(pair), price);
        } catch {}
    }

    function _termsOf(Idea calldata idea) internal view override returns (bytes32) {
        address pair = _recipeFor(idea).pairOf(idea.subject);
        return keccak256(abi.encode(pair, _terms(idea, pair, address(0), 0)));
    }

    function _begins(uint256 round) internal view override returns (uint256) {
        return ROUNDS.beginsAt(round);
    }

    /// @notice SIPHON earns HKT at Hookit wherever it lies, what waits on ideas too. All creatures get that. Anyone can send it on.
    function passOn() external once returns (uint256) {
        return HOLDERS.withdraw(address(SIPHON), address(HKT), CREATURES);
    }
}
