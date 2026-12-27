// How much HKT a wallet has earned so far: what has been sent, and what still waits. What has been sent is added up only once.
// This browser keeps the sum and the block that it goes up to, so that the next visit only looks for what is new.
import { recall, remember } from '../lib/memory.js';

const AGAIN = 60000; // ms until Ink is asked again when it has not answered
const KEPT = 'siphons.earned', WALLETS = 30; // that many are kept
const SETTLED = 60; // blocks after which every node knows what was in one

/** coin and siphons: see js/ink. told(): now it is known what the visitor has earned. */
export function createEarned({ coin, siphons, told }) {
  let whose = '', sent = null, asked = 0;
  const kept = () => { const all = recall(KEPT, null); return all?.of === siphons.address ? all.wallets : {}; };
  function keep(who, known) {
    const { [who]: _, ...others } = kept();
    remember(KEPT, { of: siphons.address, wallets: Object.fromEntries([...Object.entries(others).slice(1 - WALLETS), [who, known]]) });
  }

  /** Resolves to the HKT that has been sent to a wallet so far. */
  async function sentTo(wallet) {
    const who = wallet.toLowerCase(), { sum, block } = kept()[who] || { sum: 0, block: 0 }, age = coin.now() - coin.launchedAt;
    if (age < 0) throw Error('Ink has not been asked for the time yet');
    const { newest, paid } = await siphons.paid(who, block + 1, age);
    const settled = Math.max(newest - SETTLED, block), upTo = last => paid.reduce((all, one) => one.block <= last ? all + one.amount : all, sum);
    keep(who, { sum: upTo(settled), block: settled });
    return upTo(newest);
  }

  return {
    sentTo,
    /** The wallet of the visitor. It is asked for once. */
    async follow(who) {
      if (who !== whose) [whose, sent, asked] = [who, null, 0];
      if (!who || sent !== null || asked && performance.now() - asked < AGAIN) return;
      asked = performance.now();
      const sum = await sentTo(who).catch(() => null);
      if (who === whose && sum !== null) { sent = sum; told(); }
    },
    /** With what still waits, or null while nobody knows. */
    total: waiting => sent === null ? null : sent + waiting,
    /** For what the visitor has just collected. */
    add(amount) { if (sent !== null) sent += amount; },
  };
}
