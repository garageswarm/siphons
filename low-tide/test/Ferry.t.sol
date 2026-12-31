// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {MockToken} from "siphons-test/mocks/Mocks.sol";
import {Ferry, Leg} from "../src/Ferry.sol";
import {IRouter} from "../src/interfaces/Hookit.sol";
import {IMoney} from "../src/interfaces/Money.sol";
import {Idea} from "../src/parts/Idea.sol";
import {Sea} from "./Sea.sol";

/// Hookit's router: any pair at a fixed price, over four pools at most, and nothing for nothing.
contract StandRouter {
    mapping(address token => uint256) public usd; // of the smallest unit, times 1e18

    error TooManyHops();

    function price(address token, uint256 worth) external {
        usd[token] = worth;
    }

    function swapExactIn(address from, address to, uint256 amount, uint256 atLeast, IRouter.Hop[] calldata hops, address receiver, address, uint256 deadline)
        external
        payable
        returns (uint256 out)
    {
        if (hops.length == 0 || hops.length > 4) revert TooManyHops();
        require(block.timestamp <= deadline);
        if (from == address(0)) require(msg.value == amount);
        else MockToken(from).transferFrom(msg.sender, address(this), amount);
        out = amount * usd[from] / usd[to] * 99 / 100;
        require(out >= atLeast);
        MockToken(to).mint(receiver, out);
    }
}

contract FerryTest is Sea {
    StandRouter internal market = new StandRouter();
    MockToken internal usdg = new MockToken();
    Ferry internal ferry;
    address internal made;

    function setUp() public override {
        super.setUp();
        market.price(address(stockA), 155e18);
        market.price(address(usdg), 1e18);
        market.price(address(hkt), 0.009e18);
        market.price(address(weth), 1_541e18);
        market.price(address(0), 1_541e18);
        ferry = new Ferry(body, IMoney(address(hkt)), IRouter(address(market)));
        made = up(alice, idea(9, address(stockA)));
        opened();
        trade(made, 100e18);
        body.gather(list(9));
    }

    /// Somebody without a cent presses the button, all three parties are paid, and a little is left for them.
    function test_WhoeverPressesTheButtonGetsTheRest() public {
        (uint128 amount,,) = body.lots(9);
        uint256 worth = uint256(amount) * 155 * 99 / 100 * 1000 / 9 * 99 / 100;
        vm.expectRevert();
        ferry.carry(9, _way(), 0);
        while (body.priceOf(9) > worth) later(10);
        vm.prank(bob);
        uint256 left = ferry.carry(9, _way(), 0);
        assertEq(hkt.balanceOf(bob), left);
        assertLt(left, worth / 300, "whoever waits for more loses it to somebody else");
        (uint256 fed,) = brought(9);
        assertGt(fed, worth * 99 / 100 * 6 / 11);
        assertEq(stockA.balanceOf(address(ferry)), 0);
        assertEq(hkt.balanceOf(address(ferry)), 0);
        assertEq(stockA.balanceOf(bob), 0, "and has never had a stock");
    }

    function test_ItDoesNotGoForLessThanAskedFor() public {
        later(20 hours);
        vm.expectRevert();
        ferry.carry(9, _way(), 1e24);
        vm.expectRevert();
        ferry.onGoods(9, address(stockA), 1, 1, "");
    }

    /// The tap wants WETH, and has a ferry of its own.
    function test_TheTapHasOneToo() public {
        Ferry other = new Ferry(tap, IMoney(address(weth)), IRouter(address(market)));
        tap.putUp(address(stockA));
        uint256 what = uint160(address(stockA));
        (uint128 amount,,) = tap.lots(what);
        assertApproxEqRel(amount, 0.3e18, 2e14);
        Leg[] memory way = new Leg[](1);
        way[0] = Leg(address(weth), new IRouter.Hop[](3));
        uint256 worth = uint256(amount) * 155 / 1_541 * 99 / 100;
        while (tap.priceOf(what) > worth) later(10);
        vm.prank(bob);
        uint256 left = other.carry(what, way, 0);
        assertEq(weth.balanceOf(bob), left);
        assertEq(terminals.pot(), worth - left);
        assertGt(terminals.pot(), worth * 99 / 100);
    }

    /// Coins that are paired with ETH earn ETH, and that is sold for HKT like everything else.
    function test_ItCarriesEthAsWell() public {
        Idea memory it = idea(10, address(0));
        address eth = up(alice, it);
        opened();
        trade(eth, 100 ether);
        body.gather(list(10));
        Leg[] memory way = new Leg[](1);
        way[0] = Leg(address(hkt), new IRouter.Hop[](1));
        uint256 worth = uint256(1.1 ether) * 1_541 * 1000 / 9 * 99 / 100;
        while (body.priceOf(10) > worth) later(10);
        vm.prank(bob);
        uint256 left = ferry.carry(10, way, 0);
        assertEq(hkt.balanceOf(bob), left);
        assertLt(left, worth / 300);
        assertEq(address(ferry).balance, 0);
    }

    /// From a stock to HKT it is six pools at Hookit, and one trade can go over four at most.
    function _way() private view returns (Leg[] memory way) {
        way = new Leg[](2);
        way[0] = Leg(address(usdg), new IRouter.Hop[](2));
        way[1] = Leg(address(hkt), new IRouter.Hop[](4));
    }
}
