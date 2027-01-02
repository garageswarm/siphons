// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Breath} from "./Breath.sol";
import {ICoin, IHolders, ILooks} from "./Interfaces.sol";
import {Kin} from "./Kin.sol";
import {LowGods} from "./LowGods.sol";
import {Purse} from "./Purse.sol";

/// @title Altar
/// @notice Where gods are called. One costs SIPHON (Breath), the SIPHON goes into one pot for good and earns HKT for all gods (Purse), early
/// ones count for more (Early), and nobody knows which one it is before it is there (Fate).
///
/// They can be called for three days. Whoever is missing then comes up for nothing, to those who have given the most (Kin), so that there are
/// 1,510 in the end, never more. There is nobody who gets one before the others or who could change anything here, not us either.
contract Altar is Breath, Kin {
    uint256 public constant LASTS = 3 days;

    uint256 public immutable OPENS;

    event Called(uint256 indexed god, address indexed by, uint256 siphon);

    error NotOpen();
    error Nothing();
    error TooDear(uint256 siphon);
    error TooLate();

    /// @param sales Where marketplaces send 5% of a sale: the Spring, which makes HKT of it and sends that here, for all gods.
    /// @param owner Who can edit the page of the collection. It has no say in anything here.
    /// @param opens When the first god can be called. It has to lie ahead: an altar that is put up later than that would open with a
    /// price that has been sinking already, and with less than three days to go.
    constructor(ICoin siphon, ICoin hkt, IHolders holders, ILooks looks, address sales, address owner, uint256 opens)
        Breath(opens)
        Purse(siphon, hkt, holders, new LowGods(looks, sales, owner))
    {
        if (opens <= block.timestamp) revert TooLate();
        OPENS = opens;
    }

    /// @notice Whether nobody can call gods any more, because there are 1,510 or because three days are over.
    function isOver() public view override returns (bool) {
        return count == GODS.COUNT() || block.timestamp >= OPENS + LASTS;
    }

    /// @notice Calls gods.
    /// @param many How many.
    /// @param most How much SIPHON you want to give at most for all of them together.
    /// @return first The number of the first one. The others come right after it.
    function call(uint256 many, uint256 most) external once returns (uint256 first) {
        return _call(many, most);
    }

    /// @notice The same, with a signature that lets the altar take the SIPHON, instead of a transaction before this one.
    function callWithPermit(uint256 many, uint256 most, uint256 deadline, uint8 v, bytes32 r, bytes32 s)
        external
        once
        returns (uint256 first)
    {
        try SIPHON.permit(msg.sender, address(this), most, deadline, v, r, s) {} catch {} // somebody may have used it already
        return _call(many, most);
    }

    /// @notice Writes down what the oldest gods look like whose looks are not written down yet. Anybody can do that, and every call does
    /// it for a few of them.
    function settle(uint256 many) external once {
        _gather();
        _settle(many);
    }

    function _call(uint256 many, uint256 most) private returns (uint256 first) {
        if (many == 0) revert Nothing();
        if (block.timestamp < OPENS || isOver() || many > GODS.COUNT() - count) revert NotOpen();
        _gather();
        _catchUp(many);
        (uint256[] memory each, uint256 all) = _breathe(many);
        if (all > most) revert TooDear(all);
        require(SIPHON.transferFrom(msg.sender, address(this), all));
        first = _born_(many, 0);
        for (uint256 i; i < many; ++i) {
            _keep(first + i, each[i]);
            GODS.give(msg.sender, first + i);
            emit Called(first + i, msg.sender, each[i]);
        }
    }

    function _isOne(uint256 god) internal override {
        _raise(god);
    }

    function _shown(uint256 from, uint256 to) internal override {
        GODS.show(from, to);
    }
}
