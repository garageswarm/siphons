// The water behind everything. Cephalopods change color by opening and closing thousands of small color cells, and this page
// has the same skin. It rests. When somebody goes somewhere else, light runs through it from cell to cell.
import { TRENCH } from '../art/shades.js';
import { drawCells, layCells, restSize } from '../art/cells.js';
import { calm } from '../lib/dom.js';
import { mix } from '../lib/color.js';

const REACH = .4, MIDDLE = [.5, 1]; // how far the cells are open, and around which place of the window, in parts of it
const SPREAD = 760, TURN = 560, STEPS = 12; // ms: for the light to cross the window and to pass a cell, and how many colors that takes
const LIT = mix(TRENCH.cell, TRENCH.glow, .5), SWELL = 1.5; // the color of a cell in the middle of the light, and how much wider it opens

export function createWater(canvas) {
  const pen = canvas.getContext('2d'), ramp = Array.from({ length: STEPS + 1 }, (_, i) => mix(TRENCH.cell, LIT, i / STEPS));
  let cells = [], width = 0, height = 0, running = 0;

  function layout() {
    // Phones hide and show their address bar while scrolling. That alone is no reason to lay everything out again.
    if (innerWidth === width && Math.abs(innerHeight - height) < 140) return;
    const scale = Math.min(devicePixelRatio || 1, 1.5);
    width = innerWidth; height = innerHeight;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    pen.setTransform(scale, 0, 0, scale, 0, 0);
    cells = layCells(width, height);
    for (const cell of cells) cell.rest = restSize(cell, { width, height, center: MIDDLE, reach: REACH });
    rest();
  }
  function paint(colorOf) { pen.clearRect(0, 0, width, height); drawCells(pen, cells, colorOf); }
  function rest() {
    cancelAnimationFrame(running);
    for (const cell of cells) cell.size = cell.rest;
    paint(() => TRENCH.cell);
  }

  addEventListener('resize', layout);
  layout();
  return {
    /** from: where the light starts, in pixels of the window. */
    ripple([x, y] = [width / 2, height]) {
      if (calm.matches || document.hidden) return;
      const span = Math.hypot(width, height), began = performance.now(), light = new Map();
      const step = now => {
        let moving = false;
        for (const cell of cells) {
          const part = Math.min(Math.max((now - began - SPREAD * Math.hypot(cell.x - x, cell.y - y) / span - cell.grain * 130) / TURN, 0), 1), lit = Math.sin(Math.PI * part);
          if (part < 1) moving = true;
          light.set(cell, Math.round(lit * STEPS));
          cell.size = cell.rest + lit * SWELL * (1 + cell.grain);
        }
        if (moving) { paint(cell => ramp[light.get(cell)]); running = requestAnimationFrame(step); } else rest();
      };
      cancelAnimationFrame(running);
      running = requestAnimationFrame(step);
    },
  };
}
