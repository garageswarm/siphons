// Pages that scroll lose a strip at their right edge to the scrollbar, and the first page does not. --scrollbar says how wide that
// is, and css/home.css leaves as much free there, so the header and the bar at the foot stay where they are from page to page.
import { el } from '../lib/dom.js';

export function createStrip() {
  const probe = el('i', { class: 'scrolls', 'aria-hidden': 'true' });
  document.body.append(probe);
  document.documentElement.style.setProperty('--scrollbar', probe.offsetWidth - probe.clientWidth + 'px');
  probe.remove();
}
