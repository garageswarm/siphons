// The visitor's wallet: connecting, and asking it to sign. The key never leaves the wallet.
import { signal } from '../lib/signal.js';
import { recall, remember } from '../lib/memory.js';
import { CHAIN } from './network.js';
import { arrived, present } from './wallets.js';

const KEPT = 'siphons.wallet'; // which wallet was used last, so that the next visit starts connected

/** Ink, the way a wallet wants to hear of it. Most of them only take the first node, so half of a crowd gets the other one of
    the two that are Ink's own. */
function introduced() {
  const [one, two, ...more] = CHAIN.rpcUrls;
  return { ...CHAIN, rpcUrls: Math.random() < .5 ? [one, two, ...more] : [two, one, ...more] };
}

/** The visitor changed their mind. Not an error worth showing. */
export const declined = error => error?.code === 4001 || error?.code === 'ACTION_REJECTED';

/** Who is connected by what a wallet says, or ''. By the rules that is a list, but some send the bare address. */
const firstOf = accounts => [accounts].flat().find(one => /^0x[0-9a-f]{40}$/i.test(one))?.toLowerCase() || '';
/** Some write the number of a network in capitals, or as a plain number. */
const isInk = id => Number(id) === Number(CHAIN.chainId);

export function createWallet() {
  const changed = signal();
  let provider = null, account = '';

  function settle(accounts) {
    const next = firstOf(accounts);
    if (next === account) return;
    account = next;
    changed.emit(account);
  }

  function use(wallet, addresses) {
    if (provider !== wallet.provider) { provider?.removeListener?.('accountsChanged', settle); provider = wallet.provider; provider.on?.('accountsChanged', settle); }
    settle(addresses);
  }

  async function onInk() {
    if (isInk(await provider.request({ method: 'eth_chainId' }))) return;
    try { await provider.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: CHAIN.chainId }] }); }
    catch (error) {
      if (declined(error)) throw error;
      await provider.request({ method: 'wallet_addEthereumChain', params: [introduced()] }); // a wallet that does not know Ink yet
    }
  }

  /** Picks up where the last visit ended, without asking anything. */
  async function resume() {
    const wallet = !account && present().find(({ id }) => id === recall(KEPT, ''));
    if (wallet) use(wallet, await wallet.provider.request({ method: 'eth_accounts' }).catch(() => []));
  }
  arrived.on(id => { if (id === recall(KEPT, '')) resume(); }); // it can come later than the page

  return {
    changed, resume,
    get account() { return account; },
    /** Whether the last visit ended with one. Then this one most likely starts with it, see resume(). */
    get kept() { return !!recall(KEPT, ''); },

    async connect(wallet) {
      use(wallet, await wallet.provider.request({ method: 'eth_requestAccounts' }));
      remember(KEPT, wallet.id);
      await onInk();
    },
    leave() { remember(KEPT, ''); settle(); },

    /** Asks the wallet to sign and send. Resolves to the hash. */
    async send(transaction) {
      try { await onInk(); return await provider.request({ method: 'eth_sendTransaction', params: [{ from: account, ...transaction }] }); }
      catch (error) { throw Object.assign(Error(error?.message || ''), { code: error?.code, data: error?.data, byWallet: true }); } // wallets throw all kinds of things
    },
  };
}
