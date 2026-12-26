// This browser's own memory. It can be missing or refuse, so every call survives that.

export function recall(key, fallback) {
  try {
    const text = localStorage.getItem(key);
    return text === null ? fallback : JSON.parse(text);
  } catch { return fallback; }
}

/** Returns false when the browser would not keep it. */
export function remember(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
}
