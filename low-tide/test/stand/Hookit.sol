// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {MockToken} from "siphons-test/mocks/Mocks.sol";
import {Community, ForwardTerms, GateTerms, HookConfig, ILaunchpads, Plugin} from "../../src/interfaces/Hookit.sol";
import {Sending} from "../../src/parts/Sending.sol";

// Hookit as far as a launchpad needs it, made after the verified code on Ink (LaunchpadsV3, LaunchpadAgentV3, FeeForwardPlugin,
// GatedBuyPlugin and QuoteAnchorKeeperV3, read on December 29, 2026): the same checks, the same shares, the same errors. The pool
// behind it is simpler: one range from the first price up. The address 0 stands for ETH everywhere.

contract StandCoin is MockToken {
    string public name;
    string public symbol;
    string public metadataURI;

    constructor(string memory name_, string memory symbol_, string memory card, uint256 supply) {
        (name, symbol, metadataURI) = (name_, symbol_, card);
        mint(msg.sender, supply);
    }
}

/// What is inside of a wrapped stock. It grows with splits and dividends.
contract StandRaw {
    uint256 public multiplier = 1e18;
}

/// A wrapped stock the way Backed makes them: anybody can have it, until its maker halts it.
contract StandStock {
    address public immutable asset = address(new StandRaw());
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;
    uint256 public totalSupply;
    bool public isPaused;
    mapping(address => bool) public isFrozen;

    function setPause(bool is_) external {
        isPaused = is_;
    }

    function freeze(address who, bool is_) external {
        isFrozen[who] = is_;
    }

    function mint(address to, uint256 amount) external {
        balanceOf[to] += amount;
        totalSupply += amount;
    }

    function approve(address who, uint256 amount) external returns (bool) {
        allowance[msg.sender][who] = amount;
        return true;
    }

    function transfer(address to, uint256 amount) external virtual returns (bool) {
        return _move(msg.sender, to, amount);
    }

    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        if (allowance[from][msg.sender] != type(uint256).max) allowance[from][msg.sender] -= amount;
        return _move(from, to, amount);
    }

    function _move(address from, address to, uint256 amount) internal returns (bool) {
        require(!isPaused, "WrappedBackedToken: token transfer while paused");
        require(!isFrozen[from] && !isFrozen[to], "frozen");
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        return true;
    }
}

contract StandPrices {
    mapping(address quote => uint256) private _usd;
    mapping(address quote => uint8) private _decimals;

    error QuoteNotAllowed(address token);

    function set(address quote, uint256 usdX18, uint8 decimals) external {
        (_usd[quote], _decimals[quote]) = (usdX18, decimals);
    }

    function launchPrice(address quote) external view returns (uint256, uint8) {
        if (_usd[quote] == 0) revert QuoteNotAllowed(quote);
        return (_usd[quote], _decimals[quote]);
    }
}

/// Holds what coins pay their creators until those ask for it.
contract StandEscrow {
    mapping(address who => mapping(address currency => uint256)) public balanceOf;
    bool public broken;

    function setBroken(bool is_) external {
        broken = is_;
    }

    function credit(address who, address currency, uint256 amount) external payable {
        if (currency == address(0)) require(msg.value == amount);
        else require(MockToken(currency).transferFrom(msg.sender, address(this), amount));
        balanceOf[who][currency] += amount;
    }

    function claim(address currency) external {
        require(!broken, "broken");
        uint256 amount = balanceOf[msg.sender][currency];
        balanceOf[msg.sender][currency] = 0;
        require(Sending.send(currency, msg.sender, amount));
    }
}

