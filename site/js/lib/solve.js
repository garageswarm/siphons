// Finds what has to go in for a certain amount to come out, for something that rises and bends only gently, like the
// price of a trade. It asks for a few points at once and draws a line through the two that are next to the goal.

const NEAR = 1.15; // two points this close to each other are good enough to draw it, and to go a little beyond

/** ask(amounts) resolves to what comes out for each of them, null where nothing does. wide: how far the first guess can be
    off, as a factor. Resolves to null when there is no answer at all. */
export async function solve(ask, goal, guess, wide) {
  const points = [];
  for (let i = 0; i < 8; i++) {
    const tries = [guess / wide, guess, guess * wide], said = await ask(tries);
    said.forEach((out, k) => { if (out !== null) points.push([tries[k], out]); });
    if (!points.length) { guess /= 16; continue; } // all of it was far too much
    points.sort((a, b) => a[1] - b[1]);
    const above = points.findIndex(([, out]) => out >= goal), k = above < 0 ? points.length - 1 : Math.max(above, 1), a = points[k - 1], b = points[k];
    if (!a || !b || a[1] === b[1]) { guess = (a || b)[0] * goal / (a || b)[1]; wide = 1.03; continue; }
    guess = a[0] + (goal - a[1]) * (b[0] - a[0]) / (b[1] - a[1]);
    const beyond = Math.max(a[1] / goal, goal / b[1], 1);
    if (b[0] <= a[0] * NEAR && beyond < 1 + (NEAR - 1) / 3) return guess;
    wide = beyond < NEAR ? 1.03 : wide;
  }
  return points.length ? guess : null;
}
