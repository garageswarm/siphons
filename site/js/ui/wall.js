// Hangs pictures on a wall, as large as the window lets them be. When others come or some go, everybody swims to the new place.
import { calm, el } from '../lib/dom.js';
import { inRows } from '../lib/rows.js';

const SWIMS = 640, LATE = 260; // ms: for the way to a new place, and how long after the first one the last one sets out
const COMES = 34; // pixels from below, for whoever was not there before
const FINGERS = matchMedia('(pointer: coarse)'); // they need larger pictures than a pointer

/** The css of the box says how high the room is, with --room. Every picture gets back --x, --y and --size. named: from which size
    on there is room for the words, and how much of it they need. The box has the class named then. least: the smallest that one
    can point at, and that one can press with a finger. sizes: { gap, most, grows }, see js/lib/rows.js. changed(named, still):
    everybody hangs somewhere else, or is still on the way there. */
export function createWall(box, { named, least, changed, ...sizes }) {
  const room = el('i', { class: 'room', 'aria-hidden': 'true' });
  let nodes = [], roomy = false, trip = 0;
  box.append(room);

  function hang() {
    const { offsetWidth: width, offsetHeight: height } = room, count = nodes.length;
    if (!width) return false; // nobody sees it
    if (count) {
      const large = inRows({ count, width, height, under: named.under, ...sizes, least: named.from });
      roomy = large.places[0].size >= named.from && large.height <= height + 1;
      const { places, height: high } = roomy ? large : inRows({ count, width, height, ...sizes, least: FINGERS.matches ? least.press : least.point });
      box.classList.toggle('named', roomy);
      box.style.height = Math.max(high, height) + 'px';
      nodes.forEach((node, i) => {
        const { x, y, size } = places[i], { style } = node, middle = (x + size / 2) / width;
        style.setProperty('--x', x.toFixed(1) + 'px'); style.setProperty('--y', y.toFixed(1) + 'px'); style.setProperty('--size', size.toFixed(1) + 'px');
        node.dataset.side = middle < .1 ? 'left' : middle > .9 ? 'right' : '';
      });
    }
    return true;
  }
  new ResizeObserver(() => { if (hang()) changed?.(roomy, true); }).observe(room);

  const middleOf = node => { const { left, top, width } = node.getBoundingClientRect(); return { x: left + width / 2, y: top + width / 2, wide: width }; };
  return {
    /** These, in this order. */
    show(next) {
      if (next.length === nodes.length && next.every((node, i) => node === nodes[i])) return;
      const moves = !calm.matches && room.offsetWidth > 0, before = moves ? new Map(nodes.map(node => [node, middleOf(node)])) : null, stays = new Set(next);
      for (const node of nodes) if (!stays.has(node)) node.remove();
      next.reduce((last, node) => { if (last.nextSibling !== node) last.after(node); return node; }, room);
      nodes = next;
      if (!hang()) return;
      changed?.(roomy, !moves);
      if (!moves) return;
      const after = nodes.map(middleOf), mine = ++trip; // all at once, before anything moves
      const swims = nodes.map((node, i) => {
        const from = before.get(node), to = after[i];
        return node.animate(from ? [{ translate: `${from.x - to.x}px ${from.y - to.y}px`, scale: from.wide / to.wide }, { translate: '0 0', scale: 1 }] : [{ translate: `0 ${COMES}px`, scale: .8, opacity: 0 }, { translate: '0 0', scale: 1, opacity: 1 }],
          { duration: SWIMS, delay: LATE * i / nodes.length, easing: 'cubic-bezier(.2, .8, .25, 1)', fill: 'backwards' }).finished.catch(() => {});
      });
      Promise.all(swims).then(() => { if (mine === trip) changed?.(roomy, true); });
    },
  };
}
