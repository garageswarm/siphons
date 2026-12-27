// Works out the first four bytes of every call and refusal that the pages know, and the names of the events, and writes them
// into js/ink/abi.js. Without --write any difference is an error.   node tools/selectors.mjs [--write]
import fs from 'node:fs';
import { keccak } from './keccak.mjs';

const CALLS = {
  'the coin': ['metadataURI()', 'symbol()', 'totalSupply()', 'balanceOf(address)', 'allowance(address,address)', 'approve(address,uint256)'],
  'the creatures': ['name()', 'owner()', 'HKT()', 'FACTORY()', 'FEES()', 'HOLDERS()', 'ENTROPY()', 'PROVIDER()', 'CREATURES()', 'LOOKS()', 'LIST()', 'coin()', 'TILL()', 'BOOTH()', 'tokenURI(uint256)', 'held()', 'latest()', 'pots()', 'toll()', 'fee(uint256)', 'creaturesOf(address)', 'changeOf(address)', 'risingOf(address)', 'ownersOf(uint256,uint256)', 'dives(uint64)', 'royaltyInfo(uint256,uint256)', 'getTransferValidator()',
    'transferFrom(address,address,uint256)', 'setApprovalForAll(address,bool)', 'open(address)', 'dive(uint256,uint256,address)', 'reroll(uint256[],uint256)', 'restyle(uint256)', 'surface(uint256[],uint256,address,bytes)', 'claim(address)', 'giveUp(uint64)', 'setTransferValidator(address)'],
  'the looks': ['seed()', 'DRAW()', 'pieces(uint256)', 'code()', 'page(uint256)'],
  'the till': ['buy(address,bool,uint256,uint256,uint256,uint256)'],
  'Hookit’s Fee Forward': ['state(address)'],
  'Hookit’s factory, hook, payouts and prices': ['launchCount()', 'launches(uint256)', 'launchMarkets(uint256,uint256)', 'mcapQuoteFor(address)', 'launchFee()', 'launchFdvUsdX18()', 'launch((string,string,string,uint256,(address,uint16)[],int24,uint32,bytes,uint256,uint256))', 'configs(bytes32)',
    'withdrawableOf(address,address,address)', 'streamOf(address,address)', 'withdraw(address,address,address)', 'quoteUsdX18(address)', 'quotes(address)', 'isQuoteAllowed(address)'],
  'Hookit’s router': ['quoteExactIn(address,address,uint256,(address,uint256,uint8,uint160)[],address,uint256)', 'swapExactIn(address,address,uint256,uint256,(address,uint256,uint8,uint160)[],address,address,uint256)'],
  'Pyth’s random numbers': ['getFeeV2(address,uint32)', 'revealWithCallback(address,uint64,bytes32,bytes32)', '_entropyCallback(uint64,address,bytes32)'],
  'Uniswap’s reader and Multicall3': ['getSlot0(bytes32)', 'getLiquidity(bytes32)', 'aggregate3((address,bool,bytes)[])', 'aggregate3Value((address,bool,uint256,bytes)[])', 'getCurrentBlockTimestamp()', 'getBlockNumber()', 'getEthBalance(address)'],
};
const REFUSALS = {
  'Hookit': ['MaxTxExceeded()', 'SandwichBlocked()', 'PartialFill()', 'InsufficientOutput(uint256,uint256)', 'Expired()', 'ZeroAmount()', 'TransferFailed()', 'InsufficientBalance()', 'InsufficientAllowance()', 'StaleQuotePrice(address,uint64)', 'QuoteIsPaused(address)', 'LaunchesArePaused()', 'QuoteNotAllowed(address)', 'WrongMsgValue(uint256,uint256)'],
  'our own': ['NotEnough()', 'NotYours()', 'InTheWater()', 'Nobody()', 'NoOtherOne()', 'FeeTooLow(uint256)', 'WrongCoin()', 'AlreadyOpen()', 'Busy()', 'StillTime()', 'NotYourDive()', 'NotEnoughGas()', 'NotAnOption()', 'NotDealt()', 'NoCode()'],
  'Pyth': ['LastRevealedTooOld()'],
};
const EVENTS = { 'our own': ['Dived(address,uint64,uint256)', 'Restyled(address,uint64,uint256)', 'Paid(address,uint256)'], 'Hookit’s payouts': ['Paid(address,address,address,uint256)'] };

const written = (groups, bytes) => '{\n' + Object.entries(groups).map(([name, list]) => '  // ' + name + '\n  ' + list.map(one => `'${one}': '0x${keccak(one, bytes)}'`).join(', ') + ',\n').join('') + '}';
const file = new URL('../site/js/ink/abi.js', import.meta.url), before = fs.readFileSync(file, 'utf8');
const after = before.replace(/export const SELECTORS = \{[\s\S]*?\n\}/, () => 'export const SELECTORS = ' + written(CALLS)).replace(/export const REFUSALS = \{[\s\S]*?\n\}/, () => 'export const REFUSALS = ' + written(REFUSALS)).replace(/export const EVENTS = \{[\s\S]*?\n\}/, () => 'export const EVENTS = ' + written(EVENTS, 32));
if (process.argv.includes('--write')) fs.writeFileSync(file, after); else if (after !== before) throw Error('js/ink/abi.js is out of date');
// Nothing may be asked for that the table does not know.
const known = new Set(Object.values(CALLS).flat()), folder = new URL('../site/', import.meta.url);
for (const path of fs.readdirSync(folder, { recursive: true }).filter(path => path.endsWith('.js') && !path.endsWith('abi.js')))
  for (const [, , signature] of fs.readFileSync(new URL(path, folder), 'utf8').matchAll(/\b(ask|call)\([^'()]*'([^']+\))'/g)) if (!known.has(signature)) throw Error(path + ' asks for ' + signature);
console.log('selectors', known.size);
