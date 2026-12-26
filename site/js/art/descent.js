// A ride down through the water on a canvas, see deep.js for how it looks. It moves for as long as somebody is looking.
import { BOTTOM } from '../model/depth.js';
import { STRETCH, createDeep, shapes } from './deep.js';

const SHARP = 1.5; // canvas pixels for one of the window at most
const DRIFT = 46; // pixels of water that stream by in a second when nothing else moves
const HERE = .06, SLOWLY = 1900; // how deep one sinks while nobody knows yet where to, and in about how many ms

const glide = t => t * t * (3 - 2 * t);

/** onMove(step): called for every picture, with the place on the way, see js/model/depth.js. */
export function createDescent(canvas, onMove) {
  const pen = canvas.getContext('2d'), paint = createDeep();
  let width = 0, height = 0, at = 0, flow = 0, speed = 0, last = 0, running = 0, ride = null, passing = []; // ride: { from, to, began, ms, done }

  function fit() {
    const scale = Math.min(devicePixelRatio || 1, SHARP);
    [width, height] = [canvas.clientWidth, canvas.clientHeight];
    canvas.width = Math.round(width * scale); canvas.height = Math.round(height * scale);
    pen.setTransform(scale, 0, 0, scale, 0, 0);
  }
  function frame(now) {
    const passed = Math.min(now - (last || now), 60), before = at;
    last = now;
    if (ride) {
      const part = Math.min((now - ride.began) / ride.ms, 1);
      at = ride.from + (ride.to - ride.from) * glide(part);
      if (part === 1) { const { done } = ride; ride = null; done(); }
    } else if (at < HERE) at += (HERE - at) * (1 - Math.exp(-passed / SLOWLY));
    const moved = (at - before) * STRETCH + DRIFT * passed / 1000;
    flow += moved;
    speed = passed ? speed * .6 + moved / passed * 400 : speed; // without the jitter
    paint(pen, { width, height, at, flow, speed, now, passing });
    onMove(at);
    running = requestAnimationFrame(frame);
  }
  const halt = () => { cancelAnimationFrame(running); running = last = 0; };

  addEventListener('resize', () => { if (running) fit(); });
  return {
    /** At the surface, slowly sinking. */
    begin() {
      halt();
      ride?.done();
      at = speed = 0; ride = null;
      fit();
      if (!passing.length) shapes().then(all => { passing = all; }).catch(() => {}); // without them it is only a little emptier
      running = requestAnimationFrame(frame);
    },
    /** Down to some place. Resolves when it is reached, or when something else has come up. */
    to(step, ms) {
      ride?.done();
      return new Promise(done => { ride = { from: at, to: Math.min(step, BOTTOM), began: performance.now(), ms, done }; });
    },
    /** Right there, without a ride. */
    stay(step) { ride?.done(); ride = null; at = Math.min(step, BOTTOM); },
    get at() { return at; },
    end: halt,
  };
}
