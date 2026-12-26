// The contracts that settle the looks, ready to be put up: the bytes of each, in hex and without 0x. Where they will lie
// follows from these bytes alone.
import { table, values } from '../js/ink/abi.js';
import { PYTH } from '../js/ink/network.js';
import { LOOKS } from './code.js';

// A few bytes that put everything behind them up as the code of a contract. The first byte of it makes sure that it can
// never be run.
const COPY = '80600a3d393df3', NEVER = '00';

/** One that only holds data: up to 24,575 bytes in hex, without 0x. */
export const holderOf = data => '61' + (data.length / 2 + 1).toString(16).padStart(4, '0') + COPY + NEVER + data;
/** The one that asks Pyth, once, as soon as it is up. pieces: where the code for dealing and drawing lies. */
export const askerOf = pieces => LOOKS.slice(2) + values(PYTH.contract, PYTH.drawer, table(pieces.map(address => [address]))).slice(2);
