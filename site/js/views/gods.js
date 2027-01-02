// For the three days of Low Gods they stand around the headline instead of the creatures, and lead to their own page. In the light
// of the lamp they all say they are fine. In the dark one sees how they really feel. low-gods/around.png has a column for each, and
// three rows: in the light, in the dark, and what shines there.
import { el } from '../lib/dom.js';

// What each of them shines in.
const GLOWS = ['#73fff2', '#a6ff91', '#83f7ff', '#ff779e', '#ff779e', '#ff7857', '#f7a6ff', '#73fff2', '#fff58d', '#ff7857', '#8ceaff', '#83f7ff', '#fff58d', '#a6ff91'];

const look = () => el('i', { style: 'background-image: url(low-gods/around.png)' });

/** The one at a place, see AROUND in home.js. */
export const god = i => ({ name: 'Low Gods', pick: () => { location.href = 'low-gods/'; }, node: el('span', { class: 'god drifts', style: `--i:${i};--shines:${GLOWS[i]}` }, look(), look(), look()) });
