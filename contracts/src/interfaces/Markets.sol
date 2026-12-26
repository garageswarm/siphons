// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

/// What a marketplace looks for on a collection whose fee cannot be left out (ERC-721C).
interface ICreatorToken {
    event TransferValidatorUpdated(address oldValidator, address newValidator);

    function getTransferValidator() external view returns (address);
    function getTransferValidationFunction() external view returns (bytes4 selector, bool isView);
    function setTransferValidator(address validator) external;
}

/// OpenSea's register of the sales that pay the fee. It fails for any other.
interface IValidator {
    function validateTransfer(address caller, address from, address to, uint256 id) external view;
}

interface IWETH {
    function balanceOf(address account) external view returns (uint256);
    function withdraw(uint256 amount) external;
}

interface IERC721Receiver {
    function onERC721Received(address operator, address from, uint256 id, bytes calldata data) external returns (bytes4);
}
