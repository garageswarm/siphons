// The visitor's wallet: finding it, connecting, and asking it to sign. The key never leaves the wallet.
import { FRAMED } from '../lib/frame.js';
import { signal } from '../lib/signal.js';
import { recall, remember } from '../lib/memory.js';
import { CHAIN } from './network.js';

const KEPT = 'siphons.wallet'; // which wallet was used last, so that the next visit starts connected

// Wallets announce themselves when asked (EIP-6963). Older ones only leave window.ethereum behind.
const announced = new Map();
addEventListener('eip6963:announceProvider', ({ detail }) => { if (detail?.provider) announced.set(detail.info.rdns, { id: detail.info.rdns, name: detail.info.name, provider: detail.provider }); });
dispatchEvent(new Event('eip6963:requestProvider'));

/** The ones this browser has: [{ id, name, provider }] */
export function wallets() {
  if (FRAMED) return [];
  if (announced.size) return [...announced.values()];
  return window.ethereum ? [{ id: 'browser', name: 'Your browser wallet', provider: window.ethereum }] : [];
}

/** Ink, the way a wallet wants to hear of it. Most of them only take the first node, so half of a crowd gets the other one of
    the two that are Ink's own. */
function introduced() {
  const [one, two, ...more] = CHAIN.rpcUrls;
  return { ...CHAIN, rpcUrls: Math.random() < .5 ? [one, two, ...more] : [two, one, ...more] };
}

/** The visitor changed their mind. Not an error worth showing. */
export const declined = error => error?.code === 4001 || error?.code === 'ACTION_REJECTED';

export function createWallet() {
  const changed = signal();
  let provider = null, account = '';

  function settle([address = ''] = []) {
    const next = address.toLowerCase();
    if (next === account) return;
    account = next;
    changed.emit(account);
  }

  function use(wallet, addresses) {
    if (provider !== wallet.provider) { provider?.removeListener?.('accountsChanged', settle); provider = wallet.provider; provider.on?.('accountsChanged', settle); }
    settle(addresses);
  }

  async function onInk() {
    if (await provider.request({ method: 'eth_chainId' }) === CHAIN.chainId) return;
    try { await provider.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: CHAIN.chainId }] }); }
    catch (error) {
      if (declined(error)) throw error;
      await provider.request({ method: 'wallet_addEthereumChain', params: [introduced()] }); // a wallet that does not know Ink yet
    }
  }

  return {
    changed,
    get account() { return account; },
    /** Whether the last visit ended with one. Then this one most likely starts with it, see resume(). */
    get kept() { return !!recall(KEPT, ''); },

    async connect(wallet) {
      use(wallet, await wallet.provider.request({ method: 'eth_requestAccounts' }));
      remember(KEPT, wallet.id);
      await onInk();
    },
    /** Picks up where the last visit ended, without asking anything. */
    async resume() {
      const wallet = wallets().find(({ id }) => id === recall(KEPT, ''));
      if (wallet) use(wallet, await wallet.provider.request({ method: 'eth_accounts' }).catch(() => []));
    },
    leave() { remember(KEPT, ''); settle(); },

    /** Asks the wallet to sign and send. Resolves to the hash. */
    async send(transaction) {
      try { await onInk(); return await provider.request({ method: 'eth_sendTransaction', params: [{ from: account, ...transaction }] }); }
      catch (error) { throw Object.assign(Error(error?.message || ''), { code: error?.code, data: error?.data, byWallet: true }); } // wallets throw all kinds of things
    },
  };
}
