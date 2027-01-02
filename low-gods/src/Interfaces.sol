// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

// What is on Ink already, and only what is used of it.

/// SIPHON and HKT, both from Hookit. Sending them to a wallet can only fail for lack of them. SIPHON also asks a contract a few questions
/// before it goes there, and refuses if that looks like a pool.
interface ICoin {
    function balanceOf(address account) external view returns (uint256);
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    /// Lets somebody take coins with a signature instead of a transaction (ERC-2612).
    function permit(address owner, address spender, uint256 value, uint256 deadline, uint8 v, bytes32 r, bytes32 s) external;
}

/// Pays everybody who holds a coin of Hookit their part of its fees, contracts too. Fails if there is nothing to pay. Anybody can also
/// make it send somebody what is theirs, and gets half a percent of that for it. It pays nobody in the middle of a trade on Uniswap.
interface IHolders {
    function withdraw(address coin, address quote, address to) external returns (uint256);
    /// What it has for somebody and has not paid yet.
    function withdrawableOf(address coin, address quote, address holder) external view returns (uint256);
}

/// The register that gives every NFT a wallet of its own (ERC-6551), the same on every chain.
interface IWallets {
    function account(address implementation, bytes32 salt, uint256 chainId, address collection, uint256 id)
        external
        view
        returns (address);
}

/// Whatever draws the gods.
interface ILooks {
    function tokenURI(uint256 god) external view returns (string memory);
    function contractURI() external view returns (string memory);
}

/// Knows which creature of Siphons a god has bonded with, 0 if with none. There is no such thing yet, but the gods have a place for it.
interface IBonds {
    function bondOf(uint256 god) external view returns (uint256 creature);
}
