// The addresses of the two contracts, for everybody to copy. The page finds them on Ink by the wallet that launched them, so
// they stand here by themselves as soon as there is a coin, and nobody has to put them in.
import { short } from '../lib/amounts.js';
import { el, fill } from '../lib/dom.js';

/** first: where the coin's stands on the first page. both: where both stand in full. found: { coin, creatures }, or nothing
    while there is no coin. */
export function showAddresses({ first, both }, found, { toast }) {
  async function copy(address) { try { await navigator.clipboard.writeText(address); toast('Copied: ' + address); } catch { toast(address); } }
  const one = address => [el('span', { class: 'ca-long' }, address), el('span', { class: 'ca-short' }, short(address)), ' ', el('button', { class: 'plain', onclick: () => copy(address) }, 'Copy')];
  const name = el('abbr', { title: 'Contract address' }, 'CA');
  if (!found) {
    fill(first, name, ' ', el('span', { class: 'soft' }, 'Not live yet. It shows up right here the second it is.'));
    fill(both, 'There is none yet. It shows up here and on the first page by itself, seconds after the launch. Until then, any address that goes around is a fake.');
    return;
  }
  fill(first, name, ' ', one(found.coin));
  fill(both, el('span', { class: 'ca' }, 'The coin: ', one(found.coin)), el('span', { class: 'ca' }, 'The creatures: ', one(found.creatures)), 'This page finds both on Ink by the wallet that launched them. Hookit and OpenSea show the same ones. Any other coin called Siphons is a copy.');
}
