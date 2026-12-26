// Bringing an answer that Pyth's machine has not brought. Pyth publishes its part of every random number, so anybody can do that.
import { ask } from './coin.js';
import { PYTH } from './network.js';

/** draw: which one. own: the other part of the number, which whoever asked has put in. room: gas for what the answer sets off.
    Fails while Pyth has not published its part. */
export async function answerFor({ draw, own }, room) {
  const said = await fetch(PYTH.numbers + draw);
  if (!said.ok) throw Error('Pyth has not published it yet');
  const { value: { encoding, data } } = await said.json(), number = '0x' + (encoding === 'hex' ? data : data.map(octet => octet.toString(16).padStart(2, '0')).join(''));
  return { ...ask(PYTH.contract, 'revealWithCallback(address,uint64,bytes32,bytes32)', PYTH.drawer, draw, own, number), room };
}

/** What a transaction has asked of Pyth: a Map from each draw to the own part of its number. */
export const askedIn = ({ logs }) => new Map(logs.filter(({ address, topics }) => address.toLowerCase() === PYTH.contract.toLowerCase() && topics.length === 4).map(({ topics, data }) => [String(BigInt(topics[3])), data.slice(0, 66)]));
