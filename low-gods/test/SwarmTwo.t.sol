// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Hop, IHKT, IRouter} from "siphons/interfaces/Hookit.sol";
import {IWETH} from "siphons/interfaces/Markets.sol";
import {ICoin, IHolders} from "../src/Interfaces.sol";
import {Reader} from "../src/Reader.sol";
import {Spring} from "../src/Spring.sol";
import {StandWeth} from "./Spring.t.sol";
import {Sea, StandCoin} from "./Stand.sol";

/// Like Uniswap's pool manager: it opens, and calls back whoever has opened it.
contract Opener {
    function unlock(bytes calldata data) external returns (bytes memory) {
        (bool ok, bytes memory got) = msg.sender.call(abi.encodeWithSignature("unlockCallback(bytes)", data));
        if (!ok) assembly { revert(add(got, 32), mload(got)) }
        return abi.decode(got, (bytes));
    }
}

/// Like Hookit's router on Ink: the trade itself happens a few calls further down, and that is where the gas goes.
contract DeepRouter {
    StandCoin private immutable HKT;
    Opener private immutable OPENER = new Opener();
    mapping(uint256 => uint256) private _written;

    constructor(StandCoin hkt) {
        HKT = hkt;
    }

    function swapExactIn(address, address, uint256 amount, uint256, Hop[] calldata, address whom, address, uint256)
        external
        payable
        returns (uint256 got)
    {
        require(msg.value == amount);
        got = abi.decode(OPENER.unlock(abi.encode(whom, amount)), (uint256));
    }

    function unlockCallback(bytes calldata data) external returns (bytes memory) {
        (address whom, uint256 amount) = abi.decode(data, (address, uint256));
        for (uint256 i; i < 27; ++i) _written[i] = block.number + i + 1; // about as much as a purchase takes on Ink
        HKT.mint(whom, amount * 270_000);
        return abi.encode(amount * 270_000);
    }
}

/// What the IMD swarm found in its second look, on January 2, 2027.
contract SwarmTwoTest is Sea {
    Reader private reader;
    uint256 private constant MOST = 1_510;

    function setUp() public override {
        super.setUp();
        reader = new Reader(altar);
    }

    /// Finding 1: with too little gas for the router, which runs out deep inside, it said yes, bought nothing and kept the ETH. A wallet that
    /// asks for the lowest limit that goes through always ended up there.
    function test_WithTooLittleGasItNeverSkipsAPurchase() public {
        Spring spring =
            new Spring(address(altar), IHKT(address(hkt)), IWETH(address(new StandWeth())), IRouter(address(new DeepRouter(hkt))));
        vm.deal(address(spring), 0.05 ether);
        uint256 bought;
        for (uint256 gas_ = 30_000; gas_ < 4_000_000; gas_ += 10_000) {
            uint256 snap = vm.snapshotState();
            try spring.turn{gas: gas_}() {
                assertEq(address(spring).balance, 0, "it said yes and bought nothing");
                ++bought;
            } catch {}
            vm.revertToState(snap);
        }
        assertGt(bought, 0);
        assertEq(spring.turn(), 0.05 ether * 270_000);
    }

    /// Finding 3: whoever asked for all that are left with the largest number there is got an error.
    function test_AsManyAsThereAreCanComeAtOnce() public {
        open();
        call(alice, 3);
        call(bob, 2);
        _end();
        altar.share(reader.fair());
        altar.rise(type(uint256).max);
        assertEq(altar.count(), MOST);
    }

    /// Finding 2: one of the ten that has not been paid since it was found keeps a little more of what it had earned before that than its kin.
    /// Our program pays the ten right before it counts, and then everybody gets exactly the same part.
    function test_OnceTheTenArePaidTheirKinGetAllOfTheirPart() public {
        open();
        for (uint256 r; !altar.isOne(1); ++r) {
            vm.revertToState(r == 0 ? vm.snapshotState() : r - 1);
            vm.snapshotState();
            vm.roll(70_000_000 + r);
            call(alice, 1);
            pass(2);
        }
        holders.add(address(altar), 1_000e18);
        altar.settle(1);
        _end();
        altar.pay(one(1));
        assertEq(altar.dueTo(1), 0);
        altar.share(reader.fair());
        altar.rise(300);
        holders.add(address(altar), 1_500e18);
        altar.settle(0);
        altar.rise(MOST);
        // it counts one and a half times alone: two thirds of everything are for all of them together, and one third is for it on top
        for (uint256 god = 2; god <= MOST; ++god) if (!altar.isOne(god)) assertApproxEqAbs(altar.dueTo(god), uint256(1_000e18) / MOST, 1e6);
        assertApproxEqAbs(altar.dueTo(1), 500e18 + uint256(1_000e18) / MOST, 1e9);
    }

    function _end() private {
        vm.warp(opens + 3 days);
        vm.roll(vm.getBlockNumber() + 2);
        altar.settle(type(uint128).max);
    }
}