/// The plugin Fee Forward.
contract StandForward {
    struct Route {
        address quote;
        address controller;
        address[] recipients;
        uint16[] shares;
        uint256 funded;
        uint256 paid;
    }

    mapping(address token => Route) private _routes;
    bool public broken;

    error BadParams();
    error NotController();
    error NothingToPay();

    function setBroken(bool is_) external {
        broken = is_;
    }

    function onLaunch(address token, address quote, address creator, bytes calldata initData) external {
        ForwardTerms memory p = abi.decode(initData, (ForwardTerms));
        _check(p.recipients, p.shares);
        _routes[token] = Route(quote, p.controller == address(0) ? creator : p.controller, p.recipients, p.shares, 0, 0);
    }

    function fund(address token, uint256 amount) external payable {
        address quote = _routes[token].quote;
        if (quote == address(0)) require(msg.value == amount);
        else require(MockToken(quote).transferFrom(msg.sender, address(this), amount));
        _routes[token].funded += amount;
    }

    function forward(address token) external returns (uint256 amount) {
        require(!broken, "broken");
        Route storage r = _routes[token];
        amount = r.funded - r.paid;
        uint256 waits;
        for (uint256 i; i < r.recipients.length; ++i) waits += owed[token][r.recipients[i]];
        if (amount + waits == 0) revert NothingToPay();
        r.paid = r.funded;
        for (uint256 i; i < r.recipients.length; ++i) {
            address to = r.recipients[i];
            uint256 due = owed[token][to] + amount * r.shares[i] / 10_000;
            owed[token][to] = Sending.send(r.quote, to, due) ? 0 : due;
        }
    }

    /// What somebody could not be paid stays theirs, and holds nobody else up.
    mapping(address token => mapping(address to => uint256)) public owed;

    function setRecipients(address token, address[] calldata recipients, uint16[] calldata shares) external {
        Route storage r = _routes[token];
        if (r.controller == address(0) || msg.sender != r.controller) revert NotController();
        _check(recipients, shares);
        (r.recipients, r.shares) = (recipients, shares);
    }

    function route(address token) external view returns (address, address, address[] memory, uint16[] memory) {
        Route storage r = _routes[token];
        return (r.quote, r.controller, r.recipients, r.shares);
    }

    function _check(address[] memory recipients, uint16[] memory shares) private pure {
        uint256 total;
        if (recipients.length == 0 || recipients.length > 4 || shares.length != recipients.length) revert BadParams();
        for (uint256 i; i < shares.length; ++i) {
            if (recipients[i] == address(0) || shares[i] == 0) revert BadParams();
            total += shares[i];
        }
        if (total != 10_000) revert BadParams();
    }
}

/// The plugin Gated Buy: who signs the transaction is who buys.
contract StandGate {
    mapping(address token => GateTerms) private _terms;
    mapping(address token => uint256) public endsAt;
    mapping(address token => mapping(address wallet => uint256)) public spentOf;

    error BadParams();
    error PluginBlocked(uint16 reason);

    function onLaunch(address token, bytes calldata initData) external {
        GateTerms memory p = abi.decode(initData, (GateTerms));
        if (p.duration < 5 minutes || p.duration > 24 hours || p.communities.length > 3) revert BadParams();
        if (p.listId != 0 || p.communities.length == 0) revert BadParams();
        GateTerms storage s = _terms[token];
        (s.duration, s.walletCap) = (p.duration, p.walletCap);
        for (uint256 i; i < p.communities.length; ++i) {
            Community memory c = p.communities[i];
            if (c.token.code.length == 0 || c.minBalance == 0) revert BadParams();
            (bool ok,) = _balanceOf(c.token, address(this));
            if (!ok) revert BadParams();
            s.communities.push(c);
        }
        endsAt[token] = block.timestamp + p.duration;
    }

    function beforeBuy(address token, address wallet, uint256 amount) external {
        if (block.timestamp >= endsAt[token]) return;
        GateTerms storage s = _terms[token];
        bool inside;
        for (uint256 i; i < s.communities.length && !inside; ++i) {
            (bool ok, uint256 has) = _balanceOf(s.communities[i].token, wallet);
            inside = ok && has >= s.communities[i].minBalance;
        }
        if (!inside) revert PluginBlocked(1);
        spentOf[token][wallet] += amount;
        if (s.walletCap != 0 && spentOf[token][wallet] > s.walletCap) revert PluginBlocked(1);
    }

    function terms(address token) external view returns (GateTerms memory) {
        return _terms[token];
    }

    function _balanceOf(address token, address who) private view returns (bool ok, uint256 has) {
        bytes memory data;
        (ok, data) = token.staticcall{gas: 30_000}(abi.encodeWithSignature("balanceOf(address)", who));
        ok = ok && data.length >= 32;
        if (ok) has = abi.decode(data, (uint256));
    }
}

