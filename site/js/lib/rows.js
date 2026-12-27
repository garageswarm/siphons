// The arithmetic of a wall of pictures: rows that all end at the same edge, and further down there are fewer and larger ones.

const NEARLY = .97; // what is almost as large counts as equally large

/** So many into so many rows, fewer from row to row, the last ones being this much larger than the first. */
function deal(count, rows, grows) {
  const weights = Array.from({ length: rows }, (_, i) => 1 / (1 + (grows - 1) * (rows > 1 ? i / (rows - 1) : 0))), all = weights.reduce((sum, weight) => sum + weight, 0);
  const exact = weights.map(weight => count * weight / all), dealt = exact.map(Math.floor), left = count - dealt.reduce((sum, many) => sum + many, 0);
  for (const i of exact.map((_, i) => i).sort((one, two) => exact[two] % 1 - exact[one] % 1).slice(0, left)) dealt[i]++;
  return dealt.sort((one, two) => two - one);
}

/** count: how many pictures there are. width and height: the room for them. gap: between two of them. least and most: how small
    and how large one may get. under: what the words below each of them need. grows: how much larger the last ones are than the
    first. Where they would get too small, they go on below the room. Returns { places: [{ x, y, size }], height }, x and y being
    the corner of each. */
export function inRows({ count, width, height, gap, least, most, under = 0, grows }) {
  /** The largest that so many rows can be in a room of this height. */
  function hang(rows, high) {
    const dealt = deal(count, rows, grows);
    if (!dealt.at(-1)) return null;
    // The rows are as high as they are wide, so the height of all of them follows from the width.
    const rest = (under + gap) * rows - gap - gap * dealt.reduce((sum, many) => sum + (many - 1) / many, 0), slope = dealt.reduce((sum, many) => sum + 1 / many, 0);
    const wide = Math.min(width, (high - rest) / slope, ...dealt.map(many => most * many + gap * (many - 1)));
    return { dealt, wide, sizes: dealt.map(many => (wide - gap * (many - 1)) / many), high: wide * slope + rest };
  }
  /** As few rows as it takes, however high that gets. */
  function below() {
    let last = null;
    for (let rows = 1; rows <= count && !(last?.sizes[0] >= least); rows++) last = hang(rows, Infinity) || last;
    return last;
  }
  const ways = Array.from({ length: count }, (_, i) => hang(i + 1, height)).filter(Boolean), largest = Math.max(...ways.map(({ sizes }) => sizes[0]));
  // Of those that are equally large the widest, because windows are wider than high.
  const best = largest < least ? below() : ways.filter(({ sizes }) => sizes[0] >= largest * NEARLY).reduce((one, two) => two.wide > one.wide ? two : one);

  const places = [], left = (width - best.wide) / 2;
  let y = Math.max((height - best.high) / 2, 0);
  best.dealt.forEach((many, row) => {
    const size = best.sizes[row];
    for (let i = 0; i < many; i++) places.push({ x: left + i * (size + gap), y, size });
    y += size + under + gap;
  });
  return { places, height: Math.max(best.high, 0) };
}
