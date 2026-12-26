// Everything that the looks are made of, in one piece. tools/drawing.mjs packs it for Ink, where it is called Siphons:
//   Siphons.deal(seed)          all 10,000 creatures with their traits, in the order of their numbers
//   Siphons.listOf(rows)        the same as a list. Its SHA-256 is LIST in the contract
//   Siphons.still(row)          the picture of one
//   Siphons.living(row)         the page in which it moves
//   Siphons.page(seed, number)  that page, straight from the number
import { deal } from './deal.js';
import { living } from './files.js';

export { deal, listOf } from './deal.js';
export { living, still, titleOf } from './files.js';
export const page = (seed, number) => living(deal(seed)[number - 1]);
