// Turns calls into the bytes a contract reads, and its answers back into numbers and text. Only what these pages need.

/** The first four bytes of every call, from the function’s signature. tools/selectors.mjs writes both tables. */
export const SELECTORS = {
  // the coin
  'metadataURI()': '0x03ee438c', 'symbol()': '0x95d89b41', 'totalSupply()': '0x18160ddd', 'balanceOf(address)': '0x70a08231', 'allowance(address,address)': '0xdd62ed3e', 'approve(address,uint256)': '0x095ea7b3',
  // the creatures
  'name()': '0x06fdde03', 'owner()': '0x8da5cb5b', 'HKT()': '0x43f48789', 'FACTORY()': '0x2dd31000', 'FEES()': '0x8b7b23ee', 'HOLDERS()': '0x4ef5e645', 'ENTROPY()': '0x692be93b', 'PROVIDER()': '0x00d34411', 'CREATURES()': '0xe7fb3eb4', 'LOOKS()': '0xe822574c', 'LIST()': '0xc8294cc1', 'coin()': '0x11df9995', 'TILL()': '0x9eb3284a', 'BOOTH()': '0xc44bfaa0', 'tokenURI(uint256)': '0xc87b56dd', 'held()': '0xa285aed7', 'latest()': '0x52bfe789', 'pots()': '0xa654cfab', 'toll()': '0x285aaa20', 'fee(uint256)': '0x39b37ab0', 'creaturesOf(address)': '0x87c781e5', 'changeOf(address)': '0xd450a8f9', 'risingOf(address)': '0x27e2a757', 'ownersOf(uint256,uint256)': '0xfbdc8dc0', 'dives(uint64)': '0xb5bb9b94', 'royaltyInfo(uint256,uint256)': '0x2a55205a', 'getTransferValidator()': '0x098144d4', 'transferFrom(address,address,uint256)': '0x23b872dd', 'setApprovalForAll(address,bool)': '0xa22cb465', 'open(address)': '0xb95460f8', 'dive(uint256,uint256,address)': '0x08eeaebe', 'reroll(uint256[],uint256)': '0xb1de28bd', 'restyle(uint256)': '0x592f49a1', 'surface(uint256[],uint256,address,bytes)': '0xdb84af53', 'claim(address)': '0x1e83409a', 'giveUp(uint64)': '0x2d7c7add', 'setTransferValidator(address)': '0xa9fc664e',
  // the looks
  'seed()': '0x7d94792a', 'DRAW()': '0x619d36ef', 'pieces(uint256)': '0x8f64be30', 'code()': '0x24c12bf6', 'page(uint256)': '0xb94bac33',
  // the till
  'buy(address,bool,uint256,uint256,uint256,uint256)': '0xe920a432',
  // Hookit’s Fee Forward
  'state(address)': '0x31e658a5',
  // Hookit’s factory, hook, payouts and prices
  'launchCount()': '0x27cca59f', 'launches(uint256)': '0x7b443a76', 'launchMarkets(uint256,uint256)': '0x1b199ead', 'mcapQuoteFor(address)': '0xc4198e06', 'launchFee()': '0xcf3cf573', 'launchFdvUsdX18()': '0xcda9d024', 'launch((string,string,string,uint256,(address,uint16)[],int24,uint32,bytes,uint256,uint256))': '0x599f8f26', 'configs(bytes32)': '0xce8f6078', 'withdrawableOf(address,address,address)': '0x3a6e44ad', 'streamOf(address,address)': '0x4ff13a61', 'withdraw(address,address,address)': '0xff7885e8', 'quoteUsdX18(address)': '0x90aef160', 'quotes(address)': '0x5311312f', 'isQuoteAllowed(address)': '0xf715ee10',
  // Hookit’s router
  'quoteExactIn(address,address,uint256,(address,uint256,uint8,uint160)[],address,uint256)': '0xc282f895', 'swapExactIn(address,address,uint256,uint256,(address,uint256,uint8,uint160)[],address,address,uint256)': '0xe2c537fd',
  // Pyth’s random numbers
  'getFeeV2(address,uint32)': '0x7ab2ac36', 'revealWithCallback(address,uint64,bytes32,bytes32)': '0x3d30bc0e', '_entropyCallback(uint64,address,bytes32)': '0x52a5f1f8',
  // Uniswap’s reader and Multicall3
  'getSlot0(bytes32)': '0xc815641c', 'getLiquidity(bytes32)': '0xfa6793d5', 'aggregate3((address,bool,bytes)[])': '0x82ad56cb', 'aggregate3Value((address,bool,uint256,bytes)[])': '0x174dea71', 'getCurrentBlockTimestamp()': '0x0f28c97d', 'getBlockNumber()': '0x42cbb15c', 'getEthBalance(address)': '0x4d2301cc',
};

