// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

/// @title Sending
/// @notice Coins and ETH alike. The address 0 stands for ETH, as it does at Hookit.
library Sending {
    /// @dev Says whether it worked. Some coins answer nothing when they are sent, others say so themselves.
    function send(address what, address to, uint256 amount) internal returns (bool sent) {
        if (what == address(0)) {
            (sent,) = to.call{value: amount}("");
            return sent;
        }
        bytes memory answer;
        (sent, answer) = what.call(abi.encodeWithSignature("transfer(address,uint256)", to, amount));
        return sent && (answer.length == 0 ? what.code.length != 0 : abi.decode(answer, (bool)));
    }

    /// @dev How much of it somebody has.
    function has(address what, address who) internal view returns (uint256) {
        return what == address(0) ? who.balance : IHasSome(what).balanceOf(who);
    }
}

interface IHasSome {
    function balanceOf(address who) external view returns (uint256);
}
