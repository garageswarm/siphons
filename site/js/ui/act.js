// Something to press: a button that does something here, or a link that leads somewhere.
import { el } from '../lib/dom.js';

const away = href => /^https?:/.test(href) && { target: '_blank', rel: 'noopener' };

/** { label, does } or { label, href }. main: what most people want. off: not right now. title: more about it. */
export const act = ({ label, does, href, main, off, title }) => href
  ? el('a', { class: 'btn' + (main ? ' main' : ''), title, href, ...away(href) }, label)
  : el('button', { class: 'btn' + (main ? ' main' : ''), title, disabled: off, onclick: does }, label);
