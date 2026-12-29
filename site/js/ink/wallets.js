// The wallets that this browser has. They find the page, and not the other way around.
import { FRAMED } from '../lib/frame.js';
import { signal } from '../lib/signal.js';

const LATE = 700; // ms after the page has loaded, until which the last one has turned up

/** Tells the id of each wallet that turns up. */
export const arrived = signal();

// They announce themselves when asked (EIP-6963), and once more by themselves when they come later than the page. Older ones
// only leave window.ethereum behind.
const announced = new Map(), PLAIN = 'browser';
addEventListener('eip6963:announceProvider', ({ detail }) => {
  if (!detail?.provider) return;
  const { rdns: id, name } = detail.info;
  announced.set(id, { id, name, provider: detail.provider });
  arrived.emit(id);
});
dispatchEvent(new Event('eip6963:requestProvider'));

/** The ones that are there by now: [{ id, name, provider }] */
export function present() {
  if (FRAMED) return [];
  if (announced.size) return [...announced.values()];
  return window.ethereum ? [{ id: PLAIN, name: 'Your browser wallet', provider: window.ethereum }] : [];
}

// The browsers inside of some wallets bring theirs only when the page has loaded.
const loaded = new Promise(done => { if (document.readyState === 'complete') done(); else addEventListener('load', done, { once: true }); });
const everybody = loaded.then(() => new Promise(done => setTimeout(done, LATE)));
everybody.then(() => { if (!announced.size && window.ethereum) arrived.emit(PLAIN); });

/** The same, but nobody hears that there is none before the last one had its chance. */
export async function wallets() {
  if (!present().length) await everybody;
  return present();
}
