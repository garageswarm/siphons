// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Test} from "forge-std/Test.sol";
import {Hop, IHKT, IRouter} from "siphons/interfaces/Hookit.sol";
import {IWETH} from "siphons/interfaces/Markets.sol";
import {Altar} from "../src/Altar.sol";
import {ICoin, IHolders, ILooks} from "../src/Interfaces.sol";
import {LowGods} from "../src/LowGods.sol";
import {Purse} from "../src/Purse.sol";
import {Spring} from "../src/Spring.sol";
import {IVault, SmallManager, TellingCoin} from "./RealVault.t.sol";
import {Sea, StandCoin, StandHistory, StandLooks, StandWallets} from "./Stand.sol";
import {StandWeth} from "./Spring.t.sol";

/// Does something at the altar while Uniswap's pool manager is unlocked, as somebody in the middle of a trade could.
contract InTheMiddle {
    address private constant MANAGER = 0x360E68faCcca8cA495c1B759Fd9EEe466db9FB32;
    address private _to;

    function approve(address coin, address who) external {
        ICoin(coin).balanceOf(who);
        (bool ok,) = coin.call(abi.encodeWithSignature("approve(address,uint256)", who, type(uint256).max));
        require(ok);
    }

    function go(address to, bytes calldata what) external {
        _to = to;
        SmallManager(MANAGER).unlock(what);
    }

    function straight(address to, bytes calldata what) external {
        (bool ok,) = to.call(what);
        require(ok);
    }

    function unlockCallback(bytes calldata what) external returns (bytes memory) {
        (bool ok, bytes memory why) = _to.call(what);
        if (!ok) assembly { revert(add(why, 32), mload(why)) }
        return "";
    }
}

