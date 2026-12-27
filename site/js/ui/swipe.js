// A finger that is drawn sideways over something.

const FAR = 46, STRAIGHT = 1.5; // pixels, and how many times as far sideways as up or down

/** left() and right(): what it does in that direction. The css of the node needs touch-action: pan-y, or the browser takes the
    finger for its own. */
export function onSwipe(node, { left, right }) {
  let from = null;
  node.addEventListener('pointerdown', ({ pointerType, isPrimary, clientX, clientY }) => { from = pointerType === 'touch' && isPrimary ? [clientX, clientY] : null; });
  node.addEventListener('pointercancel', () => { from = null; });
  node.addEventListener('pointerup', ({ clientX, clientY }) => {
    if (!from) return;
    const across = clientX - from[0], along = clientY - from[1];
    from = null;
    if (Math.abs(across) >= FAR && Math.abs(across) >= STRAIGHT * Math.abs(along)) (across < 0 ? left : right)();
  });
}
