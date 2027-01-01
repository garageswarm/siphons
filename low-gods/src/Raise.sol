// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

/// @title Raise
/// @notice Puts up several contracts in one go, when each of them has to know where the others are. The first one it makes is where the
/// first one of this contract always is, the second one where the second one is, and so on, so all of that is known before. Only one
/// wallet can use it, and only once. Afterwards it is of no use to anybody.
contract Raise {
    address public immutable MAKER;
    bool public done;

    error NotYou();
    error Failed(uint256 which);

    constructor(address maker) {
        MAKER = maker;
    }

    /// @param codes What makes each of them, with everything that it is told.
    function raise(bytes[] calldata codes) external {
        if (msg.sender != MAKER || done) revert NotYou();
        done = true;
        for (uint256 i; i < codes.length; ++i) {
            bytes memory code = codes[i];
            address at;
            assembly ("memory-safe") {
                at := create(0, add(code, 32), mload(code))
            }
            if (at == address(0)) revert Failed(i);
        }
    }
}
