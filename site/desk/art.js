// The upload of the art. It can stop at any time and carries on where it was, because every finished portrait is
// written down. What goes up is worked out again on every visit, so changed art is never mixed with older files.
import { living, still } from '../art/files.js';
import { FOLDER_TYPE, GATEWAY, base64url, createArweave, createKey, folderOf } from './arweave.js';
import { description } from './description.js';

const TYPES = { still: 'image/svg+xml', living: 'text/html; charset=utf-8', words: 'application/json', picture: 'image/jpeg' };
const AT_ONCE = 8, HEAD = 1100, SAMPLES = 12, PATIENCE = 900000;
const LEAST = 500, SPARE = 1.04; // cents: what a card payment has to be at least, and a little room for the price to move
const utf8 = text => new TextEncoder().encode(text), wait = ms => new Promise(done => setTimeout(done, ms));
const octetsOf = async file => new Uint8Array(await (await fetch(new URL('pictures/' + file, import.meta.url))).arrayBuffer());
const digest = async octets => new Uint8Array(await crypto.subtle.digest('SHA-256', octets));
/** Arweave's gateways put a script of their own, against robots, into every page on its way. The page itself has none. */
const withoutScripts = octets => utf8(new TextDecoder().decode(octets).replace(/<script\b[^>]*><\/script>/g, ''));

const COLLECTION = 'collection.json'; // where a marketplace looks for the page about all of them

