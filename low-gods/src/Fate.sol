// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

/// @title Fate
/// @notice What a god looks like comes from the block after the one in which it was called. Nobody knows that block when they pay, and a
/// second later everybody does. So one sees one's god at once, and nobody can choose, try again or look ahead.
///
/// Ten of them are not like the others: one for each of ten waters, and there is only one of each. They are hidden anywhere among the 1,510,
/// and whoever calls one sees it at once. A god is one of them with a chance of as many as nobody has found yet, in as many gods as are
/// still to come. That is one in 151 for every god before the first one is called, from the first to the last, and because there will be
/// 1,510 in the end (Kin), all ten are found.
///
/// The chain only remembers its last 8,191 blocks, a bit more than two hours. So every call also writes down what earlier gods look like,
/// and anybody can do that at any time (settle). A god that nobody wrote down in time gets a later block, which nobody knows either. Such
/// a god is never one of the ten: only the first look of a god can be, or whoever holds the last gods could let them lapse again and
/// again, for as long as nobody else settles, and fish for the ten.
abstract contract Fate {
    /// @dev What the contract knows about when and how a god came up.
    struct Birth {
        /// The block and the second. Its look comes out of the block.
        uint64 number;
        uint64 time;
        /// The god that it has come to, if nobody has called it (Kin).
        uint16 kinOf;
        /// If it is one of the ten, from which water, counted from 1.
        uint8 one;
    }

    event Found(uint256 indexed water, uint256 indexed god);

    /// @dev Where Ink keeps the hashes of its last blocks (EIP-2935).
    address private constant HISTORY = 0x0000F90827F1C53a10cb7A02335B175320002935;

    /// @dev There are never more gods than that, and in the end there are as many.
    uint256 internal constant MOST = 1_510;
    uint256 private constant TEN = 10;
    /// @dev For how many blocks Ink knows the hash of a block (EIP-2935).
    uint256 private constant REMEMBERS = 8_191;
    uint256 private constant CATCH_UP = 16;

    /// @notice How many gods there are.
    uint256 public count;
    /// @notice The look of all gods up to this one is written down.
    uint256 public settled;

    /// @notice Which god is the only one of its kind, for each of the ten waters. 0 as long as nobody has found it.
    mapping(uint256 water => uint256 god) public oneOf;
    /// @dev The waters whose one has been found, each a bit, and how many of them that are.
    uint128 private _taken;
    uint128 private _found;

    mapping(uint256 god => Birth) private _birth;
    mapping(uint256 god => bytes32) private _seed;
    /// @dev The block that a god waits for instead, if nobody wrote its look down while the chain still knew the first one.
    mapping(uint256 god => uint256) private _again;

    /// @notice 32 bytes that decide everything about how a god looks. Zero in the block in which it was called and the one after it, and
    /// zero again if nobody has written them down for 8,191 blocks, until somebody settles and two more blocks have gone by.
    function seedOf(uint256 god) public view returns (bytes32) {
        if (god == 0 || god > count) return 0;
        return god <= settled ? _seed[god] : _draw(god);
    }

    /// @notice Which of the ten waters a god comes from: Coral, Kelp, Vent, Abyss, Ice, Twilight, Red Tide, Amber, Shallows, Lagoon.
    function waterOf(uint256 god) public view returns (uint256) {
        uint256 one = _oneIn(god);
        return one != 0 ? one - 1 : _waterIn(seedOf(god));
    }

    /// @notice The block in which a god came up.
    function bornIn(uint256 god) public view returns (uint256) {
        return _birth[god].number;
    }

    /// @notice The second in which a god came up.
    function bornAt(uint256 god) public view returns (uint256) {
        return _birth[god].time;
    }

    /// @notice The god that a god has come to, if nobody has called it (Kin). 0 if somebody has.
    function kinOf(uint256 god) public view returns (uint256) {
        return _birth[god].kinOf;
    }

    /// @notice How many of the ten have been found.
    function found() public view returns (uint256) {
        return _found;
    }

    /// @notice Whether a god is one of the ten.
    function isOne(uint256 god) public view returns (bool) {
        return _oneIn(god) != 0;
    }

    /// @dev So many come up at once. @param kin the god that they come to, or 0 if somebody has called them. @return first the first one
    function _born_(uint256 many, uint256 kin) internal returns (uint256 first) {
        first = count + 1;
        for (uint256 i; i < many; ++i) _birth[first + i] = Birth(uint64(block.number), uint64(block.timestamp), uint16(kin), 0);
        count += many;
    }

    /// @dev Whoever brings up gods writes down as many looks as that, two more, and one in so many of those that wait. So a large crowd of them
    /// is written down long before the chain forgets their blocks, even if only few come after it.
    function _catchUp(uint256 many) internal {
        _settle(many + 2 + (count - settled) / CATCH_UP);
    }

    /// @dev Writes down what up to so many gods look like, the oldest first.
    function _settle(uint256 many) internal {
        uint256 god = settled;
        for (; many != 0 && god < count; --many) {
            bytes32 seed = _draw(god + 1);
            if (seed == 0) {
                // too young, or forgotten: then it gets the block after this one, which nobody knows either
                for (uint256 late = god + 1; many != 0 && late <= count && _forgotten(late); ++late) {
                    _again[late] = block.number;
                    --many;
                }
                break;
            }
            _seed[++god] = seed;
            uint256 one = _draws(god, seed, _taken, _found);
            if (one == 0) continue;
            (oneOf[one - 1], _birth[god].one) = (god, uint8(one));
            (_taken, _found) = (_taken | uint128(1 << one), _found + 1);
            emit Found(one - 1, god);
            _isOne(god);
        }
        if (god != settled) {
            _shown(settled + 1, god);
            settled = god;
        }
    }

    function _waterIn(bytes32 seed) private pure returns (uint256) {
        return uint256(uint8(seed[0])) % TEN;
    }

    /// @dev Whether a god is one of the ten. If it is not written down yet, that can take going through all before it that are not either.
    /// @return one from which water, counted from 1. 0 if it is none, or if nobody can know yet
    function _oneIn(uint256 god) private view returns (uint256 one) {
        if (god <= settled || god > count) return _birth[god].one;
        (uint256 taken, uint256 found_) = (_taken, _found);
        // by the time it is its turn there can only be fewer left, so most of them are none whoever came before
        if (_forgotten(god) || _draws(god, _draw(god), taken, found_) == 0) return 0;
        for (uint256 each = settled + 1; each <= god; ++each) {
            one = 0;
            if (_again[each] != 0 || _forgotten(each)) continue; // these never are
            bytes32 seed = _draw(each);
            if (seed == 0) return 0;
            one = _draws(each, seed, taken, found_);
            if (one != 0) (taken, found_) = (taken | 1 << one, found_ + 1);
        }
    }

    /// @dev Whether one of the ten is hidden in a god: as many as are left, in as many gods as are still to come, this one included.
    /// @param taken The waters whose one has been found. If that of its own water has been, it is the one of the next water.
    /// @return one from which water, counted from 1, or 0
    function _draws(uint256 god, bytes32 seed, uint256 taken, uint256 found_) private view returns (uint256 one) {
        if (_again[god] != 0) return 0; // this is not its first look
        uint256 roll = uint256(uint8(seed[2])) << 24 | uint256(uint8(seed[3])) << 16 | uint256(uint8(seed[6])) << 8 | uint8(seed[31]);
        if (roll % (MOST + 1 - god) >= TEN - found_) return 0;
        uint256 water = _waterIn(seed);
        while (taken & 1 << (water + 1) != 0) water = (water + 1) % TEN;
        return water + 1;
    }

    /// @dev Called once for each of the ten, when it is found.
    function _isOne(uint256 god) internal virtual;

    /// @dev Called when the looks of some gods have been written down.
    function _shown(uint256 from, uint256 to) internal virtual;

    /// @dev The block that the look of a god comes from: the one after its call, or after somebody found that this one was forgotten.
    function _after(uint256 god) private view returns (uint256) {
        return (_again[god] == 0 ? bornIn(god) : _again[god]) + 1;
    }

    /// @dev Whether the chain no longer knows the block that a god waits for.
    function _forgotten(uint256 god) private view returns (bool) {
        return block.number > _after(god) + REMEMBERS;
    }

    /// @dev Two blocks after the call the hash of the one in between is there. If nobody has written it down in time, which takes two hours
    /// in which nobody calls a god or settles, there is no look until somebody settles, and then it comes from the block after that. A
    /// look never comes from anything that somebody could have known when they paid.
    function _draw(uint256 god) private view returns (bytes32) {
        uint256 after_ = _after(god);
        if (block.number <= after_) return 0;
        bytes32 hash;
        if (block.number - after_ <= 256) {
            hash = blockhash(after_);
        } else {
            (bool ok, bytes memory answer) = HISTORY.staticcall(abi.encode(after_));
            if (ok && answer.length == 32) hash = abi.decode(answer, (bytes32));
        }
        if (hash == 0) return 0;
        return keccak256(abi.encode(hash, after_, god));
    }
}
