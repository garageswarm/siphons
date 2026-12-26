// A picture that was made in this browser, to save, to share and to post.
import { el, fill } from '../lib/dom.js';
import { FRAMED } from '../lib/frame.js';

// Inside somebody else's page the address leads nowhere.
const HERE = location.origin + location.pathname;
export const SITE = FRAMED ? '' : location.host + location.pathname.replace(/\/(index\.html)?$/, '');

export function createShow(dialog, { toast }) {
  const title = el('h2', { id: 'share-title' }), picture = el('img'), acts = el('div', { class: 'acts' }), close = () => dialog.close(), closes = () => el('button', { class: 'btn', onclick: close }, 'Close');
  fill(dialog, title, picture, acts);
  dialog.addEventListener('click', event => { if (event.target === dialog) close(); });
  let shown = '', turn = 0;

  /** name: what the file is called. alt: what is on the picture. words: the post that goes with it. part: where on the site its
      link leads. size: of the picture. make(): resolves to it. */
  return async function show({ heading, name, alt, words, part = '', size, make }) {
    const mine = ++turn;
    title.textContent = heading; picture.removeAttribute('src');
    Object.assign(picture, { alt, ...size }); dialog.style.setProperty('--shape', size.width / size.height);
    fill(acts, closes());
    if (!dialog.open) dialog.showModal();
    const file = await make();
    if (mine !== turn) return;
    URL.revokeObjectURL(shown);
    picture.src = shown = URL.createObjectURL(file);

    const url = HERE + part, parcel = { files: [new File([file], name, { type: file.type })], text: words + ' ' + url }, canShare = navigator.canShare?.(parcel);
    fill(acts, FRAMED ? el('p', { class: 'soft small' }, 'This is a preview. On the real page you can save the picture and post it.') : [
      canShare && el('button', { class: 'btn main', onclick: () => navigator.share(parcel).catch(() => {}) }, 'Share the picture'),
      el('a', { class: 'btn', href: shown, download: name, onclick: () => toast('Saved. Now add it to your post.') }, 'Save the picture'),
      el('a', { class: 'btn' + (canShare ? '' : ' main'), target: '_blank', rel: 'noopener', href: 'https://x.com/intent/post?' + new URLSearchParams({ text: words, url }) }, 'Post on X')], closes());
  };
}
