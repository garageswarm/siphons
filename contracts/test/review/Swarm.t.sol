// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Test} from "forge-std/Test.sol";
import {Till} from "../../src/Till.sol";
import {Hop, ICoin, IFactory, IHKT, IRouter} from "../../src/interfaces/Hookit.sol";
import {Bits} from "../../src/parts/Bits.sol";
import {Collection} from "../../src/parts/Collection.sol";
import {Water} from "../../src/parts/Water.sol";
import {World} from "../World.sol";
import {MockToken} from "../mocks/Mocks.sol";

/// What the IdentityMD swarm found on 26 December 2026 (job 5830c6aa-6004-43c0-8580-9a1f87f5ef4e), and what became of it.
/// audits/2026-12-26-imd.md has the report as it was delivered.

/// The water on its own.
contract SwarmSea is Water {
    function take(uint256 number) external returns (uint256) { return _takeOut(number); }
    function takeOneOf(uint256 number, uint256 first, uint256 last) external returns (uint256) { return _takeOneOf(number, first, last); }
    function hold(uint256 id) external { require(_takeOneOf(0, id, id) == id); }
    function put(uint256 id) external { _putBack(id); }
}

/// Finding 1. Whoever knew the number could throw back any other creature of the species, or any creature at all while the
/// water was nearly empty, and another one came up. Now whatever comes back can only come up itself.
contract SteeringTest is Test {
    /// The swarm's own test. It failed with 79 != 146.
    function test_throwingBackAnyOneOfTheSpeciesPicksTheRestyle() public {
        uint256 number = uint256(keccak256("pyth's public number"));
        SwarmSea a = new SwarmSea();
        SwarmSea b = new SwarmSea();
        for (uint256 i; i < 2; ++i) {
            SwarmSea s = i == 0 ? a : b;
            s.hold(5);
            s.hold(6);
        }
        b.put(6); // alice throws her spare 6 back before she delivers the answer herself
        uint256 kept = a.takeOneOf(number, 1, 173);
        uint256 steered = b.takeOneOf(number, 1, 173);
        assertTrue(steered != 6, "she does not just get 6 back");
        assertEq(steered, kept, "the same number brings up another creature");
    }

    /// The same for any number of spares and any species, over one word and over two.
    function test_whatComesBackOnlyBringsUpItselfInARestyle() public {
        SwarmSea sea = new SwarmSea();
        (uint256 first, uint256 last) = (174, 344);
        for (uint256 id = first; id <= last; ++id) if (id % 4 != 0) sea.hold(id);
        uint256 itself;
        for (uint256 round; round < 400; ++round) {
            uint256 number = uint256(keccak256(abi.encode("restyle", round)));
            uint256 kept = sea.takeOneOf(number, first, last);
            sea.put(kept);
            uint256[] memory spares = _spares(sea, number, first, last, 1 + round % 9);
            uint256 came = sea.takeOneOf(number, first, last);
            if (_isOneOf(came, spares)) ++itself;
            else assertEq(came, kept, "nobody else comes up");
            sea.put(came);
            _holdAgain(sea, spares);
        }
        assertGt(itself, 20, "some of them do come up themselves");
    }

    /// And for dives, also with so few left in the water that pointing at random does not find them.
    function test_whatComesBackOnlyBringsUpItselfInADive() public {
        SwarmSea sea = new SwarmSea();
        for (uint256 id = 1; id <= 10_000; ++id) if (id % 251 != 0) sea.hold(id); // 39 are left
        assertEq(sea.totalSupply(), 10_000 - 39);
        uint256 itself;
        for (uint256 round; round < 400; ++round) {
            uint256 number = uint256(keccak256(abi.encode("dive", round)));
            uint256 kept = sea.take(number);
            assertEq(kept % 251, 0);
            sea.put(kept);
            uint256[] memory spares = _spares(sea, number, 1, 10_000, 1 + round % 9);
            uint256 came = sea.take(number);
            if (_isOneOf(came, spares)) ++itself;
            else assertEq(came, kept, "nobody else comes up");
            sea.put(came);
            _holdAgain(sea, spares);
        }
        assertGt(itself, 10, "some of them do come up themselves");
    }

    /// Everybody left is as likely as everybody else, whether a number points at them or ranks them.
    function test_theLastOnesAreEquallyLikely() public {
        SwarmSea sea = new SwarmSea();
        for (uint256 id = 1; id <= 10_000; ++id) if (id % 1000 != 0) sea.hold(id); // 10 are left, among them the last one there is
        uint256[11] memory hits;
        for (uint256 i; i < 20_000; ++i) {
            uint256 id = sea.take(uint256(keccak256(abi.encode("last", i))));
            ++hits[id / 1000];
            sea.put(id);
        }
        uint256 sum;
        for (uint256 i = 1; i <= 10; ++i) sum += hits[i] > 2000 ? (hits[i] - 2000) ** 2 : (2000 - hits[i]) ** 2;
        emit log_named_uint("chi^2/E over 10", sum / 2000);
        assertLt(sum / 2000, 28, "close to uniform"); // 28 is exceeded once in a thousand times with 9 degrees of freedom
    }

    function _spares(SwarmSea sea, uint256 number, uint256 first, uint256 last, uint256 many) private returns (uint256[] memory spares) {
        spares = new uint256[](many);
        for (uint256 i; i < many; ++i) {
            uint256 id = first + uint256(keccak256(abi.encode(number, "spare", i))) % (last - first + 1);
            while (sea.inTheWater(id)) id = id == last ? first : id + 1;
            sea.put(spares[i] = id);
        }
    }

    function _holdAgain(SwarmSea sea, uint256[] memory spares) private {
        for (uint256 i; i < spares.length; ++i) sea.hold(spares[i]);
    }

    function _isOneOf(uint256 id, uint256[] memory all) private pure returns (bool) {
        for (uint256 i; i < all.length; ++i) if (all[i] == id) return true;
        return false;
    }
}

