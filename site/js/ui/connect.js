// Asks which wallet to use, and helps when there is none.
import { el } from '../lib/dom.js';
import { FRAMED } from '../lib/frame.js';
import { declined } from '../ink/wallet.js';

/** Some call it a missing permission when somebody says no. */
const refused = error => declined(error) || error?.code === 4100;

/** Resolves to true once a wallet is connected. wallets: see js/ink/wallets.js. */
export function createConnect({ wallet, wallets, ask, toast }) {
  return async () => {
    if (wallet.account) return true;
    const found = await wallets();
    if (!found.length) { await (FRAMED ? framed(ask) : noWallet(ask, toast)); return false; }
    const id = found.length === 1 ? found[0].id : await ask('Which wallet?', 'Your key stays inside it. This page can only ask it to sign.', found.map(({ id, name }) => [id, name]));
    const chosen = found.find(one => one.id === id);
    if (!chosen) return false;
    try { await wallet.connect(chosen); } catch (error) { toast(refused(error) ? 'Not connected.' : 'That wallet did not answer. Open it and try again.'); }
    return !!wallet.account;
  };
}

// Wallets on a phone carry a browser of their own. Most have an address that opens a page in it. In the others one goes there
// by hand, and `way` says how.
const BROWSERS = [
  { name: 'Kraken Wallet', way: 'tap Explore' },
  { name: 'MetaMask', open: page => 'https://link.metamask.io/dapp/' + page.replace(/^https?:\/\//, '') },
  { name: 'Trust Wallet', way: 'open the browser' }, // its address only leads to its own page since version 26.47
  { name: 'OKX Wallet', open: page => 'https://web3.okx.com/download?deeplink=' + encodeURIComponent('okx://wallet/dapp/url?dappUrl=' + encodeURIComponent(page)) },
];
const phone = matchMedia('(pointer: coarse)');

/** Somebody else shows this page inside of theirs. */
const framed = ask => ask('This is not the real page', ['Somebody shows Siphons inside of their own page here. To be safe, wallets only connect on the page itself.', el('p', {}, el('a', { class: 'btn main', href: location.href, target: '_blank', rel: 'noopener' }, 'Open ' + location.host))], [['', 'Close']]);

/** Resolves to whether it is in the clipboard now. */
async function copied(text) { try { await navigator.clipboard.writeText(text); return true; } catch { return false; } }

/** This browser has none. On a phone the page has to be open inside a wallet, on a computer one has to be installed. */
async function noWallet(ask, toast) {
  const here = location.origin + location.pathname;
  const answer = await ask('No wallet here', phone.matches ? [
    'On a phone this page has to be open inside your wallet. Pick yours:',
    pick => el('p', { class: 'acts' }, BROWSERS.map(({ name, open }) => open ? el('a', { class: 'btn', href: open(here), target: '_blank', rel: 'noopener' }, name) : el('button', { class: 'btn', onclick: () => pick(name) }, name))),
    'Rabby and any other wallet with a browser work, too. Copy the link and paste it there.',
  ] : ['This browser has no wallet in it. Install one such as MetaMask or Rabby, then reload the page. On a phone, open this page inside your wallet.'], [['copy', 'Copy the link to this page']]);
  if (!answer) return;
  const ready = await copied(here), wallet = BROWSERS.find(({ name }) => name === answer);
  if (wallet) await byHand(ask, wallet, ready); else toast(ready ? 'Copied. Paste it into your wallet’s browser.' : 'This browser would not copy it.');
}

/** ready: the link is in the clipboard. */
const byHand = (ask, { name, way }, ready) => ask('Open it in ' + name, (ready ? `The link is copied. In ${name} ${way}, paste it into the search` : `In ${name} ${way}, enter ${location.host} in the search`) + ', and connect there.', [['', 'Close']]);
