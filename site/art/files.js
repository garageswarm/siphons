// The two pictures of every creature: a still one, and a page in which it moves. Written once and never changed again.
import { render, skins } from './engine.js';

const SIDE = 3000; // marketplaces make their own pictures from the still, so it says that it is a large one

export const titleOf = row => row.skin + ' ' + row.species + ' ' + row.number;
export const still = row => render(row, { prefix: 's' }).replace('width="512" height="512"', `width="${SIDE}" height="${SIDE}"`);
export const living = (row, title = titleOf(row)) => '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + title
  + '</title><style>html,body{margin:0;height:100%;overflow:hidden;background:' + skins[row.skin].bg0 + '}svg{display:block;width:100%;height:100%}</style></head><body>' + render(row, { prefix: 's', animated: true }) + '</body></html>';
