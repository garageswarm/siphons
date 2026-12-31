// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

/// The pot of Quotrons' terminals on Ink. Anybody can add WETH to it, and it buys stocks with that for whoever has a terminal
/// that is on.
interface ITerminals {
    function donate(uint256 weth) external;
}

/// Quotrons' register of builders. Whoever is in it has a number, and what is given to the terminals under that number counts for
/// them.
interface IBuilders {
    /// Puts a project into the register. Whoever is its creator has to have signed for that. Contracts sign by answering
    /// `isValidSignature`.
    function attestProject(address project, uint256 deadline, bytes calldata signature) external;
    /// WETH for the terminals, and for growing Quotrons.
    function donate(uint256 code, uint256 terminal, uint256 growth) external;
    function projects(address project)
        external
        view
        returns (uint256 code, address, uint8, bool, bool, uint256, uint256, uint256, uint256, uint256, uint256);
}
