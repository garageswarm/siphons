// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {IMoney} from "./interfaces/Money.sol";
import {IBuilders, ITerminals} from "./interfaces/Quotrons.sol";
import {Clock} from "./parts/Clock.sol";
import {Sending} from "./parts/Sending.sol";

/// @title Tap
/// @notice Gives Quotrons 0.3% of every trade of every coin that is paired with a stock. Hookit's own module for that takes only
/// coins that are paired with ETH, so this does it. Whatever comes in here is sold for WETH, everything of one
/// stock together, no matter which coins it is from, and the WETH goes into the pot of Quotrons' terminals. That buys stocks
/// with it, in Quotrons' own pools, for whoever has a terminal that is on. It counts for this contract in Quotrons' register
/// of builders.
///
/// Nobody can take anything out of here or send it anywhere else. If Quotrons does not take it any more, it goes to Siphons.
contract Tap is Clock {
    IMoney public immutable WETH;
    IBuilders public immutable BUILDERS;
    ITerminals public immutable TERMINALS;
    /// @notice Gets the WETH if Quotrons does not take it: the booth of Siphons, which buys HKT with it for all creatures.
    address public immutable INSTEAD;

    /// @notice The number of this in Quotrons' register of builders, once it is in there.
    uint256 public code;
    bool private _signing;

    /// @dev Far more than giving takes, so nobody can make it fail on purpose by sending too little.
    uint256 private constant GAS_TO_GIVE = 2_000_000;
    /// @dev And each of the two gets so much at most, so that they cannot use up what is needed to go on without them.
    uint256 private constant GAS_FOR_EACH = 700_000;

    event Given(uint256 amount, address to);

    error MoreGas();

    /// Lots start at 10,000 WETH.
    constructor(IMoney weth, IBuilders builders, ITerminals terminals, address instead) Clock(10_000e18, 0.005e18) {
        (WETH, BUILDERS, TERMINALS, INSTEAD) = (weth, builders, terminals, instead);
    }

    /// @notice Puts up everything that is here of something, or gives it to Quotrons if it is WETH. Anyone can do that.
    function putUp(address goods) external once {
        if (goods == address(WETH)) _give();
        else _putUp(uint160(goods), Sending.has(goods, address(this)));
    }

    /// @notice Puts this into Quotrons' register of builders. Anyone can do that, and nobody else has to sign for it.
    function enroll() external once {
        _signing = true;
        BUILDERS.attestProject(address(this), block.timestamp, "");
        _signing = false;
        (code,,,,,,,,,,) = BUILDERS.projects(address(this));
    }

    /// @notice Whom the register asks for a signature for this: nobody but this itself.
    function builderCreator() external view returns (address) {
        return address(this);
    }

    /// @dev ERC-1271, for the register alone and only while this is being put into it.
    function isValidSignature(bytes32, bytes calldata) external view returns (bytes4) {
        return _signing && msg.sender == address(BUILDERS) ? this.isValidSignature.selector : bytes4(0xffffffff);
    }

    function _goodsOf(uint256 what) internal pure override returns (address) {
        return address(uint160(what));
    }

    function _move(uint256 what, address to, uint256 amount) internal override returns (bool) {
        return Sending.send(_goodsOf(what), to, amount);
    }

    function _canMove(uint256 what, uint256 amount) internal override returns (bool) {
        return _move(what, address(this), amount);
    }

    function _paid(uint256, uint256, uint256 price) internal override {
        require(WETH.transferFrom(msg.sender, address(this), price));
        _give();
    }

    /// @dev Under its number if that works, without it if not, and to Siphons whatever the terminals do not take. What counts is not
    /// what they say but what has gone.
    function _give() private {
        uint256 amount = WETH.balanceOf(address(this));
        if (amount == 0) return;
        if (gasleft() < GAS_TO_GIVE) revert MoreGas();
        if (code != 0) {
            WETH.approve(address(BUILDERS), amount);
            try BUILDERS.donate{gas: GAS_FOR_EACH}(code, amount, 0) {} catch {}
            amount = _left(amount, address(BUILDERS));
            if (amount == 0) return;
        }
        WETH.approve(address(TERMINALS), amount);
        try TERMINALS.donate{gas: GAS_FOR_EACH}(amount) {} catch {}
        amount = _left(amount, address(TERMINALS));
        if (amount == 0) return;
        require(WETH.transfer(INSTEAD, amount));
        emit Given(amount, INSTEAD);
    }

    /// @dev How much somebody who could have all of it has left here, and may not come back for.
    function _left(uint256 before, address who) private returns (uint256 left) {
        left = WETH.balanceOf(address(this));
        if (left != 0) WETH.approve(who, 0);
        if (left < before) emit Given(before - left, who);
    }
}
