// What every species can roll although its own drawing has no place for it: an extra that grows out from behind the
// body, and a pattern on the body. Both find their place by the outline and the eyes.
import { box, trace, through } from './shapes.js';

/** Where an outline is at a height: its left and its right edge. */
const across = (line, y) => {
  const at = [];
  line.forEach(([x1, y1], i) => { const [x2, y2] = line[(i + 1) % line.length]; if ((y1 <= y) !== (y2 <= y)) at.push(x1 + (x2 - x1) * (y - y1) / (y2 - y1)); });
  return at.length ? [Math.min(...at), Math.max(...at)] : null;
};
/** How far it is from a point to the outline in a direction. */
const reach = (line, { x, y }, sx, sy) => line.reduce((far, [x1, y1], i) => {
  const [x2, y2] = line[(i + 1) % line.length], [a, b] = [(x1 - x) * sy - (y1 - y) * sx, (x2 - x) * sy - (y2 - y) * sx];
  if ((a <= 0) === (b <= 0)) return far;
  const u = a / (a - b);
  return Math.max(far, (x1 + (x2 - x1) * u - x) * sx + (y1 + (y2 - y1) * u - y) * sy);
}, 0);
const upright = line => line.map(([x, y]) => [y, x]);
const within = (line, x, y) => { const edges = across(line, y); return !!edges && edges[0] < x && x < edges[1]; };
const between = (low, x, high) => Math.min(Math.max(x, low), high);

/** Finds the body that carries the face among some paths: the smallest outline around the eyes, or else the one closest
 *  to them. at: which one it is. look: how high the eyes are, how far out they reach, and whether somebody faces you:
 *  then they are far apart. */
export function bodyOf(paths, eyes) {
  const mean = k => eyes.reduce((sum, at) => sum + at[k], 0) / eyes.length, [x, y] = [mean(0), mean(1)], xs = eyes.map(at => at[0]);
  const lines = paths.map(path => trace(path)), size = line => { const b = box(line); return b.w * b.h; }, far = line => { const b = box(line); return Math.hypot(b.x - x, b.y - y); };
  const around = lines.filter(line => within(line, x, y));
  const line = around.length ? around.reduce((best, one) => size(one) < size(best) ? one : best) : lines.reduce((best, one) => far(one) < far(best) ? one : best);
  return { line, at: lines.indexOf(line), look: { y, from: Math.min(...eyes.map(([x, , r]) => x - r * .8)), to: Math.max(...eyes.map(([x, , r]) => x + r * .8)), faces: Math.max(...xs) - Math.min(...xs) > box(line).w * .2 } };
}

/** fringe(x, y, size, angle) draws the extra, growing to the left. Somebody who faces you wears it on both sides,
 *  somebody seen from the side, head to the left, where it belongs on a fish. */
export function extra({ fringe, tr, round }, kind, { line, look: { y, from, to, faces } }) {
  const b = box(line), k = between(.72, Math.min(b.w, b.h) / 210, 1.25);
  if (faces) {
    const height = between(b.y0 + b.h * .22, y - 4, b.y0 + b.h * .7), inset = 14 * k;
    let [left, right] = across(line, height);
    if (y > b.y0) [left, right] = [Math.min(left, from), Math.max(right, to)]; // some eyes stick out further than the head
    return fringe(round(left + inset), round(height), k) + tr(round(right - inset), round(height), fringe(0, 0, k), 0, '-1 1');
  }
  const turned = upright(line), at = share => { const px = b.x0 + b.w * share, [top, bottom] = across(turned, px); return [round(px), top, bottom]; };
  if (kind === 'Whiskers') { const [px, , bottom] = at(.13); return fringe(px + 8, round(bottom - 8), k * .9, -22); }
  if (kind === 'Bubbles') { const [px, top] = at(.05); return fringe(px, round(top + 6), k); }
  if (kind === 'Dish') { const [px, top] = at(.62); return tr(px, round(top + 10), fringe(0, 0, k), 0, '-1 1'); }
  const [px, , bottom] = at(.36);
  return fringe(px, round(bottom - 12), k, -104);
}

/** A line on the body for the pattern: along the flank of somebody seen from the side, otherwise under the face. */
export function flank({ line, look: { faces } }) {
  const b = box(line);
  if (faces) {
    const points = [];
    for (let q = 20; q <= 160; q += 20) {
      const [sx, sy] = [Math.cos(q * Math.PI / 180), Math.sin(q * Math.PI / 180)], edge = reach(line, b, sx, sy) * .84;
      points.push([b.x + sx * edge, b.y + sy * edge]);
    }
    return through(points, false);
  }
  const turned = upright(line);
  return through([.44, .56, .68, .8, .9].map(share => { const px = b.x0 + b.w * share, [top, bottom] = across(turned, px); return [px, top + (bottom - top) * .58]; }), false);
}
