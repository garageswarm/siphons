// The questions stand on the left and the answer to the open one on the right, see css/page.css. There are more questions than
// a window is high, so the answer comes to where one is reading.
const AIR = 16; // pixels between the header and the answer

/** box: holds a <details> for each question. header: what lies on top of the page. */
export function createAnswers(box, header) {
  const put = at => box.style.setProperty('--at', at + 'px'), below = () => header.getBoundingClientRect().bottom;
  box.addEventListener('toggle', ({ target }) => {
    if (!target.open) return;
    const { top, height } = box.getBoundingClientRect();
    put(Math.max(0, Math.min(below() + AIR - top, height - target.lastElementChild.offsetHeight))); // its end stays above the end of the list
    // On a phone it stands below its question, and that moved up if an answer above it closed.
    if (target.getBoundingClientRect().top < below()) target.scrollIntoView();
  }, true); // because this event does not come up here by itself
  return { /** Back to the top, where the page opens. */ rest: () => put(0) };
}
