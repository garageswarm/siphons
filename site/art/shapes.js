// Geometry the species are built from. Numbers in, SVG paths out. Nothing here knows colors or traits.
const r = value => Math.round(value * 10) / 10;

/** A smooth line through points. A point with a third value is a corner. */
export function through(points, closed = true, pull = 1) {
  const n = points.length, at = i => points[closed ? (i + n) % n : Math.min(Math.max(i, 0), n - 1)];
  let d = 'M' + r(points[0][0]) + ' ' + r(points[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [before, from, to, after] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const out = k => from[2] ? from[k] + (to[k] - from[k]) / 3 : from[k] + (to[k] - before[k]) / 6 * pull;
    const into = k => to[2] ? to[k] - (to[k] - from[k]) / 3 : to[k] - (after[k] - from[k]) / 6 * pull;
    d += 'C' + [out(0), out(1), into(0), into(1), to[0], to[1]].map(r).join(' ');
  }
  return d + (closed ? 'Z' : '');
}

/** The left half of an outline, from the top middle to the bottom middle, made whole. */
export const whole = half => [...half, ...half.slice(1, -1).reverse().map(([x, y, sharp]) => [512 - x, y, sharp])];

const spline = (points, t) => {
  const at = i => points[Math.min(Math.max(i, 0), points.length - 1)], s = Math.min(t, points.length - 1 - 1e-6), i = Math.floor(s), u = s - i;
  return [0, 1].map(k => { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)].map(p => p[k]); return .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3); });
};

/** A limb along points that gets thinner: its outline, its middle line, and a way to ask for any spot on it (0 to 1). */
export function taper(points, from, to = 1, { steps = 9, belly = 0 } = {}) {
  const end = points.length - 1, left = [], right = [], spot = t => spline(points, t * end);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, [x, y] = spot(t), [ax, ay] = spot(Math.max(t - .02, 0)), [bx, by] = spot(Math.min(t + .02, 1));
    const long = Math.hypot(bx - ax, by - ay) || 1, half = (from + (to - from) * t + belly * Math.sin(Math.PI * t)) / 2;
    left.push([x - (by - ay) / long * half, y + (bx - ax) / long * half]); right.unshift([x + (by - ay) / long * half, y - (bx - ax) / long * half]);
  }
  left[steps][2] = right[0][2] = to < 6; left[0][2] = right[steps][2] = true;
  return { outline: through([...left, ...right]), middle: through(points, false), spot };
}

/** A fin between two roots and its tips, with a scalloped edge, and the rays in it. dip: how deep the edge cuts in. */
export function membrane([x0, y0], [x1, y1], tips, dip = .16) {
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, n = tips.length;
  let edge = 'M' + r(x0) + ' ' + r(y0) + 'L' + r(tips[0][0]) + ' ' + r(tips[0][1]), rays = '';
  for (let i = 1; i < n; i++) {
    const [ax, ay] = tips[i - 1], [bx, by] = tips[i], cx = (ax + bx) / 2, cy = (ay + by) / 2;
    edge += 'Q' + r(cx + (mx - cx) * dip) + ' ' + r(cy + (my - cy) * dip) + ' ' + r(bx) + ' ' + r(by);
  }
  for (let i = 0; i < n; i++) {
    const t = n > 1 ? i / (n - 1) : .5, bx = x0 + (x1 - x0) * t, by = y0 + (y1 - y0) * t, [tx, ty] = tips[i];
    rays += 'M' + r(bx + (tx - bx) * .16) + ' ' + r(by + (ty - by) * .16) + 'L' + r(bx + (tx - bx) * .9) + ' ' + r(by + (ty - by) * .9);
  }
  return { edge: edge + 'L' + r(x1) + ' ' + r(y1) + 'Z', rays };
}

/** Places along a closed outline: where each is, and the way in from there. shares: how far each one is on the way
 *  from one point of the outline to another, 0 to 1 by length. Points may be counted past the first one, so -3 to 3 crosses it. */
export function seats(outline, from, to, shares, steps = 160) {
  const around = [...outline, ...outline, ...outline], middle = box(outline), long = [0];
  const line = Array.from({ length: steps + 1 }, (_, i) => spline(around, outline.length + from + (to - from) * i / steps));
  for (let i = 1; i <= steps; i++) long.push(long[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  return shares.map(share => {
    const want = long[steps] * share, i = Math.min(Math.max(long.findIndex(x => x >= want), 1), steps), size = long[i] - long[i - 1], u = (want - long[i - 1]) / size;
    const [a, b] = [line[i - 1], line[i]], x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, dx = (a[1] - b[1]) / size, dy = (b[0] - a[0]) / size;
    const inward = Math.sign(dx * (middle.x - x) + dy * (middle.y - y)) || 1;
    return { x, y, dx: dx * inward, dy: dy * inward };
  });
}

/** The points along a path of M, L, H, V, Q and C, a few for every curve. */
export function trace(path, steps = 8) {
  const line = [];
  let [x, y] = [0, 0];
  for (const [, kind, list] of path.matchAll(/([MLHVQCZ])([^MLHVQCZ]*)/g)) {
    const n = (list.match(/-?[\d.]+/g) || []).map(Number), size = { M: 2, L: 2, H: 1, V: 1, Q: 4, C: 6 }[kind];
    for (let i = 0; size && i < n.length; i += size) {
      const from = [x, y], part = kind === 'H' ? [n[i], y] : kind === 'V' ? [x, n[i]] : n.slice(i, i + size), curve = [from]; for (let k = 0; k < part.length; k += 2) curve.push([part[k], part[k + 1]]);
      for (let k = curve.length > 2 ? 1 : steps; k <= steps; k++) line.push(curve.length > 2 ? bend(curve, k / steps) : curve[1]);
      [x, y] = curve.at(-1);
    }
  }
  return line;
}
const bend = (points, t) => { while (points.length > 1) points = points.slice(1).map(([x, y], i) => [points[i][0] + (x - points[i][0]) * t, points[i][1] + (y - points[i][1]) * t]); return points[0]; };

/** Points on an ellipse arc, in degrees, 0 to the right and clockwise. */
export const arc = (x, y, rx, ry, from, to, n) => Array.from({ length: n }, (_, i) => { const q = (from + (to - from) * (n > 1 ? i / (n - 1) : .5)) * Math.PI / 180; return [r(x + rx * Math.cos(q)), r(y + ry * Math.sin(q))]; });

/** A coil: points from the outside in. */
export const coil = (x, y, from, to, turns, start = 0, n = 26) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1), q = (start + 360 * turns * t) * Math.PI / 180, s = from + (to - from) * t; return [r(x + s * Math.cos(q)), r(y + s * Math.sin(q))]; });

export const box = points => { const xs = points.map(p => p[0]), ys = points.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0; return { x: x0 + w / 2, y: y0 + h / 2, x0, y0, w, h }; };
