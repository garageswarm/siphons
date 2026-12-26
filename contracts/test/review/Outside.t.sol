// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Ink, Siphons} from "../../src/Siphons.sol";
import {ICoin, IFactory, IFeeForward, IHKT} from "../../src/interfaces/Hookit.sol";
import {IEntropy} from "../../src/interfaces/Pyth.sol";
import {Collection} from "../../src/parts/Collection.sol";
import {World} from "../World.sol";

/// OpenSea's StrictAuthorizedTransferSecurityRegistry, as far as our collection meets it: the same functions, conditions and
/// order as in the verified source at 0xA000027A9B2802E1ddf7000061001e5c005A0000, without events and the other lists.
contract RegisterCopy {
    struct Config {
        uint120 listId;
        bool policyBypassed;
        bool directTransfersDisabled;
        bool contractRecipientsDisabled;
    }

    uint120 public lastListId;
    mapping(uint120 => address) public listOwners;
    mapping(uint120 => mapping(address => bool)) public operators;
    mapping(address => Config) public configs;

    error UnauthorizedTransfer();
    error CallerMustHaveElevatedPermissionsForSpecifiedNFT();
    error ReceiverMustNotHaveDeployedCode();

    function createList(string calldata) external returns (uint120 id) {
        id = ++lastListId;
        listOwners[id] = msg.sender;
    }

    function addAccountToWhitelist(uint120 id, address who) external {
        require(listOwners[id] == msg.sender);
        operators[id][who] = true;
    }

    function applyListToCollection(address collection, uint120 id) external {
        _ownersOnly(collection);
        require(id <= lastListId);
        configs[collection].listId = id;
    }

    /// Only the levels that matter here: 3 is the default, 5 lets no contract receive.
    function setTransferSecurityLevelOfCollection(address collection, uint8 level) external {
        _ownersOnly(collection);
        configs[collection].policyBypassed = level == 1;
        configs[collection].contractRecipientsDisabled = level == 5;
    }

    function _ownersOnly(address collection) private view {
        if (msg.sender != collection && msg.sender != Collection(collection).owner()) revert CallerMustHaveElevatedPermissionsForSpecifiedNFT();
    }

    function validateTransfer(address operator, address from, address to, uint256) external view {
        Config memory config = configs[msg.sender];
        if (config.policyBypassed) return;
        if (config.contractRecipientsDisabled && to.code.length != 0) revert ReceiverMustNotHaveDeployedCode();
        if (operator == from) return;
        // here the real one lets a creature through that OpenSea's zone has named in the same transaction, if the zone is on the
        // list that is applied
        if (!operators[config.listId][operator]) revert UnauthorizedTransfer();
    }
}

