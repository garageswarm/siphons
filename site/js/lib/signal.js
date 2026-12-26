/** A list of listeners. const changed = signal(); changed.on(fn); changed.emit(value) */
export function signal() {
  const listeners = new Set();
  return {
    on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    emit(value) { for (const fn of listeners) fn(value); },
  };
}
