// What has happened on Ink so far. The nodes look through a few hours with one question. For what is further back there is
// Ink's explorer, which keeps all of it in one place, but it answers only a few questions an hour.
import { EVENTS } from './abi.js';
import { CHAIN } from './network.js';

const STEP = 10000; // blocks that most nodes look through with one question
const FEW = 6, MANY = 60; // questions: up to here the nodes come first, and up to here they stand in when the explorer does not answer
const MOST = 1000; // that many come with one answer of the explorer
const PAIRS = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]]; // the explorer wants to hear of every pair that both have to fit
const hex = n => '0x' + n.toString(16);

/** Every time that a contract has told of an event with these addresses in it, between two blocks: [{ data, blockNumber }]. */
export async function eventsOf(rpc, contract, event, addresses, first, last) {
  const topics = [EVENTS[event], ...addresses.map(address => '0x' + address.slice(2).toLowerCase().padStart(64, '0'))], steps = Math.ceil((last - first + 1) / STEP);
  if (steps > FEW) try { return await fromExplorer(contract, topics, first, last); } catch (error) { if (steps > MANY) throw error; }
  return fromNodes(rpc, contract, topics, first, last);
}

async function fromNodes(rpc, contract, topics, first, last) {
  const all = [];
  for (let from = first; from <= last; from += STEP) all.push(...await rpc.ask('eth_getLogs', [{ address: contract, topics, fromBlock: hex(from), toBlock: hex(Math.min(from + STEP - 1, last)) }]));
  return all;
}

async function fromExplorer(contract, topics, first, last) {
  const all = new Map();
  for (let from = first; ;) {
    const asked = new URLSearchParams({ module: 'logs', action: 'getLogs', fromBlock: from, toBlock: last, address: contract });
    topics.forEach((topic, i) => asked.set('topic' + i, topic));
    for (const [one, two] of PAIRS) if (topics[two]) asked.set(`topic${one}_${two}_opr`, 'and');
    const { result } = await (await fetch(CHAIN.blockExplorerUrls[0] + '/api?' + asked)).json();
    if (!Array.isArray(result)) throw Error('The explorer does not say');
    for (const one of result) all.set(one.transactionHash + one.logIndex, one);
    const reached = Number(result.at(-1)?.blockNumber);
    if (result.length < MOST || reached === from) return [...all.values()];
    from = reached; // the last block may not have fitted in, so it comes again
  }
}
