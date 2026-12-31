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
    /// @notice And only if it was at least that much, so nobody can mislead the clock with small change. However much somebody pays and
    /// however often, what is remembered goes up by half at most, and only once in the time that a lot is open. So the next one always
    /// gets down in time to what it is worth.
    uint256 public immutable COUNTS_FROM;
    /// @notice More than anything here can ever be worth.
    uint256 public immutable TOP;

    /// @dev Far more than sending something takes, so nobody can make it look halted on purpose by sending too little.
    uint256 private constant GAS_TO_MOVE = 400_000;

    struct Lot {
        uint120 amount;
        uint96 start; // what all of it has cost at first
        uint40 since;
    }

    struct Sale {
        uint120 amount;
        uint96 price;
        uint40 at;
    }

    mapping(uint256 what => Lot) public lots;
    mapping(address goods => Sale) public lastSale;

    event PutUp(uint256 indexed what, uint256 amount, uint256 start);
    event TakenDown(uint256 indexed what);
    event Sold(uint256 indexed what, address indexed to, uint256 amount, uint256 price);

    error NothingToBuy();
    error CostsMore(uint256 price);
    error HoldsLess(uint256 amount);
    error NeedsMoreGas();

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
    /// @param atLeast Fails if there is less than that in it: somebody else can have bought the lot that one has seen, and what is up now
    /// can be a smaller one for the same price.
    /// @param most Fails if it costs more than that.
    /// @param data If there is any, the buyer gets the goods, is called with it, and pays only after that.
    function buy(uint256 what, uint256 atLeast, uint256 most, address to, bytes calldata data)
        external
        once
        returns (uint256 price)
    {
        price = priceOf(what);
        if (price == 0) revert NothingToBuy();
        if (price > most) revert CostsMore(price);
        uint256 amount = lots[what].amount;
        if (amount < atLeast) revert HoldsLess(amount);
        delete lots[what];
        address goods = _goodsOf(what);
        if (price >= COUNTS_FROM) _remember(goods, amount, price);
        require(_move(what, to, amount));
        if (data.length != 0) ITakesGoods(msg.sender).onGoods(what, goods, amount, price, data);
        _paid(what, amount, price);
        emit Sold(what, to, amount, price);
    }

    /// @dev Somebody has paid that. If it is more than what is remembered, that only counts for half more, and not before a lot could have
    /// come and gone since then: whoever pays far too much for next to nothing would otherwise keep the lots of everybody else too dear.
    function _remember(address goods, uint256 amount, uint256 price) private {
        Sale memory last = lastSale[goods];
        if (_counts(goods) && price * last.amount > uint256(last.price) * amount) {
            if (block.timestamp - last.at < OPEN) return;
            uint256 most = 3 * uint256(last.price) / 2;
            if (most > type(uint96).max) return;
            if (price * last.amount > most * amount) (amount, price) = (last.amount, most);
        }
        _learn(goods, amount, price);
    }

    /// @dev So much of something is worth that much right now: somebody has just paid it, or somebody who should know says so.
    function _learn(address goods, uint256 amount, uint256 price) internal {
        lastSale[goods] = Sale(uint120(amount), uint96(price), uint40(block.timestamp));
    }

    /// @dev Whether it is known what something goes for.
    function _counts(address goods) internal view returns (bool) {
        Sale memory last = lastSale[goods];
        return last.amount != 0 && block.timestamp - last.at < COUNTS_FOR;
    }

    /// @dev Puts up all that there is of something. What comes in while a lot is up waits for the next time, so nobody can add to
    /// one that has become cheap. Only if at least as much again has come in, everything goes up together and starts over. A lot that
    /// nobody can buy, for example because the stock is halted, comes down before it gets cheaper, and goes up again after that.
    function _putUp(uint256 what, uint256 amount) internal {
        Lot memory lot = lots[what];
        bool open = lot.amount != 0 && block.timestamp - lot.since < OPEN;
        if (amount == 0) return;
        if (amount > type(uint120).max) amount = type(uint120).max; // more than there is of anything here
        if (gasleft() < GAS_TO_MOVE) revert NeedsMoreGas();
        if (!_canMove(what, amount)) {
            if (open) {
                delete lots[what];
                emit TakenDown(what);
            }
            return;
        }
        if (open && amount >= lot.amount && amount < 2 * uint256(lot.amount)) return;
        uint256 start = open || lot.amount == 0 || lot.start == TOP ? _startOf(_goodsOf(what), amount) : TOP;
        lots[what] = Lot(uint120(amount), uint96(start), uint40(block.timestamp));
        emit PutUp(what, amount, start);
    }

    /// @dev Four times what it would be at the price of the last sale, or the very top if there is none that counts.
    function _startOf(address goods, uint256 amount) private view returns (uint256 start) {
        if (!_counts(goods)) return TOP;
        Sale memory last = lastSale[goods];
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
