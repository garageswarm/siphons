// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

// The parts of Hookit's contracts on Ink that Siphons talks to, and nothing more.

/// The Siphons coin, as Hookit makes it: a fixed supply that can only shrink.
interface ICoin {
    function balanceOf(address account) external view returns (uint256);
    function totalSupply() external view returns (uint256);
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function approve(address who, uint256 amount) external returns (bool);
    function burn(uint256 amount) external;
}

/// HKT is a plain coin. It calls nobody and refuses nobody, so sending it can only fail for lack of it.
interface IHKT {
    function balanceOf(address account) external view returns (uint256);
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function approve(address who, uint256 amount) external returns (bool);
}

/// Launches coins and knows which wallet launched which.
interface IFactory {
    struct Launch {
        address coin;
        address maker;
        address hook;
        uint32 hookId;
        uint8 markets;
        uint8 preset;
        int24 tickSpacing;
        uint24 poolFee;
        uint64 at;
        bytes32 config;
        uint256 rules;
        uint256 vest;
    }

    function tokenLaunchId(address coin) external view returns (uint256);
    function launches(uint256 id) external view returns (Launch memory);
}

/// Sends a fixed part of a coin's trading fees to the address chosen at launch. Anyone can ask it to.
interface IFeeForward {
    function forward(address coin) external returns (uint256);
    /// Everything it knows about a coin. `quote` is what its fees come in, `to` is where the coin's part of them goes.
    function state(address coin)
        external
        view
        returns (address hook, address controller, address quote, uint256, uint256, uint256, uint256, address[] memory to, uint16[] memory, uint256[] memory);
}

/// Pays everybody who holds a coin their part of its fees. Contracts hold coins too, so this one gets paid as well.
interface IHolders {
    function withdraw(address coin, address quote, address to) external returns (uint256);
}

struct Hop {
    address factory;
    uint256 launch;
    uint8 market;
    uint160 limit;
}

/// Buys and sells. The address 0 stands for ETH.
interface IRouter {
    function swapExactIn(
        address from,
        address to,
        uint256 amount,
        uint256 atLeast,
        Hop[] calldata hops,
        address receiver,
        address referrer,
        uint256 deadline
    ) external payable returns (uint256);
}
