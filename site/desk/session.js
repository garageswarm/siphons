// What the steps that sign have in common: first everything is rehearsed on a copy of live Ink, then the wallet is asked
// to sign, once for each step. A step that Ink says is done is skipped, so a closed page loses nothing.
import { el } from '../js/lib/dom.js';
import { explain } from '../js/ink/sign.js';

/** steps: [[name, what it does]]. draw: shows everything again. */
export function createSession(steps, draw) {
  const session = {
    ticks: null, good: false, rehearsing: false, signing: false, note: '', says: steps.map(() => ''),

    /** run(say) resolves to true when all of it worked. */
    async rehearse(run) {
      Object.assign(session, { rehearsing: true, good: false, ticks: [], note: '' });
      draw();
      try {
        session.good = await run((text, worked) => { session.ticks.push([text, worked]); draw(); });
        if (!session.good) session.note = 'Something is not as it should be. Do not sign, and show this list to whoever helps you.';
      } catch (error) { session.note = 'The rehearsal stopped: ' + explain(error).replace(/^Nothing happened\. /, '') + (error.refused ? '' : ' (' + error.message + ')'); }
      session.rehearsing = false;
      draw();
    },
    /** Reports for one step. */
    tell: i => (text, { link } = {}) => { session.says[i] = [text, link && [' ', el('a', { href: link.href, target: '_blank', rel: 'noopener' }, link.label)]]; draw(); },
    async sign(job) {
      session.signing = true;
      draw();
      try { await job(); } catch (error) { session.note = explain(error); }
      session.signing = false;
    },

    // ---- how it looks
    list: () => session.ticks && el('ul', { class: 'ticks' }, session.ticks.map(([text, worked]) => el('li', { class: worked ? '' : 'bad' }, text)), session.rehearsing && el('li', { class: 'open' }, 'Rehearsing')),
    /** done: for each step whether Ink says so. */
    signatures: done => el('ol', { class: 'signatures' }, steps.map(([name, about], i) => el('li', { class: done[i] ? 'done' : session.signing && i === done.indexOf(false) ? 'now' : '' }, el('b', {}, name + (done[i] ? ', done' : '')), el('small', {}, session.says[i] || about)))),
    remark: () => session.note && el('p', { class: 'news' }, session.note),
  };
  return session;
}
