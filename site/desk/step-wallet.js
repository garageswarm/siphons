// Step one: the wallet that launches.
import { el, fill } from '../js/lib/dom.js';
import { ether } from '../js/lib/amounts.js';

const NEEDS = .002; // ETH: Hookit's fee and the gas of six signatures, with some room
const TRYING = .005; // the same for the rehearsal, with eight coins on top, which are sold again at the end

export function createWalletStep(desk) {
  const { plan, wallet, copy } = desk, body = el('div', { style: 'display:contents' }), needs = plan.real ? NEEDS : TRYING;
  const right = () => !plan.real || plan.maker.toLowerCase() === wallet.account;

  return {
    title: 'The launch wallet', body,
    get done() { return !!wallet.account && right() && (desk.ether >= needs || !!desk.state); },
    draw() {
      const { account } = wallet;
      fill(body,
        el('p', { class: 'soft' }, plan.real ? 'It becomes the creator of the coin for good. It earns nothing from it, and only this wallet can edit the page on OpenSea. It pays about ' + needs + ' ETH in all.' : 'Any wallet with ' + needs + ' ETH on Ink. Most of it comes back when you sell at the end.'),
        !account && plan.maker && el('dl', {}, el('dt', {}, 'The site waits for'), el('dd', {}, plan.maker)),
        !account ? el('button', { class: 'btn main', onclick: () => desk.connect() }, 'Connect a wallet')
          : el('dl', {}, el('dt', {}, 'Address'), el('dd', {}, account), el('dt', {}, 'ETH on Ink'), el('dd', {}, ether(desk.ether))),
        account && !right() && el('p', { class: 'warns' }, plan.maker ? ['The site waits for a coin from another wallet: ', plan.maker, '. Connect that one.']
          : ['The site does not know this wallet yet and would not find the coin. The address belongs into js/config.js, as MAKER. ', el('button', { onclick: () => copy(account) }, 'Copy ' + account)]),
        account && right() && !desk.state && desk.ether < needs && el('p', { class: 'warns' }, 'That is too little ETH. Send at least ' + needs + ' ETH on Ink to this wallet, then ', el('button', { onclick: desk.look }, 'look again'), '.'),
        account && el('button', { class: 'plain', onclick: () => wallet.leave() }, 'Use another wallet'));
    },
  };
}
