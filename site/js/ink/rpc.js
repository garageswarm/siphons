// Asks Ink. Several public nodes are known, and every visitor starts with another one, so that a crowd does not end up at
// one door. When a node does not answer, takes long or is behind the others, the next one is asked.
import { apart, call, numberAt, together } from './abi.js';
import { CHAIN, MULTICALL } from './network.js';

const PATIENCE = 9000, SLOW = 2500; // ms: when a node is given up, and when the next question rather goes to another one
const LAG = 3; // blocks that a node may be behind
const LOOK_AGAIN = 900, LOOKS = 200;
const MOST_GAS = 16700000n; // no transaction may ask for more than about this much
const BLOCK = { to: MULTICALL, data: call('getBlockNumber()') };
const wait = ms => new Promise(done => setTimeout(done, ms));

export function createRpc(urls = CHAIN.rpcUrls) {
  let at = Math.floor(Math.random() * urls.length); // the node to ask first
  let newest = 0, least = 0; // the newest block seen, and the oldest one that is still of use to this visitor

  async function askOne(url, method, params) {
    const answer = await fetch(url, {
      method: 'POST', headers: { 'content-type': 'application/json' }, signal: AbortSignal.timeout(PATIENCE),
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
    });
    const { result, error } = await answer.json();
    // A contract that says no is an answer too, and so is a wallet without enough ETH. Another node would say the same.
    if (error?.data || /revert|insufficient funds/i.test(error?.message)) throw Object.assign(Error(error.message || 'refused'), { refused: true, data: error.data?.data || error.data || '' });
    if (error || result === undefined) throw Error(error?.message || 'No answer');
    return result;
  }

  /** Tries one node after the other. blockOf(answer): which block it is about, if that matters. News from before what this
      visitor has already seen are only taken when nobody has better ones. */
  async function ask(method, params = [], blockOf) {
    const first = at;
    let problem, old = null;
    for (let i = 0; i < urls.length; i++) {
      const n = (first + i) % urls.length, began = performance.now();
      try {
        const result = await askOne(urls[n], method, params), block = blockOf?.(result);
        if (block < Math.max(newest - LAG, least)) { if (!old || block > old.block) old = { block, result }; continue; }
        newest = Math.max(newest, block || 0);
        at = performance.now() - began > SLOW ? n + 1 : n;
        return result;
      } catch (error) { if (error.refused) throw error; problem = error; }
    }
    if (old) return old.result;
    throw problem;
  }

  // Whatever is asked in the same breath travels in one parcel.
  let parcel = null;
  /** Many questions at once: [{ to, data }]. The answers come in order, null for one that failed. */
  async function read(calls) {
    parcel ||= { calls: [BLOCK], answers: Promise.resolve().then(send) };
    const { answers } = parcel, from = parcel.calls.push(...calls) - calls.length;
    return (await answers).slice(from, from + calls.length);
  }
  async function send() {
    const { calls } = parcel;
    parcel = null;
    return apart(await ask('eth_call', [{ to: MULTICALL, data: together(calls) }, 'latest'], answer => Number(numberAt(apart(answer)[0]))));
  }

  return {
    ask, read,
    /** One question: a call that is run without being sent. Throws { refused, data } when the contract says no. overrides:
        what to pretend about some contracts for that moment. */
    call: (transaction, overrides) => ask('eth_call', [transaction, 'latest', ...overrides ? [overrides] : []]),
    /** Runs a transaction without sending it. Resolves to the gas to allow for it, throws { refused, data } when it
        would fail. room: gas on top, for work that can fall due before it lands. Gas that is not used costs nothing. */
    async rehearse(transaction, room = 60000) {
      const [, gas] = await Promise.all([ask('eth_call', [transaction, 'latest']), ask('eth_estimateGas', [transaction]).catch(error => error)]);
      if (gas instanceof Error) throw gas;
      if (BigInt(gas) > MOST_GAS) throw Error('This is more than one transaction can do');
      const allowed = BigInt(gas) * 5n / 4n + BigInt(room);
      return '0x' + (allowed < MOST_GAS ? allowed : MOST_GAS).toString(16);
    },
    /** Waits for a sent transaction: its receipt with { worked }, or null when Ink takes too long. */
    async receipt(hash) {
      for (let i = 0; i < LOOKS; i++) {
        const receipt = await ask('eth_getTransactionReceipt', [hash]).catch(() => null);
        if (receipt) { least = Math.max(least, Number(receipt.blockNumber)); return { ...receipt, worked: receipt.status === '0x1' }; }
        await wait(LOOK_AGAIN);
      }
      return null;
    },
  };
}
