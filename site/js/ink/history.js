// What has happened on Ink so far. A node only looks back a few hours at a time, so this comes from Ink's explorer, which keeps
// all of it in one place.
import { EVENTS } from './abi.js';
import { CHAIN } from './network.js';

const MOST = 1000; // that many come with one answer
const PAIRS = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]]; // the explorer wants to hear of every pair that both have to fit

/** Every time that a contract has told of an event with these addresses in it: [{ data }]. */
export async function eventsOf(contract, event, addresses) {
  const topics = [EVENTS[event], ...addresses.map(address => '0x' + address.slice(2).toLowerCase().padStart(64, '0'))], all = new Map();
  for (let from = 0; ;) {
    const asked = new URLSearchParams({ module: 'logs', action: 'getLogs', fromBlock: from, toBlock: 'latest', address: contract });
    topics.forEach((topic, i) => asked.set('topic' + i, topic));
    for (const [one, two] of PAIRS) if (topics[two]) asked.set(`topic${one}_${two}_opr`, 'and');
    const { result } = await (await fetch(CHAIN.blockExplorerUrls[0] + '/api?' + asked)).json();
    if (!Array.isArray(result)) throw Error('The explorer does not say');
    for (const one of result) all.set(one.transactionHash + one.logIndex, one);
    const last = Number(result.at(-1)?.blockNumber);
    if (result.length < MOST || last === from) return [...all.values()];
    from = last; // the last block may not have fitted in, so it comes again
  }
}
