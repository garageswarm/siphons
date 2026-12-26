// Does something again and again for as long as somebody is looking. In a background tab it waits.

/** job: what to do. pace: how many ms until the next time, asked anew each time. Everybody gets a slightly different one,
    so that a crowd does not ask in step. Resolves once it was done for the first time. now() does it out of turn. */
export function createBeat(job, pace) {
  let timer = 0, turn = 0;
  async function now() {
    clearTimeout(timer);
    const mine = ++turn;
    await job();
    if (mine === turn) timer = setTimeout(() => document.hidden ? document.addEventListener('visibilitychange', now, { once: true }) : now(), pace() * (.8 + .4 * Math.random()));
  }
  return { now, stop() { turn++; clearTimeout(timer); } };
}
