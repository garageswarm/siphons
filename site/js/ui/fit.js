// Finds out how large pictures can be so that all of them are on the screen at once, and nobody has to scroll.

const NEARLY = .92;

/** count: how many there are. width and height: the room for them. under: what the name below each one needs. gap: between two
    of them. least and most: how small and how large a picture may get. Where the smallest are still too many for the room they
    go on below. Returns { columns, art }, art being the width of a picture in whole pixels. */
export function fit({ count, width, height, under, gap, least, most }) {
  const across = columns => (width - gap * (columns - 1)) / columns, down = rows => (height - gap * (rows - 1)) / rows - under;
  const ways = Array.from({ length: count }, (_, i) => ({ columns: i + 1, art: Math.floor(Math.min(across(i + 1), down(Math.ceil(count / (i + 1))), most)) }));
  const largest = Math.max(...ways.map(({ art }) => art));
  // Of those that are nearly as good the one with the fullest last row, and then the widest, because windows are wider than high.
  const last = ({ columns }) => (count % columns || columns) / columns;
  if (largest >= least) return ways.filter(({ art }) => art >= largest * NEARLY).reduce((one, two) => last(two) >= last(one) ? two : one);
  const columns = Math.max(Math.floor((width + gap) / (least + gap)), 1);
  return { columns, art: Math.floor(across(columns)) };
}

const ROOMY = { from: 132, under: 64 }, TIGHT = { under: 36 }; // pixels: from which size on there is room for more words below, and what these need

/** Keeps the pictures in a box as large as the window lets them be. The css of the box says how high the room is, with --room,
    and how far apart they are, with --gap. It gets back --art, --columns, and --across, the distance to the next one in a row. It
    has the class roomy where the pictures are large. count(): how many there are. sizes(width): { least, most } where the room is
    that wide, see fit(). changed(): they have another size. Returns a function for when there are more or fewer of them. */
export function keepFit(box, { count, sizes, changed }) {
  const room = document.createElement('i');
  room.className = 'room';
  box.prepend(room);
  function measure() {
    const { width: exact, height } = room.getBoundingClientRect(), width = Math.floor(exact), many = count(), gap = parseFloat(getComputedStyle(box).getPropertyValue('--gap'));
    if (!width || !many) return; // nobody sees it
    const all = { count: many, width, height, gap, ...sizes(width) }, large = fit({ ...all, under: ROOMY.under }), roomy = large.art >= ROOMY.from, { art, columns } = roomy ? large : fit({ ...all, under: TIGHT.under });
    box.classList.toggle('roomy', roomy);
    // Whole pixels leave a few over. Where the pictures fill the width, these go in between, so that the last one ends where the room does.
    const across = columns > 1 ? (width - columns * art) / (columns - 1) : gap;
    box.style.setProperty('--art', art + 'px'); box.style.setProperty('--columns', columns); box.style.setProperty('--across', (across < gap + 2 ? across : gap).toFixed(3) + 'px');
    changed?.();
  }
  new ResizeObserver(measure).observe(room);
  return measure;
}
