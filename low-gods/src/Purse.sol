// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {ICoin, IHolders, IWallets} from "./Interfaces.sol";
import {LowGods} from "./LowGods.sol";
import {Once} from "./Once.sol";

/// @title Purse
/// @notice One pot for all gods. All SIPHON that people give goes into it and nothing ever comes out: nobody can take it, sell it or burn
/// it. But SIPHON earns HKT at Hookit wherever it lies, as long as Hookit pays this contract like any other holder, and that HKT belongs to
/// the gods. Anybody can put more SIPHON into the pot by sending it here, and then all gods earn more.
///
/// Every god gets its part by how much SIPHON was given for it. One of the ten that there is only one of counts one and a half times from
/// the moment on in which it is found.
///
/// Nobody has to collect anything. Anybody can send gods what they have earned (pay), and it can only go to whoever has the god, or into the
/// wallet that the god has itself, if its owner wants that (feed).
abstract contract Purse is Once {
    ICoin public immutable SIPHON;
    ICoin public immutable HKT;
    IHolders public immutable HOLDERS;
    LowGods public immutable GODS;
    /// @notice Every god has a wallet of its own (ERC-6551). Whoever owns the god owns the wallet, and an agent that speaks for the god can
    /// be let in there.
    IWallets public constant WALLETS = IWallets(0x000000006551c19487814612e58FE06813775758);
    address public constant WALLET = 0x55266d75D1a14E4572138116aF39863Ed6596E7F;

    /// @dev Many times what Hookit takes to pay. If it ever takes more or hangs, gods can still be called, and what is in here still be paid.
    uint256 private constant GAS_TO_FETCH = 3_000_000;
    uint256 private constant WHOLE = 1e18;

    /// @dev What a god gets of everything.
    struct Part {
        /// For how much SIPHON it counts. That is what was given for it, and half as much again for one of the ten.
        uint120 counts;
        /// HKT for one SIPHON since the beginning, where that stood when the god was paid last.
        uint128 since;
        /// Whether its HKT goes into its own wallet.
        bool feeds;
    }

    /// @notice How much SIPHON was given for a god, and for all of them together.
    mapping(uint256 god => uint256) public siphonOf;
    uint256 public kept;
    /// @notice HKT that has been sent to gods so far, and when that was done the last time.
    uint128 public paid;
    uint64 public paidAt;
    /// @notice For how much SIPHON all gods count.
    uint256 public counts;

    mapping(uint256 god => Part) private _part;
    /// @dev HKT for one SIPHON since the beginning, times 1e18.
    uint256 private _each;
    /// @dev How much of the HKT in here belongs to gods already. Whatever comes on top, from Hookit or from anybody else, is new.
    uint256 private _shared;

    event Paid(address indexed to, uint256 amount);
    event Feeds(uint256 indexed god, bool itself);

    error NotYours();

    constructor(ICoin siphon, ICoin hkt, IHolders holders, LowGods gods) {
        (SIPHON, HKT, HOLDERS, GODS) = (siphon, hkt, holders, gods);
    }

    /// @notice All SIPHON in here: what was given for gods, and what came on top.
    function pot() external view returns (uint256) {
        return SIPHON.balanceOf(address(this));
    }

    /// @notice Where a god's own wallet is, whether somebody has set it up already or not.
    function walletOf(uint256 god) public view returns (address) {
        return WALLETS.account(WALLET, 0, block.chainid, address(GODS), god);
    }

    /// @notice For how much SIPHON a god counts, and whether its HKT goes into its own wallet.
    function partOf(uint256 god) external view returns (uint256 counts_, bool feeds) {
        return (_part[god].counts, _part[god].feeds);
    }

    /// @notice HKT that is there for a god, without what still lies at Hookit.
    function dueTo(uint256 god) public view returns (uint256) {
        Part storage part = _part[god];
        return part.counts * (_each - part.since) / WHOLE;
    }

    /// @notice Sends gods what they have earned. Anybody can do that for any of them, and nobody can choose where it goes. It takes the least
    /// if those that belong to the same wallet stand next to each other.
    function pay(uint256[] calldata gods) external once returns (uint256 all) {
        _gather();
        uint256 each = _each;
        for (uint256 i; i < gods.length;) {
            address to = _whereTo(gods[i]);
            uint256 amount;
            do {
                Part storage part = _part[gods[i]];
                amount += part.counts * (each - part.since) / WHOLE;
                part.since = uint128(each);
            } while (++i < gods.length && _whereTo(gods[i]) == to);
            if (amount == 0) continue;
            require(HKT.transfer(to, amount));
            all += amount;
            emit Paid(to, amount);
        }
        _shared -= all;
        (paid, paidAt) = (paid + uint128(all), uint64(block.timestamp));
    }

    /// @notice Decides whether the HKT of some gods goes into their own wallets from now on, or to whoever has them. Only whoever has a god
    /// decides that, and it stays like that until somebody decides otherwise, also if the god is sold: whoever has the god has its wallet.
    function feed(uint256[] calldata gods, bool itself) external {
        for (uint256 i; i < gods.length; ++i) {
            if (msg.sender != GODS.ownerOf(gods[i])) revert NotYours();
            _part[gods[i]].feeds = itself;
            emit Feeds(gods[i], itself);
        }
    }

    function _whereTo(uint256 god) private view returns (address) {
        return _part[god].feeds ? walletOf(god) : GODS.ownerOf(god);
    }

    /// @dev From now on a god counts for that much SIPHON. What came in before is for those that were there before.
    function _keep(uint256 god, uint256 amount) internal {
        siphonOf[god] = amount;
        kept += amount;
        counts += amount;
        _part[god] = Part(uint120(amount), uint128(_each), false);
    }

    /// @dev From now on a god counts one and a half times. What it has earned until now stays what it is: it counts for more, so it looks as if
    /// it had been paid later, and never for a crumb more than it has earned.
    function _raise(uint256 god) internal {
        Part storage part = _part[god];
        uint256 before = part.counts;
        uint256 more = before / 2;
        part.since = uint128(_each - (_each - part.since) * before / (before + more));
        part.counts = uint120(before + more);
        counts += more;
    }

    /// @dev Gets what Hookit has for all SIPHON in here, and shares out what is new. Before there is a god it waits.
    function _gather() internal {
        if (counts == 0) return;
        try HOLDERS.withdraw{gas: GAS_TO_FETCH}(address(SIPHON), address(HKT), address(this)) {} catch {} // fails if there is nothing
        uint256 here = HKT.balanceOf(address(this));
        _each += (here - _shared) * WHOLE / counts;
        _shared = here;
    }
}