/** portraits, pathsOf, pictures, about, says and rarity: see collection.js. words: what Hookit's page says about the coin. */
export async function createArt({ store, portraits, pathsOf, pictures, about, says, rarity, words }) {
  let jwk = await store.get('key');
  if (!jwk) await store.set('key', jwk = await createKey());
  const arweave = await createArweave(jwk);
  const drawn = ({ row, title }) => ({ still: utf8(still(row)), living: utf8(living(row, title)) });

  // ---- what there is to do
  let octets = 0;
  const prints = [];
  for (const portrait of portraits) {
    const { still, living } = drawn(portrait);
    octets += still.length + living.length + 800 + 3 * HEAD;
    prints.push(...await Promise.all([still, living, utf8(description({ ...portrait, still: '', living: '', about }))].map(async octets => base64url(await digest(octets)))));
  }
  // What is said about all of them can change without the portraits having to go up again.
  const print = base64url(await digest(utf8(prints.join()))), shown = await Promise.all(Object.entries(pictures).map(async ([name, file]) => [name, await octetsOf(file)]));
  const edition = base64url(await digest(utf8(JSON.stringify([await Promise.all(shown.map(async ([name, octets]) => [name, base64url(await digest(octets))])), says, rarity, words]))));
  const files = portraits.length * 3 + shown.length + 3; // the page about all of them, the folder and the card of the coin
  const done = await store.all(print + ':');
  const keep = async (name, id) => { done.set(name, id); await store.set(print + ':' + name, id); };
  const left = () => portraits.filter(({ key }) => !done.has('portrait ' + key));

  async function uploadPortrait(portrait) {
    const { still, living } = drawn(portrait), [a, b] = await Promise.all([arweave.sign(still, TYPES.still), arweave.sign(living, TYPES.living)]);
    const said = await arweave.sign(utf8(description({ ...portrait, still: a.id, living: b.id, about })), TYPES.words);
    await Promise.all([a, b, said].map(arweave.upload));
    await keep('portrait ' + portrait.key, said.id);
  }

  const its = name => name + ' ' + edition, has = name => done.has(its(name)), idOf = name => done.get(its(name));
  const once = async (name, make) => { if (!has(name)) await keep(its(name), await arweave.upload(await make())); return idOf(name); };

  return {
    address: arweave.address, files, print,
    get finished() { return has('folder') && has('card'); },
    get folder() { return has('folder') ? 'ar://' + idOf('folder') + '/' : ''; },
    get card() { return has('card') ? GATEWAY + idOf('card') : ''; },
    get done() { return portraits.length - left().length; },
    total: portraits.length,

    /** { dollars, enough, cents }: what the rest costs, whether the credit covers it, and what to pay otherwise. */
    async price() {
      const share = left().length / portraits.length, [{ dollars, credit }, balance] = await Promise.all([arweave.price(octets * share + 900000, Math.ceil(files * share)), arweave.credit()]);
      return { dollars, enough: balance >= credit, cents: Math.max(LEAST, Math.ceil(dollars * SPARE * 100)) };
    },
    checkout: (cents, back) => arweave.checkout(cents, back),

    /** Uploads whatever is missing. step() is called after every portrait. stopped() ends it early, and so does the
        first problem. Either way nothing is under way any more when this comes back. */
    async upload(step, stopped = () => false) {
      const waiting = left();
      let problem = null;
      const lane = async () => { while (waiting.length && !problem && !stopped()) { try { await uploadPortrait(waiting.shift()); step(); } catch (error) { problem ||= error; } } };
      await Promise.all(Array.from({ length: AT_ONCE }, lane));
      if (problem) throw problem;
      if (stopped()) return false;
      const { paths, fallback } = pathsOf(key => done.get('portrait ' + key)), urls = {}, said = json => arweave.sign(utf8(JSON.stringify(json)), TYPES.words);
      for (const [name, octets] of shown) urls[name] = GATEWAY + await once('picture ' + name, () => arweave.sign(octets, TYPES.picture));
      const { card, ...page } = urls, whole = await once('page', () => said({ name: words.name, description: says, ...page, ...words.website && { external_link: words.website }, ...rarity && { rarity } }));
      await once('folder', () => arweave.sign(folderOf({ paths: { ...paths, [COLLECTION]: whole }, fallback }), FOLDER_TYPE));
      // The coin carries the address of its card for good.
      await once('card', () => said({ ...words, image: card }));
      step();
      return true;
    },

    /** Reads some portraits back the way a marketplace does and compares them with what they should be. Arweave can
        take a few minutes until it serves something new. Throws when one is not right. */
    async verify(say) {
      const end = Date.now() + PATIENCE, from = GATEWAY + idOf('folder') + '/', { paths } = pathsOf(key => key), names = Object.keys(paths);
      const chosen = [names[0], names.at(-1), ...Array.from({ length: Math.min(SAMPLES, names.length - 2) }, () => names[Math.floor(Math.random() * names.length)])];
      const load = async url => {
        for (;;) {
          const answer = await fetch(url, { cache: 'no-store' }).catch(() => null);
          if (answer?.ok) return new Uint8Array(await answer.arrayBuffer());
          if (Date.now() > end) throw Error('Arweave does not serve ' + url + ' yet');
          say('Arweave has the files and is still spreading them. This can take a few minutes.');
          await wait(8000);
        }
      };
      const same = (a, b) => a.length === b.length && a.every((octet, i) => octet === b[i]);
      for (const [i, name] of chosen.entries()) {
        const portrait = portraits.find(({ key }) => key === paths[name]), should = drawn(portrait), said = JSON.parse(new TextDecoder().decode(await load(from + name)));
        const [a, b] = await Promise.all([load(said.image.replace('ar://', GATEWAY)), load(said.animation_url.replace('ar://', GATEWAY))]);
        if (said.name !== portrait.title || !same(a, should.still) || !same(withoutScripts(b), should.living)) throw Error('Number ' + name + ' is not what it should be');
        say('Read back ' + (i + 1) + ' of ' + chosen.length + ' and compared them byte by byte.');
      }
      const [shown, page] = await Promise.all([GATEWAY + idOf('card'), from + COLLECTION].map(async url => JSON.parse(new TextDecoder().decode(await load(url)))));
      if (shown.name !== words.name || page.description !== says) throw Error('What is said about the coin is not what it should be');
      await keep(its('verified'), String(Date.now()));
    },
    get verified() { return has('verified'); },
  };
}
