// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {ICoin} from "siphons/interfaces/Hookit.sol";
import {Once} from "siphons/parts/Once.sol";
import {Species} from "siphons/parts/Species.sol";
import {Idea} from "./Idea.sol";
import {Tide} from "./Tide.sol";

/// @title Ideas
/// @notice Anybody can have one. To show it to everybody burns a little SIPHON, so that there are not a thousand of them that nobody
/// means. Whoever likes an idea puts SIPHON on it, and as soon as there is as much on it as the level asks for, it comes up as a coin.
/// Until then everybody can take theirs back, or move it to another idea.
///
/// When it comes up `BURNS` of every `EACH` SIPHON that it took are burned. If that is not all of them, everybody has the rest of theirs back
/// a second later, to take home or to put on the next one.
abstract contract Ideas is Once, Tide {
    /// @notice What it burns to post an idea.
    uint256 public constant TO_POST = 0.151e18;

    ICoin public immutable SIPHON;
    /// @notice Of every `EACH` SIPHON on an idea that comes up so many are burned.
    uint256 public immutable BURNS;

    /// @notice What its coin will be on Hookit, down to the last part of the fee, as a hash. It is written down when whoever had the idea
    /// shows it to everybody, and nothing else can come up for it. Nobody can do that in somebody else's name.
    mapping(bytes32 idea => bytes32) public termsOf;
    /// @notice How much SIPHON is on an idea. Once it is up that stays as it was, and says what everybody's part is.
    mapping(bytes32 idea => uint256) public on;
    mapping(bytes32 idea => mapping(address who => uint256)) public onBy;
    /// @notice When an idea came up, 0 for one that has not.
    mapping(bytes32 idea => uint256) public upAt;
    /// @notice How much of the SIPHON on an idea that is up has not been burned.
    mapping(bytes32 idea => uint256) public kept;
    mapping(bytes32 idea => mapping(address who => uint256)) private _hadBack; // of that

    event Posted(bytes32 indexed id, address indexed author, uint256 indexed species, Idea idea);
    event Put(bytes32 indexed id, address indexed who, uint256 amount, uint256 all);
    event TakenBack(bytes32 indexed id, address indexed who, uint256 amount, uint256 all);

    error NoIdea();
    error HasOne();
    error NotYours();
    error Twice();
    error Full();

    /// @param burns From nothing at all up to `EACH`, which is everything.
    constructor(ICoin siphon, uint256 burns) {
        require(burns <= EACH);
        (SIPHON, BURNS) = (siphon, burns);
    }

    /// @notice Shows an idea of one's own to everybody, and burns `TO_POST` for that. This contract has to be allowed to take it. Fails
    /// if what it is for is not on the list of its round. A round can be used as soon as it is there, only nothing comes up before it
    /// begins.
    function post(Idea calldata idea) external once {
        _post(idOf(idea), idea);
    }

    /// @notice Puts SIPHON on an idea. This contract has to be allowed to take them.
    /// @param amount More than what is missing is not taken. Fails if nothing is.
    function put(Idea calldata idea, uint256 amount) external once returns (bytes32 id) {
        uint256 added;
        (id,, added) = _put(idea, amount);
        if (added == 0 && amount != 0) revert Full();
    }

    /// @notice Takes SIPHON back from an idea, for nothing and at any time.
    /// @param amount More than what somebody can take gives them all of that.
    function takeBack(bytes32 id, uint256 amount) external once {
        uint256 most = freeOf(id, msg.sender);
        if (amount > most) amount = most;
        _remove(id, amount);
        require(SIPHON.transfer(msg.sender, amount));
    }

    /// @notice Moves SIPHON from one idea to another one.
    /// @param amount More than what somebody can take from there, or than what is missing here, is not moved.
    function move(bytes32 from, Idea calldata to, uint256 amount) external once returns (bytes32 id) {
        uint256 most = freeOf(from, msg.sender);
        (id,, amount) = _add(to, amount > most ? most : amount);
        _remove(from, amount);
    }

    /// @notice How much SIPHON somebody can take from an idea: all of theirs until it is up, and after that their part of what has not
    /// been burned. Not in the same second though. Whoever borrows SIPHON for one transaction would have to pay them back in it, so
    /// nobody can bring a coin up all alone with SIPHON that they do not have.
    function freeOf(bytes32 id, address who) public view returns (uint256 amount) {
        amount = onBy[id][who];
        if (amount == 0 || !isUp(id)) return amount;
        if (upAt[id] == block.timestamp) return 0;
        amount = kept[id] * amount / on[id] - _hadBack[id][who];
    }

    /// @notice Whether whose idea it is has shown it to everybody.
    function isPosted(bytes32 id) public view returns (bool) {
        return termsOf[id] != 0;
    }

    function isUp(bytes32 id) public view returns (bool) {
        return upAt[id] != 0;
    }

    /// @notice Two ideas are the same if everything about them is. Fails for one that cannot become a coin, for example because there
    /// is one already for its species.
    function idOf(Idea calldata idea) public view returns (bytes32) {
        if (idea.species >= Species.COUNT || idea.author == address(0)) revert NoIdea();
        if (!_fits(idea.name, 32) || !_fits(idea.symbol, 12) || !_fits(idea.card, 256)) revert NoIdea();
        if (_hasOne(idea.species)) revert HasOne();
        return keccak256(abi.encode(idea));
    }

    function _put(Idea calldata idea, uint256 amount) internal returns (bytes32 id, uint256 all, uint256 added) {
        (id, all, added) = _add(idea, amount);
        if (added == 0) return (id, all, 0);
        require(SIPHON.transferFrom(msg.sender, address(this), added));
    }

    /// @return id What the idea is known by.
    /// @return all How much is on it now.
    /// @return added As much of `amount` as was missing.
    function _add(Idea calldata idea, uint256 amount) private returns (bytes32 id, uint256 all, uint256 added) {
        id = idOf(idea);
        if (!isPosted(id)) _post(id, idea);
        all = on[id];
        uint256 needed = level(idea.round);
        uint256 missing = needed > all ? needed - all : 0;
        added = amount > missing ? missing : amount;
        if (added == 0) return (id, all, 0);
        on[id] = all += added;
        onBy[id][msg.sender] += added;
        emit Put(id, msg.sender, added, all);
    }

    function _remove(bytes32 id, uint256 amount) private {
        if (isUp(id)) {
            _hadBack[id][msg.sender] += amount;
        } else {
            onBy[id][msg.sender] -= amount;
            on[id] -= amount;
        }
        emit TakenBack(id, msg.sender, amount, on[id]);
    }

    /// @dev An idea is up: burns what is burned of it.
    /// @param all How much is on it.
    /// @param needed How much it took. If there is more on it, because the tide went down before anybody pressed the button, that is not
    /// burned for nothing.
    function _burn(bytes32 id, uint256 all, uint256 needed) internal returns (uint256 burned) {
        upAt[id] = block.timestamp;
        burned = needed * BURNS / EACH;
        kept[id] = all - burned;
        SIPHON.burn(burned);
    }

    function _post(bytes32 id, Idea calldata idea) private {
        if (idea.author != msg.sender) revert NotYours();
        if (isPosted(id)) revert Twice();
        termsOf[id] = _termsOf(idea);
        require(SIPHON.transferFrom(msg.sender, address(this), TO_POST));
        SIPHON.burn(TO_POST);
        emit Posted(id, idea.author, idea.species, idea);
    }

    function _fits(string calldata text, uint256 most) private pure returns (bool) {
        return bytes(text).length != 0 && bytes(text).length <= most;
    }

    /// @dev Fails if what the idea is for is not on the list of its round, or if there is something wrong with the recipe.
    function _termsOf(Idea calldata idea) internal view virtual returns (bytes32);

    /// @dev Whether a species has its coin already.
    function _hasOne(uint256 species) internal view virtual returns (bool);
}
