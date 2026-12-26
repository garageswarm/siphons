// Something to show around: a picture of how deep one is, and a post to go with it.
import { num, plural } from '../lib/dom.js';
import { posterOf } from '../art/poster.js';
import { KINDS, SPECIES, a } from '../model/species.js';
import { SITE } from '../ui/show.js';

const PATIENCE = 2500; // ms that the picture waits for a place among all divers

/** show: see js/ui/show.js. Returns a function that opens it. */
export function createShare({ world, table, show }) {
  return () => {
    const { log, numbers } = world.look();
    if (!log.size) return;
    const rarest = [...log.standIn].sort(([one], [two]) => SPECIES[one].count - SPECIES[two].count || one - two);
    return show({
      heading: 'Show it around', name: 'siphons.png', alt: 'A picture of your rarest creatures and of how many species you have',
      words: 'I have ' + log.size + ' of ' + KINDS + ' species from the deep, and ' + a(SPECIES[rarest[0][0]].name) + ' is one of them. How deep can you go?',
      async make() {
        const standing = await Promise.race([world.board(1).catch(() => null), new Promise(done => setTimeout(done, PATIENCE))]);
        return posterOf({ rows: rarest.map(([, number]) => table.row(number)), species: log.size, line: standing?.place ? 'Place ' + num(standing.place) + ' of ' + num(standing.divers) + ' divers' : plural(numbers.length, 'creature'), site: SITE });
      },
    });
  };
}
