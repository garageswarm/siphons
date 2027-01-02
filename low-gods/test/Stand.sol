// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Test} from "forge-std/Test.sol";
import {Altar} from "../src/Altar.sol";
import {IBonds, ICoin, IHolders, ILooks} from "../src/Interfaces.sol";
import {LowGods} from "../src/LowGods.sol";

/// SIPHON or HKT. Like SIPHON on Ink it does not go to a contract that says it is a pool for it.
contract StandCoin {
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    error Short();
    error Pool();

    function mint(address to, uint256 amount) external {
        balanceOf[to] += amount;
    }

    function approve(address who, uint256 amount) external returns (bool) {
        allowance[msg.sender][who] = amount;
        return true;
    }

    function transfer(address to, uint256 amount) external returns (bool) {
        _move(msg.sender, to, amount);
        return true;
    }

    /// Not a real signature: whoever knows the word may do it.
    function permit(address owner, address spender, uint256 value, uint256 deadline, uint8, bytes32 r, bytes32) external {
        require(r == keccak256(abi.encode(owner, "yes")) && block.timestamp <= deadline, "not signed");
        allowance[owner][spender] = value;
    }

    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        if (allowance[from][msg.sender] < amount) revert Short();
        if (allowance[from][msg.sender] != type(uint256).max) allowance[from][msg.sender] -= amount;
        _move(from, to, amount);
        return true;
    }

    function _move(address from, address to, uint256 amount) private {
        if (balanceOf[from] < amount) revert Short();
        if (to.code.length != 0) {
            (bool ok, bytes memory answer) = to.staticcall(abi.encodeWithSignature("token0()"));
            if (ok && answer.length >= 32 && abi.decode(answer, (address)) == address(this)) revert Pool();
        }
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
    }
}

/// Hookit's payouts to whoever holds a coin. It fails if there is nothing.
contract StandHolders {
    StandCoin private immutable HKT;
    mapping(address => uint256) public owed;

    constructor(StandCoin hkt) {
        HKT = hkt;
    }

    function add(address who, uint256 amount) external {
        owed[who] += amount;
        HKT.mint(address(this), amount);
    }

    function withdrawableOf(address, address, address holder) external view returns (uint256) {
        return owed[holder];
    }

    function withdraw(address, address, address to) external returns (uint256 amount) {
        amount = owed[msg.sender];
        require(amount != 0, "ZeroAmount");
        owed[msg.sender] = 0;
        HKT.transfer(to, amount);
    }
}

/// The register of wallets, as far as it is asked here.
contract StandWallets {
    function account(address implementation, bytes32 salt, uint256 chainId, address collection, uint256 id) external pure returns (address) {
        return address(uint160(uint256(keccak256(abi.encode(implementation, salt, chainId, collection, id)))));
    }
}

/// 10,000 creatures, as far as they are asked here.
contract StandCreatures {
    function speciesOf(uint256 creature) external pure returns (uint256) {
        return creature % 151;
    }
}

/// A place where gods bond with creatures, as there may be one some day. It can also break in every way one can think of.
contract StandBonds is IBonds {
    enum Way {
        FINE,
        FAILS,
        BURNS,
        NONSENSE,
        LONG,
        SHORT
    }

    LowGods private immutable GODS;
    mapping(uint256 god => uint256) private _with;
    Way public way;

    constructor(LowGods gods) {
        GODS = gods;
    }

    function bond(uint256 god, uint256 creature) external {
        _with[god] = creature;
        GODS.show(god, god);
    }

    function breakDown(Way way_) external {
        way = way_;
    }

    function bondOf(uint256 god) external view returns (uint256) {
        if (way == Way.FAILS) revert("no");
        if (way == Way.BURNS) while (true) {}
        if (way == Way.NONSENSE) return type(uint256).max;
        if (way == Way.LONG) {
            assembly {
                return(0, 100000)
            }
        }
        if (way == Way.SHORT) {
            assembly {
                return(0, 5)
            }
        }
        return _with[god];
    }
}