/// Settles like HookitRouterV3 on Ink (0x163e77A0Ac77dC88c918527038feac6E8AEB80E8): the output goes to the receiver, and
/// whatever a swap did not use goes back to, or stays with, whoever called it. One coin costs 100 HKT.
contract Refunding {
    MockToken public immutable HKT;
    MockToken public immutable COIN;
    uint256 public constant PRICE = 100;

    constructor(MockToken hkt, MockToken coin) {
        (HKT, COIN) = (hkt, coin);
    }

    function swapExactIn(address from, address, uint256 amount, uint256 atLeast, Hop[] calldata, address receiver, address, uint256)
        external
        payable
        returns (uint256 out)
    {
        if (from == address(HKT)) {
            HKT.transferFrom(msg.sender, address(this), amount); // HKT is paid in full first
            uint256 there = COIN.balanceOf(address(this));
            out = amount / PRICE > there ? there : amount / PRICE; // the swap stops when the pool has no more
            COIN.transfer(receiver, out);
            HKT.transfer(msg.sender, amount - out * PRICE); // refundTo = msg.sender
        } else {
            uint256 there = HKT.balanceOf(address(this));
            uint256 used = amount * PRICE > there ? there / PRICE : amount;
            COIN.transferFrom(msg.sender, address(this), used); // only what the swap owes is pulled
            out = used * PRICE;
            HKT.transfer(receiver, out);
        }
        require(out >= atLeast, "InsufficientOutput");
    }
}

/// Stands where Siphons stands: puts up the till, keeps the change, and hands coins to the till for a sale.
contract Shore {
    Till public immutable TILL;
    MockToken private immutable _coin;
    mapping(address => uint256) public changeOf;

    constructor(MockToken hkt, MockToken coin_, Refunding router) {
        _coin = coin_;
        TILL = new Till(IHKT(address(hkt)), IRouter(address(router)), IFactory(address(0)));
    }

    function coin() external view returns (ICoin) { return ICoin(address(_coin)); }
    function launchId() external pure returns (uint256) { return 1; }
    function fee(uint256) external pure returns (uint256) { return 0; }
    function open(ICoin) external {}

    function dive(uint256 coins, uint256, address diver) external payable {
        _coin.transferFrom(msg.sender, address(this), coins);
        changeOf[diver] += coins;
    }

    /// What `surface(back, coins, TILL, wish)` does with the coins.
    function surface(uint256 coins, bytes calldata wish) external {
        changeOf[msg.sender] -= coins;
        _coin.transfer(address(TILL), coins);
        TILL.onCoins(msg.sender, coins, wish);
    }
}

