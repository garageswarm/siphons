// A copy of live Ink to try things on. Nothing is sent: a node plays everything that happened in it again for each
// question. Its rpc answers like js/ink/rpc.js does and its wallets sign like js/ink/wallet.js does, so the site's own code
// can live in it.
import { apart, together } from '../js/ink/abi.js';
import { MULTICALL } from '../js/ink/network.js';
import { signal } from '../js/lib/signal.js';

const GAS = 16700000; // what one transaction may ask for
const PAUSE = 12; // seconds between two transactions, if nobody says otherwise
const hex = number => '0x' + number.toString(16);

export async function createCopy(rpc) {
  const block = await rpc.ask('eth_getBlockByNumber', ['latest', false]), start = { time: Number(block.timestamp), number: Number(block.number) };
  const past = [], receipts = [], logs = [];
  let clock = start.time, height = start.number;

  /** Plays the past and one more block. Resolves to what its calls did. */
  async function play(next) {
    const blocks = [...past, next].map(({ time, number, calls, overrides }) => ({ blockOverrides: { time: hex(time), number: hex(number) }, stateOverrides: overrides, calls }));
    const played = await rpc.ask('eth_simulateV1', [{ blockStateCalls: blocks, validation: false }, block.number]);
    return (played.filter(({ calls }) => calls?.length).at(-1)?.calls || []).map(({ status, returnData, logs, error, gasUsed }) => ({ worked: status === '0x1', data: returnData, logs, gas: Number(gasUsed), why: error?.data || returnData || '' }));
  }
  const calling = calls => calls.map(({ room, ...call }) => ({ gas: hex(GAS), to: null, ...call })); // to nobody: a new contract
  async function call(transaction, overrides) {
    const [{ worked, data, why }] = await play({ time: clock + 1, number: height + 1, calls: calling([transaction]), overrides });
    if (!worked) throw Object.assign(Error('refused'), { refused: true, data: why });
    return data;
  }
  /** Some transactions land together, a while after the last ones. */
  async function happen(seconds, calls, overrides = {}) {
    const next = { time: clock + seconds, number: height + 1, calls: calling(calls), overrides }, results = await play(next);
    past.push(next);
    for (const { worked, logs: more } of results) if (worked) logs.push(...more);
    clock = next.time; height = next.number;
    return results;
  }

  return {
    get time() { return clock; }, happen,
    /** What the contracts have said so far, in order. */
    get logs() { return logs; },
    /** How many transactions wallets have sent. */
    get sent() { return receipts.length; },
    later: seconds => happen(seconds, []),
    /** One transaction, signed by somebody. */
    async signs(who, transaction, overrides) { const [result] = await happen(PAUSE, [{ from: who, ...transaction }], overrides); return result; },
    /** Somebody's wallet, which signs whatever it is asked to. after(result): what happens right after that. */
    wallet(account, after = () => {}) {
      return { account, changed: signal(), async send({ gas, ...transaction }) { const [result] = await happen(PAUSE, [transaction].map(one => ({ from: account, ...one }))); const at = receipts.push(result) - 1; await after(result); return at; } };
    },
    rpc: {
      call,
      read: async calls => apart(await call({ to: MULTICALL, data: together(calls) })),
      async rehearse(transaction) { await call(transaction); return hex(GAS); },
      receipt: async at => receipts[at],
    },
  };
}
