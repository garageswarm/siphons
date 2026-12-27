// Whoever opens an answer gets to see all of it. It can lie behind the bar at the foot of the window, and on a phone it moves up
// when another one above it closes.

/** box: holds a <details> for each question. */
export const showAnswers = box => box.addEventListener('toggle', ({ target }) => { if (target.open) target.scrollIntoView({ block: 'nearest' }); }, true); // because this event does not come up here by itself
