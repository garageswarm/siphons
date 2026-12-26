// Whether the page is shown inside of somebody else's, the way a preview is. Then nothing can be saved, the address leads
// nowhere, and nobody can tell whose buttons they press, so there are no wallets either.
export const FRAMED = window.top !== window;
