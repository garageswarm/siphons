// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

// The parts of Hookit on Ink that the launchpad talks to, and nothing more.

/// Anyone can run a launchpad on Hookit: register it once, say what a launch on it may do and who gets its share.
interface ILaunchpads {
    struct Rules {
        uint16 shareBps; // of what a coin pays its creator, 5,000 at most
        uint8 access;
        bool paused;
        uint8 maxAllocations;
        uint16 maxAllocatedBps;
        uint16 maxLaunchTaxBps;
        uint16 maxLaunchTaxMinutes;
        uint32 minVestCliff;
        uint32 minVestDuration;
        address allocationReceiver;
        address signer;
    }

    struct QuoteRule {
        address quote;
        uint256 minStartFdv;
        uint256 maxStartFdv;
        uint256 maxDevBuy;
    }

    struct Payee {
        address to;
        uint16 bps; // of the launchpad's share, 10,000 in all
    }

    struct Market {
        address quote;
        uint16 bps;
    }

    struct Launch {
        string name;
        string symbol;
        string metadataURI;
        uint256 totalSupply;
        Market[] markets;
        int24 tickSpacing;
        uint32 hookId;
        bytes hookConfig; // HookConfig, encoded
        uint256 devBuyQuoteIn;
        uint256 minDevBuyTokensOut;
    }

    struct Allocation {
        address to;
        uint256 amount;
        bytes data;
    }

    struct Open {
        uint256 startFdvQuote;
        uint256 quoteSeed;
        uint256 minQuoteSeed;
        uint256 launchTaxBuy;
        uint256 launchTaxSell;
        uint256 steadyTaxBps;
        uint256 lockSeconds;
        Allocation[] allocations;
    }

    function register(
        address operator,
        Rules calldata rules,
        QuoteRule[] calldata quotes,
        Payee[] calldata payees,
        string calldata metadataURI
    ) external payable returns (uint256 launchpadId);
    /// For later launches only. Whoever has launched keeps the terms of that day.
    function configure(uint256 launchpadId, Rules calldata rules, QuoteRule[] calldata quotes, Payee[] calldata payees) external;
    function setPaused(uint256 launchpadId, bool paused) external;
    /// The fee for a launch has to be sent along, to the last wei.
    function launch(
        uint256 launchpadId,
        Launch calldata p,
        Open calldata o,
        address wallet,
        uint16 maxShareBps,
        uint256 deadline,
        bytes calldata signature
    ) external payable returns (address agent, uint256 launchId, address token, bytes32 poolId);
}

/// Where all coins of launchpads are made.
interface IRail {
    function launchFee() external view returns (uint256);
    /// What a whole coin is worth when it starts, in whatever it is paired with. Fails like a launch if there is no fresh price.
    function mcapQuoteFor(address quote) external view returns (uint256);
}

/// A little contract that every coin of a launchpad has. It is the coin's creator and shares out what the coin pays it.
interface IAgent {
    /// Sends everybody their part. Anyone can ask for that.
    function collect() external;
    /// Whoever could not be paid gets it from the agent later. Only they can ask for that.
    function withdrawParked(address currency, address to) external;
}

/// Sends a fixed part of a coin's trading fees to the addresses chosen at launch. Anyone can ask it to.
interface IFeeForward {
    function forward(address coin) external returns (uint256);
}

/// Buys and sells. The address 0 stands for ETH.
interface IRouter {
    struct Hop {
        address factory;
        uint256 launch;
        uint8 market;
        uint160 limit;
    }

    function swapExactIn(
        address from,
        address to,
        uint256 amount,
        uint256 atLeast,
        Hop[] calldata hops,
        address receiver,
        address referrer,
        uint256 deadline
    ) external payable returns (uint256);
}

/// What Hookit's hook does with the trades of a coin, fixed when it is launched.
struct HookConfig {
    uint16 version;
    uint256 modules;
    uint256 vestPacked;
    Plugin[] plugins;
}

struct Plugin {
    uint32 moduleId;
    uint16 potBps; // of the coin's own fee
    bytes initData;
}

/// The settings of the plugin Fee Forward. Whoever is the controller could send the fees elsewhere later on.
struct ForwardTerms {
    address[] recipients;
    uint16[] shares;
    address controller;
}

/// The settings of the plugin Gated Buy: for a while after the launch only some can buy.
struct GateTerms {
    uint32 duration;
    uint64 listId;
    uint128 walletCap; // what each of them can spend, 0 for as much as they like
    Community[] communities; // three at most
}

/// Whoever has that many of something is let in.
struct Community {
    address token;
    uint128 minBalance;
}
