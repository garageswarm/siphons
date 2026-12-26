// The color cells behind everything: a hexagonal field of dots that open near a center and close far from it.
// The live background and the shared pictures both draw it from here.

export function layCells(width, height, spacing = 30) {
  const cells = [];
  for (let line = 0, y = -spacing; y < height + spacing; line++, y += spacing * .866)
    for (let x = (line % 2) * spacing / 2 - spacing; x < width + spacing; x += spacing) {
      const noise = seed => { const v = Math.sin(x * 12.9898 + y * 78.233 + seed) * 43758.5453; return v - Math.floor(v); };
      cells.push({ x: x + (noise(1) - .5) * spacing * .3, y: y + (noise(2) - .5) * spacing * .3, grain: noise(3), size: 0, from: 0, to: 0, delay: 0 });
    }
  return cells;
}

/** How far open a cell is when nothing is moving. */
export function restSize(cell, { width, height, center, reach = 1, lit = true, spacing = 30 }) {
  const far = Math.hypot(cell.x - center[0] * width, cell.y - center[1] * height) / (Math.max(width, height) * .82 * reach);
  const open = Math.max(0, 1 - far) ** 1.35;
  return (.073 + open * .667) * spacing * (.72 + cell.grain * .5) * (lit ? 1 : .72);
}

export function drawCells(pen, cells, colorOf) {
  const batches = new Map();
  for (const cell of cells) {
    const key = colorOf(cell);
    if (!batches.has(key)) batches.set(key, new Path2D());
    const path = batches.get(key), size = Math.max(cell.size, 0);
    path.moveTo(cell.x + size, cell.y);
    path.arc(cell.x, cell.y, size, 0, 2 * Math.PI);
  }
  for (const [color, path] of batches) { pen.fillStyle = color; pen.fill(path); }
}
