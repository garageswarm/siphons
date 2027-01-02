// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {ERC2981} from "@openzeppelin/contracts/token/common/ERC2981.sol";
import {IBonds, ILooks} from "./Interfaces.sol";

/// What the collection has to know from the altar.
interface ICount {
    function count() external view returns (uint256);
}

/// @title Low Gods
/// @notice 1,510 gods in the end, and never more. They only come from the altar, one after the other, to whoever has called them, or to
/// whoever has the god that they come with.
///
/// The owner can edit the page of the collection on marketplaces, choose who draws the gods until that is locked for good, and name two
/// places, each of them once: the one in which gods can bond with creatures of Siphons, which can only say who has bonded with whom, and
/// the one that draws the marks of what gods have been through, which draws only the gods whose holders want that, for as long as they
/// want it. That is all: no owner, no bond and no mark can make a god, take one, stop one from being sold, or change how anybody's god is
/// drawn against their will once the drawing is locked.
contract LowGods is ERC721, ERC2981, Ownable {
    uint256 public constant COUNT = 1_510;
    /// @dev In bytes, for a page from the place for marks. Those from `looks` have about 20,000.
    uint256 private constant LONGEST_PAGE = 200_000;
    /// @notice The only place that new ones come from.
    address public immutable ALTAR = msg.sender;

    /// @notice What draws them, and whether that can still change.
    ILooks public looks;
    bool public locked;

    /// @notice Where gods bond with creatures of Siphons, once there is such a place. It can be named one time and never changed.
    IBonds public bonds;

    /// @notice Where gods get the marks of what they have been through, once there is such a place: scars, a crown, other eyes. It can
    /// be named one time and never changed.
    ILooks public marks;
    /// @notice Whether a god shows its marks. Then the place for marks draws it, and otherwise `looks` does, as for all the others.
    mapping(uint256 god => bool) public marked;

    /// ERC-4906 and ERC-7572: marketplaces should look again.
    event MetadataUpdate(uint256 god);
    event BatchMetadataUpdate(uint256 from, uint256 to);
    event ContractURIUpdated();
    event BondsNamed(IBonds bonds);
    event MarksNamed(ILooks marks);

    error OnlyTheAltar();
    error Locked();
    error NamedAlready();
    error NoMarksYet();

    /// @param sales Where marketplaces send 5% of a sale.
    constructor(ILooks looks_, address sales, address owner) ERC721("Low Gods", "LOWGOD") Ownable(owner) {
        looks = looks_;
        _setDefaultRoyalty(sales, 500);
    }

    function give(address to, uint256 god) external {
        if (msg.sender != ALTAR) revert OnlyTheAltar();
        _mint(to, god);
    }

    /// @dev The altar has written down what some of them look like, or some have bonded, or their marks have changed.
    function show(uint256 from, uint256 to) external {
        if (msg.sender != ALTAR && msg.sender != address(bonds) && msg.sender != address(marks)) revert OnlyTheAltar();
        emit BatchMetadataUpdate(from, to);
    }

    /// @notice Shows a god with its marks from now on, or as it came up again. Only whoever holds the god can do that, or somebody they let
    /// move it, which can be the place for marks itself if it has been handed the god or been let. Nobody else ever changes how a god is
    /// drawn, and whoever holds it can always go back.
    function mark(uint256 god, bool shown) external {
        _checkAuthorized(_ownerOf(god), msg.sender, god);
        if (shown && address(marks) == address(0)) revert NoMarksYet();
        marked[god] = shown;
        emit MetadataUpdate(god);
    }

    /// @notice How many gods there are.
    function totalSupply() external view returns (uint256) {
        return ICount(ALTAR).count();
    }

    /// @notice The page of a god. One that shows its marks gets it from the place for marks. Whatever that place does, a god has a page:
    /// if it fails or answers with anything but a text, the god is drawn as it came up.
    function tokenURI(uint256 god) public view override returns (string memory) {
        _requireOwned(god);
        if (marked[god]) {
            bytes memory answer = _askMarks(god);
            if (_isText(answer)) return abi.decode(answer, (string));
        }
        return looks.tokenURI(god);
    }

    function contractURI() external view returns (string memory) {
        return looks.contractURI();
    }

    function setLooks(ILooks looks_) external onlyOwner {
        if (locked) revert Locked();
        looks = looks_;
        emit BatchMetadataUpdate(1, COUNT);
        emit ContractURIUpdated();
    }

    function nameBonds(IBonds bonds_) external onlyOwner {
        if (address(bonds) != address(0)) revert NamedAlready();
        require(address(bonds_).code.length != 0);
        bonds = bonds_;
        emit BondsNamed(bonds_);
        emit BatchMetadataUpdate(1, COUNT);
    }

    function nameMarks(ILooks marks_) external onlyOwner {
        if (address(marks) != address(0)) revert NamedAlready();
        require(address(marks_).code.length != 0);
        marks = marks_;
        emit MarksNamed(marks_);
    }

    function lockLooks() external onlyOwner {
        locked = true;
    }

    function supportsInterface(bytes4 id) public view override(ERC721, ERC2981) returns (bool) {
        return id == 0x49064906 || super.supportsInterface(id);
    }

    /// @dev What the place for marks says, or nothing if it fails. It gets half of the gas and can say so much and no more, so that there is
    /// always enough left to draw the god without it.
    function _askMarks(uint256 god) private view returns (bytes memory answer) {
        bytes memory question = abi.encodeCall(ILooks.tokenURI, (god));
        (address to, uint256 most) = (address(marks), LONGEST_PAGE);
        assembly ("memory-safe") {
            answer := mload(64)
            mstore(answer, 0)
            mstore(64, add(answer, 32))
            if staticcall(div(gas(), 2), to, add(question, 32), mload(question), 0, 0) {
                let size := returndatasize()
                if iszero(gt(size, most)) {
                    mstore(answer, size)
                    returndatacopy(add(answer, 32), 0, size)
                    mstore(64, and(add(add(answer, size), 63), not(31)))
                }
            }
        }
    }

    /// @dev Whether an answer is one text that is not empty, the way a contract hands it over: where it begins, how long it is, and no
    /// less than that behind it.
    function _isText(bytes memory answer) private pure returns (bool) {
        if (answer.length < 64) return false;
        (uint256 begins, uint256 length) = abi.decode(answer, (uint256, uint256));
        return begins == 32 && length != 0 && length <= answer.length - 64;
    }
}
