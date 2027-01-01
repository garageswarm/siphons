// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

/// @title Fate
/// @notice What a god looks like comes from the block after the one in which it was called. Nobody knows that block when they pay, and a
/// second later everybody does. So one sees one's god at once, and nobody can choose, try again or look ahead.
///
/// Ten of them are not like the others: one for each of ten waters, and there is only one of each. They are hidden among the rest, anywhere from the
/// first to the last, and nobody knows where. A god is the one of its water with a chance of one in fifty, as long as nobody has found
/// that one. Towards the end the chance grows, but never beyond one in twenty. So the ten come up while people are there, whoever comes
/// first is not worse off than whoever waits, and some of the ten may never be found.
///
/// The chain only remembers its last 8,191 blocks, a bit more than two hours. So every call also writes down what earlier gods look like,
/// and anybody can do that at any time (settle). A god that nobody wrote down in time gets a later block, which nobody knows either. Such
/// a god is never one of the ten: only the first look of a god can be, or whoever holds the last gods could let them lapse again and
/// again, for as long as nobody else settles, and fish for the ten.
abstract contract Fate {
    event Found(uint256 indexed water, uint256 indexed god);

    /// @dev Where Ink keeps the hashes of its last blocks (EIP-2935).
    address private constant HISTORY = 0x0000F90827F1C53a10cb7A02335B175320002935;

    /// @dev There are never more gods than that, and calling them takes so long.
    uint256 internal constant MOST = 1_510;
    uint256 private constant LONG = 3 days;
    /// @dev For how many blocks Ink knows the hash of a block (EIP-2935).
    uint256 private constant REMEMBERS = 8_191;
    /// @dev One of the ten is never likelier than one in so many gods of its water, however close the end is, and never rarer than one in
    /// so many, however far it is.
    uint256 private constant LIKELIEST = 20;
    uint256 private constant RAREST = 50;
    /// @dev As if so many had been called before the first one, so that the first ones are not taken for a slow start.
    uint256 private constant HEAD_START = 7;

    /// @notice How many gods have been called.
    uint256 public count;
    /// @notice The look of all gods up to this one is written down.
    uint256 public settled;

    mapping(uint256 water => uint256 god) private _one;
    uint256 private _found;

    /// @dev When a god was called: the block, and above it the second. Its look comes out of the block, and where the ten are hidden
    /// goes by the clock, so that nothing changes if Ink makes its blocks faster.
    mapping(uint256 god => uint256) private _born;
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
        return _waterIn(seedOf(god));
    }

    /// @notice Which god is the only one of its kind, for each water. 0 as long as nobody has found it.
    function oneOf(uint256 water) public view returns (uint256 god) {
        return _one[water];
    }

    /// @notice The block in which a god was called.
    function bornIn(uint256 god) public view returns (uint256) {
        return uint128(_born[god]);
    }

    /// @notice The second in which a god was called.
    function bornAt(uint256 god) public view returns (uint256) {
        return _born[god] >> 128;
    }

    /// @notice How many of the ten have been found.
    function found() public view returns (uint256) {
        return _found;
    }

    /// @notice Whether a god is one of the ten.
    function isOne(uint256 god) public view returns (bool) {
        bytes32 seed = seedOf(god);
        if (seed == 0) return false;
        uint256 water = _waterIn(seed);
        if (god <= settled || _one[water] != 0) return _one[water] == god;
        if (!_hides(god, seed)) return false;
        for (uint256 other = settled + 1; other < god; ++other) { // one that came just before it may have been it already
            bytes32 before = seedOf(other);
            if (before == 0 || (_waterIn(before) == water && _hides(other, before))) return false; // or nobody knows yet
        }
        return true;
    }

    /// @dev Somebody calls so many. @return first the first one of them
    function _born_(uint256 many) internal returns (uint256 first) {
        first = count + 1;
        for (uint256 i; i < many; ++i) _born[first + i] = block.timestamp << 128 | block.number;
        count += many;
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
            uint256 water = _waterIn(seed);
            if (_one[water] == 0 && _hides(god, seed)) {
                _one[water] = god;
                ++_found;
                emit Found(water, god);
                _isOne(god);
            }
        }
        if (god != settled) {
            _shown(settled + 1, god);
            settled = god;
        }
    }

    function _waterIn(bytes32 seed) private pure returns (uint256) {
        return uint256(uint8(seed[0])) % 10;
    }

    /// @dev Whether this is where the one of its water is hidden, if nobody has found it before: one in as many as are probably still to
    /// come from the same water, so one in 31 if 300 gods are still to come, but never rarer than RAREST and never likelier than LIKELIEST.
    function _hides(uint256 god, bytes32 seed) private view returns (bool) {
        if (_again[god] != 0) return false; // this is not its first look
        uint256 roll = uint256(uint8(seed[2])) << 24 | uint256(uint8(seed[3])) << 16 | uint256(uint8(seed[6])) << 8 | uint8(seed[31]);
        uint256 in_ = _left(god) / 10 + 1;
        return roll % (in_ < LIKELIEST ? LIKELIEST : in_ > RAREST ? RAREST : in_) == 0;
    }

    /// @dev How many are probably still to come after a god: as many as there are places left, or fewer if they come so slowly that the three
    /// days will be over before. So the ten come up even if only a few people call.
    function _left(uint256 god) private view returns (uint256 left) {
        left = MOST - god;
        uint256 passed = bornAt(god) - bornAt(1);
        uint256 pace = passed < LONG ? (god + HEAD_START) * (LONG - passed) / (passed + 600) : 0;
        if (pace < left) left = pace;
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
