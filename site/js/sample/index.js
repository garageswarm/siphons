// A made up sea to try the page with: a few hundred other people, a pretend wallet, invented trading. Draws, logs and pots
// follow the same rules as on Ink. See js/model/world.js for what a world has to offer.
import { signal } from '../lib/signal.js';
import { stream } from '../lib/random.js';
import { board, ranking } from '../model/board.js';
import { readLog } from '../model/log.js';
import { PARTS, flow, sharesIn } from '../model/pots.js';
import { SIZE, speciesOf } from '../model/species.js';
import { readWater } from '../model/water.js';
import { describe } from '../model/world.js';
import { createPool } from './pool.js';

/** Pyth has not drawn anything for a made up sea, so its creatures are dealt from this. */
export const SEED = '0x' + '151'.repeat(21) + '0';
export const ASSUMED = { trading: 50000, dollars: .0056 }; // dollars of trading a day, and dollars per HKT
const OUT = 5200, PEOPLE = 430, YOU = 1, SINCE = 6; // creatures that others hold, how many others there are, and days since the pretend launch
const EAGER = 9, ROUNDS = 6; // of them want all 151, and so many times they have thrown back what they had twice
const ARRIVES = ASSUMED.trading * (.0104 + .0078) / ASSUMED.dollars; // HKT a day: what the coins in the creatures earn, and the pots' own part
const TOLL = .05, SPARE = .5; // of a coin: burned with each one that goes back, and pretend coins for more rerolls
const DRAW = 1500, SHOWN = 16; // ms that a pretend draw takes, and how many of the last ones are shown
const wait = ms => new Promise(done => setTimeout(done, ms));
/** An address that nobody has. */
const nameOf = who => { const digit = stream(who * 7919); return '0x' + Array.from({ length: 40 }, () => Math.floor(digit() * 16).toString(16)).join(''); };

export function createSample(table) {
  const random = stream(1510), changed = signal();
  let pool, owners, others, mine, inside, latest, change, rising, day, earned; // others: the creatures of each of them, and what

  function bringUp(who, number = pool.draw()) { owners[number] = who; latest = [number, ...latest].slice(0, SHOWN); return number; }
  function throwBack(number) { owners[number] = 0; pool.putBack(number); }
  const logOf = numbers => readLog(numbers, table.rankOf);
  /** What they have twice goes back, and the same number of others comes up. */
  const again = (who, numbers) => { const back = logOf(numbers).doubles.map(({ number }) => number), gone = new Set(back); back.forEach(throwBack); return numbers.filter(number => !gone.has(number)).concat(back.map(() => bringUp(who))); };

  // ---- a few buy a lot, most buy a little
  function begin() {
    pool = createPool(random); owners = new Uint16Array(SIZE + 1);
    mine = []; latest = []; change = 0; rising = day = earned = 0;
    const appetite = Array.from({ length: PEOPLE }, (_, i) => i < EAGER ? 90 + random() * 60 : Math.min((1 - random()) ** -.95 * 2.6, 90)), hunger = OUT / appetite.reduce((a, b) => a + b);
    others = appetite.map((n, i) => {
      let numbers = Array.from({ length: Math.max(1, Math.round(n * hunger)) }, () => bringUp(i + 2));
      for (let round = 0; round < (i < EAGER ? ROUNDS : random() < .6 ? 1 : 0); round++) numbers = again(i + 2, numbers);
      return numbers;
    });
    inside = PARTS.map(() => 0);
    for (let i = 0; i < SINCE; i++) inside = PARTS.map((part, pot) => inside[pot] + ARRIVES * part - flow(pot, inside[pot], 1));
  }

  function look() {
    const people = [...others, mine].map(numbers => ({ creatures: numbers.length, species: logOf(numbers).size }));
    return describe({
      numbers: mine, rankOf: table.rankOf, water: readWater(Uint8Array.from(owners, who => who ? 1 : 0)), latest, change, toll: TOLL,
      pots: inside.map((hkt, pot) => ({ inside: hkt, shares: people.reduce((sum, who) => sum + sharesIn(pot, who), 0) })),
      logged: mine.length > 0, busy: rising > 0, rising, day, earned, dollars: ASSUMED.dollars,
    });
  }
  const tell = () => changed.emit(look());

  /** The dive is under way. who(): draws them, once Pyth would have answered. */
  function dive(many, who) {
    rising = many;
    tell();
    return { many, up: wait(DRAW).then(() => { const up = who(); mine = mine.concat(up).sort((a, b) => a - b); rising = 0; tell(); return up; }) };
  }
  const goBack = numbers => { const gone = new Set(numbers); mine = mine.filter(number => !gone.has(number)); };

  begin();
  return {
    changed, look,
    async board(count) { const { top, ...more } = board(ranking(owners), count, YOU); return { ...more, top: top.map(one => ({ ...one, name: nameOf(one.who) })) }; },
    async reroll(numbers) {
      const { toll } = look(), many = Math.min(Math.floor(numbers.length * (1 - toll) + change + 1e-9), numbers.length);
      if (!many) { change += SPARE; return this.reroll(numbers); } // pretend coins cost nothing
      goBack(numbers); numbers.forEach(throwBack);
      change += numbers.length * (1 - toll) - many;
      return dive(many, () => Array.from({ length: many }, () => bringUp(YOU)));
    },
    async restyle(number) {
      if (change < TOLL) change += SPARE;
      change -= TOLL;
      goBack([number]);
      return dive(1, () => { const other = pool.drawOf(speciesOf(number)); if (!other) return [number]; throwBack(number); return [bringUp(YOU, other)]; });
    },

    // ---- what only a made up world can do
    async take(count) { change ||= SPARE; return dive(count, () => Array.from({ length: count }, () => bringUp(YOU))); },
    /** One more day of the same trading. The eager ones buy, throw back and trade for what they are missing. Resolves to the
        HKT that came in. */
    day() {
      const now = look(), came = now.fromPots;
      earned += came; day++;
      inside = now.pots.map(({ inside, shares }, pot) => inside + ARRIVES * PARTS[pot] - (shares ? flow(pot, inside, 1) : 0));
      for (let i = 0; i < EAGER; i++) others[i] = again(i + 2, others[i].concat(bringUp(i + 2), bringUp(i + 2)));
      tell();
      return came;
    },
    /** Gets one of this kind from somebody who is not going for depth. Resolves to its number, or 0 when nobody has one. */
    async trade(kind) {
      for (const numbers of others.slice(EAGER)) {
        const at = numbers.findIndex(number => speciesOf(number) === kind);
        if (at < 0) continue;
        const [number] = numbers.splice(at, 1);
        owners[number] = YOU; mine = mine.concat(number).sort((a, b) => a - b);
        tell();
        return number;
      }
      return 0;
    },
    startOver() { begin(); tell(); },
  };
}
