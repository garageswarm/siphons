// The colors of the deep. The page is as dark as the trench everywhere, and css/base.css has the same colors as tokens. Pictures
// that go all the way down, like a reveal, start with a little light from above and end with them.
import { mix } from '../lib/color.js';

export const TRENCH = { ground: '#04050d', cell: '#0c0f20', raised: '#10142a', line: '#363b62', ink: '#f1f6f7', soft: '#b5bdd3', lamp: '#a0ffd2', 'lamp-ink': '#04281b', glow: '#2b8f6e' };
const SURFACE = { ground: '#061517', cell: '#0e2a2c', raised: '#10292f', line: '#2f6963', ink: '#f3fdf9', soft: '#bfdcd6', lamp: '#b0ffda', 'lamp-ink': '#04281b', glow: '#3fc79a' };

export const FLOOR = 5; // the depth of the trench, 0 being the surface and every water one step
const FADES = 1.7; // the light goes quickly at first

/** One of the colors at a depth. */
export const tone = (depth, name) => mix(SURFACE[name], TRENCH[name], 1 - (1 - Math.min(Math.max(depth / FLOOR, 0), 1)) ** FADES);