/// What the IMD swarm found on January 1, 2027, against the code of Hookit's vault as it lies on Ink. Every one of these failed before.
contract SwarmVaultTest is Test {
    address private constant VAULT = 0xa340403173Fd30b204F1AE6f649A626a09830C0c;
    address private constant MANAGER = 0x360E68faCcca8cA495c1B759Fd9EEe466db9FB32;
    address private constant HOOK = 0xE6486Ee5C2004D070443b29B5Cf4672133523FFf;
    address private constant HOOKIT = 0xf644a72Af03ACE8dD79809482e5104CF227c6A98;

    StandCoin private hkt = new StandCoin();
    TellingCoin private coin;
    Altar private altar;
    InTheMiddle private middle = new InTheMiddle();
    address private alice = makeAddr("alice");
    uint256 private opens = 1_800_000_000;

    function setUp() public {
        vm.warp(opens - 1 hours);
        vm.roll(60_000_000);
        vm.etch(0x000000006551c19487814612e58FE06813775758, address(new StandWallets()).code);
        vm.etch(0x0000F90827F1C53a10cb7A02335B175320002935, address(new StandHistory()).code);
        vm.etch(VAULT, vm.parseBytes(string.concat("0x", vm.readFile("test/Vault.hex"))));
        vm.etch(MANAGER, address(new SmallManager()).code);
        vm.etch(HOOK, hex"00");
        vm.store(VAULT, 0, bytes32(uint256(uint160(HOOKIT))));
        vm.prank(HOOKIT);
        IVault(VAULT).addOperator(HOOK);
        hkt.mint(MANAGER, 1_000_000e18);
        coin = new TellingCoin(VAULT, MANAGER, 10_000e18);
        vm.startPrank(HOOK);
        IVault(VAULT).setExcluded(address(coin), MANAGER, true);
        IVault(VAULT).setExcluded(address(coin), HOOK, true);
        IVault(VAULT).setExcluded(address(coin), VAULT, true);
        IVault(VAULT).setExcluded(address(coin), address(0), true);
        IVault(VAULT).configureEpoch(address(coin), 3600);
        vm.stopPrank();
        altar = new Altar(ICoin(address(coin)), ICoin(address(hkt)), IHolders(VAULT), ILooks(address(new StandLooks())), makeAddr("spring"), makeAddr("mat"), opens);
        vm.startPrank(MANAGER);
        coin.transfer(alice, 100e18);
        coin.transfer(address(middle), 100e18);
        vm.stopPrank();
        vm.prank(alice);
        coin.approve(address(altar), type(uint256).max);
        middle.approve(address(coin), address(altar));
        vm.warp(opens + 4 hours);
        vm.roll(60_000_000 + 5 hours);
        vm.prank(alice);
        altar.call(1, type(uint256).max);
        _earn(300e18);
    }

    function _earn(uint256 amount) private {
        SmallManager(MANAGER).give(HOOK, address(hkt), amount);
        vm.prank(HOOK);
        IVault(VAULT).depositClaimsFrom(address(coin), address(hkt), amount);
        vm.warp(vm.getBlockTimestamp() + 2 hours);
        vm.roll(vm.getBlockNumber() + 2 hours);
    }

    /// Finding 1: whoever called from the middle of a trade got HKT that others had earned before, because Hookit pays nobody then.
    function test_NobodyCallsFromTheMiddleOfATrade() public {
        uint256 owed = IVault(VAULT).withdrawableOf(address(coin), address(hkt), address(altar));
        assertGt(owed, 0);
        bytes memory what = abi.encodeCall(Altar.call, (20, type(uint256).max));
        vm.expectRevert(Purse.NotNow.selector);
        middle.go(address(altar), what);
        what = abi.encodeCall(Altar.settle, (20));
        vm.expectRevert(Purse.NotNow.selector);
        middle.go(address(altar), what);
        middle.straight(address(altar), abi.encodeCall(Altar.call, (20, type(uint256).max))); // the same contract, by itself
        altar.settle(0);
        assertApproxEqAbs(altar.dueTo(1), owed, 10);
        assertEq(altar.dueTo(2), 0);
    }

    /// Paying from there takes nothing from anybody, and what Hookit holds back comes with the next one.
    function test_PayingFromTheMiddleOfATradeIsHarmless() public {
        uint256[] memory one = new uint256[](1);
        one[0] = 1;
        uint256 owed = IVault(VAULT).withdrawableOf(address(coin), address(hkt), address(altar));
        middle.go(address(altar), abi.encodeCall(Purse.pay, (one)));
        assertEq(hkt.balanceOf(alice), 0);
        altar.pay(one);
        assertApproxEqAbs(hkt.balanceOf(alice), owed, 10);
    }

    /// Without anything that waits, a trade does not get in the way: then nobody loses anything.
    function test_IfNothingWaitsItWorksFromThereToo() public {
        altar.settle(0);
        middle.go(address(altar), abi.encodeCall(Altar.call, (1, type(uint256).max)));
        assertEq(altar.count(), 2);
    }

    /// If Hookit holds HKT back for good, a wallet can still call gods by itself, but not through something else.
    function test_IfHookitNeverPaysAWalletCanStillCall() public {
        vm.etch(VAULT, hex"5b600056"); // goes round and round
        vm.prank(alice, alice);
        altar.call{gas: 5_000_000}(1, type(uint256).max);
        assertEq(altar.count(), 2);
        bytes memory what = abi.encodeCall(Altar.call, (1, type(uint256).max));
        vm.expectRevert();
        middle.straight(address(altar), what);
    }

    /// Finding 7: a vault that says yes and nothing else stopped everything for good.
    function test_AVaultThatSaysNothingStopsNobody() public {
        altar.settle(0);
        vm.etch(VAULT, hex"00");
        hkt.mint(address(altar), 5e18);
        uint256[] memory one = new uint256[](1);
        one[0] = 1;
        assertGt(altar.pay(one), 5e18 - 10);
        vm.prank(alice, alice);
        altar.call(1, type(uint256).max);
        altar.settle(5);
        vm.etch(VAULT, "");
        vm.prank(alice, alice);
        altar.call(1, type(uint256).max);
        assertEq(altar.count(), 3);
    }

    /// Finding 6: anybody can make Hookit send the altar what it has, and keeps half a percent of it. That cannot be helped, and the gods get
    /// the rest. The keeper comes often, so that there is never much to push.
    function test_SomebodyElsePushes() public {
        uint256 owed = IVault(VAULT).withdrawableOf(address(coin), address(hkt), address(altar));
        address[] memory who = new address[](1);
        who[0] = address(altar);
        (bool ok,) = VAULT.call(abi.encodeWithSignature("push(address,address,address[])", address(coin), address(hkt), who));
        assertTrue(ok);
        assertApproxEqRel(hkt.balanceOf(address(altar)), owed * 995 / 1000, 1e12);
        altar.settle(0);
        assertApproxEqRel(altar.dueTo(1), owed * 995 / 1000, 1e12);
    }
}

