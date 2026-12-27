// On a phone the header takes room from what one reads. So it goes while one scrolls down, and is back as soon as one scrolls up.
// It is the class reading that says so, and css/page.css moves the header by it.

const SURE = 8; // pixels in one direction before that counts, because no finger is quite still
const FROM = 60; // pixels from the top, where there is something to read already

export function createShy(root = document.documentElement) {
  let last = scrollY;
  addEventListener('scroll', () => {
    const at = Math.max(Math.min(scrollY, root.scrollHeight - innerHeight), 0); // an iPhone goes beyond both ends for a moment
    if (at && Math.abs(at - last) < SURE) return;
    root.classList.toggle('reading', at > last && at > FROM);
    last = at;
  }, { passive: true });
}
