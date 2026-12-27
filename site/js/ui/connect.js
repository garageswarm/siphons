// Asks which wallet to use, and helps when there is none.
import { el } from '../lib/dom.js';
import { FRAMED } from '../lib/frame.js';
import { declined } from '../ink/wallet.js';

/** Resolves to true once a wallet is connected. wallets: lists the ones this browser has. */
export function createConnect({ wallet, wallets, ask, toast }) {
  return async () => {
    if (wallet.account) return true;
    const found = wallets();
    if (!found.length) { await (FRAMED ? framed(ask) : noWallet(ask, toast)); return false; }
    const id = found.length === 1 ? found[0].id : await ask('Which wallet?', 'Your key stays inside it. This page can only ask it to sign.', found.map(({ id, name }) => [id, name]));
    const chosen = found.find(one => one.id === id);
    if (!chosen) return false;
    try { await wallet.connect(chosen); } catch (error) { toast(declined(error) ? 'Not connected.' : 'That wallet did not answer. Open it and try again.'); }
    return !!wallet.account;
  };
}

// Wallets on a phone carry a browser of their own, and each has an address that opens a page in it.
const BROWSERS = [
  ['MetaMask', page => 'https://link.metamask.io/dapp/' + page.replace(/^https?:\/\//, '')],
  ['Trust Wallet', page => 'https://link.trustwallet.com/open_url?coin_id=60&url=' + encodeURIComponent(page)],
  ['OKX Wallet', page => 'https://web3.okx.com/download?deeplink=' + encodeURIComponent('okx://wallet/dapp/url?dappUrl=' + encodeURIComponent(page))],
];
const phone = matchMedia('(pointer: coarse)');

/** Somebody else shows this page inside of theirs. */
const framed = ask => ask('This is not the real page', ['Somebody shows Siphons inside of their own page here. To be safe, wallets only connect on the page itself.', el('p', {}, el('a', { class: 'btn main', href: location.href, target: '_blank', rel: 'noopener' }, 'Open ' + location.host))], [['', 'Close']]);

/** This browser has none. On a phone the page has to be open inside a wallet, on a computer one has to be installed. */
async function noWallet(ask, toast) {
  const here = location.origin + location.pathname;
  const answer = await ask('No wallet here', phone.matches ? [
    'On a phone this page has to be open inside your wallet. Pick yours:',
    el('p', { class: 'acts' }, BROWSERS.map(([name, open]) => el('a', { class: 'btn', href: open(here), target: '_blank', rel: 'noopener' }, name))),
    'In Kraken Wallet go to Explore and paste the link. Rabby and any other wallet with a browser work the same way.',
  ] : ['This browser has no wallet in it. Install one such as MetaMask or Rabby, then reload the page. On a phone, open this page inside your wallet.'], [['copy', 'Copy the link to this page']]);
  if (answer !== 'copy') return;
  try { await navigator.clipboard.writeText(here); toast('Copied. Paste it into your wallet’s browser.'); } catch { toast('This browser would not copy it.'); }
}
