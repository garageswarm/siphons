// The first steps of a visitor, for the first page. They are known before Ink has said anything.
import { longer } from '../ui/act.js';

/** What to press, see js/ui/act.js. The way to the coin is in the bar at the foot. */
export const firstSteps = () => [{ label: 'Call a god', href: 'low-gods/' }, { label: 'Go to low tide', href: 'low-tide/' }, { label: longer('Convert coins', ' to creatures'), href: '#convert' }];
