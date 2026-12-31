// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Falling} from "./Falling.sol";

/// @title Tide
/// @notice How much SIPHON it takes until the next coin comes up. After a coin that is twice what was on that one. From there it comes
/// down evenly, a little with every block, and three days later it is where it was. So whoever is in a hurry pays more, whoever
/// waits pays the same as everybody before, and a coin has some days to itself, however many people are in a hurry.
///
/// Only if nothing comes up for a week it goes on sinking, half of it within the next one, until somebody has enough or it is at its
/// lowest. The one after comes back down to what that one took. Otherwise a crowd that has become smaller, or a SIPHON that has become
/// dear, would mean that there is never another coin. The very first one of a round has a lowest of its own, which can be where it
/// starts: then it never gets cheaper.
///
/// Every round has a tide of its own, and all of them follow the same rule. What happens in one of them changes nothing in another.
abstract contract Tide {
    /// @notice So long it takes to come back down.
    uint256 public constant FALLS = 3 days;
    /// @notice After so long without a coin it goes on sinking.
    uint256 public constant QUIET = 7 days;

    /// @notice So much the first coin takes, and every other one as soon as the tide is back down, as long as there is no quiet week.
    uint256 public immutable EACH;
    /// @notice And so much it takes at least, however long nothing comes up.
    uint256 public immutable LEAST;
    /// @notice So much the first one of a round takes at least.
    uint256 public immutable FIRST;

    struct Water {
        uint256 count; // how many coins have come up
        uint256 top; // from where it comes down
        uint256 bed; // and to where
        uint256 since;
    }

    mapping(uint256 round => Water) private _waters;

    error NotYet();

    constructor(uint256 each, uint256 least, uint256 first) {
        require(least != 0 && least <= first && first <= each);
        (EACH, LEAST, FIRST) = (each, least, first);
    }

    /// @notice So much SIPHON has to be on an idea of that round right now.
    function level(uint256 round) public view returns (uint256) {
        Water memory water = _waters[round];
        if (water.count == 0) return _sunk(EACH, _begins(round), FIRST);
        uint256 passed = block.timestamp - water.since;
        if (passed < FALLS) return water.bed + (water.top - water.bed) * (FALLS - passed) / FALLS;
        return _sunk(water.bed, water.since, LEAST);
    }

    /// @notice How many coins have come up in a round.
    function countOf(uint256 round) public view returns (uint256) {
        return _waters[round].count;
    }

    /// @dev One more has come up.
    /// @param taken How much SIPHON was on it.
    function _rise(uint256 round, uint256 taken) internal returns (uint256 number) {
        Water storage water = _waters[round];
        (water.top, water.bed, water.since) = (2 * taken, taken < EACH ? taken : EACH, block.timestamp);
        return ++water.count;
    }

    /// @dev Where the water is that has been down since then: a week long where it was, and after that lower and lower.
    function _sunk(uint256 bed, uint256 since, uint256 lowest) private view returns (uint256 needed) {
        if (block.timestamp <= since + QUIET) return bed;
        needed = Falling.at(bed, block.timestamp - since - QUIET, QUIET);
        if (needed < lowest) needed = lowest;
    }

    /// @dev When the first coin of a round can come up. Fails if there is no such round.
    function _begins(uint256 round) internal view virtual returns (uint256);
}