/// The factory, the hook and the pools in one.
contract StandRail {
    struct Pool {
        address creator;
        MockToken quote;
        uint256 paid; // with what the first price is made of, which is nobody's
        uint256 coins;
        uint256 gated; // 1 if a gate stands before it
        uint256 forwarded; // of the coin's own fee
        uint256 modules;
        uint256 strategy; // of the coin's own fee, buys NFTs
        address collection;
    }

    StandPrices public immutable PRICES;
    StandForward public immutable FORWARD = new StandForward();
    StandGate public immutable GATE = new StandGate();
    StandEscrow public immutable ESCROW = new StandEscrow();
    uint256 public launchFee = 0.0005 ether;
    uint256 public constant OPENING = 5_000e18; // dollars, for all coins together
    uint256 public launchCount;
    mapping(address coin => Pool) public pools;
    mapping(address coin => uint256) public volume;
    /// What goes elsewhere: to HKT holders and Hookit, to whoever holds the coin, into the pool, into the fire, into NFTs.
    mapping(address coin => uint256[5]) private _elsewhere;
    mapping(address collection => bool) public isApproved;
    mapping(address coin => mapping(address who => uint256)) private _lastBlock;

    error WrongMsgValue(uint256 expected, uint256 got);
    error InvalidHookConfig();
    error StartFdvTooLow();
    error MaxTxExceeded();
    error SandwichBlocked();
    error EthOnly();
    error CollectionNotListed(address collection);

    receive() external payable {}

    function approveCollection(address collection) external {
        isApproved[collection] = true;
    }

    constructor(StandPrices prices) {
        PRICES = prices;
    }

    function setLaunchFee(uint256 fee) external {
        launchFee = fee;
    }

    function elsewhere(address coin) external view returns (uint256[5] memory) {
        return _elsewhere[coin];
    }

    /// What a whole coin is worth when it starts, in whatever it is paired with.
    function mcapQuoteFor(address quote) public view returns (uint256) {
        (uint256 usd, uint8 decimals) = PRICES.launchPrice(quote);
        return OPENING * 10 ** decimals / usd;
    }

    function launchOpen(ILaunchpads.Launch calldata p, ILaunchpads.Open calldata o) external payable returns (uint256 id, address token, bytes32 poolId) {
        if (msg.value != launchFee) revert WrongMsgValue(launchFee, msg.value);
        MockToken quote = MockToken(p.markets[0].quote);
        id = ++launchCount;
        token = address(new StandCoin(p.name, p.symbol, p.metadataURI, p.totalSupply));
        poolId = keccak256(abi.encode(token));
        Pool storage pool = pools[token];
        (pool.creator, pool.quote, pool.coins) = (msg.sender, quote, p.totalSupply);
        // a launch can ask for a higher start than the usual one, not for a lower one
        pool.paid = mcapQuoteFor(address(quote));
        if (o.startFdvQuote != 0 && o.startFdvQuote < pool.paid) revert StartFdvTooLow();
        if (o.startFdvQuote != 0) pool.paid = o.startFdvQuote;
        HookConfig memory c = abi.decode(p.hookConfig, (HookConfig));
        if (c.version != 1 || c.vestPacked != 0) revert InvalidHookConfig();
        pool.modules = c.modules;
        for (uint256 i; i < c.plugins.length; ++i) {
            Plugin memory plugin = c.plugins[i];
            if (plugin.moduleId == 4) {
                pool.gated = 1;
                GATE.onLaunch(token, plugin.initData);
            } else if (plugin.moduleId == 37) {
                pool.forwarded = plugin.potBps;
                FORWARD.onLaunch(token, address(quote), msg.sender, plugin.initData);
            } else if (plugin.moduleId == 32) {
                if (address(quote) != address(0)) revert EthOnly();
                pool.collection = abi.decode(plugin.initData, (address));
                if (!isApproved[pool.collection]) revert CollectionNotListed(pool.collection);
                pool.strategy = plugin.potBps;
            } else {
                revert InvalidHookConfig();
            }
        }
        // the shares of the coin's own fee have to add up
        if (_field(c.modules, 146, 16) + _field(c.modules, 129, 16) + _field(c.modules, 113, 16) + pool.forwarded + pool.strategy != 10_000) {
            revert InvalidHookConfig();
        }
        if (address(quote) == address(0)) return (id, token, poolId);
        quote.approve(address(ESCROW), type(uint256).max);
        quote.approve(address(FORWARD), type(uint256).max);
    }

    function buy(address coin, uint256 paid) external payable returns (uint256 got) {
        Pool storage pool = pools[coin];
        if (pool.gated == 1) GATE.beforeBuy(coin, tx.origin, paid);
        if (address(pool.quote) == address(0)) require(msg.value == paid);
        else require(pool.quote.transferFrom(msg.sender, address(this), paid));
        uint256 net = paid - _fee(coin, pool, paid);
        got = pool.coins - _up(pool.paid * pool.coins, pool.paid + net);
        _limits(coin, pool, got);
        (pool.paid, pool.coins) = (pool.paid + net, pool.coins - got);
        StandCoin(coin).transfer(msg.sender, got);
    }

    function sell(address coin, uint256 coins) external returns (uint256 got) {
        Pool storage pool = pools[coin];
        _limits(coin, pool, coins);
        require(StandCoin(coin).transferFrom(msg.sender, address(this), coins));
        uint256 gross = pool.paid - _up(pool.paid * pool.coins, pool.coins + coins);
        (pool.paid, pool.coins) = (pool.paid - gross, pool.coins + coins);
        got = gross - _fee(coin, pool, gross);
        require(Sending.send(address(pool.quote), msg.sender, got));
    }

    function _limits(address coin, Pool storage pool, uint256 coins) private {
        if (pool.modules >> 3 & 1 == 1 && coins * 10_000 > 1e27 * _field(pool.modules, 39, 16)) revert MaxTxExceeded();
        if (pool.modules >> 2 & 1 == 1) {
            if (_lastBlock[coin][tx.origin] == block.number) revert SandwichBlocked();
            _lastBlock[coin][tx.origin] = block.number;
        }
    }

    /// Whatever cannot be divided stays in the pool.
    function _up(uint256 a, uint256 b) private pure returns (uint256) {
        return (a + b - 1) / b;
    }

    function _field(uint256 word, uint256 from, uint256 bits) private pure returns (uint256) {
        return word >> from & ((1 << bits) - 1);
    }

    /// 1% as Hookit splits it for coins of a launchpad, 70/10/20, and the coin's own fee as its modules say.
    function _fee(address coin, Pool storage pool, uint256 amount) private returns (uint256 fee) {
        volume[coin] += amount;
        uint256 base = amount / 100;
        uint256 maker = base * 7_000 / 10_000;
        uint256 own = amount * _field(pool.modules, 7, 16) / 10_000;
        uint256 forwarded = own * pool.forwarded / 10_000;
        uint256 held = own * _field(pool.modules, 146, 16) / 10_000;
        uint256 deeper = own * _field(pool.modules, 129, 16) / 10_000;
        uint256 nfts = own * pool.strategy / 10_000;
        _elsewhere[coin][0] += base - maker;
        _elsewhere[coin][1] += held;
        _elsewhere[coin][2] += deeper;
        _elsewhere[coin][3] += own - forwarded - held - deeper - nfts;
        _elsewhere[coin][4] += nfts;
        bool eth = address(pool.quote) == address(0);
        ESCROW.credit{value: eth ? maker : 0}(pool.creator, address(pool.quote), maker);
        if (forwarded != 0) FORWARD.fund{value: eth ? forwarded : 0}(coin, forwarded);
        fee = base + own;
    }
}

