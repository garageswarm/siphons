// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Looks} from "../Looks.sol";
import {ICreatorToken, IERC721Receiver, IValidator} from "../interfaces/Markets.sol";

/// @title Collection
/// @notice The creatures as NFTs, the way wallets and marketplaces expect them (ERC-721).
///
/// A creature is what it is: number, species, looks and picture belong together for good. Pyth's number decided who looks
/// like what, before the launch and before anything here was put up. There is nothing left to reveal. The wallet that put
/// this up can edit the collection's page on marketplaces and decide whether they have to pay the fee. It can do nothing
/// else, and it cannot keep anybody from selling.
abstract contract Collection is ICreatorToken {
    /// @notice What a sale on a marketplace pays, in hundredths of a percent. All of it goes to the holders.
    uint256 public constant MARKET_FEE = 500;
    /// @notice OpenSea's register of the sales that pay the fee, the same on every chain.
    address public constant OPENSEA = 0xA000027A9B2802E1ddf7000061001e5c005A0000;

    /// @notice Where the looks come from: the code that deals and draws them, and the number that Pyth drew for it.
    Looks public immutable LOOKS;
    /// @notice SHA-256 of the list of all creatures with their traits, as that code deals it from that number.
    bytes32 public immutable LIST;

    /// @dev The wallet that put this up.
    address internal immutable MAKER = msg.sender;

    string public name;
    string public symbol;

    /// @notice Who checks marketplaces. Nobody: then the seller decides whether to pay the fee. OpenSea's register: then a
    /// marketplace can only move a creature for somebody if it pays. Moving a creature yourself is never checked, whether you
    /// are a wallet or a contract that holds some.
    address public getTransferValidator;
    mapping(uint256 id => address) public getApproved;
    mapping(address => mapping(address => bool)) public isApprovedForAll;
    mapping(uint256 id => address) private _owners;
    string private _folder;

    event Transfer(address indexed from, address indexed to, uint256 indexed id);
    event Approval(address indexed owner, address indexed who, uint256 indexed id);
    event ApprovalForAll(address indexed owner, address indexed who, bool approved);
    event OwnershipTransferred(address indexed from, address indexed to);
    event ContractURIUpdated();

    error InTheWater();
    error NotYours();
    error Nobody();
    error CannotReceive();
    error NotAnOption();
    error NotDealt();

    constructor(string memory name_, string memory symbol_, string memory folder, Looks looks, bytes32 list) {
        if (looks.seed() == 0) revert NotDealt();
        (name, symbol, _folder, LOOKS, LIST) = (name_, symbol_, folder, looks, list);
        emit OwnershipTransferred(address(0), msg.sender);
        emit ContractURIUpdated();
    }

    // ---- what they look like

    /// @notice Where a creature's name, traits and picture are, on Arweave, where nobody can change or remove them. It is
    /// there for all of them, in the water or not. `LOOKS.page(id)` draws the same from Ink alone.
    function tokenURI(uint256 id) external view returns (string memory) {
        if (id == 0 || id > 10_000) revert Nobody();
        return string.concat(_folder, _text(id));
    }

    /// @notice The same for the collection as a whole.
    function contractURI() external view returns (string memory) {
        return string.concat(_folder, "collection.json");
    }

    // ---- whose they are

    function ownerOf(uint256 id) public view returns (address holder) {
        holder = _owners[id];
        if (holder == address(0)) revert InTheWater();
    }

    /// @notice Who holds the creatures from one number to another, both included. Nobody for those in the water.
    function ownersOf(uint256 first, uint256 last) external view returns (address[] memory holders) {
        holders = new address[](last + 1 - first);
        for (uint256 i; i < holders.length; ++i) holders[i] = _owners[first + i];
    }

    function approve(address who, uint256 id) external {
        address holder = ownerOf(id);
        if (msg.sender != holder && !isApprovedForAll[holder][msg.sender]) revert NotYours();
        getApproved[id] = who;
        emit Approval(holder, who, id);
    }

    function setApprovalForAll(address who, bool approved) external {
        isApprovedForAll[msg.sender][who] = approved;
        emit ApprovalForAll(msg.sender, who, approved);
    }

    function transferFrom(address from, address to, uint256 id) public {
        if (ownerOf(id) != from) revert NotYours();
        _checkReceiver(to);
        if (msg.sender != from) {
            if (!isApprovedForAll[from][msg.sender] && getApproved[id] != msg.sender) revert NotYours();
            address validator = getTransferValidator;
            if (validator != address(0)) IValidator(validator).validateTransfer(msg.sender, from, to, id);
        }
        _pass(from, to, id);
    }

    function safeTransferFrom(address from, address to, uint256 id) external {
        safeTransferFrom(from, to, id, "");
    }

    function safeTransferFrom(address from, address to, uint256 id, bytes memory data) public {
        transferFrom(from, to, id);
        if (to.code.length == 0) return;
        if (IERC721Receiver(to).onERC721Received(msg.sender, from, id, data) != IERC721Receiver.onERC721Received.selector) {
            revert CannotReceive();
        }
    }

    /// @dev Moves a creature, out of the water if `from` is nobody, back into it if `to` is.
    function _pass(address from, address to, uint256 id) internal {
        _owners[id] = to;
        if (from != address(0)) {
            delete getApproved[id];
            _left(from, id);
        }
        if (to != address(0)) _came(to, id);
        emit Transfer(from, to, id);
    }

    function _came(address diver, uint256 id) internal virtual;
    function _left(address diver, uint256 id) internal virtual;

    /// @dev Refuses the places that a creature would never come out of again.
    function _checkReceiver(address to) internal view virtual;

    // ---- marketplaces

    /// @notice Who may edit the collection's page on marketplaces.
    ///
    /// OpenSea's register gets to hear that it is nobody. It would let an owner choose which marketplaces may sell, down to
    /// none at all, and nobody should be able to do that. So its own list for everybody counts here, for good.
    function owner() external view returns (address) {
        return msg.sender == OPENSEA ? address(0) : MAKER;
    }

    /// @notice What a sale pays and where to (ERC-2981).
    function royaltyInfo(uint256, uint256 price) external view returns (address receiver, uint256 amount) {
        return (_feeGoesTo(), price * MARKET_FEE / 10_000);
    }

    function _feeGoesTo() internal view virtual returns (address);

    /// @notice Makes the fee mandatory on marketplaces, or optional again. That is all the owner can choose between.
    function setTransferValidator(address validator) external {
        if (msg.sender != MAKER) revert NotYours();
        if (validator != address(0) && validator != OPENSEA) revert NotAnOption();
        emit TransferValidatorUpdated(getTransferValidator, validator);
        getTransferValidator = validator;
    }

    function getTransferValidationFunction() external pure returns (bytes4 selector, bool isView) {
        return (IValidator.validateTransfer.selector, true);
    }

    function supportsInterface(bytes4 id) external pure returns (bool) {
        return id == 0x01ffc9a7 // ERC-165
            || id == 0x80ac58cd // ERC-721
            || id == 0x5b5e139f // its names and pictures
            || id == 0x2a55205a // ERC-2981, the fee
            || id == 0xad0d7f6c || id == 0xa07d229a; // ERC-721C, new and old
    }

    function _text(uint256 value) private pure returns (string memory text) {
        uint256 length = 1;
        for (uint256 rest = value; rest > 9; rest /= 10) ++length;
        bytes memory digits = new bytes(length);
        for (; length != 0; value /= 10) digits[--length] = bytes1(uint8(48 + value % 10));
        return string(digits);
    }
}
