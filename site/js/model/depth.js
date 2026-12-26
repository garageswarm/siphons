// How deep is how deep. The five waters are of very different size, so on the page each of them is one step of the way down:
// 0 is the surface, 1 the floor of the sunlight, and 5 the deepest point that anybody lives at.
import { WATERS } from './species.js';

export const BOTTOM = WATERS.length;

/** Which water a place on the way is in. */
export const waterAt = step => Math.min(Math.max(Math.floor(step), 0), BOTTOM - 1);
/** The place on the way for a depth in meters. */
export function stepOf(meters) {
  const zone = Math.max(WATERS.findLastIndex(({ from }) => meters >= from), 0), { from, to } = WATERS[zone];
  return zone + (meters - from) / (to - from);
}
/** The depth in meters for a place on the way. */
export function metersAt(step) {
  const zone = waterAt(step), { from, to } = WATERS[zone];
  return from + (to - from) * Math.min(Math.max(step - zone, 0), 1);
}