contract StandPads {
    uint256 public constant bond = 0.005 ether;
    uint16 public constant MAX_SHARE_BPS = 5_000;

    StandRail public immutable factory;
    uint256 public launchpadCount;
    mapping(uint256 => address) public operatorOf;
    mapping(address => address) public agentOf;
    mapping(uint256 => ILaunchpads.Rules) private _rules;
    mapping(uint256 => ILaunchpads.QuoteRule[]) private _quotes;
    mapping(uint256 => ILaunchpads.Payee[]) private _payees;

    error WrongBond();
    error NotOperator();
    error UnknownLaunchpad();
    error LaunchpadPaused();
    error InvalidWallet();
    error ShareAboveMax(uint16 shareBps);
    error InvalidRules();
    error InvalidPayees();
    error InvalidQuotes();
    error OutOfBounds(bytes32 rule);
    error Reentrant();

    bool private _entered;

    constructor(StandRail rail) {
        factory = rail;
    }

    function register(
        address operator,
        ILaunchpads.Rules calldata rules,
        ILaunchpads.QuoteRule[] calldata quotes,
        ILaunchpads.Payee[] calldata payees,
        string calldata
    ) external payable returns (uint256 id) {
        if (msg.value != bond) revert WrongBond();
        if (operator == address(0)) revert NotOperator();
        id = ++launchpadCount;
        operatorOf[id] = operator;
        _configure(id, rules, quotes, payees);
    }

    modifier onlyOperator(uint256 id) {
        if (msg.sender != operatorOf[id]) revert NotOperator();
        _;
    }

    function configure(uint256 id, ILaunchpads.Rules calldata rules, ILaunchpads.QuoteRule[] calldata quotes, ILaunchpads.Payee[] calldata payees)
        external
        onlyOperator(id)
    {
        _configure(id, rules, quotes, payees);
    }

    function setPaused(uint256 id, bool paused) external onlyOperator(id) {
        _rules[id].paused = paused;
    }

    function launch(
        uint256 id,
        ILaunchpads.Launch calldata p,
        ILaunchpads.Open calldata o,
        address wallet,
        uint16 maxShareBps,
        uint256,
        bytes calldata
    ) external payable returns (address agent, uint256 launchId, address token, bytes32 poolId) {
        if (_entered) revert Reentrant();
        _entered = true;
        ILaunchpads.Rules memory r = _rules[id];
        if (operatorOf[id] == address(0)) revert UnknownLaunchpad();
        if (r.paused) revert LaunchpadPaused();
        if (wallet == address(0)) revert InvalidWallet();
        if (r.shareBps > maxShareBps) revert ShareAboveMax(r.shareBps);
        if (p.markets.length != 1) revert OutOfBounds("markets");
        ILaunchpads.QuoteRule[] storage quotes = _quotes[id];
        if (quotes.length != 0) {
            uint256 i;
            while (i < quotes.length && quotes[i].quote != p.markets[0].quote) ++i;
            if (i == quotes.length) revert OutOfBounds("quote");
        }
        if (o.allocations.length > r.maxAllocations) revert OutOfBounds("allocations");
        if ((o.steadyTaxBps | o.lockSeconds) != 0) revert OutOfBounds("openTerms");
        Plugin[] memory plugins = abi.decode(p.hookConfig, (HookConfig)).plugins;
        for (uint256 i; i < plugins.length; ++i) {
            if (plugins[i].moduleId == 37 && abi.decode(plugins[i].initData, (ForwardTerms)).controller == address(0)) {
                revert OutOfBounds("feeForwardController");
            }
        }
        StandAgent fresh = new StandAgent(factory, p.markets[0].quote);
        fresh.initialize(msg.sender, wallet, r.shareBps, _payees[id]);
        (launchId, token, poolId) = fresh.launch{value: msg.value}(p, o);
        agent = agentOf[token] = address(fresh);
        _entered = false;
    }

    function pausedOf(uint256 id) external view returns (bool) {
        return _rules[id].paused;
    }

    function _configure(uint256 id, ILaunchpads.Rules calldata r, ILaunchpads.QuoteRule[] calldata quotes, ILaunchpads.Payee[] calldata payees)
        private
    {
        if (
            r.shareBps > MAX_SHARE_BPS || r.access > 1 || r.maxAllocations > 16 || r.maxAllocatedBps > 9_000 || r.maxLaunchTaxBps > 8_900
                || r.maxLaunchTaxMinutes > 10_080 || (r.access == 1 && r.signer == address(0))
        ) revert InvalidRules();
        if (payees.length == 0 || payees.length > 4) revert InvalidPayees();
        uint256 total;
        delete _payees[id];
        for (uint256 i; i < payees.length; ++i) {
            if (payees[i].to == address(0) || payees[i].bps == 0) revert InvalidPayees();
            total += payees[i].bps;
            _payees[id].push(payees[i]);
        }
        if (total != 10_000) revert InvalidPayees();
        if (quotes.length > 8) revert InvalidQuotes();
        delete _quotes[id];
        for (uint256 i; i < quotes.length; ++i) _quotes[id].push(quotes[i]);
        _rules[id] = r;
    }
}

