// Files for somebody to keep. Inside somebody else's page, which is where a preview is shown, nothing can be saved.
export const FRAMED = window.top !== window;

/** Hands a file to the browser's downloads. */
export function save(blob, name) {
  const url = URL.createObjectURL(blob), link = Object.assign(document.createElement('a'), { href: url, download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
