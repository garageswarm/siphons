// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Hop, ICoin, IFactory, IHKT, IRouter} from "./interfaces/Hookit.sol";
import {Once} from "./parts/Once.sol";

interface ISiphons {
    function coin() external view returns (ICoin);
    function launchId() external view returns (uint256);
    function changeOf(address diver) external view returns (uint256);
    function fee(uint256 many) external view returns (uint256);
    function open(ICoin coin) external;
    function dive(uint256 coins, uint256 many, address diver) external payable;
}

/// @title Till
/// @notice One signature from ETH or HKT to creatures, and one back. It trades on Hookit like everybody else and keeps
/// nothing.
contract Till is Once {
    uint256 private constant COIN = 1e18;

    ISiphons public immutable SIPHONS = ISiphons(msg.sender);
    IHKT public immutable HKT;
    IRouter public immutable ROUTER;
    IFactory public immutable FACTORY;

    error WrongCoin();
    error NotSiphons();

    constructor(IHKT hkt, IRouter router, IFactory factory) {
        HKT = hkt;
        ROUTER = router;
        FACTORY = factory;
    }

    /// @dev Only what is left over of a purchase comes back this way.
    receive() external payable {}

    /// @notice Buys coins and dives with them.
    /// @param coin The Siphons coin. The very first purchase introduces it.
    /// @param withHkt Pay with HKT, which this contract has to be allowed to take, or with the ETH that was sent along.
    /// @param spend How much of it.
    /// @param atLeast How many coins that has to bring, or nothing happens.
    /// @param many How many creatures to bring up at most. More coins than that stay with Siphons as your change, and change
    /// that is there already helps to make a whole one. Pyth's fee has to be sent along in ETH. What is not needed of it
    /// comes back. If Pyth takes no question right now, because too many are open, all of the coins stay as change, and you
    /// can dive with them a moment later.
    function buy(ICoin coin, bool withHkt, uint256 spend, uint256 atLeast, uint256 many, uint256 deadline)
        external
        payable
        once
        returns (uint256 got)
    {
        if (address(SIPHONS.coin()) == address(0)) SIPHONS.open(coin);
        if (SIPHONS.coin() != coin) revert WrongCoin();
        if (withHkt) {
            require(HKT.transferFrom(msg.sender, address(this), spend));
            HKT.approve(address(ROUTER), spend);
        }
        address from = withHkt ? address(HKT) : address(0);
        got = ROUTER.swapExactIn{value: withHkt ? 0 : spend}(
            from, address(coin), spend, atLeast, _hops(withHkt, false), address(this), address(0), deadline
        );
        uint256 whole = (got + SIPHONS.changeOf(msg.sender)) / COIN;
        if (many > whole) many = whole;
        coin.approve(address(SIPHONS), got);
        try SIPHONS.dive{value: SIPHONS.fee(many)}(got, many, msg.sender) {}
        catch {
            SIPHONS.dive(got, 0, msg.sender);
        }
        _handOn(coin, msg.sender);
        if (address(this).balance != 0) {
            (bool sent,) = msg.sender.call{value: address(this).balance}("");
            require(sent);
        }
    }

    /// @notice Sells coins that Siphons sends here for somebody, see `surface` there.
    /// @param wish `abi.encode(forHkt, atLeast, deadline)`
    function onCoins(address diver, uint256 coins, bytes calldata wish) external once {
        if (msg.sender != address(SIPHONS)) revert NotSiphons();
        (bool forHkt, uint256 atLeast, uint256 deadline) = abi.decode(wish, (bool, uint256, uint256));
        ICoin coin = SIPHONS.coin();
        coin.approve(address(ROUTER), coins);
        ROUTER.swapExactIn(
            address(coin), forHkt ? address(HKT) : address(0), coins, atLeast, _hops(forHkt, true), diver, address(0), deadline
        );
        _handOn(coin, diver);
    }

    /// @dev Should a trade ever use less than it was given, the router leaves the rest here. It belongs to whoever trades.
    function _handOn(ICoin coin, address to) private {
        uint256 hkt = HKT.balanceOf(address(this));
        if (hkt != 0) require(HKT.transfer(to, hkt));
        uint256 coins = coin.balanceOf(address(this));
        if (coins != 0) require(coin.transfer(to, coins));
    }

    /// @dev The coin trades against HKT. Between HKT and ETH the router has a way of its own.
    function _hops(bool hkt, bool selling) private view returns (Hop[] memory hops) {
        hops = new Hop[](hkt ? 1 : 2);
        Hop memory own = Hop(address(FACTORY), SIPHONS.launchId(), 0, 0);
        if (hkt) {
            hops[0] = own;
        } else {
            hops[selling ? 0 : 1] = own;
            hops[selling ? 1 : 0] = Hop(address(0), 1, 0, 0);
        }
    }
}
