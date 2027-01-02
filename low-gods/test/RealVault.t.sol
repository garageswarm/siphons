// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Test} from "forge-std/Test.sol";
import {Altar} from "../src/Altar.sol";
import {ICoin, IHolders, ILooks} from "../src/Interfaces.sol";
import {StandCoin, StandLooks, StandWallets, StandHistory} from "./Stand.sol";

/// The altar against the code of Hookit's vault as it lies on Ink (test/Vault.hex), with
/// a coin that tells the vault about every change like SIPHON does.
interface IVault {
    function addOperator(address who) external;
    function setExcluded(address coin, address who, bool yes) external;
    function configureEpoch(address coin, uint32 time) external;
    function depositClaimsFrom(address coin, address quote, uint256 amount) external;
    function syncHolder(address coin, address who) external;
    function withdrawableOf(address coin, address quote, address who) external view returns (uint256);
    function withdraw(address coin, address quote, address to) external returns (uint256);
    function excludeAccount(address who, address[] calldata coins) external;
}

contract TellingCoin {
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;
    uint256 public totalSupply;
    address private immutable VAULT;

    constructor(address vault, address to, uint256 amount) {
        (VAULT, balanceOf[to], totalSupply) = (vault, amount, amount);
    }

    function approve(address who, uint256 amount) external returns (bool) {
        allowance[msg.sender][who] = amount;
        return true;
    }

    function transfer(address to, uint256 amount) external returns (bool) {
        _move(msg.sender, to, amount);
        return true;
    }

    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        allowance[from][msg.sender] -= amount;
        _move(from, to, amount);
        return true;
    }

    function _move(address from, address to, uint256 amount) private {
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        _tell(from);
        _tell(to);
    }

    function _tell(address who) private {
        (bool ok,) = VAULT.call{gas: 250_000}(abi.encodeCall(IVault.syncHolder, (address(this), who)));
        ok;
    }
}

contract SmallManager {
    mapping(address => mapping(uint256 => uint256)) public balanceOf;
    bool private _open;

    function give(address to, address currency, uint256 amount) external {
        balanceOf[to][uint160(currency)] += amount;
    }

    function transferFrom(address from, address to, uint256 id, uint256 amount) external returns (bool) {
        balanceOf[from][id] -= amount;
        balanceOf[to][id] += amount;
        return true;
    }

    function burn(address from, uint256 id, uint256 amount) external {
        require(_open);
        balanceOf[from][id] -= amount;
    }

    function take(address currency, address to, uint256 amount) external {
        require(_open);
        StandCoin(currency).transfer(to, amount);
    }

    function unlock(bytes calldata data) external returns (bytes memory result) {
        require(!_open);
        _open = true;
        (bool ok, bytes memory got) = msg.sender.call(abi.encodeWithSignature("unlockCallback(bytes)", data));
        if (!ok) assembly { revert(add(got, 32), mload(got)) } // as the real one does, it says why
        result = abi.decode(got, (bytes));
        _open = false;
    }

    function exttload(bytes32 slot) external view returns (bytes32) {
        return slot == 0xc090fc4683624cfc3884e9d8de5eca132f2d0ec062aff75d43c0465d5ceeab23 && _open ? bytes32(uint256(1)) : bytes32(0);
    }
}

