// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Hop, IFactory} from "../../src/interfaces/Hookit.sol";

// Small stand ins for what is already on Ink. They keep exact books and refuse what the real ones refuse.

contract MockToken {
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;
    uint256 public totalSupply;

    error Short();

    function mint(address to, uint256 amount) public {
        balanceOf[to] += amount;
        totalSupply += amount;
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
        if (allowance[from][msg.sender] < amount) revert Short();
        if (allowance[from][msg.sender] != type(uint256).max) allowance[from][msg.sender] -= amount;
        _move(from, to, amount);
        return true;
    }

    function burn(uint256 amount) external {
        if (balanceOf[msg.sender] < amount) revert Short();
        balanceOf[msg.sender] -= amount;
        totalSupply -= amount;
    }

    function _move(address from, address to, uint256 amount) private {
        if (balanceOf[from] < amount) revert Short();
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
    }
}

contract MockWETH is MockToken {
    receive() external payable {
        mint(msg.sender, msg.value);
    }

    function withdraw(uint256 amount) external {
        balanceOf[msg.sender] -= amount;
        totalSupply -= amount;
        (bool ok,) = msg.sender.call{value: amount}("");
        require(ok);
    }
}

contract MockFactory {
    mapping(address => uint256) public tokenLaunchId;
    IFactory.Launch[] private _all;

    constructor() {
        _all.push();
    }

    function list(address coin, address maker) external returns (uint256 id) {
        IFactory.Launch memory launch;
        (launch.coin, launch.maker, launch.at) = (coin, maker, uint64(block.timestamp));
        id = _all.length;
        _all.push(launch);
        tokenLaunchId[coin] = id;
    }

    function launches(uint256 id) external view returns (IFactory.Launch memory) {
        return _all[id];
    }
}

/// Fee Forward: holds the pots' part of the fees until somebody asks it to send them on.
contract MockFees {
    MockToken public immutable HKT;
    address public quote;
    address public controller = address(0xdEaD);
    address[] private _to;
    bool public broken;
    uint256 public pending;

    constructor(MockToken hkt) {
        HKT = hkt;
        quote = address(hkt);
    }

    function point(address quote_, address[] memory to) external {
        (quote, _to) = (quote_, to);
    }

    function control(address who) external {
        controller = who;
    }

    function setBroken(bool is_) external {
        broken = is_;
    }

    function add(uint256 amount) external {
        pending += amount;
        HKT.mint(address(this), amount);
    }

    function forward(address) external returns (uint256 amount) {
        require(!broken && pending != 0);
        amount = pending;
        pending = 0;
        HKT.transfer(_to[0], amount);
    }

    function state(address)
        external
        view
        returns (address, address, address, uint256, uint256, uint256, uint256, address[] memory, uint16[] memory, uint256[] memory)
    {
        return (address(0), controller, quote, 0, 0, 0, 0, _to, new uint16[](_to.length), new uint256[](_to.length));
    }
}

/// Hookit's vault for everybody who holds coins.
contract MockHolders {
    MockToken public immutable HKT;
    mapping(address => uint256) public owed;

    constructor(MockToken hkt) {
        HKT = hkt;
    }

    function add(address who, uint256 amount) external {
        owed[who] += amount;
        HKT.mint(address(this), amount);
    }

    function withdraw(address, address, address to) external returns (uint256 amount) {
        amount = owed[msg.sender];
        require(amount != 0, "ZeroAmount");
        owed[msg.sender] = 0;
        HKT.transfer(to, amount);
    }
}

