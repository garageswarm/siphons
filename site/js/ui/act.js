// Something to press: a button that does something here, or a link that leads somewhere.
import { el } from '../lib/dom.js';

const away = href => /^https?:/.test(href) && { target: '_blank', rel: 'noopener' };

/** A label of which a narrow window only shows the first part, see css/base.css. */
export const longer = (first, rest) => el('span', {}, first, el('span', { class: 'longer' }, rest));

/** { label, does } or { label, href }. main: what most people want. twice: the same stands somewhere else on the screen, so
    this one goes first where it gets tight. off: not right now. title: more about it. */
export function act({ label, does, href, main, twice, off, title }) {
  const looks = ['btn', main && 'main', twice && 'twice'].filter(Boolean).join(' ');
  return href ? el('a', { class: looks, title, href, ...away(href) }, label) : el('button', { class: looks, title, disabled: off, onclick: does }, label);
}
