// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {IHKT} from "siphons/interfaces/Hookit.sol";
import {Pocket} from "../Pocket.sol";
import {IAgent, IFeeForward} from "../interfaces/Hookit.sol";
import {Ideas} from "./Ideas.sol";
import {Sending} from "./Sending.sol";

/// @title Shares
/// @notice Who gets what the coins earn. Of every trade 1.1% comes here, and always leaves as HKT.
///
/// Of eleven parts of that, six go to those who have fed the coin and one goes to whoever had the idea. The other four buy SIPHON and
/// burn it (see Fire). That is for everybody who has any, as coins or as creatures, and nobody has to do anything for it. It is the
/// same on the first day and ten years later.
///
/// What a coin brings to those who made it is not paid out at once. It comes in like a tide: next to nothing at first, more every day
/// for a week, and after ten days all of it is there to take.
abstract contract Shares is Ideas {
    /// @notice After that long those who made a coin can take all that it has brought them.
    uint256 public constant EASE = 10 days;

    /// @dev The parts, of eleven. What is left of them goes into the fire.
    uint256 private constant PARTS = 11;
    uint256 private constant FEEDERS = 6;

    struct Kind {
        address coin;
        address agent; // shares out what the coin pays its creator
        Pocket pocket;
        address pair;
        address author;
        bytes32 idea;
        uint256 up; // when it came up
        uint256 fed; // HKT that it has brought to those who fed it
        uint256 had; // HKT that it has brought to whoever had the idea
    }

    IHKT public immutable HKT;
    IFeeForward public immutable FORWARD;
    /// @notice Buys SIPHON with whatever HKT it gets, and burns it.
    address public immutable FIRE;

    /// @notice Everything about a species that has a coin.
    mapping(uint256 species => Kind) public kinds;
    mapping(bytes32 idea => mapping(address who => uint256)) private _paid; // of `fed` and `had`

    event Shared(uint256 indexed species, uint256 amount);
    event Claimed(address indexed who, uint256 amount);

    /// @dev So much gas each of the calls to Hookit gets at most, which is far more than they take. If one of them ever used up all that
    /// it gets, there would still be enough left to sell what is here.
    uint256 private constant TO_COLLECT = 3_500_000;
    uint256 private constant TO_FETCH = 1_000_000;
    uint256 private constant TO_FORWARD = 3_500_000;

    error NoCoinYet();

    constructor(IHKT hkt, IFeeForward forward, address fire) {
        require(address(forward).code.length != 0);
        (HKT, FORWARD, FIRE) = (hkt, forward, fire);
    }

    /// @notice Collects what the coins of these species have earned. HKT is shared out, anything else goes on sale for HKT first.
    /// Anyone can do that, and nobody has to: nothing gets lost.
    function gather(uint256[] calldata species) external once {
        for (uint256 i; i < species.length; ++i) _gather(species[i]);
    }

    /// @notice Sends somebody everything that is theirs. Anyone can do that for anyone.
    /// @param made Species whose coin they are a maker of.
    function claim(address who, uint256[] calldata made) external once returns (uint256 amount) {
        for (uint256 i; i < made.length; ++i) {
            uint256 due = dueTo(made[i], who);
            _paid[kinds[made[i]].idea][who] += due;
            amount += due;
        }
        if (amount != 0) require(HKT.transfer(who, amount));
        emit Claimed(who, amount);
    }

    /// @notice What a maker of the coin of a species can claim right now: whoever fed it, or had the idea.
    function dueTo(uint256 species, address who) public view returns (uint256 due) {
        Kind storage kind = kinds[species];
        bytes32 idea = kind.idea;
        uint256 mine = onBy[idea][who];
        if (mine != 0) due = kind.fed * mine / on[idea];
        if (who == kind.author) due += kind.had;
        uint256 passed = block.timestamp - kind.up;
        if (passed < EASE) due = due * passed ** 3 * (4 * EASE - 3 * passed) / EASE ** 4;
        due -= _paid[idea][who];
    }

    /// @dev If a coin cannot pay right now, what it has paid before is shared all the same.
    function _gather(uint256 species) private {
        Kind storage kind = kinds[species];
        if (kind.coin == address(0)) revert NoCoinYet();
        try IAgent(kind.agent).collect{gas: TO_COLLECT}() {} catch {}
        try kind.pocket.fetch{gas: TO_FETCH}(IAgent(kind.agent), kind.pair) {} catch {}
        try FORWARD.forward{gas: TO_FORWARD}(kind.coin) returns (uint256) {} catch {}
        uint256 amount = Sending.has(kind.pair, address(kind.pocket));
        if (kind.pair != address(HKT)) return _sell(species, amount);
        if (amount == 0) return;
        require(kind.pocket.send(address(HKT), address(this), amount));
        _share(species, amount);
    }

    /// @dev Shares out HKT that is here already.
    function _share(uint256 species, uint256 amount) internal {
        Kind storage kind = kinds[species];
        uint256 part = amount / PARTS;
        uint256 fed = FEEDERS * part;
        (kind.fed, kind.had) = (kind.fed + fed, kind.had + part);
        require(HKT.transfer(FIRE, amount - fed - part));
        emit Shared(species, amount);
    }

    function _hasOne(uint256 species) internal view override returns (bool) {
        return kinds[species].coin != address(0);
    }

    /// @dev Puts what is in the pocket of a species on sale for HKT.
    function _sell(uint256 species, uint256 amount) internal virtual;
}
