// Colors as #rrggbb.

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);

export function mix(a, b, t) {
  const [x, y] = [rgb(a), rgb(b)];
  return '#' + x.map((v, i) => Math.round(255 * (v + (y[i] - v) * t)).toString(16).padStart(2, '0')).join('');
}
