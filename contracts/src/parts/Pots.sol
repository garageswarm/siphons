// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {IHKT} from "../interfaces/Hookit.sol";

/// @title Pots
/// @notice The money side: six pots of HKT.
///
/// 60% of what comes in goes into the first one, which is for every creature alike. The rest goes into five more in equal
/// parts, one at each depth. The more different species a wallet holds, the deeper it is, and every creature in a wallet
/// that is at least that deep gets the same share of what comes out there. While nobody is that deep, a pot only fills.
///
/// So depth is worth something for all creatures of a wallet at once, and dealing them over several wallets can only lose.
///
/// Hookit pays everybody who holds a coin, and the coins in the creatures are held here. 60% is enough to pass on at least
/// as much for each creature as a coin outside of one gets.
///
/// Nothing comes out at once. A pot lets out a small part of what it holds every hour, so there is nothing to be gained by
/// being there at the right moment, and it does not matter who asks first.
abstract contract Pots {
    uint256 private constant ONE = 1e18;
    uint256 public constant POTS = 6;

    struct Pot {
        uint256 inside; // HKT
        uint256 each; // what one share has earned here so far, times 1e18
        uint256 shares; // of everybody
    }

    struct Purse {
        uint256 owed; // HKT that belongs to this wallet and has not been sent yet
        uint256[POTS] mark; // what one share had earned in each pot when this wallet was last settled
    }

    /// @dev What a wallet is paid for.
    struct Standing {
        uint128 creatures;
        uint128 species;
    }

    IHKT public immutable HKT;

    Pot[POTS] private _pots;
    uint256 private _known; // HKT held here that is in a pot or belongs to somebody
    uint256 private _since; // when the pots ran last
    mapping(address => Purse) private _purses;

    event Arrived(uint256 amount);
    event Paid(address indexed diver, uint256 amount);

    constructor(IHKT hkt) {
        HKT = hkt;
    }

    /// @notice All six pots: first the one for every creature, then the five depths from the top down.
    function pots() external view returns (Pot[POTS] memory) {
        return _pots;
    }

    /// @notice How many different species it takes to be paid from a pot: any creature for the first one, then 3, 10, 30,
    /// 75, and all 151.
    function depth(uint256 pot) public pure returns (uint256) {
        return pot == 0 ? 1 : pot == 1 ? 3 : pot == 2 ? 10 : pot == 3 ? 30 : pot == 4 ? 75 : 151;
    }

    /// @notice After this long, half of what was in a pot has come out. If somebody asks all the time it is a little more, at
    /// most 63%, for everybody alike.
    function ease(uint256 pot) public pure returns (uint256) {
        return pot == 0 ? 1 days : 10 days;
    }

    /// @dev Lets the pots run for the time that has passed. Everything that changes a share starts with this.
    function _flow() internal {
        if (block.timestamp <= _since) return;
        uint256 passed = block.timestamp - _since;
        _since = block.timestamp;
        for (uint256 i; i < POTS; ++i) {
            Pot storage pot = _pots[i];
            (uint256 inside, uint256 shares) = (pot.inside, pot.shares);
            if (inside == 0 || shares == 0) continue;
            uint256 out = inside * passed / (passed + ease(i));
            pot.inside = inside - out;
            pot.each += out * ONE / shares;
        }
    }

    /// @dev Takes in whatever HKT has come here since the last time, from wherever. Only right after `_flow`.
    function _takeIn() internal {
        uint256 fresh = (HKT.balanceOf(address(this)) - _known) / 25;
        if (fresh == 0) return;
        _known += fresh * 25;
        _pots[0].inside += fresh * 15; // 60%
        for (uint256 i = 1; i < POTS; ++i) _pots[i].inside += fresh * 2; // 8% each
        emit Arrived(fresh * 25);
    }

    /// @dev Puts what a wallet has earned into its purse. Only right after `_flow`.
    function _settle(address diver, Standing memory standing) internal {
        Purse storage purse = _purses[diver];
        uint256 owed;
        for (uint256 i; i < POTS; ++i) {
            uint256 shares = _sharesOf(standing, i);
            if (shares == 0) continue;
            uint256 each = _pots[i].each;
            uint256 due = each - purse.mark[i];
            if (due == 0) continue;
            purse.mark[i] = each;
            owed += shares * due / ONE;
        }
        if (owed != 0) purse.owed += owed;
    }

    /// @dev Moves a wallet from one standing to another. Only right after `_settle`.
    function _restand(address diver, Standing memory before, Standing memory now_) internal {
        for (uint256 i; i < POTS; ++i) {
            uint256 out = _sharesOf(before, i);
            uint256 in_ = _sharesOf(now_, i);
            if (out == in_) continue;
            Pot storage pot = _pots[i];
            pot.shares = pot.shares - out + in_;
            if (out == 0) _purses[diver].mark[i] = pot.each; // it starts to earn here now
        }
    }

    /// @dev Sends a wallet everything in its purse.
    function _pay(address diver) internal returns (uint256 amount) {
        amount = _purses[diver].owed;
        if (amount == 0) return 0;
        _purses[diver].owed = 0;
        _known -= amount;
        require(HKT.transfer(diver, amount));
        emit Paid(diver, amount);
    }

    /// @dev HKT of a wallet as of the last time the pots ran.
    function _waiting(address diver, Standing memory standing) internal view returns (uint256 amount) {
        Purse storage purse = _purses[diver];
        amount = purse.owed;
        for (uint256 i; i < POTS; ++i) {
            uint256 shares = _sharesOf(standing, i);
            if (shares != 0) amount += shares * (_pots[i].each - purse.mark[i]) / ONE;
        }
    }

    /// @dev What a wallet counts for in a pot: all its creatures, or nothing where it is not deep enough.
    function _sharesOf(Standing memory standing, uint256 pot) private pure returns (uint256) {
        return standing.species < depth(pot) ? 0 : standing.creatures;
    }
}