/// Finding 2. A trade that used only a part of what it was given left the rest in the till for good. Now it goes on to whoever
/// trades. Both tests are the swarm's own.
contract TillKeepsNothingTest is Test {
    MockToken hkt = new MockToken();
    MockToken coin = new MockToken();
    Refunding router = new Refunding(hkt, coin);
    Shore sea = new Shore(hkt, coin, router);
    Till till;
    address alice = makeAddr("alice");

    function setUp() public {
        till = sea.TILL();
    }

    /// Three coins are left in the pool. Alice sends 1,000 HKT and asks for at least three coins.
    function test_buyingLeavesNothingInTheTill() public {
        coin.mint(address(router), 3e18);
        hkt.mint(alice, 1000e18);
        vm.startPrank(alice);
        hkt.approve(address(till), 1000e18);
        uint256 got = till.buy(ICoin(address(coin)), true, 1000e18, 3e18, 10, block.timestamp);
        vm.stopPrank();
        assertEq(got, 3e18);
        assertEq(sea.changeOf(alice), 3e18);
        assertEq(hkt.balanceOf(address(till)), 0, "the till keeps nothing");
        assertEq(hkt.balanceOf(alice), 700e18, "the 700 HKT that bought nothing are hers");
    }

    /// The pool can pay for three coins. Alice sells ten.
    function test_sellingLeavesNothingInTheTill() public {
        hkt.mint(address(router), 300e18);
        coin.mint(alice, 10e18);
        vm.startPrank(alice);
        coin.approve(address(sea), 10e18);
        sea.dive(10e18, 0, alice);
        sea.surface(10e18, abi.encode(true, uint256(0), block.timestamp));
        vm.stopPrank();
        assertEq(hkt.balanceOf(alice), 300e18);
        assertEq(coin.balanceOf(address(till)), 0, "the till keeps nothing");
        assertEq(coin.balanceOf(alice) + sea.changeOf(alice), 7e18, "the seven coins that were not sold are hers");
    }
}

/// Takes all gas that it is given.
contract Glutton {
    fallback() external payable {
        assembly { invalid() }
    }
}

/// Works for a while before it does what somebody else's code says.
contract Busy {
    address private immutable CODE;
    uint256 private immutable WORK;

    constructor(address code, uint256 work) {
        CODE = code;
        WORK = work;
    }

    fallback() external payable {
        uint256 end = gasleft() - WORK;
        while (gasleft() > end) {}
        (bool worked, bytes memory answer) = CODE.delegatecall(msg.data);
        assembly {
            switch worked
            case 0 { revert(add(answer, 32), mload(answer)) }
            default { return(add(answer, 32), mload(answer)) }
        }
    }
}

contract SwarmTest is World {
    function setUp() public override {
        super.setUp();
        start();
    }

    /// Finding 4. A router that eats all of its gas made a payout need 4.6 million gas, and with every limit a wallet sets it
    /// took 63 of 64 parts of it. Now there is an end to what it can take.
    function test_aGreedyRouterCannotEatAPayout() public {
        diver(alice, 3);
        fees.add(1000e18);
        siphons.claim(bob);
        later(1 days);
        vm.deal(address(booth), 1);
        vm.etch(address(router), type(Glutton).runtimeCode);
        uint256 state = vm.snapshotState();
        uint256 before = gasleft();
        uint256 paid = siphons.claim{gas: 20_000_000}(alice);
        uint256 used = before - gasleft();
        emit log_named_uint("gas for a payout with a greedy router", used);
        assertGt(paid, 0);
        assertLt(used, 3_900_000, "the booth takes its 3.5 million at most");
        vm.revertToState(state);
        assertEq(siphons.claim{gas: 3_900_000}(alice), paid, "and with little more than that it is enough");
    }

    /// The other side of the same limit. Every few hours HKT pays its holders in the middle of a trade, and on the copy of
    /// live Ink such a trade took 1,464,809 gas instead of 464,660. The booth has to be able to buy then as well.
    function test_theBoothStillBuysWhileHktPaysItsHolders() public {
        diver(alice, 3);
        siphons.claim(alice);
        later(1 days);
        vm.deal(address(booth), 0.01 ether);
        address copy = makeAddr("the router's own code");
        vm.etch(copy, address(router).code);
        vm.etch(address(router), address(new Busy(copy, 2_500_000)).code);
        siphons.claim{gas: 5_000_000}(alice);
        assertEq(address(booth).balance, 0, "its ETH has become HKT for the pots");
    }

    /// Finding 7. There is no picture of somebody who does not exist.
    function test_noLinksToNobody() public {
        assertEq(siphons.tokenURI(1), "ar://folder/1");
        assertEq(siphons.tokenURI(10_000), "ar://folder/10000");
        vm.expectRevert(Collection.Nobody.selector);
        siphons.tokenURI(0);
        vm.expectRevert(Collection.Nobody.selector);
        siphons.tokenURI(10_001);
    }
}
