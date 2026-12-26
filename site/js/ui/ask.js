// A question in a dialog. Resolves to the answer that was pressed, or '' when it was closed.
import { el, fill } from '../lib/dom.js';

/** answers: [[key, label]], the last one is the main one. body: texts or nodes. */
export function createAsk(dialog) {
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  return (title, body, answers) => new Promise(done => {
    const finish = key => { dialog.removeEventListener('close', onClose); dialog.close(); done(key); };
    // Escape, or a press next to it. The event comes late, when the next question can be open already.
    const onClose = () => { if (!dialog.open) finish(''); };
    fill(dialog, el('h2', { id: 'ask-title' }, title), [body].flat().filter(Boolean).map(part => typeof part === 'string' ? el('p', {}, part) : part),
      el('div', { class: 'acts' }, answers.map(([key, label], i) => el('button', { class: 'btn' + (i === answers.length - 1 ? ' main' : ''), onclick: () => finish(key) }, label))));
    dialog.addEventListener('close', onClose);
    dialog.showModal();
  });
}
