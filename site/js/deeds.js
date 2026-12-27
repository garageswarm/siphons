// What a visitor can do in either world, and the words for what came of it.
import { listed } from './lib/amounts.js';
import { NEEDS, reached } from './model/pots.js';

/** world: see js/model/world.js. sea: shows where a species lives. reveal(dive, before): shows who comes up. letGo(want): lets the
    visitor pick who goes back, see js/views/collection.js. */
export function createDeeds({ world, sea, toast, reveal, letGo }) {
  const won = before => { const now = NEEDS.slice(reached(before.who.species), reached(world.look().who.species)); return now.length ? 'You share the pot for ' + listed(now) + '.' : ''; };

  return {
    letGo,
    /** Points at a species, once whatever dialog was open is gone. */
    show: kind => requestAnimationFrame(() => sea.point(kind)),
    /** Makes a move and says what came of it, and also which pots it has brought within reach. words(result). next: where one
        may want to go then, { label, href }. */
    async make(move, words, next) {
      const before = world.look(), result = await move();
      if (result !== null) toast([words(result), won(before)].filter(Boolean).join(' '), { link: next });
      return result;
    },
    /** Makes a move that brings creatures up, and shows who they are. through(): it is under way, but nobody knows yet who
        comes. Resolves to whether it is. */
    async dive(move, through) {
      const before = world.look(), dive = await move();
      if (!dive) return false;
      through?.();
      reveal(dive, before);
      return true;
    },
    /** Throws these back for as many others as that pays for. */
    reroll(numbers) { return this.dive(() => world.reroll(numbers)); },
  };
}
