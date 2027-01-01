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
    uint256 private constant EACH = 60;
    uint256 private constant THOUSANDTH = 1e15;
    uint256 private constant ONE = 1 << 31;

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
        for (uint256 water; water < 10; ++water) n.ones[water] = ALTAR.oneOf(water);
    }

    /// @notice Some gods, one after the other, each in 60 bytes: its seed (32, all zero as long as nobody can know it), its owner (20), the
    /// SIPHON that was given for it in thousandths (4, and the highest bit says whether it is one of the ten) and the second in which it was
    /// called (4).
    /// @param from The number of the first one, @param many How many, or fewer if there are not as many.
    function gods(uint256 from, uint256 many) external view returns (bytes memory list) {
        uint256 end = ALTAR.count() + 1;
        if (from == 0 || from >= end) return "";
        if (many > end - from) many = end - from;
        list = new bytes(many * EACH);
        for (uint256 i; i < many; ++i) {
            uint256 god = from + i;
            bytes32 seed = ALTAR.seedOf(god);
            uint256 inside = ALTAR.siphonOf(god) / THOUSANDTH;
            if (ALTAR.isOne(god)) inside |= ONE;
            uint256 rest = uint256(uint160(ALTAR.GODS().ownerOf(god))) << 64 | inside << 32 | ALTAR.bornAt(god);
            assembly ("memory-safe") {
                // the second word first: it begins four bytes before the end of the seed, and the seed puts those right again
                let at := add(add(list, 32), mul(i, EACH))
                mstore(add(at, 28), rest)
                mstore(at, seed)
            }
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

    /// @notice HKT for all gods together that Hookit has not paid yet. 0 if it does not say.
    function waiting() public view returns (uint256) {
        try IWaiting(address(ALTAR.HOLDERS())).withdrawableOf(address(ALTAR.SIPHON()), address(ALTAR.HKT()), address(ALTAR)) returns (uint256 hkt) {
            return hkt;
        } catch {
            return 0;
        }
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