/// Pyth: keeps every request until somebody reveals its number, and calls back with exactly the gas that was asked for.
contract MockEntropy {
    struct Request {
        address who;
        uint32 gas;
        uint8 status; // 1: waiting, 2: the callback failed, 3: done
    }

    uint64 public last;
    mapping(uint64 => Request) public requests;
    uint256 public used; // gas by the last callback

    function getFeeV2(address, uint32 gas) public pure returns (uint128) {
        return gas <= 500_000 ? 15e12 : 15e12 + uint128(gas - 500_000) * 10e6;
    }

    function requestV2(address, uint32 gas) external payable returns (uint64) {
        require(msg.value >= getFeeV2(address(0), gas), "InsufficientFee");
        requests[++last] = Request(msg.sender, gas, 1);
        return last;
    }

    /// Pyth says 3 when the answer did not get through, and forgets a request that is done.
    function getRequestV2(address provider, uint64 draw) external view returns (address, uint64, uint32, bytes32, uint64, address, bool, uint8, uint16) {
        Request memory r = requests[draw];
        if (r.status == 0 || r.status == 3) return (address(0), 0, 0, 0, 0, address(0), false, 0, 0);
        return (provider, draw, 1, keccak256("commitment"), 1, r.who, false, r.status == 2 ? 3 : 1, uint16(r.gas / 10_000));
    }

    function reveal(uint64 draw, bytes32 number) external returns (bool ok) {
        Request storage r = requests[draw];
        require(r.status == 1 || r.status == 2, "InvalidRevealCall");
        bytes memory call = abi.encodeWithSignature("_entropyCallback(uint64,address,bytes32)", draw, address(this), number);
        uint256 before = gasleft();
        (ok,) = r.status == 1 ? r.who.call{gas: r.gas}(call) : r.who.call(call);
        used = before - gasleft();
        r.status = ok ? 3 : 2;
    }

    receive() external payable {}
}

/// A pool of coins and HKT with a fee, and a fixed price between HKT and ETH. It checks the way it is told to go.
contract MockRouter {
    MockToken public immutable HKT;
    address public immutable FACTORY;
    MockToken public coin;
    uint256 public launch;
    uint256 public constant RATE = 500_000; // HKT for one ETH
    uint256 public sold; // ETH that was turned into HKT and nothing else

    error Expired();
    error TooLittle();
    error WrongWay();

    constructor(MockToken hkt, address factory) {
        (HKT, FACTORY) = (hkt, factory);
    }

    receive() external payable {}

    function list(MockToken coin_, uint256 launch_) external {
        (coin, launch) = (coin_, launch_);
    }

    /// One coin costs this much HKT. It does not move, which keeps the sums in the tests simple.
    uint256 public constant PRICE = 100e18;

    function swapExactIn(
        address from,
        address to,
        uint256 amount,
        uint256 atLeast,
        Hop[] calldata hops,
        address receiver,
        address,
        uint256 deadline
    ) external payable returns (uint256 out) {
        if (block.timestamp > deadline) revert Expired();
        require(msg.value == (from == address(0) ? amount : 0), "value");
        if (from == address(0) && to == address(HKT)) {
            if (hops.length != 1 || !_isBridge(hops[0])) revert WrongWay();
            sold += amount;
            out = amount * RATE;
            HKT.mint(receiver, out);
        } else if (to == address(coin)) {
            bool ether_ = from == address(0);
            if (hops.length != (ether_ ? 2 : 1) || (ether_ && !_isBridge(hops[0])) || !_isOwn(hops[hops.length - 1])) revert WrongWay();
            if (!ether_) HKT.transferFrom(msg.sender, address(this), amount);
            out = (ether_ ? amount * RATE : amount) * 97 / 100 * 1e18 / PRICE;
            coin.transfer(receiver, out);
        } else {
            require(from == address(coin), "from");
            bool ether_ = to == address(0);
            if (hops.length != (ether_ ? 2 : 1) || (ether_ && !_isBridge(hops[1])) || !_isOwn(hops[0])) revert WrongWay();
            coin.transferFrom(msg.sender, address(this), amount);
            out = amount * PRICE / 1e18 * 97 / 100;
            if (ether_) {
                out /= RATE;
                (bool ok,) = receiver.call{value: out}("");
                require(ok);
            } else {
                HKT.mint(receiver, out);
            }
        }
        if (out < atLeast) revert TooLittle();
    }

    function _isBridge(Hop calldata hop) private pure returns (bool) {
        return hop.factory == address(0) && hop.launch == 1 && hop.market == 0 && hop.limit == 0;
    }

    function _isOwn(Hop calldata hop) private view returns (bool) {
        return hop.factory == FACTORY && hop.launch == launch && hop.market == 0 && hop.limit == 0;
    }
}

/// Stands where OpenSea's register is: lets only sales through that it was told about.
contract MockValidator {
    uint256 public allowed;

    error Unauthorized();

    function allow(uint256 id) external {
        allowed = id;
    }

    function validateTransfer(address, address, address, uint256 id) external view {
        if (id != allowed) revert Unauthorized();
    }
}
