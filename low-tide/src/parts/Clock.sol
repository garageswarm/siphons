// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Once} from "siphons/parts/Once.sol";
import {Falling} from "./Falling.sol";

/// Somebody who gets the goods first, sells them somewhere, and pays then. That way it takes no money of one's own.
interface ITakesGoods {
    function onGoods(uint256 what, address goods, uint256 amount, uint256 price, bytes calldata data) external;
}

/// @title Clock
/// @notice Sells things without anybody saying what they are worth, the way flowers are sold in Holland: a lot goes up for far too
/// much and gets cheaper until somebody finds it worth that. It needs no price from outside and nobody's permission.
///
/// The first time nobody knows what something goes for: it starts at the very top and halves every hour. After that it starts at
/// four times what it went for last and halves every twelve hours, so whoever comes an hour late gets it for 6% less, not for
/// half. After a day and a half it has sunk to half of what it went for last. Nobody gets it for less than that: it has to be
/// put up again, and then from the very top.
abstract contract Clock is Once {
    uint256 public constant FAST = 1 hours;
    uint256 public constant SLOW = 12 hours;
    uint256 public constant ABOVE = 4;
    /// @notice After that a lot cannot be bought any more, only put up again: it is worth less than that, or something must have
    /// kept everybody from buying it, for example because the stock was halted.
    uint256 public constant OPEN = 36 hours;
    /// @notice What something went for last counts for so long.
    uint256 public constant COUNTS_FOR = 7 days;
    /// @notice And only if it was at least that much, so nobody can mislead the clock with small change.
    uint256 public immutable COUNTS_FROM;
    /// @notice More than anything here can ever be worth.
    uint256 public immutable TOP;

    struct Lot {
        uint128 amount;
        uint96 start; // what all of it has cost at first
        uint32 since;
    }

    struct Sale {
        uint128 amount;
        uint96 price;
        uint32 at;
    }

    mapping(uint256 what => Lot) public lots;
    mapping(address goods => Sale) public lastSale;

    event PutUp(uint256 indexed what, uint256 amount, uint256 start);
    event Sold(uint256 indexed what, address indexed to, uint256 amount, uint256 price);

    error NothingToBuy();
    error CostsMore(uint256 price);

    constructor(uint96 top, uint256 countsFrom) {
        (TOP, COUNTS_FROM) = (top, countsFrom);
    }

    /// @notice What a lot costs right now, all of it. Zero if there is nothing to buy.
    function priceOf(uint256 what) public view returns (uint256) {
        Lot memory lot = lots[what];
        uint256 passed = block.timestamp - lot.since;
        return lot.amount == 0 || passed >= OPEN ? 0 : Falling.at(lot.start, passed, lot.start == TOP ? FAST : SLOW);
    }

    /// @notice Buys all of a lot. This contract has to be allowed to take the money.
    /// @param most Fails if it costs more than that.
    /// @param data If there is any, the buyer gets the goods, is called with it, and pays only after that.
    function buy(uint256 what, uint256 most, address to, bytes calldata data) external once returns (uint256 price) {
        price = priceOf(what);
        if (price == 0) revert NothingToBuy();
        if (price > most) revert CostsMore(price);
        uint256 amount = lots[what].amount;
        delete lots[what];
        address goods = _goodsOf(what);
        if (price >= COUNTS_FROM) _learn(goods, amount, price);
        require(_move(what, to, amount));
        if (data.length != 0) ITakesGoods(msg.sender).onGoods(what, goods, amount, price, data);
        _paid(what, amount, price);
        emit Sold(what, to, amount, price);
    }

    /// @dev So much of something is worth that much right now: somebody has just paid it, or somebody who should know says so.
    function _learn(address goods, uint256 amount, uint256 price) internal {
        lastSale[goods] = Sale(uint128(amount), uint96(price), uint32(block.timestamp));
    }

    /// @dev Puts up all that there is of something. What comes in while a lot is up waits for the next time, so nobody can add to
    /// one that has become cheap. Only if at least as much again has come in, everything goes up together and starts over.
    function _putUp(uint256 what, uint256 amount) internal {
        Lot memory lot = lots[what];
        bool open = lot.amount != 0 && block.timestamp - lot.since < OPEN;
        if (amount == 0 || (open && amount >= lot.amount && amount < 2 * uint256(lot.amount))) return;
        if (!_canMove(what, amount)) return; // nobody could buy it, so its price must not fall
        uint256 start = open || lot.amount == 0 || lot.start == TOP ? _startOf(_goodsOf(what), amount) : TOP;
        lots[what] = Lot(uint128(amount), uint96(start), uint32(block.timestamp));
        emit PutUp(what, amount, start);
    }

    /// @dev Four times what it would be at the price of the last sale, or the very top if there is none that counts.
    function _startOf(address goods, uint256 amount) private view returns (uint256 start) {
        Sale memory last = lastSale[goods];
        if (last.amount == 0 || block.timestamp - last.at >= COUNTS_FOR) return TOP;
        start = ABOVE * last.price * amount / last.amount;
        if (start > TOP) start = TOP;
    }

    function _goodsOf(uint256 what) internal view virtual returns (address);

    /// @dev Sends goods to somebody, and says whether that worked.
    function _move(uint256 what, address to, uint256 amount) internal virtual returns (bool);

    /// @dev Whether goods can be sent at all right now.
    function _canMove(uint256 what, uint256 amount) internal virtual returns (bool);

    /// @dev Takes the money from whoever is buying, and does with it what it is for.
    function _paid(uint256 what, uint256 amount, uint256 price) internal virtual;
}
