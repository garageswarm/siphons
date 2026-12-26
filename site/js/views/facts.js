// What the coin has done so far, and the promises that anybody can check on Ink.
import { coins, dollars, short } from '../lib/amounts.js';
import { el, num, refresh } from '../lib/dom.js';
import { SIZE } from '../model/species.js';
import { addressUrl, coinUrl, collectionUrl } from '../ink/network.js';

/** list: the numbers. links: the few that everybody looks for first. proof: what can be checked, in words. */
export function createFacts({ list, links, proof }, { world: { coin, siphons }, toast }) {
  const fact = (name, value, more) => el('div', {}, el('dt', {}, name), el('dd', {}, value, el('small', { class: 'soft' }, more)));
  const link = (href, text) => el('a', { href, target: '_blank', rel: 'noopener' }, text);
  /** An address that people want to paste somewhere else. */
  async function copy(address) { try { await navigator.clipboard.writeText(address); toast('Copied: ' + address); } catch { toast(address); } }
  const address = (name, where) => el('span', {}, name + ' ', el('button', { class: 'plain', title: 'Copy ' + where, onclick: () => copy(where) }, short(where)));
  return {
    draw({ coin: now, water, feeIsMandatory }) {
      const out = SIZE - water.size;
      refresh(list,
        fact('For holders so far', coins(now.collected) + ' HKT', dollars(now.collected * now.dollars) + ', not counting the pots.'),
        fact('One coin costs', coins(now.price) + ' HKT', dollars(now.price * now.dollars) + ' before the fee.'),
        fact('In the pool', coins(now.inPool) + ' HKT', dollars(now.inPool * now.dollars) + ', next to ' + coins(now.forSale) + ' coins.'),
        fact('Burned', coins(now.burned) + ' coins', num(out) + ' creatures are out. It can never be more than ' + num(Math.floor(now.supply)) + ' at once.'),
        el('div', { class: 'facts-ways' }, address('Coin', coin.token), address('Creatures', siphons.address), link(coinUrl(coin.token), 'Chart on Hookit'), link(collectionUrl(siphons.address), 'OpenSea')));
      refresh(links, address('The coin', coin.token), link(coinUrl(coin.token), 'Chart on Hookit'), link(collectionUrl(siphons.address), 'OpenSea'));
      refresh(proof,
        'The wallet that launched it can edit the page on OpenSea and decide whether marketplaces have to pay the 5%, which they ' + (feeIsMandatory ? 'have to right now' : 'do not have to right now') + '. It can do nothing else. Checked on Ink just now. ',
        link(coinUrl(coin.token), 'The coin on Hookit'), ', ', link(collectionUrl(siphons.address), 'the creatures on OpenSea'), ', ', link(addressUrl(coin.token), 'the coin’s contract'), ', ', link(addressUrl(siphons.address), 'the creatures’ contract'), ', ', link(addressUrl(coin.maker), 'the launch wallet'), '.');
    },
  };
}