/// By an AI reviewer: how it fits the contracts of others. What did not is fixed, and here is what holds now.
contract OutsideTest is World {
    address private constant HOOK = 0xE6486Ee5C2004D070443b29B5Cf4672133523FFf;
    address private constant OPENSEA = 0xA000027A9B2802E1ddf7000061001e5c005A0000;

    // ---- open(), with the very bytes that the live factory and the live Fee Forward gave back

    /// A launch with the desk's own settings, simulated against live Ink on 2026-12-26 with eth_call. This is what
    /// launches(109) and state(coin) answered. Only the receiver of the fees is another one here.
    function test_open_understands_the_live_answers() public {
        address coin_ = 0xD1e8aAbB2fD76769262D1024D7073f4725740DD8;
        address launcher = 0x7b0304D3e00fa25146F789C0C700ac441C8b2C28;
        address liveFactory = 0xa770FDc230ac498563279D00d0519Ece7b04f109;
        address liveFees = 0xf192e89e5aB791DA047c72007c76bB56D4766EeF;
        address liveHkt = 0xcf010BA185Fd6ee6027b141e2C32614D673f8258;
        Ink memory live = ink();
        (live.factory, live.fees, live.hkt) = (IFactory(liveFactory), IFeeForward(liveFees), IHKT(liveHkt));
        vm.prank(launcher);
        Siphons fresh = new Siphons(live, "Siphons", "SIPHONS", "ar://folder/", looks, LIST);
        vm.etch(coin_, hex"00");
        vm.etch(liveFactory, hex"00");
        vm.etch(liveFees, hex"00");
        vm.mockCall(liveFactory, abi.encodeCall(IFactory.tokenLaunchId, (coin_)), abi.encode(uint256(109)));
        vm.mockCall(liveFactory, abi.encodeCall(IFactory.launches, (109)), hex"000000000000000000000000d1e8aabb2fd76769262d1024d7073f4725740dd80000000000000000000000007b0304d3e00fa25146f789c0c700ac441c8b2c28000000000000000000000000e6486ee5c2004d070443b29b5cf4672133523fff000000000000000000000000000000000000000000000000000000000000000a00000000000000000000000000000000000000000000000000000000000000010000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000003c0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000006b2fa3768efe0543f5880b5c0faea9f6f9b395a2874f52069fc9da855fd09ee44b2bf6e30000e10000000000000000043e820fa007d1919400000000000032012c00640d0000000000000000000000000000000000000000000000000000000000000000");
        vm.mockCall(liveFees, abi.encodeCall(IFeeForward.state, (coin_)), abi.encodePacked(
            abi.encode(HOOK, address(0xdEaD), liveHkt, uint256(0), uint256(0), uint256(0)),
            abi.encode(uint256(0), uint256(0x140), uint256(0x180), uint256(0x1c0), uint256(1), address(fresh)),
            abi.encode(uint256(1), uint256(10_000), uint256(1), uint256(0))
        ));
        vm.mockCall(coin_, abi.encodeCall(ICoin.totalSupply, ()), abi.encode(uint256(10_000e18)));
        fresh.open(ICoin(coin_));
        assertEq(address(fresh.coin()), coin_);
        assertEq(fresh.launchId(), 109);
        assertEq(fresh.launchedAt(), 0x6b2fa376);
    }

    // ---- the launch wallet and OpenSea's register

    /// The register lets the owner of a collection choose who may sell, down to nobody. Here it hears that there is no owner, so
    /// its own list for everybody counts, whatever the launch wallet does there.
    function test_theLaunchWalletCannotStopAnyMarketplace() public {
        start();
        diver(alice, 3);
        uint256[] memory hers = ids(alice);
        address market = makeAddr("a market on OpenSea's own list");
        address other = makeAddr("a market that is not");
        RegisterCopy register = RegisterCopy(OPENSEA);
        vm.etch(OPENSEA, address(new RegisterCopy()).code);
        vm.store(OPENSEA, keccak256(abi.encode(market, keccak256(abi.encode(uint256(0), uint256(2))))), bytes32(uint256(1)));
        assertTrue(register.operators(0, market));
        vm.prank(maker);
        siphons.setTransferValidator(OPENSEA);
        vm.startPrank(alice);
        siphons.setApprovalForAll(market, true);
        siphons.setApprovalForAll(other, true);
        vm.stopPrank();
        vm.prank(market);
        siphons.transferFrom(alice, bob, hers[0]);
        vm.prank(other);
        vm.expectRevert(RegisterCopy.UnauthorizedTransfer.selector);
        siphons.transferFrom(alice, bob, hers[1]);

        vm.startPrank(maker);
        uint120 mine = register.createList("mine");
        vm.expectRevert(RegisterCopy.CallerMustHaveElevatedPermissionsForSpecifiedNFT.selector);
        register.applyListToCollection(address(siphons), mine);
        vm.expectRevert(RegisterCopy.CallerMustHaveElevatedPermissionsForSpecifiedNFT.selector);
        register.setTransferSecurityLevelOfCollection(address(siphons), 5);
        vm.stopPrank();
        vm.prank(address(0));
        register.applyListToCollection(address(siphons), 0); // nobody can sign as nobody, so this is as far as it goes
        vm.prank(market);
        siphons.transferFrom(alice, bob, hers[1]);
        vm.prank(alice);
        siphons.transferFrom(alice, carol, hers[2]);
        assertEq(siphons.owner(), maker, "everybody else hears who it is");
    }

    // ---- Pyth has too many open requests. On Ink its provider allows 300 (getProviderInfoV2, maxNumHashes)

    /// Whoever buys while Pyth is full has the coins at the price of that moment, and dives with them as soon as there is room.
    function test_buyingWorksWhilePythIsFull() public {
        start();
        vm.deal(alice, 1 ether);
        vm.mockCallRevert(address(entropy), abi.encodeWithSelector(IEntropy.requestV2.selector), abi.encodeWithSignature("LastRevealedTooOld()"));
        uint256 cost = siphons.fee(2);
        uint256 before = alice.balance;
        vm.prank(alice);
        uint256 got = till.buy{value: 0.01 ether + cost}(ICoin(address(coin)), false, 0.01 ether, 0, 2, block.timestamp);
        assertGt(got, 2 * COIN);
        assertEq(siphons.changeOf(alice), got);
        assertEq(siphons.risingOf(alice), 0);
        assertEq(before - alice.balance, 0.01 ether, "nothing was paid to Pyth");
        vm.clearMockedCalls();
        vm.prank(alice);
        siphons.dive{value: cost}(0, 2, alice);
        answer();
        assertEq(siphons.balanceOf(alice), 2);
    }

    /// Without the ETH for Pyth it is the same: the coins are hers, and wait.
    function test_buyingWithoutTheFeeForPyth() public {
        start();
        vm.deal(alice, 1 ether);
        vm.prank(alice);
        uint256 got = till.buy{value: 0.01 ether}(ICoin(address(coin)), false, 0.01 ether, 0, 2, block.timestamp);
        assertEq(siphons.changeOf(alice), got);
        assertEq(siphons.risingOf(alice), 0);
    }
}
