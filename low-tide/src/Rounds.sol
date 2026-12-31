// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {IRecipe} from "./interfaces/Recipe.sol";

/// @title Rounds
/// @notice What there can be coins for. A round is a list, and there can be any number of coins for whatever is on it. The first list is ten
/// stocks. Another one can follow: new stocks, vaults, or collections of NFTs. With a list comes a recipe, which says what its coins
/// do with their own part of the fee.
///
/// Everybody can see a new round for a week before the first coin can come up in it, and there is a week between any two of them, so
/// that nobody can open many tides at once. Adding one is all that the keeper can do. Nobody
/// can change a round or take one away, whatever is on one list can never be on another one, and none of this has a say in coins
/// that are up, in SIPHON on ideas, or in any money. The keeper can hand this over, or give it up for good: then there is never
/// another round.
contract Rounds {
    uint256 public constant NOTICE = 7 days;

    struct Round {
        IRecipe recipe;
        uint256 begins; // nothing comes up before that
        address[] subjects; // what there can be coins for: whatever they are paired with, or the collection that they buy
    }

    Round[] private _rounds;
    mapping(address subject => uint256) private _in; // the number of the round it is in, and one more
    address public keeper;

    event Added(uint256 indexed round, IRecipe recipe, uint256 begins, address[] subjects);
    event HandedOver(address indexed keeper);

    error NotTheKeeper();
    error NoSuchRound();
    error NotOnTheList(address subject);
    error OnAList(address subject);

    /// @param begins When the first coin can come up.
    constructor(address keeper_, uint256 begins, IRecipe recipe, address[] memory subjects) {
        keeper = keeper_;
        _add(recipe, begins, subjects);
    }

    function add(IRecipe recipe, address[] memory subjects) external {
        if (msg.sender != keeper) revert NotTheKeeper();
        uint256 last = _rounds[_rounds.length - 1].begins;
        _add(recipe, (block.timestamp > last ? block.timestamp : last) + NOTICE, subjects);
    }

    /// @param to Whoever keeps it from now on, or nobody.
    function handOver(address to) external {
        if (msg.sender != keeper) revert NotTheKeeper();
        keeper = to;
        emit HandedOver(to);
    }

    /// @notice What a coin for that does with its own part of the fee. Fails if it is not on the list of that round.
    function recipeFor(uint256 round, address subject) external view returns (IRecipe) {
        if (round >= _rounds.length) revert NoSuchRound();
        if (_in[subject] != round + 1) revert NotOnTheList(subject);
        return _rounds[round].recipe;
    }

    function beginsAt(uint256 round) external view returns (uint256) {
        if (round >= _rounds.length) revert NoSuchRound();
        return _rounds[round].begins;
    }

    function all() external view returns (Round[] memory) {
        return _rounds;
    }

    function _add(IRecipe recipe, uint256 begins, address[] memory subjects) private {
        require(address(recipe).code.length != 0 && subjects.length != 0);
        uint256 round = _rounds.length;
        for (uint256 i; i < subjects.length; ++i) {
            if (_in[subjects[i]] != 0) revert OnAList(subjects[i]);
            _in[subjects[i]] = round + 1;
        }
        _rounds.push(Round(recipe, begins, subjects));
        emit Added(round, recipe, begins, subjects);
    }
}
