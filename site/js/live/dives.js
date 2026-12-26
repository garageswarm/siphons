// Dives that are under way. Pyth answers a few seconds after one has gone through, in a transaction of its own, so the page
// keeps looking until everybody is up. Should an answer take too long, the visitor can bring it.
import { recall, remember } from '../lib/memory.js';

const PACE = 700; // ms between two looks
const OVER = 4; // looks in a row that find nobody on the way, after which nobody else is waited for
const LATE = 25, HOUR = 3600; // seconds after which an answer is late, and after which its diver can call the dive off
const KEPT = 'siphons.dives'; // in this browser, so that a late one is not forgotten when the page is

export function createDives({ siphons }) {
  let trips = [], known = new Set(); // trips: [{ who, many, up, done }], the oldest one first. known: who was up already
  let open = recall(KEPT, []); // [{ who, draw, own, at }]: dives without an answer, as far as this page has heard

  const age = ({ at }) => Date.now() / 1000 - at;
  function keep(now) { open = now; remember(KEPT, open); }
  function finish(done) { trips = trips.filter(trip => !done.includes(trip)); for (const trip of done) trip.done(trip.up); }

  async function watch() {
    for (let idle = 0; trips.length;) {
      await new Promise(done => setTimeout(done, PACE));
      if (!trips.length) return;
      const now = await siphons.whoIsUp(trips[0].who).catch(() => null);
      if (!now) continue;
      for (const number of now.numbers) if (!known.has(number)) { known.add(number); trips.find(({ up, many }) => up.length < many)?.up.push(number); }
      idle = now.rising ? 0 : idle + 1;
      finish(trips.filter(({ up, many }) => up.length === many || idle === OVER));
    }
  }

  async function oldest(who, than, transaction) {
    for (const one of open.filter(one => one.who === who && age(one) > than)) if (await siphons.isOpen(one)) return transaction(one);
    return null;
  }

  return {
    /** A dive has gone through. before: the creatures of its diver until then. back: those that went into the water for it.
        Resolves to the numbers of the new ones as soon as they are up. */
    expect({ who, dives, before, back = [] }) {
      keep([...open, ...dives.map(({ draw, own }) => ({ who, draw, own, at: Date.now() / 1000 }))]);
      if (!trips.length) known = new Set(before);
      for (const number of back) known.delete(number); // it can come up again
      return new Promise(done => { trips.push({ who, many: dives.reduce((sum, { many }) => sum + many, 0), up: [], done }); if (trips.length === 1) watch(); });
    },
    /** Another wallet is on now. Nobody is waited for any more. */
    leave: () => finish([...trips]),

    /** rising: how many of a wallet are on the way. Whether an answer for them is { late, overdue }, overdue being so late
        that the dive can be called off. */
    waiting(who, rising) {
      if (!rising && open.some(one => one.who === who)) keep(open.filter(one => one.who !== who));
      const longest = Math.max(0, ...open.filter(one => one.who === who).map(age));
      return { late: longest > LATE, overdue: longest > HOUR };
    },
    /** The transaction that brings the oldest late one up. null when none is late any more. */
    help: who => oldest(who, LATE, siphons.answer),
    /** The transaction that calls the oldest one off that can be called off, or null. */
    callOff: who => oldest(who, HOUR, siphons.giveUp),
  };
}