/// A place that draws the marks of what gods have been through, as there may be one some day. It can also break in every way one can
/// think of.
contract StandMarks {
    enum Way {
        FINE,
        FAILS,
        NONSENSE,
        EMPTY,
        SHORT,
        LIES
    }

    LowGods private immutable GODS;
    Way public way;

    constructor(LowGods gods) {
        GODS = gods;
    }

    function breakDown(Way way_) external {
        way = way_;
    }

    /// Somebody has sent a god to fight, and it shows from now on what that has done to it.
    function fight(uint256 god) external {
        GODS.mark(god, true);
        GODS.show(god, god);
    }

    function tokenURI(uint256 god) external view returns (string memory) {
        if (way == Way.FAILS) revert("no");
        if (way == Way.EMPTY) return "";
        if (way == Way.NONSENSE) {
            assembly {
                mstore(0, not(0))
                return(0, 32)
            }
        }
        if (way == Way.SHORT) {
            assembly {
                return(0, 5)
            }
        }
        if (way == Way.LIES) {
            // says that a text of a million letters follows, and hands over three
            assembly {
                mstore(0, 32)
                mstore(32, 1000000)
                mstore(64, "abc")
                return(0, 96)
            }
        }
        return string.concat("a god with a scar, number ", vm_(god));
    }

    function contractURI() external pure returns (string memory) {
        return "";
    }

    function vm_(uint256 v) private pure returns (string memory out) {
        if (v == 0) return "0";
        while (v != 0) {
            out = string.concat(string(abi.encodePacked(bytes1(uint8(48 + v % 10)))), out);
            v /= 10;
        }
    }
}

/// The hashes of the last 8,191 blocks (EIP-2935).
contract StandHistory {
    fallback(bytes calldata data) external returns (bytes memory) {
        uint256 number = abi.decode(data, (uint256));
        require(number < block.number && block.number - number <= 8191);
        return abi.encode(keccak256(abi.encode("block", number)));
    }
}

/// Draws nothing.
contract StandLooks {
    function tokenURI(uint256) external pure returns (string memory) {
        return "a god";
    }

    function contractURI() external pure returns (string memory) {
        return "gods";
    }
}

abstract contract Sea is Test {
    StandCoin internal siphon = new StandCoin();
    StandCoin internal hkt = new StandCoin();
    StandHolders internal holders = new StandHolders(hkt);
    StandCreatures internal creatures = new StandCreatures();
    Altar internal altar;
    LowGods internal gods;
    address internal mat = makeAddr("mat");
    address internal booth = makeAddr("booth");
    address internal alice = makeAddr("alice");
    address internal bob = makeAddr("bob");
    address internal carol = makeAddr("carol");
    uint256 internal opens = 1_800_000_000;

    function setUp() public virtual {
        vm.warp(opens - 1 hours);
        vm.roll(60_000_000);
        vm.etch(0x000000006551c19487814612e58FE06813775758, address(new StandWallets()).code);
        vm.etch(0x0000F90827F1C53a10cb7A02335B175320002935, address(new StandHistory()).code);
        altar = make(ILooks(address(new StandLooks())));
        gods = altar.GODS();
        for (uint256 i; i < 3; ++i) {
            address who = [alice, bob, carol][i];
            siphon.mint(who, 1_000_000e18);
            vm.prank(who);
            siphon.approve(address(altar), type(uint256).max);
        }
    }

    function make(ILooks looks) internal returns (Altar) {
        return new Altar(
            ICoin(address(siphon)),
            ICoin(address(hkt)),
            IHolders(address(holders)),
            looks,
            booth,
            mat,
            opens
        );
    }

    /// It has been open for three hours, and the price is half of what it was.
    function open() internal {
        vm.warp(opens + 3 hours);
        vm.roll(vm.getBlockNumber() + 3 hours);
    }

    /// So many seconds go by, and as many blocks.
    function pass(uint256 seconds_) internal {
        vm.warp(vm.getBlockTimestamp() + seconds_); // the compiler believes that time stands still, so it has to be asked for
        vm.roll(vm.getBlockNumber() + seconds_);
    }

    function call(address who, uint256 many) internal returns (uint256 first) {
        vm.prank(who);
        return altar.call(many, type(uint256).max);
    }

    function one(uint256 what) internal pure returns (uint256[] memory list) {
        list = new uint256[](1);
        list[0] = what;
    }

    /// Somebody sends a god what it has earned.
    function pay(uint256 god) internal returns (uint256) {
        return altar.pay(one(god));
    }
}
