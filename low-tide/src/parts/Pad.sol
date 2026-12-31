// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Community, ForwardTerms, GateTerms, HookConfig, ILaunchpads, IRail, Plugin} from "../interfaces/Hookit.sol";
import {Everybody} from "../Everybody.sol";
import {Rounds} from "../Rounds.sol";
import {IRecipe} from "../interfaces/Recipe.sol";
import {Bits} from "../recipes/Bits.sol";
import {Idea} from "./Idea.sol";
import {Stocks} from "./Stocks.sol";

/// @title Pad
/// @notice Our own number among Hookit's launchpads. It is shut all the time and opens for the length of one launch, so nothing can
/// ever come out of it that has not come through here, and what is said here goes for every coin, for good:
///
/// a billion coins, all of them in the pool, which nobody can empty. Everybody can buy from the first second, and nobody before that.
/// A coin starts at five times what Hookit starts one at, so that a few thousand dollars do not buy half of it. For the first ten
/// minutes each wallet can spend a twenty fifth of that and no more, which is less than 4% of all coins. After that nothing is limited,
/// only that nobody can trade twice in one block.
/// A trade costs 3%. 1.1% is for us (see Shares), and 0.3% is Hookit's and goes to HKT holders and Hookit. If the coin is paired
/// with a stock, 0.3% goes to Quotrons, as much as a trade in Quotrons' own pools of stocks costs (see Tap). What happens to all the
/// rest is a matter of the round that the coin is from (see Rounds).
abstract contract Pad {
    uint256 public constant SUPPLY = 1e27;
    /// @notice A coin starts at so many times what Hookit would start it at.
    uint256 public constant HIGHER = 5;
    /// @notice For so long there is a limit to what one wallet can spend on it.
    uint32 public constant CALM = 10 minutes;
    /// @notice One part of so many of what a coin starts at is that limit.
    uint256 public constant PART = 25;

    int24 private constant SPACING = 60;
    /// @dev Hookit's word for that: a fee of 2% on top of Hookit's 1%, one trade a block. See tools/modules.mjs.
    uint256 private constant BASE = 0x6404;
    uint32 private constant GATE = 4;
    uint32 private constant FORWARD_FEES = 37;
    /// @dev Of the fee of 2%, in hundredths of a percent: 0.4% of a trade are ours, and 0.3% are for Quotrons if it is a stock. The other
    /// 0.7% that are ours come from Hookit's own fee, as the part of whoever launches a coin.
    uint16 private constant OURS = 2_000;
    uint16 private constant QUOTRONS = 1_500;
    /// @dev The most that a launchpad can take of what a coin pays its creator. The other half is ours as well.
    uint16 private constant SHARE = 5_000;
    /// @dev Who controls where the fees go: nobody can.
    address private constant NOBODY = address(0xdEaD);

    ILaunchpads public immutable PADS;
    IRail public immutable RAIL;
    /// @notice Our number among Hookit's launchpads.
    uint256 public immutable PAD;
    /// @notice What there can be a coin for.
    Rounds public immutable ROUNDS;
    /// @notice Where the part of Quotrons goes.
    address public immutable TAP;
    /// @dev Hookit's limit for each wallet comes with a door in front of it. Ours lets in everybody.
    address private immutable _DOOR = address(new Everybody());

    error NotUpToTheRecipe();

    /// @param card What Hookit shows of it.
    constructor(ILaunchpads pads, IRail rail, Rounds rounds, address tap, string memory card) payable {
        (PADS, RAIL, ROUNDS, TAP) = (pads, rail, rounds, tap);
        PAD = pads.register{value: msg.value}(address(this), _rules(true), _anyPair(), _all(address(this)), card);
    }

    /// @dev What Hookit does not need of the ETH for a launch comes back this way.
    receive() external payable {}

    /// @param pocket Gets everything that is ours of the coin's fees, for good.
    /// @param pair What it trades against.
    /// @return coin What has come up.
    /// @return agent Whoever shares out what the coin pays its creator.
    function _launch(Idea calldata idea, address pair, address pocket)
        internal
        returns (address coin, address agent)
    {
        PADS.configure(PAD, _rules(false), _anyPair(), _all(pocket));
        ILaunchpads.Launch memory p;
        (p.name, p.symbol, p.metadataURI) = (idea.name, idea.symbol, idea.card);
        (p.totalSupply, p.tickSpacing) = (SUPPLY, SPACING);
        ILaunchpads.Open memory open;
        open.startFdvQuote = HIGHER * RAIL.mcapQuoteFor(pair);
        p.hookConfig = _terms(idea, pair, pocket, open.startFdvQuote / PART);
        p.markets = new ILaunchpads.Market[](1);
        p.markets[0] = ILaunchpads.Market(pair, 10_000);
        (agent,, coin,) = PADS.launch{value: RAIL.launchFee()}(PAD, p, open, pocket, SHARE, 0, "");
        PADS.setPaused(PAD, true);
    }

    /// @dev Our own part and that of Quotrons come first and are the same whatever the recipe says. Hookit refuses a coin whose
    /// parts do not add up, and any plugin that is not on its own list.
    /// @param most What one wallet can spend at first, in whatever the coin is paired with.
    function _terms(Idea calldata idea, address pair, address pocket, uint256 most) internal view returns (bytes memory) {
        uint16 forwarded = Stocks.isStock(pair) ? OURS + QUOTRONS : OURS;
        (uint256 modules, Plugin[] memory own) = _recipeFor(idea).own(idea.subject, 10_000 - forwarded);
        if (modules & ~Bits.ALL != 0) revert NotUpToTheRecipe();
        Plugin[] memory plugins = new Plugin[](2 + own.length);
        plugins[0] = Plugin(GATE, 0, abi.encode(_gate(most)));
        plugins[1] = Plugin(FORWARD_FEES, forwarded, abi.encode(_forward(pocket, forwarded)));
        for (uint256 i; i < own.length; ++i) {
            if (own[i].moduleId == GATE || own[i].moduleId == FORWARD_FEES) revert NotUpToTheRecipe();
            plugins[2 + i] = own[i];
        }
        return abi.encode(HookConfig(1, BASE | modules, 0, plugins));
    }

    /// @dev Fails if what the idea is for is not on the list of its round.
    function _recipeFor(Idea calldata idea) internal view returns (IRecipe) {
        return ROUNDS.recipeFor(idea.round, idea.subject);
    }

    function _gate(uint256 most) private view returns (GateTerms memory terms) {
        (terms.duration, terms.communities) = (CALM, new Community[](1));
        terms.walletCap = uint128(most);
        terms.communities[0] = Community(_DOOR, 1);
    }

    function _forward(address pocket, uint16 forwarded) private view returns (ForwardTerms memory terms) {
        uint256 many = forwarded == OURS ? 1 : 2;
        (terms.recipients, terms.shares, terms.controller) = (new address[](many), new uint16[](many), NOBODY);
        (terms.recipients[0], terms.shares[0]) = (pocket, 10_000);
        if (many == 1) return terms;
        // rounded up, so that Quotrons never gets less than it should
        (terms.recipients[1], terms.shares[1]) = (TAP, uint16((uint256(QUOTRONS) * 10_000 + forwarded - 1) / forwarded));
        terms.shares[0] -= terms.shares[1];
    }

    function _rules(bool paused) private pure returns (ILaunchpads.Rules memory rules) {
        (rules.shareBps, rules.paused) = (SHARE, paused);
        // Hookit's limits, which bind nobody here: a launch only ever comes from here.
        (rules.maxLaunchTaxBps, rules.maxLaunchTaxMinutes) = (8_900, 10_080);
    }

    function _anyPair() private pure returns (ILaunchpads.QuoteRule[] memory) {
        return new ILaunchpads.QuoteRule[](0);
    }

    function _all(address to) private pure returns (ILaunchpads.Payee[] memory one) {
        one = new ILaunchpads.Payee[](1);
        one[0] = ILaunchpads.Payee(to, 10_000);
    }
}
