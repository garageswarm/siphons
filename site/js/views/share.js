// Something to show around: a picture of how deep one is, and a post to go with it.
import { num, plural } from '../lib/dom.js';
import { SIZE, posterOf } from '../art/poster.js';
import { KINDS, SPECIES, a } from '../model/species.js';
import { SITE } from '../ui/show.js';

const PATIENCE = 2500; // ms that the picture waits for a place among all divers

/** show: see js/ui/show.js. Returns a function that opens it. */
export function createShare({ world, table, show }) {
  return () => {
    const { log, numbers } = world.look();
    if (!log.size) return;
    const rarest = SPECIES[Math.max(...log.standIn.keys())]; // whoever lives deepest
    return show({
      heading: 'Your 151', name: 'siphons.png', size: SIZE, alt: 'All ' + KINDS + ' on a wall, and the ' + log.size + ' that you have caught are lit',
      words: 'I have ' + log.size + ' of ' + KINDS + ' from the deep, and ' + a(rarest.name) + ' is one of them. How deep can you go?',
      async make() {
        const standing = await Promise.race([world.board(1).catch(() => null), new Promise(done => setTimeout(done, PATIENCE))]);
        return posterOf({
          looks: new Map([...log.standIn].map(([kind, number]) => [kind, table.row(number)])), site: SITE,
          lines: ['Rarest: ' + rarest.name + ', one of ' + num(rarest.count), standing?.place ? 'Place ' + num(standing.place) + ' of ' + num(standing.divers) + ' divers' : plural(numbers.length, 'creature')],
        });
      },
    });
  };
}
