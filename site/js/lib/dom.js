// Small DOM helpers. Text always goes in as text, never as markup.

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

/** Build an element: el('button', {class: 'btn', onclick: fn}, 'Label', childNode) */
export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith('on')) listen(node, key.slice(2), value);
    else if (key === 'style') node.style.cssText = value;
    else node.setAttribute(key, value === true ? '' : String(value));
  }
  node.append(...present(children));
  return node;
}

/** What a node does is looked up when it happens, so refresh() can hand it on. */
const deeds = new WeakMap();
function listen(node, type, does) {
  deeds.set(node, { ...deeds.get(node), [type]: does });
  node.addEventListener(type, event => deeds.get(node)[type](event));
}

/** Lists inside lists are flattened, and null, undefined and false are skipped. */
const present = children => children.flat(Infinity).filter(child => child !== null && child !== undefined && child !== false);
export const fill = (node, ...children) => { node.replaceChildren(...present(children)); return node; };

/** Like fill, but only the parts that look different are put in anew. So a button keeps its focus, and a press that is under
    way, while the numbers around it move, or the one it says itself. */
export function refresh(node, ...children) { patch(node, fill(node.cloneNode(false), ...children)); return node; }

const words = node => node.textContent.replace(/[\d.,]+/g, '');
/** Is it the same element still, with other numbers or other children? A button with other words is another button, so nobody
    presses what did not stand there when the finger went down. */
const keeps = (here, child) => child.nodeType === Node.ELEMENT_NODE && (child.childElementCount > 0 || words(here) === words(child))
  && here.cloneNode(false).isEqualNode(child.cloneNode(false));

function patch(old, next) {
  const from = [...old.childNodes], to = [...next.childNodes];
  if (from.length !== to.length) { old.replaceChildren(...to); return; }
  to.forEach((child, i) => {
    const here = from[i];
    if (here.isEqualNode(child)) takeOver(here, child);
    else if (keeps(here, child)) { takeOver(here, child, false); patch(here, child); }
    else here.replaceWith(child);
  });
}

/** What looks the same can still do something else than before. */
function takeOver(here, child, deep = true) {
  if (deeds.has(child)) deeds.set(here, deeds.get(child));
  if (deep) child.childNodes.forEach((one, i) => takeOver(here.childNodes[i], one));
}

/** Puts these behind the first one, in this order. Whoever stands right already is not touched. */
export const arrange = (first, nodes) => { nodes.reduce((last, node) => { if (last.nextSibling !== node) last.after(node); return node; }, first); };

export const num = n => n.toLocaleString('en-US');
export const plural = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');

export const calm = matchMedia('(prefers-reduced-motion: reduce)');
