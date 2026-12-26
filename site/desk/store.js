// What the desk has done so far, kept in this browser, so that a closed page loses nothing.

const open = name => new Promise((done, failed) => {
  const asking = indexedDB.open(name, 1);
  asking.onupgradeneeded = () => asking.result.createObjectStore('kept');
  asking.onsuccess = () => done(asking.result);
  asking.onerror = () => failed(asking.error);
});

export async function createStore(name) {
  const db = await open(name);
  const run = (mode, act) => new Promise((done, failed) => {
    const work = db.transaction('kept', mode), asking = act(work.objectStore('kept'));
    work.oncomplete = () => done(asking?.result);
    work.onerror = work.onabort = () => failed(work.error);
  });
  return {
    get: key => run('readonly', kept => kept.get(key)),
    set: (key, value) => run('readwrite', kept => kept.put(value, key)),
    /** Everything whose name starts like this: a Map. */
    async all(start) {
      const range = IDBKeyRange.bound(start, start + '\uffff'), [keys, values] = await Promise.all([run('readonly', kept => kept.getAllKeys(range)), run('readonly', kept => kept.getAll(range))]);
      return new Map(keys.map((key, i) => [key.slice(start.length), values[i]]));
    },
  };
}
