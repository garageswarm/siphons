// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {ICoin} from "siphons/interfaces/Hookit.sol";
import {IMoney} from "./interfaces/Money.sol";
import {Clock} from "./parts/Clock.sol";
import {Sending} from "./parts/Sending.sol";

/// @title Fire
/// @notice Buys SIPHON and burns it. Whatever HKT comes in here is for sale, for SIPHON and nothing else, and the SIPHON that somebody
/// pays with is gone in the same second. So there is less of it for everybody who has some, as coins or as creatures.
///
/// It sells the way everything is sold here (see Clock): the HKT costs far too much SIPHON at first, and gets cheaper until somebody
/// takes it. So this never trades in a pool itself, and nobody can wait for it there. Nobody can take anything out of here.
contract Fire is Clock {
    IMoney public immutable HKT;
    ICoin public immutable SIPHON;

    /// @dev There is only one thing for sale here.
    uint256 private constant ALL = 0;

    /// @notice SIPHON that has burned in here so far.
    uint256 public burned;

    /// Lots start at 10,000 SIPHON, which is more than there is.
    constructor(IMoney hkt, ICoin siphon) Clock(10_000e18, 0.05e18) {
        (HKT, SIPHON) = (hkt, siphon);
    }

    /// @notice Puts up all HKT that is here. Anyone can do that.
    function putUp() external once {
        _putUp(ALL, HKT.balanceOf(address(this)));
    }

    function _goodsOf(uint256) internal view override returns (address) {
        return address(HKT);
    }

    function _move(uint256, address to, uint256 amount) internal override returns (bool) {
        return Sending.send(address(HKT), to, amount);
    }

    function _canMove(uint256, uint256 amount) internal override returns (bool) {
        return _move(ALL, address(this), amount);
    }

    function _paid(uint256, uint256, uint256 price) internal override {
        require(SIPHON.transferFrom(msg.sender, address(this), price));
        SIPHON.burn(price);
        burned += price;
    }
}
