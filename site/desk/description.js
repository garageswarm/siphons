// What a marketplace reads about a creature. Its two pictures are in art/files.js.
import { SPECIES, WATERS } from '../js/model/species.js';
import { LABELS } from '../js/model/table.js';

const KIND = new Map(SPECIES.map(species => [species.name, species]));

/** What a creature is worn with. Looks that it does not have are left out. */
const looks = row => Object.keys(LABELS).filter(key => row[key] !== 'None' && row[key] !== 0).map(key => ({ trait_type: LABELS[key], value: String(row[key]) }));

/** about: what is said of every creature, after the line that belongs to its species. */
export function description({ row, title, still, living, about }) {
  const { line, count, depth, number, zone } = KIND.get(row.species);
  return JSON.stringify({
    name: title, description: line + ' ' + about(count), image: 'ar://' + still, animation_url: 'ar://' + living,
    attributes: [{ trait_type: 'Species', value: row.species }, { trait_type: 'Zone', value: WATERS[zone].name }, { trait_type: 'Species number', value: number }, { trait_type: 'Meters down', value: depth, display_type: 'number' }, { trait_type: 'Of its kind', value: count, display_type: 'number' }, ...looks(row)],
  });
}
