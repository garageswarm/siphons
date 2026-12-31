// The first steps of a visitor, for the first page. They are known before Ink has said anything.
import { coinUrl } from '../ink/network.js';
import { longer } from '../ui/act.js';

/** token: the address of the coin. Returns what to press, see js/ui/act.js. */
export const firstSteps = token => [{ label: 'Go to low tide', href: 'low-tide/' }, { label: longer('Convert coins', ' to creatures'), href: '#convert' }, { label: 'Buy on Hookit', href: coinUrl(token) }];