/// Gives HKT for ETH, or refuses, or takes a lot of gas.
contract Moody {
    StandCoin private immutable HKT;
    bool public shut;
    uint256 public work;
    uint256 private _x;

    constructor(StandCoin hkt) {
        HKT = hkt;
    }

    function be(bool shut_, uint256 work_) external {
        (shut, work) = (shut_, work_);
    }

    function swapExactIn(address from, address, uint256 amount, uint256, Hop[] calldata, address whom, address, uint256)
        external
        payable
        returns (uint256 got)
    {
        uint256 start = gasleft();
        while (start - gasleft() < work) ++_x;
        require(!shut && from == address(0) && msg.value == amount);
        got = amount * 270_000;
        HKT.mint(whom, got);
    }
}

contract Burning {
    bool public long;

    function be(bool long_) external {
        long = long_;
    }

    function tokenURI(uint256) external view returns (string memory) {
        if (!long) while (true) {}
        assembly {
            mstore(0, 32)
            mstore(32, 900000)
            return(0, 900064)
        }
    }

    function contractURI() external pure returns (string memory) {
        return "";
    }
}

contract Drawing {
    function tokenURI(uint256) external view returns (string memory) {
        uint256 start = gasleft();
        uint256 x;
        while (start - gasleft() < 5_000_000) x = uint256(keccak256(abi.encode(x)));
        return "a god";
    }

    function contractURI() external pure returns (string memory) {
        return "gods";
    }
}

contract SwarmTest is Sea {
    /// Finding 2: after somebody has called many at once, the gods of those who came later lost their first look, and with it their chance to
    /// be one of the ten, although somebody called every three minutes.
    function test_AfterACrowdEverybodyKeepsTheirFirstLook() public {
        open();
        siphon.mint(alice, 1e30);
        uint256 late;
        vm.recordLogs();
        call(alice, 150);
        for (uint256 i; i < 400; ++i) {
            pass(172);
            call(bob, 1);
            if (block.number > altar.bornIn(altar.settled() + 1) + 8_000) ++late; // the next one would be forgotten soon
        }
        assertEq(late, 0);
        assertGt(altar.settled(), 540);
    }

    function _spring(Moody router) private returns (Spring) {
        return new Spring(address(altar), IHKT(address(hkt)), IWETH(address(new StandWeth())), IRouter(address(router)));
    }

    /// Finding 3: one wei of ETH, or ETH that cannot be sold, kept the HKT waiting for good.
    function test_EthDoesNotKeepTheHktWaiting() public {
        Moody router = new Moody(hkt);
        Spring spring = _spring(router);
        hkt.mint(address(spring), 30_000e18);
        vm.deal(address(spring), 1);
        router.be(true, 0);
        assertEq(spring.turn(), 30_000e18);
        vm.deal(address(spring), 1 ether);
        hkt.mint(address(spring), 30_000e18);
        assertEq(spring.turn(), 30_000e18);
        assertEq(address(spring).balance, 1 ether);
        router.be(false, 0);
        assertEq(spring.turn(), 0.05 ether * 270_000);
    }

    /// Finding 8: with too little gas it said yes and bought nothing.
    function test_WithTooLittleGasItSaysNo() public {
        Moody router = new Moody(hkt);
        router.be(false, 1_800_000);
        Spring spring = _spring(router);
        vm.deal(address(spring), 1 ether);
        for (uint256 gas_ = 60_000; gas_ < 3_000_000; gas_ += 50_000) {
            uint256 snap = vm.snapshotState();
            try spring.turn{gas: gas_}() returns (uint256 bought) {
                assertGt(bought, 0, "it said yes and bought nothing");
            } catch {}
            vm.revertToState(snap);
        }
        assertGt(spring.turn(), 0);
    }

    /// Finding 4: a place for marks that used up all gas, or said far too much, left a god without a page.
    function test_WhateverThePlaceForMarksDoesThereIsAPage() public {
        LowGods some = new LowGods(ILooks(address(new Drawing())), address(1), address(this)); // this test is the altar and the owner
        Burning burning = new Burning();
        some.give(alice, 1);
        some.nameMarks(ILooks(address(burning)));
        vm.prank(alice);
        some.mark(1, true);
        assertEq(some.tokenURI{gas: 30_000_000}(1), "a god");
        burning.be(true);
        assertEq(some.tokenURI{gas: 30_000_000}(1), "a god");
    }
}