/** Why a contract refuses, by the first four bytes of its answer. */
export const REFUSALS = {
  // Hookit
  'MaxTxExceeded()': '0x4db0008c', 'SandwichBlocked()': '0xaf3ae003', 'PartialFill()': '0xd964f528', 'InsufficientOutput(uint256,uint256)': '0x2c19b8b8', 'Expired()': '0x203d82d8', 'ZeroAmount()': '0x1f2a2005', 'TransferFailed()': '0x90b8ec18', 'InsufficientBalance()': '0xf4d678b8', 'InsufficientAllowance()': '0x13be252b', 'StaleQuotePrice(address,uint64)': '0x1dc424d8', 'QuoteIsPaused(address)': '0x469f7355', 'LaunchesArePaused()': '0x3a1455a0', 'QuoteNotAllowed(address)': '0x49018d50', 'WrongMsgValue(uint256,uint256)': '0xdfd87a73',
  // our own
  'NotEnough()': '0xd0b32bf4', 'NotYours()': '0x4a636d30', 'InTheWater()': '0x0379942e', 'Nobody()': '0x5ea96889', 'NoOtherOne()': '0xd19618e5', 'FeeTooLow(uint256)': '0x53e5def3', 'WrongCoin()': '0x728e4137', 'AlreadyOpen()': '0x965f8d94', 'Busy()': '0x3ef33375', 'StillTime()': '0xf676fae5', 'NotYourDive()': '0xc5e6e16a', 'NotEnoughGas()': '0xdd629f86', 'NotAnOption()': '0xc0061763', 'NotDealt()': '0xba5bdd4e', 'NoCode()': '0xf046a714',
  // Pyth
  'LastRevealedTooOld()': '0xb28d9c76',
};

/** What a transaction can tell of itself. */
export const EVENTS = {
  // our own
  'Dived(address,uint64,uint256)': '0x29c86e3d21994ca20a0afd07042947b5878f7741724c3f0c5828939d3186efc8', 'Restyled(address,uint64,uint256)': '0xfb26efde1158f88ebe2badfa64451f1f3db211a4acfbeafb42653f62b50c8719', 'Paid(address,uint256)': '0x737c69225d647e5994eab1a6c301bf6d9232beb2759ae1e27a8966b4732bc489',
  // Hookit’s payouts
  'Paid(address,address,address,uint256)': '0xc88f1e4cad1514f16b46aeaa6ef6fa1a891a616cc15abcf169d384ee028f19ff',
};

const word = value => BigInt(value).toString(16).padStart(64, '0');
const padded = hex => hex.padEnd(Math.ceil(hex.length / 64) * 64, '0');
const toHex = octets => '0x' + [...octets].map(octet => octet.toString(16).padStart(2, '0')).join('');

// Arguments that have a length of their own. Everything else is one number or address.
export const bytes = hex => ({ tail: word((hex.length - 2) / 2) + padded(hex.slice(2)) });
export const text = string => bytes(toHex(new TextEncoder().encode(string)));
/** A few values that belong together, at least one of them with a length of its own. */
export const tuple = (...values) => ({ tail: encode(values) });
/** Rows that hold only numbers and addresses. */
export const table = rows => ({ tail: word(rows.length) + rows.flat().map(word).join('') });
/** Rows that hold something with a length of its own. */
export function tuples(rows) {
  const each = rows.map(encode);
  let offsets = '', at = each.length * 32;
  for (const one of each) { offsets += word(at); at += one.length / 2; }
  return { tail: word(each.length) + offsets + each.join('') };
}

function encode(parts) {
  let head = '', tail = '';
  for (const value of parts) {
    if (value?.tail === undefined) { head += word(value); continue; }
    head += word(parts.length * 32 + tail.length / 2);
    tail += value.tail;
  }
  return head + tail;
}

/** call('ownerOf(uint256)', 5) */
export const call = (signature, ...values) => SELECTORS[signature] + encode(values);
/** Values on their own, without a call around them. */
export const values = (...all) => '0x' + encode(all);

/** Many calls as one: [{ to, data }]. A call that fails does not stop the others. */
export const together = calls => call('aggregate3((address,bool,bytes)[])', tuples(calls.map(({ to, data }) => [to, 1, bytes(data)])));

// ---- answers. Every one is hex; a part starts at a byte.

const hexAt = (hex, byte, length) => hex.slice(2 + byte * 2, 2 + (byte + length) * 2);
/** The number in the nth 32 bytes. */
export const numberAt = (hex, n = 0) => BigInt('0x' + (hexAt(hex, n * 32, 32) || '0'));
/** The same as an amount of coins, which have 18 digits after the point. */
export const amountAt = (hex, n = 0) => Number(numberAt(hex, n) / 10n ** 9n) / 1e9;
export const wordAt = (hex, n = 0) => '0x' + hexAt(hex, n * 32, 32);
export const addressAt = (hex, n = 0) => '0x' + hexAt(hex, n * 32 + 12, 20);
/** A list of numbers that the nth 32 bytes point to. */
export function numbersAt(hex, n = 0) {
  const start = Number(numberAt(hex, n)) / 32, count = Number(numberAt(hex, start));
  return Array.from({ length: count }, (_, i) => numberAt(hex, start + 1 + i));
}
export function textAt(hex, n = 0) {
  const start = Number(numberAt(hex, n)), length = Number(numberAt(hex, start / 32));
  const octets = hexAt(hex, start + 32, length).match(/../g) || [];
  return new TextDecoder().decode(new Uint8Array(octets.map(octet => parseInt(octet, 16))));
}

/** The answers to together(), in order. Null where a call failed. */
export function apart(hex) {
  const count = Number(numberAt(hex, 1));
  return Array.from({ length: count }, (_, i) => {
    const at = 64 + Number(numberAt(hex, 2 + i)), worked = BigInt('0x' + hexAt(hex, at, 32)) === 1n;
    const from = at + Number(BigInt('0x' + hexAt(hex, at + 32, 32))), length = Number(BigInt('0x' + hexAt(hex, from, 32)));
    return worked ? '0x' + hexAt(hex, from + 32, length) : null;
  });
}

/** The name of a refusal, or ''. Uniswap wraps what a hook says, so it can sit anywhere in the answer. */
export function refusal(hex = '') {
  const [signature = ''] = Object.entries(REFUSALS).find(([, selector]) => hex.includes(selector.slice(2))) || [];
  return signature.split('(')[0];
}