contract RealVaultTest is Test {
    address private constant VAULT = 0xa340403173Fd30b204F1AE6f649A626a09830C0c;
    address private constant MANAGER = 0x360E68faCcca8cA495c1B759Fd9EEe466db9FB32;
    address private constant HOOK = 0xE6486Ee5C2004D070443b29B5Cf4672133523FFf;
    address private constant HOOKIT = 0xf644a72Af03ACE8dD79809482e5104CF227c6A98;

    StandCoin private hkt = new StandCoin();
    TellingCoin private coin;
    Altar private altar;
    address private alice = makeAddr("alice");
    address private bob = makeAddr("bob");
    address private carol = makeAddr("carol");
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
        altar = new Altar(ICoin(address(coin)), ICoin(address(hkt)), IHolders(VAULT), ILooks(address(new StandLooks())), makeAddr("booth"), makeAddr("mat"), opens);
        vm.startPrank(MANAGER);
        coin.transfer(alice, 100e18);
        coin.transfer(bob, 100e18);
        coin.transfer(carol, 100e18);
        vm.stopPrank();
        for (uint256 i; i < 3; ++i) {
            vm.prank([alice, bob, carol][i]);
            coin.approve(address(altar), type(uint256).max);
        }
        vm.warp(opens + 4 hours); // as low as it gets
        vm.roll(60_000_000 + 5 hours);
    }

    function _pass(uint256 s) private {
        vm.warp(vm.getBlockTimestamp() + s);
        vm.roll(vm.getBlockNumber() + s);
    }

    function _trading(uint256 amount) private {
        SmallManager(MANAGER).give(HOOK, address(hkt), amount);
        vm.prank(HOOK);
        IVault(VAULT).depositClaimsFrom(address(coin), address(hkt), amount);
    }

    function _one(uint256 god) private pure returns (uint256[] memory list) {
        list = new uint256[](1);
        list[0] = god;
    }

    /// The altar earns for the SIPHON in it like any holder, and the gods get all of it.
    function test_TheRealVaultPaysTheGods() public {
        vm.prank(alice);
        uint256 before = gasleft();
        altar.call(1, type(uint256).max);
        emit log_named_uint("gas for the first call", before - gasleft());
        _pass(100);
        vm.prank(bob);
        before = gasleft();
        altar.call(1, type(uint256).max);
        emit log_named_uint("gas for a call", before - gasleft());
        uint256 inside = altar.kept();
        assertEq(coin.balanceOf(address(altar)), inside);
        _trading(300e18);
        _pass(1 hours);
        uint256 owed = IVault(VAULT).withdrawableOf(address(coin), address(hkt), address(altar));
        emit log_named_decimal_uint("HKT the vault owes the altar", owed, 18);
        assertApproxEqRel(owed, 300e18 * inside / 300e18, 0.001e18); // 300 coins are with holders, `inside` of them here
        altar.settle(0);
        assertApproxEqAbs(altar.dueTo(1) + altar.dueTo(2), owed, 10);
        before = gasleft();
        altar.pay(_one(1));
        emit log_named_uint("gas to pay one", before - gasleft());
        assertApproxEqAbs(hkt.balanceOf(alice), owed * altar.siphonOf(1) / inside, 10);
    }

    /// The vault pays a trade out over the hour after it, to whoever holds SIPHON in each second. So gods that come during that hour
    /// earn with what they bring, and take nothing from a god that was there: it gets what its SIPHON would have got anyway.
    function test_LateOnesTakeNothingFromEarlierOnes() public {
        vm.prank(alice);
        altar.call(1, type(uint256).max);
        _pass(10);
        _trading(300e18);
        _pass(10);
        vm.prank(bob);
        altar.call(50, type(uint256).max); // much more SIPHON than alice's one
        _pass(2 hours);
        altar.settle(0);
        assertApproxEqRel(altar.dueTo(1), 300e18 * altar.siphonOf(1) / 300e18, 0.001e18); // 300 coins are with holders
        uint256 late;
        for (uint256 god = 2; god <= 51; ++god) late += altar.dueTo(god);
        assertApproxEqRel(late, 300e18 * (altar.kept() - altar.siphonOf(1)) / 300e18, 0.01e18);
    }

    /// Hookit can shut the altar out, as it can any holder, and we cannot change that. Then the gods earn nothing any more, but what they had
    /// is still theirs, and everything else goes on.
    function test_IfHookitShutsTheGodsOutTheyKeepWhatTheyHad() public {
        vm.prank(alice);
        altar.call(1, type(uint256).max);
        _trading(300e18);
        _pass(2 hours);
        altar.settle(0);
        uint256 had = altar.dueTo(1);
        assertGt(had, 0);
        address[] memory coins = new address[](1);
        coins[0] = address(coin);
        vm.prank(HOOKIT);
        IVault(VAULT).excludeAccount(address(altar), coins);
        _trading(300e18);
        _pass(2 hours);
        vm.prank(bob);
        altar.call(1, type(uint256).max);
        assertEq(altar.dueTo(1), had);
        assertEq(altar.pay(_one(1)), had);
    }

    /// If Hookit's vault hangs, whatever is in here can still be paid, and gods can still be called.
    function test_AVaultThatHangsHoldsNobodyUp() public {
        vm.prank(alice);
        altar.call(1, type(uint256).max);
        _trading(300e18);
        _pass(2 hours);
        altar.settle(0);
        uint256 had = altar.dueTo(1);
        vm.etch(VAULT, hex"5b600056"); // goes round and round
        assertEq(altar.pay{gas: 4_000_000}(_one(1)), had);
        vm.prank(bob, bob);
        altar.call{gas: 4_000_000}(1, type(uint256).max);
        assertEq(altar.count(), 2);
    }

    /// Whoever calls with so little gas that the vault cannot pay does not get a god either.
    function test_NobodyCanStarveTheOthers() public {
        vm.prank(alice);
        altar.call(1, type(uint256).max);
        _trading(300e18);
        _pass(2 hours);
        uint256 snap = vm.snapshotState();
        for (uint256 gas_ = 100_000; gas_ < 1_200_000; gas_ += 20_000) {
            vm.prank(bob);
            try altar.call{gas: gas_}(1, type(uint256).max) {
                assertGt(altar.dueTo(1), 0, "a god came in before the others had got theirs");
            } catch {}
            vm.revertToState(snap);
        }
    }
}
