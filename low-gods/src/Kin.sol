// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Early} from "./Early.sol";
import {Fate} from "./Fate.sol";
import {Purse} from "./Purse.sol";

/// @title Kin
/// @notice In the end there are always 1,510 gods. Those that nobody has called in three days come up all the same and cost nothing. They are
/// kin: one after the other they go to whichever god the most SIPHON was given for, for each head that it has by then. So whoever gave a lot
/// has more gods for it.
///
/// They belong to whoever has that god when they come. What was given for it is shared evenly among all of them, and so is everything that
/// it has earned and will earn, so together they get exactly as much as the one got alone. Nobody else gets less because of them, and nobody
/// decides who gets one.
///
/// Anybody can do all of that, in three steps: write down the looks of everybody that has been called (settle), count what is fair (share),
/// and bring them up, as many at a time as fit into a transaction (rise).
abstract contract Kin is Fate, Purse {
    /// @notice How many gods have been called. 0 as long as that goes on and nobody has counted.
    uint256 public called;
    /// @notice What was given for a god, divided by this, is how many it is in the end with its kin, but at least one. 0 until somebody has
    /// counted. It is the smallest number of SIPHON (times 1e18) with which there are not more than 1,510.
    uint256 public fair;

    /// @dev How many gods still get one more than that, because there would not be 1,510 otherwise: the first ones of those that are
    /// closest to it.
    uint256 private _more;
    /// @dev The god that gets kin right now, how many of them are still to come, and what each of them brings with it.
    uint256 private _head;
    uint256 private _coming;
    uint256 private _siphon;
    Part private _share;

    event Shared(uint256 called, uint256 fair);
    event Came(uint256 indexed god, uint256 indexed kinOf);

    error NotYet();
    error NotFair();

    /// @notice How many quarters of the SIPHON that was given for a god count: six for the first 151, five up to number 510, four for all
    /// others. Kin count like the god that they have come to.
    function quartersOf(uint256 god) external view returns (uint256) {
        uint256 head = kinOf(god);
        return Early.quarters(head == 0 ? god : head);
    }

    /// @notice Counts how many gods come to each of those that have been called. That works once, when nobody can call any more and all
    /// looks are written down.
    /// @param fair_ What `fair` is going to be. Reader.fair() finds it, and nothing else is taken.
    function share(uint256 fair_) external {
        if (!isOver() || fair != 0 || count == 0 || count == MOST || settled != count) revert NotYet();
        uint256 left = MOST - count;
        uint256 heads;
        uint256 closest;
        for (uint256 god = 1; god <= count; ++god) {
            uint256 given = siphonOf[god];
            uint256 kin = _kinAt(given, fair_);
            heads += kin;
            if (_kinAt(given, fair_ - 1) > kin) ++closest;
        }
        if (heads > left || heads + closest <= left) revert NotFair();
        (called, fair, _more) = (count, fair_, left - heads);
        emit Shared(count, fair_);
    }

    /// @notice Brings up kin.
    /// @param many How many at most.
    function rise(uint256 many) external once {
        if (fair == 0) revert NotYet();
        _gather();
        _catchUp(many);
        uint256 left = MOST - count;
        if (many > left) many = left;
        while (many != 0) {
            if (_coming == 0) _next();
            uint256 now_ = many < _coming ? many : _coming;
            (uint256 head, uint256 siphon, Part memory part) = (_head, _siphon, _share);
            address to = GODS.ownerOf(head);
            uint256 first = _born_(now_, head);
            for (uint256 god = first; god < first + now_; ++god) {
                _join(god, siphon, part);
                GODS.give(to, god);
                emit Came(god, head);
            }
            _coming -= now_;
            many -= now_;
        }
    }

    /// @notice Whether nobody can call gods any more.
    function isOver() public view virtual returns (bool);

    /// @dev Goes on to the next god that gets kin, and shares out what it has. There is one as long as there are not 1,510.
    function _next() private {
        uint256 god = _head;
        uint256 kin;
        do {
            uint256 given = siphonOf[++god];
            kin = _kinAt(given, fair);
            if (_more != 0 && _kinAt(given, fair - 1) > kin) {
                ++kin;
                --_more;
            }
        } while (kin == 0);
        (_siphon, _share) = _split(god, kin + 1);
        (_head, _coming) = (god, kin);
    }

    /// @dev How many gods come to one for which so much was given, if that much is fair for each.
    function _kinAt(uint256 given, uint256 fair_) private pure returns (uint256) {
        uint256 heads = given / fair_;
        return heads > 1 ? heads - 1 : 0;
    }
}
