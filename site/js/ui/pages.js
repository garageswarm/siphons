// The site is a few pages in one document, and one of them is open at a time. A link like #pots opens the pots, and a link to
// something inside of a page opens that page and shows it.
import { signal } from '../lib/signal.js';
import { followPages, goTo } from '../route.js';
import { closeAll } from './dialogs.js';

/** pages: the first one is where everybody starts. links: the ways in the header. at(name): the id of what a name in the
    address stands for. */
export function createPages(pages, links, { at }) {
  const turned = signal(), title = document.title, [first] = pages;
  let open = null, now = null; // now: { page, name, part, from }, what is open, by what name, which part of it was asked for and from where

  /** On a phone the links are longer than the window, so the one that is open comes into the middle. */
  function bring(link) { const row = link.parentNode, all = row.getBoundingClientRect(), one = link.getBoundingClientRect(); row.scrollLeft += one.left + one.width / 2 - all.left - all.width / 2; }
  function show(name, from) {
    const part = name ? document.getElementById(at(name)) : null, page = part?.closest('.page') || first, other = page !== open;
    if (other) {
      open = page;
      for (const one of pages) one.hidden = one !== page;
      document.documentElement.dataset.page = page.id;
      document.title = page === first ? title : page.dataset.title + ', Siphons';
      for (const link of links) if (link.hash === '#' + page.id) { link.setAttribute('aria-current', 'page'); bring(link); } else link.removeAttribute('aria-current');
    }
    now = { page: page.id, name, part: part && part !== page ? name : '', from };
    turned.emit(now);
    if (part && part !== page) part.scrollIntoView({ block: 'start' }); else scrollTo(0, 0);
    return page;
  }
  /** Opens a page, or the page that something is on. from: where on the window somebody pressed for it. */
  function go(name, from) {
    goTo(name === first.id ? '' : name);
    show(name, from).querySelector('h1, h2')?.focus({ preventScroll: true });
  }

  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href^="#"]');
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const { left, top, width, height } = link.getBoundingClientRect();
    go(link.hash.slice(1), [left + width / 2, top + height / 2]);
  });
  return { turned, go, now: () => now, /** Opens what the address says, now and whenever it changes. */ start: () => followPages(name => { closeAll(); show(name); }) };
}
