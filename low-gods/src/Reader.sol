// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Altar} from "./Altar.sol";

/// What Hookit has for a holder and has not paid yet.
interface IWaiting {
    function withdrawableOf(address coin, address quote, address holder) external view returns (uint256);
}

/// @title Reader
/// @notice Everything that a page has to know about the gods, in a few questions to any node of Ink. So a page needs no server, no list
/// that somebody has to keep up to date, and nobody has to go through three days of blocks. It can only look, and nobody needs it: all of
/// this stands in the altar as well.
contract Reader {
    /// @dev How many bytes one god takes in what gods() gives back.
    uint256 private constant EACH = 64;
    uint256 private constant MILLIONTH = 1e12;

    Altar public immutable ALTAR;

    /// What goes on at the altar right now. The price sinks from last, see Breath.
    struct Now {
        uint256 time;
        uint256 number;
        uint256 opens;
        uint256 last;
        uint256 lastAt;
        uint256 count;
        uint256 settled;
        uint256 kept;
        /// All SIPHON in the pot, and for how much of it all gods count together.
        uint256 pot;
        uint256 counts;
        uint256 paid;
        uint256 paidAt;
        uint256 waits;
        /// How many have been called, and what was fair for each, both 0 before the free ones come. See Kin.
        uint256 called;
        uint256 fair;
        uint256[10] ones;
    }

    constructor(Altar altar) {
        ALTAR = altar;
    }

    function look() external view returns (Now memory n) {
        (n.time, n.number, n.opens) = (block.timestamp, block.number, ALTAR.OPENS());
        (n.last, n.lastAt) = (ALTAR.last(), ALTAR.lastAt());
        (n.count, n.settled, n.kept) = (ALTAR.count(), ALTAR.settled(), ALTAR.kept());
        (n.pot, n.counts, n.waits) = (ALTAR.pot(), ALTAR.counts(), waiting());
        (n.paid, n.paidAt) = (ALTAR.paid(), ALTAR.paidAt());
        (n.called, n.fair) = (ALTAR.called(), ALTAR.fair());
        for (uint256 water; water < 10; ++water) n.ones[water] = ALTAR.oneOf(water);
    }

    /// @notice Some gods, one after the other, each in 64 bytes: its seed (32, all zero as long as nobody can know it), its owner (20), the
    /// SIPHON that was given for it in millionths (5), the second in which it came up (4), the god whose kin it is or 0 (2), and if it is one
    /// of the ten from which water, counted from 1, or 0 (1).
    /// @param from The number of the first one, @param many How many, or fewer if there are not as many.
    function gods(uint256 from, uint256 many) external view returns (bytes memory list) {
        uint256 end = ALTAR.count() + 1;
        if (from == 0 || from >= end) return "";
        if (many > end - from) many = end - from;
        list = new bytes(many * EACH);
        for (uint256 i; i < many; ++i) {
            uint256 god = from + i;
            bytes32 seed = ALTAR.seedOf(god);
            uint256 rest = uint256(uint160(ALTAR.GODS().ownerOf(god))) << 96 | (ALTAR.siphonOf(god) / MILLIONTH) << 56 | ALTAR.bornAt(god) << 24
                | ALTAR.kinOf(god) << 8 | (ALTAR.isOne(god) ? ALTAR.waterOf(god) + 1 : 0);
            assembly ("memory-safe") {
                let at := add(add(list, 32), mul(i, EACH))
                mstore(at, seed)
                mstore(add(at, 32), rest)
            }
        }
    }

    /// @notice What Kin.share has to be told once nobody can call any more: the smallest number that leaves not more than 1,510 gods if each
    /// has as many heads as that fits into what was given for it. 0 if there is nothing to share.
    function fair() external view returns (uint256 high) {
        uint256 many = ALTAR.count();
        uint256 left = ALTAR.GODS().COUNT() - many;
        if (many == 0 || left == 0) return 0;
        uint256[] memory given = new uint256[](many);
        for (uint256 i; i < many; ++i) {
            given[i] = ALTAR.siphonOf(i + 1);
            if (given[i] > high) high = given[i];
        }
        uint256 low; // too many with that, and not too many with high
        while (high - low > 1) {
            uint256 middle = (low + high) / 2;
            uint256 kin;
            assembly ("memory-safe") {
                // as many more as there are heads, for each that has more than one
                let end := add(add(given, 32), mul(many, 32))
                for { let at := add(given, 32) } lt(at, end) { at := add(at, 32) } {
                    let heads := div(mload(at), middle)
                    if heads { kin := add(kin, sub(heads, 1)) }
                }
            }
            if (kin > left) low = middle;
            else high = middle;
        }
    }

    /// @notice The gods of somebody, the HKT that each of them has earned and not been paid yet, with what still lies at Hookit, and which of
    /// them keep it in their own wallets.
    function ownedBy(address who) external view returns (uint256[] memory mine, uint256[] memory due, bool[] memory feeds) {
        uint256 many = ALTAR.GODS().balanceOf(who);
        (mine, due, feeds) = (new uint256[](many), new uint256[](many), new bool[](many));
        uint256 waits = waiting();
        for ((uint256 god, uint256 i) = (ALTAR.count(), 0); god != 0 && i < many; --god) {
            if (ALTAR.GODS().ownerOf(god) != who) continue;
            (mine[i], due[i]) = (god, _dueTo(god, waits));
            (, feeds[i]) = ALTAR.partOf(god);
            ++i;
        }
    }

    /// @notice What one god has earned and not been paid yet.
    function dueTo(uint256 god) external view returns (uint256) {
        return _dueTo(god, waiting());
    }

    /// @notice HKT for all gods together that is not shared out yet: what Hookit has for them, unless it does not say, and what has come to
    /// the altar from somewhere else.
    function waiting() public view returns (uint256 hkt) {
        hkt = ALTAR.unshared();
        try IWaiting(address(ALTAR.HOLDERS())).withdrawableOf(address(ALTAR.SIPHON()), address(ALTAR.HKT()), address(ALTAR)) returns (uint256 more) {
            hkt += more;
        } catch {}
    }

    /// @dev What a god would get if somebody paid it now.
    function _dueTo(uint256 god, uint256 waits) private view returns (uint256 due) {
        due = ALTAR.dueTo(god);
        uint256 all = ALTAR.counts();
        if (all == 0) return due;
        (uint256 counts,) = ALTAR.partOf(god);
        due += counts * waits / all;
    }
}
