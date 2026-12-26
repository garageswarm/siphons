// How deep one is looking: a number that runs, and a light on the scale of the five waters.
import { calm, el, num } from '../lib/dom.js';
import { stepOf } from '../model/depth.js';

const SINKS = 700; // ms that it takes to get to another depth

/** Returns { number, light, sink }: the two things to put on the page, and what moves them to a depth in meters. */
export function createGauge() {
  const number = el('p', { class: 'gauge', 'aria-hidden': 'true' }), light = el('i', { class: 'here', 'aria-hidden': 'true' });
  let meters = 0, sinking = 0;
  return {
    number, light,
    sink(to) {
      cancelAnimationFrame(sinking);
      const from = meters, began = performance.now();
      const step = now => {
        const part = calm.matches ? 1 : Math.min((now - began) / SINKS, 1);
        meters = Math.round(from + (to - from) * (1 - (1 - part) ** 3));
        number.textContent = num(meters) + ' m';
        light.style.setProperty('--at', stepOf(meters).toFixed(3));
        if (part < 1) sinking = requestAnimationFrame(step);
      };
      step(began);
    },
  };
}
