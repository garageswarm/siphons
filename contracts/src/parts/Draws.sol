// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {IEntropy} from "../interfaces/Pyth.sol";

/// @title Draws
/// @notice Asks Pyth for a random number for every dive. The answer comes by itself, about three seconds later.
///
/// Nobody knows the number when the dive is signed, and by the time anybody does, the dive cannot be taken back for less
/// than throwing back what it brings. A contract that would like to undo a dive it does not like never gets the chance:
/// the creature comes up in a transaction of its own.
abstract contract Draws {
    /// @notice If a number has not come after this long, whoever waits for it can call the dive off.
    uint256 public constant PATIENCE = 1 hours;
    uint256 private constant MOST = 8; // creatures that come up with one number, so that no answer needs more than Pyth is used to on Ink
    // The gas for an answer, whatever it brings up, and for each creature. Nobody can ever change this, and writing down
    // something new may cost several times as much on Ink one day, so it is far more than it takes now. The most is needed when
    // the water is nearly empty and those that are left have to be ranked.
    uint256 private constant GAS = 750_000;
    uint256 private constant GAS_EACH = 250_000;

    IEntropy public immutable ENTROPY;
    address public immutable PROVIDER;

    struct Dive {
        address diver;
        uint40 at;
        uint16 many;
        uint16 looksOf; // the creature that wants other looks, or 0 for a dive into the whole sea
    }

    /// @notice The dives that are still under way.
    mapping(uint64 draw => Dive) public dives;

    event Dived(address indexed diver, uint64 indexed draw, uint256 many);
    event Restyled(address indexed diver, uint64 indexed draw, uint256 looksOf);
    event GaveUp(address indexed diver, uint64 indexed draw, uint256 many);

    error NotPyth();
    error NotEnoughGas();
    error FeeTooLow(uint256 needed);
    error StillTime();
    error NotYourDive();

    constructor(IEntropy entropy, address provider) {
        ENTROPY = entropy;
        PROVIDER = provider;
    }

    /// @notice What Pyth asks for bringing up this many, in ETH.
    function fee(uint256 many) public view returns (uint256 sum) {
        uint256 full = many / MOST;
        if (full != 0) sum = full * ENTROPY.getFeeV2(PROVIDER, _gasFor(MOST));
        if (many % MOST != 0) sum += ENTROPY.getFeeV2(PROVIDER, _gasFor(many % MOST));
    }

    /// @dev Asks for the numbers and pays for them with what was sent along. What is too much goes back.
    /// @param looksOf The creature that wants other looks, or 0.
    function _ask(address diver, uint256 many, uint256 looksOf) internal {
        uint256 cost = fee(many);
        if (msg.value < cost) revert FeeTooLow(cost);
        while (many != 0) {
            uint256 now_ = many < MOST ? many : MOST;
            many -= now_;
            uint32 room = _gasFor(now_);
            uint64 draw = ENTROPY.requestV2{value: ENTROPY.getFeeV2(PROVIDER, room)}(PROVIDER, room);
            dives[draw] = Dive(diver, uint40(block.timestamp), uint16(now_), uint16(looksOf));
            if (looksOf == 0) emit Dived(diver, draw, now_);
            else emit Restyled(diver, draw, looksOf);
        }
        if (msg.value != cost) {
            (bool sent,) = msg.sender.call{value: msg.value - cost}("");
            require(sent);
        }
    }

    /// @notice Pyth's answer.
    ///
    /// Pyth's machine tries an answer out before it sends it, and then gives it no more gas than it took. In between others
    /// can change how much there is to do. So this insists on most of what has been paid for, whether it needs it or not.
    function _entropyCallback(uint64 draw, address provider, bytes32 number) external {
        if (msg.sender != address(ENTROPY) || provider != PROVIDER) revert NotPyth();
        Dive memory dive = dives[draw];
        if (dive.many == 0) return; // this one has been called off
        if (gasleft() < uint256(_gasFor(dive.many)) * 3 / 4) revert NotEnoughGas();
        delete dives[draw];
        _comeUp(dive, uint256(number));
    }

    /// @notice Calls off a dive of yours that Pyth has not answered for an hour. It costs what throwing back the creatures
    /// would cost, because by then somebody may know the number, and nobody should get to skip a draw for less. If you would
    /// rather wait, nothing gets lost: the answer can always still come, and anybody can bring it at Pyth.
    function giveUp(uint64 draw) external {
        Dive memory dive = dives[draw];
        if (dive.diver != msg.sender) revert NotYourDive();
        if (block.timestamp < dive.at + PATIENCE) revert StillTime();
        delete dives[draw];
        _callOff(dive);
        emit GaveUp(dive.diver, draw, dive.many);
    }

    function _comeUp(Dive memory trip, uint256 number) internal virtual;
    function _callOff(Dive memory trip) internal virtual;

    function _gasFor(uint256 many) private pure returns (uint32) {
        return uint32(GAS + GAS_EACH * many);
    }
}