contract StandAgent {
    address public immutable launchpads = msg.sender;
    StandRail public immutable factory;
    MockToken public immutable quote;
    address public controller;
    address public wallet;
    address public token;
    uint16 public shareBps;
    ILaunchpads.Payee[] private _payees;

    error NotLaunchpads();
    error NotController();
    error InvalidTarget();

    constructor(StandRail rail, address quote_) {
        (factory, quote) = (rail, MockToken(quote_));
    }

    receive() external payable {}

    function initialize(address controller_, address wallet_, uint16 shareBps_, ILaunchpads.Payee[] calldata payees_) external {
        if (msg.sender != launchpads) revert NotLaunchpads();
        (controller, wallet, shareBps) = (controller_, wallet_, shareBps_);
        for (uint256 i; i < payees_.length; ++i) _payees.push(payees_[i]);
    }

    function launch(ILaunchpads.Launch calldata p, ILaunchpads.Open calldata o) external payable returns (uint256 id, address launched, bytes32 poolId) {
        if (msg.sender != launchpads) revert NotLaunchpads();
        (id, launched, poolId) = factory.launchOpen{value: msg.value}(p, o);
        token = launched;
    }

    function collect() external {
        try factory.ESCROW().claim(address(quote)) {} catch {}
        uint256 amount = Sending.has(address(quote), address(this)) - totalParked;
        if (amount == 0) return;
        uint256 pad = amount * shareBps / 10_000;
        uint256 left = pad;
        for (uint256 j; j < _payees.length; ++j) {
            uint256 part = j + 1 == _payees.length ? left : pad * _payees[j].bps / 10_000;
            left -= part;
            if (part != 0) _sendOrPark(_payees[j].to, part);
        }
        _sendOrPark(wallet, amount - pad);
    }

    mapping(address to => mapping(address currency => uint256)) public parked;
    uint256 public totalParked;

    error NothingParked();

    /// Whoever cannot be paid does not hold the others up, and has to fetch it later.
    function _sendOrPark(address to, uint256 amount) private {
        if (Sending.send(address(quote), to, amount)) return;
        parked[to][address(quote)] += amount;
        totalParked += amount;
    }

    function withdrawParked(address currency, address to) external {
        uint256 amount = parked[msg.sender][currency];
        if (amount == 0) revert NothingParked();
        parked[msg.sender][currency] = 0;
        totalParked -= amount;
        require(Sending.send(currency, to, amount));
    }

    function setWallet(address wallet_) external {
        if (msg.sender != controller) revert NotController();
        if (wallet_ == address(0)) revert InvalidTarget();
        this.collect();
        wallet = wallet_;
    }

    function setController(address controller_) external {
        if (msg.sender != controller) revert NotController();
        if (controller_ == address(0)) revert InvalidTarget();
        controller = controller_;
    }
}
