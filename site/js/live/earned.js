// How much HKT the visitor has earned so far: what has been sent, and what still waits. The explorer keeps what has been sent,
// and is asked once for every wallet that connects.
const AGAIN = 60000; // ms until it is asked again when it has not answered

/** siphons: see js/ink/siphons.js. told(): now it is known. */
export function createEarned({ siphons, told }) {
  let whose = '', sent = null, asked = 0;
  return {
    async follow(who) {
      if (who !== whose) [whose, sent, asked] = [who, null, 0];
      if (!who || sent !== null || asked && performance.now() - asked < AGAIN) return;
      asked = performance.now();
      const sum = await siphons.paid(who).catch(() => null);
      if (who === whose && sum !== null) { sent = sum; told(); }
    },
    /** With what still waits, or null while nobody knows. */
    total: waiting => sent === null ? null : sent + waiting,
    /** The explorer takes a few seconds to hear of this. */
    add(amount) { if (sent !== null) sent += amount; },
  };
}
