// Takes one transaction from a click to its end: tried out first, signed in the wallet, then waited for.
import { refusal } from './abi.js';
import { transactionUrl } from './network.js';
import { declined } from './wallet.js';

const REASONS = {
  MaxTxExceeded: 'That is more than one trade may carry. Take fewer at once.',
  SandwichBlocked: 'One trade per wallet and second. Try again now.',
  InsufficientOutput: 'The price moved while you were deciding. Try again.',
  PartialFill: 'The price moved while you were deciding. Try again.',
  Expired: 'That took too long. Try again.',
  TransferFailed: 'This wallet does not hold enough.', InsufficientBalance: 'This wallet does not hold enough.',
  InsufficientAllowance: 'The trade is not allowed yet. Try again.',
  NotEnough: 'There are not enough coins here for that.', FeeTooLow: 'Pyth has just changed what a draw costs. Try again.',
  NotYours: 'That one is not in this wallet any more.', InTheWater: 'That one is back in the water already.', NoOtherOne: 'All the others of its kind are held right now.',
  ZeroAmount: 'There is nothing to collect.',
  LastRevealedTooOld: 'Everybody is diving at once, and Pyth has to catch up. Try again in a few seconds.',
};
const NOTHING = 'Nothing happened. ', EXPLORER = 'See it on the explorer';
const NEXT_BLOCK = 1100, PATIENCE = 3; // ms, and how often to wait for one
const CAUGHT_UP = 5000; // ms after one has landed until every wallet knows of it

let landed = -Infinity; // when the last one did
const wait = ms => new Promise(done => setTimeout(done, ms));

const reason = error => refusal([error?.data?.data, error?.data].find(part => typeof part === 'string'));

/** A wallet that would not send it knows best why, so it gets to say that itself. */
const byWallet = ({ code, message }) => code === -32002 || /already pending/i.test(message) ? 'Your wallet has a question open already. Open it, answer that one, and press the button again.'
  : 'Your wallet did not send it' + (message ? '. It says: ' + message.replace(/\s+/g, ' ').trim().slice(0, 140).replace(/\.$/, '') : '') + '. Open it, make sure that it is on Ink, and press the button again.';

/** What went wrong, in a sentence. */
export function explain(error) {
  if (declined(error)) return NOTHING + 'You said no in your wallet.';
  const why = reason(error);
  if (REASONS[why]) return NOTHING + REASONS[why];
  if (/insufficient funds|out ?of ?funds|gas required exceeds/i.test(error?.message)) return NOTHING + 'There is not enough ETH on Ink in this wallet.';
  if (error?.byWallet) return NOTHING + byWallet(error);
  if (error?.refused) return NOTHING + 'Ink says no to this one' + (why ? ' (' + why + ').' : '.');
  return NOTHING + 'No answer from Ink right now. Try again in a moment.';
}

/** Resolves to the gas it takes. A wallet can trade once per block, so right after a trade the next one waits a moment. */
async function gasOf(rpc, transaction, room) {
  for (let i = 0; ; i++) {
    try { return await rpc.rehearse(transaction, room); } catch (error) { if (i === PATIENCE || reason(error) !== 'SandwichBlocked') throw error; }
    await wait(NEXT_BLOCK);
  }
}

/** Resolves to the first of these transactions that would work, with the gas it takes. */
async function firstThatWorks(rpc, from, transactions) {
  let problem;
  for (const { room, ...transaction } of transactions) {
    try { return { ...transaction, gas: await gasOf(rpc, { from, ...transaction }, room) }; } catch (error) { problem = error; }
  }
  throw problem;
}

/** transaction: { to, data, value, room }, or several ways of doing the same, the best one first. say(sentence, { link:
    { href, label }, open }) reports every step, open while there is more to come. late: what to say when it was fine while
    it was tried out, and not any more when it landed. Resolves to the receipt, or to null when it did not happen.

    Some wallets try it out as well, on nodes of their own that are a few seconds behind. If it builds on the one before, they
    would say that it fails, so it only gets to them once they have caught up. */
export async function carryOut({ rpc, wallet }, transaction, say, late = 'Somebody probably came first. Try again.') {
  let hash;
  try {
    say('Trying it out first, without sending anything.', { open: true });
    const ready = await firstThatWorks(rpc, wallet.account, [transaction].flat());
    const early = landed + CAUGHT_UP - performance.now();
    if (early > 0) { say('That one is through. Your wallet asks once more in a few seconds.', { open: true }); await wait(early); }
    say('Your wallet has it now. Sign it there.', { open: true });
    hash = await wallet.send(ready);
  } catch (error) { say(explain(error)); return null; }
  const link = { href: transactionUrl(hash), label: EXPLORER };
  say('On its way.', { link, open: true });
  const receipt = await rpc.receipt(hash);
  if (receipt?.worked) { landed = performance.now(); return receipt; }
  say(receipt ? 'It did not go through, so nothing changed. ' + late : 'Ink is taking its time. The explorer shows what became of it.', { link });
  return null;
}
