// Something to show around: a picture of how deep one is, and a post to go with it.
import { num, plural } from '../lib/dom.js';
import { SIZE, posterOf } from '../art/poster.js';
import { board } from '../model/board.js';
import { KINDS, SPECIES, a } from '../model/species.js';
import { SITE } from '../ui/show.js';

const PATIENCE = 2500; // ms that the picture waits for a place among all owners

/** show: see js/ui/show.js. Returns a function that opens it. */
export function createShare({ world, table, show }) {
  return () => {
    const { log, numbers, account } = world.look();
    if (!log.size) return;
    const rarest = SPECIES[Math.max(...log.standIn.keys())]; // whoever lives deepest
    return show({
      heading: 'Your 151', name: 'siphons.png', size: SIZE, alt: 'All ' + KINDS + ' on a wall, and the ' + log.size + ' that you have caught are lit',
      words: 'I have ' + log.size + ' of ' + KINDS + ' from the deep, and ' + a(rarest.name) + ' is one of them. How deep can you go?',
      async make() {
        const owners = await Promise.race([world.owners().catch(() => null), new Promise(done => setTimeout(done, PATIENCE))]), standing = owners && board(owners, { me: account });
        return posterOf({
          looks: new Map([...log.standIn].map(([kind, number]) => [kind, table.row(number)])), site: SITE,
          lines: ['Rarest: ' + rarest.name + ', one of ' + num(rarest.count), standing?.mine ? 'Place ' + num(standing.mine.place) + ' of ' + num(standing.many) + ' owners' : plural(numbers.length, 'creature')],
        });
      },
    });
  };
}
