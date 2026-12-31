// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {MockWETH} from "siphons-test/mocks/Mocks.sol";

// Quotrons as far as the tap needs it, after the verified code of QuotronWethTerminalPot and QuotronBuilderRegistry on Ink, read
// on December 29, 2026.

contract StandTerminals {
    MockWETH public immutable weth;
    uint256 public pot;
    mapping(address => uint256) public donatedBy;
    bool public broken;

    error ZeroAmount();

    constructor(MockWETH weth_) {
        weth = weth_;
    }

    function setBroken(bool is_) external {
        broken = is_;
    }

    function donate(uint256 amount) external {
        require(!broken, "broken");
        if (amount == 0) revert ZeroAmount();
        require(weth.transferFrom(msg.sender, address(this), amount));
        pot += amount;
        donatedBy[msg.sender] += amount;
    }
}

interface ISigns {
    function builderCreator() external view returns (address);
    function isValidSignature(bytes32 digest, bytes calldata signature) external view returns (bytes4);
}

contract StandBuilders {
    struct Project {
        uint256 code;
        address creator;
        uint8 verification;
        bool creatorOverride;
        bool attested;
        uint256 nonce;
        uint256 snapshotVersion;
        uint256 indexedTerminal;
        uint256 indexedGrowth;
        uint256 routedTerminal;
        uint256 routedGrowth;
    }

    MockWETH public immutable weth;
    StandTerminals public immutable terminalPot;
    uint256 public projectCount = 174;
    mapping(address => Project) public projects;
    mapping(uint256 => address) public projectByCode;
    bool public broken;

    error InvalidInput();
    error InvalidSignature();
    error Expired();

    constructor(MockWETH weth_, StandTerminals pot) {
        (weth, terminalPot) = (weth_, pot);
    }

    function setBroken(bool is_) external {
        broken = is_;
    }

    function attestProject(address project, uint256 deadline, bytes calldata signature) external {
        if (block.timestamp > deadline) revert Expired();
        Project storage p = projects[project];
        address creator = p.attested ? p.creator : ISigns(project).builderCreator();
        if (p.code == 0) {
            p.code = ++projectCount;
            projectByCode[p.code] = project;
        }
        bytes32 digest = keccak256(abi.encode(project, creator, p.nonce, deadline));
        if (creator == address(0) || ISigns(creator).isValidSignature(digest, signature) != ISigns.isValidSignature.selector) {
            revert InvalidSignature();
        }
        (p.creator, p.verification, p.attested) = (creator, 3, true);
        ++p.nonce;
    }

    function donate(uint256 code, uint256 terminal, uint256 growth) external {
        address project = projectByCode[code];
        if (broken || project == address(0) || terminal + growth == 0) revert InvalidInput();
        require(weth.transferFrom(msg.sender, address(this), terminal + growth));
        weth.approve(address(terminalPot), terminal);
        terminalPot.donate(terminal);
        projects[project].routedTerminal += terminal;
    }
}
