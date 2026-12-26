// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {IEntropy} from "./interfaces/Pyth.sol";

/// @title Looks
/// @notice What all 10,000 creatures look like. Two things decide it, and both are here for good: the code that deals the
/// looks and draws them, and one number from Pyth.
///
/// The code went up first. By the time anybody knew the number, nobody could change what it would be used for. And this
/// contract was put up without any salt by the deployer that gives the same address to the same bytes. There can be only
/// one at an address, and the address was public before the number was. So whoever had asked again until the looks pleased
/// him would have ended up at another one.
///
/// Whoever runs the code with the number gets every trait and every picture, from Ink alone.
contract Looks {
    uint32 private constant GAS = 100_000; // for Pyth's answer

    IEntropy public immutable ENTROPY;
    address public immutable PROVIDER;
    /// @notice Which of Pyth's draws the number comes from.
    uint64 public immutable DRAW;

    /// @notice Pyth's number, or nothing for the few seconds until it is there.
    bytes32 public seed;
    /// @notice The contracts that hold the code, piece by piece. Each starts with one byte that is not part of it.
    address[] public pieces;

    event Dealt(bytes32 seed);

    error NoCode();
    error NotPyth();
    error NotDealt();
    error Nobody();

    /// @dev What is sent along pays Pyth, and has to be what `ENTROPY.getFeeV2` asks for.
    constructor(IEntropy entropy, address provider, address[] memory pieces_) payable {
        for (uint256 i; i < pieces_.length; ++i) if (pieces_[i].code.length < 2) revert NoCode();
        (ENTROPY, PROVIDER, pieces) = (entropy, provider, pieces_);
        DRAW = entropy.requestV2{value: msg.value}(provider, GAS);
    }

    /// @notice Pyth's answer. There is only one.
    function _entropyCallback(uint64 draw, address provider, bytes32 number) external {
        if (msg.sender != address(ENTROPY) || provider != PROVIDER || draw != DRAW || seed != 0) revert NotPyth();
        seed = number;
        emit Dealt(number);
    }

    /// @notice The code that deals and draws, as a gzip file. `Siphons.deal(seed)` in it makes the list of all creatures,
    /// `Siphons.still(row)` a picture.
    function code() public view returns (bytes memory whole) {
        uint256 length;
        for (uint256 i; i < pieces.length; ++i) length += pieces[i].code.length - 1;
        whole = new bytes(length);
        uint256 at;
        for (uint256 i; i < pieces.length; ++i) {
            address piece = pieces[i];
            uint256 size = piece.code.length - 1;
            assembly ("memory-safe") {
                extcodecopy(piece, add(add(whole, 32), at), 1, size)
            }
            at += size;
        }
    }

    /// @notice A page that draws a creature with nothing but what is on Ink. It opens in any browser.
    function page(uint256 id) external view returns (string memory) {
        if (seed == 0) revert NotDealt();
        if (id == 0 || id > 10_000) revert Nobody();
        return string.concat(
            "data:text/html;charset=utf-8,<!doctype html><script>(async()=>{(0,eval)(await new Response(new Blob([Uint8Array.from(atob('",
            _base64(code()),
            "'),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text());document.open();document.write(Siphons.page('0x",
            _hex(uint256(seed), 64),
            "',0x",
            _hex(id, 4),
            "));document.close()})()</script>"
        );
    }

    function _hex(uint256 value, uint256 digits) private pure returns (string memory) {
        bytes memory text = new bytes(digits);
        bytes16 signs = "0123456789abcdef";
        for (; digits != 0; value >>= 4) text[--digits] = signs[value & 15];
        return string(text);
    }

    function _base64(bytes memory data) private pure returns (string memory text) {
        if (data.length == 0) return "";
        text = new string(4 * ((data.length + 2) / 3));
        bytes memory signs = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
        assembly ("memory-safe") {
            let table := add(signs, 1)
            let end := add(add(data, 32), mload(data))
            let rest := mod(mload(data), 3)
            // The last group can reach past the end of the data. There it has to read zeros.
            let last := mload(end)
            mstore(end, 0)
            let to := add(text, 32)
            for { let from := add(data, 32) } lt(from, end) { from := add(from, 3) } {
                let three := shr(232, mload(from))
                mstore8(to, mload(add(table, shr(18, three))))
                mstore8(add(to, 1), mload(add(table, and(shr(12, three), 63))))
                mstore8(add(to, 2), mload(add(table, and(shr(6, three), 63))))
                mstore8(add(to, 3), mload(add(table, and(three, 63))))
                to := add(to, 4)
            }
            mstore(end, last)
            if rest { mstore8(sub(to, 1), 61) }
            if eq(rest, 1) { mstore8(sub(to, 2), 61) }
        }
    }
}
