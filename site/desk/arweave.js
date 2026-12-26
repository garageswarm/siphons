// Puts files on Arweave for good, through Turbo (turbo.ardrive.io): signs each one here, shows the price, uploads.
// A file on Arweave is a "data item" as described in ANS-104. tests/arweave.mjs checks ours with the official library.

const UPLOAD = 'https://upload.ardrive.io/v1/tx/arweave', PAYMENT = 'https://payment.ardrive.io/v1';
export const GATEWAY = 'https://arweave.net/';
const PSS = { name: 'RSA-PSS', hash: 'SHA-256' }, GIB = 2 ** 30;
const TRIES = 7;

const utf8 = text => new TextEncoder().encode(text), wait = ms => new Promise(done => setTimeout(done, ms));
const digest = async (kind, octets) => new Uint8Array(await crypto.subtle.digest(kind, octets));
export const base64url = octets => { let text = ''; for (const octet of octets) text += String.fromCharCode(octet); return btoa(text).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const fromBase64url = text => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), mark => mark.charCodeAt(0));

function join(...parts) {
  const whole = new Uint8Array(parts.reduce((n, part) => n + part.length, 0));
  let at = 0;
  for (const part of parts) { whole.set(part, at); at += part.length; }
  return whole;
}

/** A number as octets, the smallest first. */
const little = (number, length) => Uint8Array.from({ length }, (_, i) => Math.floor(number / 256 ** i) % 256);

/** Arweave's way to boil a list down to one fingerprint. */
async function deepHash(part) {
  if (!Array.isArray(part)) return digest('SHA-384', join(await digest('SHA-384', utf8('blob' + part.length)), await digest('SHA-384', part)));
  let sum = await digest('SHA-384', utf8('list' + part.length));
  for (const one of part) sum = await digest('SHA-384', join(sum, await deepHash(one)));
  return sum;
}

/** Avro numbers: seven bits at a time, the smallest first, doubled so that the sign fits in the lowest bit. */
function avro(number) {
  const octets = [];
  for (let rest = number * 2; ; rest = Math.floor(rest / 128)) { if (rest < 128) { octets.push(rest); return Uint8Array.from(octets); } octets.push(rest % 128 + 128); }
}
const avroText = text => { const octets = utf8(text); return join(avro(octets.length), octets); };
const avroTags = tags => tags.length ? join(avro(tags.length), ...tags.flatMap(([name, value]) => [avroText(name), avroText(value)]), avro(0)) : new Uint8Array();

// ---- the key. It only guards what is left of the upload credit: files on Arweave cannot be changed by anybody.

export const createKey = async () => crypto.subtle.exportKey('jwk', (await crypto.subtle.generateKey({ ...PSS, modulusLength: 4096, publicExponent: Uint8Array.of(1, 0, 1) }, true, ['sign', 'verify'])).privateKey);

export async function createArweave(jwk) {
  const owner = fromBase64url(jwk.n), address = base64url(await digest('SHA-256', owner));
  const key = await crypto.subtle.importKey('jwk', { ...jwk, key_ops: ['sign'] }, PSS, false, ['sign']);

  /** One file, signed: { id, octets }. The id is where it will live. */
  async function sign(data, type) {
    const tags = [['Content-Type', type]], packed = avroTags(tags);
    const signature = new Uint8Array(await crypto.subtle.sign({ name: 'RSA-PSS', saltLength: 32 }, key, await deepHash([utf8('dataitem'), utf8('1'), utf8('1'), owner, new Uint8Array(), new Uint8Array(), packed, data])));
    return { id: base64url(await digest('SHA-256', signature)), octets: join(little(1, 2), signature, owner, Uint8Array.of(0, 0), little(tags.length, 8), little(packed.length, 8), packed, data) };
  }

  /** Uploads one signed file. Resolves to its id. Throws { poor: true } when the credit is used up. */
  async function upload({ id, octets }) {
    for (let i = 1; ; i++) {
      let answer = null;
      try { answer = await fetch(UPLOAD, { method: 'POST', headers: { 'content-type': 'application/octet-stream' }, body: octets, signal: AbortSignal.timeout(60000) }); } catch { /* no answer: try again */ }
      // 202 means that this very file is there already.
      if (answer?.ok) { const said = await answer.json().catch(() => ({})); if (said.id && said.id !== id) throw Error('Turbo stored something else'); return id; }
      if (answer?.status === 402) throw Object.assign(Error('Not enough upload credit'), { poor: true });
      if (i === TRIES || answer && answer.status < 500 && answer.status !== 429 && answer.status !== 408) throw Error('Turbo said no (' + (answer?.status || 'no answer') + ')');
      await wait(400 * 2 ** i + Math.random() * 400);
    }
  }

  return {
    address, sign, upload,
    /** What some files cost in dollars. */
    async price(octets, files) {
      const rates = await (await fetch(PAYMENT + '/rates')).json();
      const perWinc = rates.fiat.usd / Number(rates.winc);
      return { dollars: octets / GIB * rates.fiat.usd + files * Number(rates.perDataItemFeeWinc || 0) * perWinc, credit: Math.ceil(octets / GIB * Number(rates.winc) + files * Number(rates.perDataItemFeeWinc || 0)) };
    },
    /** The credit this key holds. */
    async credit() {
      const answer = await fetch(PAYMENT + '/account/balance/arweave?address=' + address);
      return answer.status === 404 ? 0 : Number((await answer.json()).winc || 0);
    },
    /** A page of Stripe's where the credit is paid for by card. */
    async checkout(cents, back) {
      const answer = await fetch(PAYMENT + '/top-up/checkout-session/' + address + '/usd/' + cents + '?uiMode=hosted&successUrl=' + encodeURIComponent(back) + '&cancelUrl=' + encodeURIComponent(back));
      const said = await answer.json();
      if (!said.paymentSession?.url) throw Error('The payment page did not open');
      return said.paymentSession.url;
    },
  };
}

/** A folder: a file that says which name leads to which id. fallback: what is shown for any other name. */
export const folderOf = ({ paths, fallback }) => utf8(JSON.stringify({ manifest: 'arweave/paths', version: fallback ? '0.2.0' : '0.1.0', ...fallback && { fallback: { id: fallback } }, paths: Object.fromEntries(Object.entries(paths).map(([name, id]) => [name, { id }])) }));
export const FOLDER_TYPE = 'application/x.arweave-manifest+json';
