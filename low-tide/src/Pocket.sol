// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {IAgent} from "./interfaces/Hookit.sol";
import {Sending} from "./parts/Sending.sol";

/// @title Pocket
/// @notice Where one coin pays everything that is ours, in whatever it is paired with. What is in it stays in it until the
/// body sends it somewhere.
contract Pocket {
    address private immutable BODY = msg.sender;

    receive() external payable {}

    /// @return Whether it worked.
    function send(address what, address to, uint256 amount) external returns (bool) {
        require(msg.sender == BODY);
        return Sending.send(what, to, amount);
    }

    /// @notice Fetches what the agent of the coin could not pay in here at some point, for example because the stock had frozen this
    /// address. The agent keeps that, and gives it to nobody else.
    function fetch(IAgent agent, address what) external {
        require(msg.sender == BODY);
        agent.withdrawParked(what, address(this));
    }
}
