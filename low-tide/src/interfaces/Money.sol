// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

/// Any coin, as far as it is needed here.
interface IMoney {
    function balanceOf(address account) external view returns (uint256);
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function approve(address who, uint256 amount) external returns (bool);
}
