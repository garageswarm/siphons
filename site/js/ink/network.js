// Ink, and what is already there.

export const CHAIN = {
  chainId: '0xdef1', // 57073
  chainName: 'Ink',
  nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  rpcUrls: ['https://rpc-gel.inkonchain.com', 'https://rpc-qnd.inkonchain.com', 'https://ink-rpc.publicnode.com', 'https://ink.drpc.org', 'https://57073.rpc.thirdweb.com', 'https://rpc-ten.inkonchain.com', 'https://ink.gateway.tenderly.co'],
  blockExplorerUrls: ['https://explorer.inkonchain.com'],
};

export const NOBODY = '0x' + '0'.repeat(40);

/** Answers many questions in one call. The same address on every chain that has it. */
export const MULTICALL = '0xcA11bde05977b3631167028862bE2a173976CA11';
/** Uniswap's reader for its own pools: price and depth. */
export const STATE_VIEW = '0x76Fd297e2D437cd7f76d50F01AfE6160f86e9990';
/** Puts up a contract at an address that follows from its code. The same address on every chain that has it. */
export const DEPLOYER = '0x4e59b44847b379578588920cA78FbF26c0B4956C';
/** The only place where the contract with everybody's looks can lie. It goes up through DEPLOYER without any salt, so the
    address follows from the code that deals and draws, and nobody can ask Pyth for a second number to the same code.
    tools/drawing.mjs works it out and writes it here. */
export const LOOKS_AT = '0xc2873918496fd3b53be42538e2a91d809ba4075a';
export const WETH = '0x4200000000000000000000000000000000000006';

/** What Siphons trade against, and what holders are paid in. */
export const HKT = '0xcf010BA185Fd6ee6027b141e2C32614D673f8258';

/** Hookit's contracts for coins that trade in one pool only, so that nobody can open a second one without the fee. The hook
    has no owner: what it does with a coin is fixed on the day it launches. */
export const HOOKIT = {
  factory: '0xa770FDc230ac498563279D00d0519Ece7b04f109', // launches them and remembers who did
  countIn: '0x' + '6'.padStart(64, '0'), // where the factory keeps the number of its launches, which goes into the address of the next coin
  hook: '0xE6486Ee5C2004D070443b29B5Cf4672133523FFf', // takes the fee of every trade and splits it
  vault: '0xa340403173Fd30b204F1AE6f649A626a09830C0c', // pays the holders
  router: '0x163e77A0Ac77dC88c918527038feac6E8AEB80E8', // buys and sells
  prices: '0x052c01adf0ac3d34De0b903CC63585a839eCa000', // what a coin's starting value is worked out with
  drops: '0xf4574ef795A758E74B1e3815F2E5158945BFCd7F', // pays everybody who holds HKT, some of them in every trade
};

/** Hookit's Fee Forward. It sends a fixed part of every trade to the address chosen at launch: the creatures' contract. */
export const FEE_FORWARD = '0xf192e89e5aB791DA047c72007c76bB56D4766EeF';

/** OpenSea's register of the sales that pay the fee, the same on every chain. */
export const OPENSEA = { register: '0xA000027A9B2802E1ddf7000061001e5c005A0000' };

/** Pyth draws the random number of every dive: the contract, who draws, and where the numbers are published. */
export const PYTH = { contract: '0xD458261E832415CFd3BAE5E416FdF3230ce6F134', drawer: '0x52DeaA1c84233F7bb8C8A45baeDE41091c616506', numbers: 'https://fortuna.dourolabs.app/v1/chains/kraken-ink/revelations/' };

/** Where everybody can read the contracts and the code that deals and draws, and gets the tool that checks both. */
export const CODE = 'https://github.com/garageswarm/siphons';
export const BRIDGE_HELP = 'https://support.kraken.com/articles/bridge-coins-on-ink';
export const transactionUrl = hash => CHAIN.blockExplorerUrls[0] + '/tx/' + hash;
export const addressUrl = address => CHAIN.blockExplorerUrls[0] + '/address/' + address;
/** One creature on OpenSea, and all of them. */
export const itemUrl = (creatures, number) => 'https://opensea.io/item/ink/' + creatures + '/' + number;
export const collectionUrl = creatures => 'https://opensea.io/assets/ink/' + creatures;
/** The coin on Hookit's own page. */
export const coinUrl = token => 'https://www.hookit.fun/token/' + token.toLowerCase();
