// Keccak-256, the way Ethereum uses it. Slow, and small enough to read.
const MASK = (1n << 64n) - 1n, turn = (x, n) => n ? (x << BigInt(n) | x >> BigInt(64 - n)) & MASK : x;
const ROUNDS = (() => { let r = 1; const bit = () => { const b = r & 1; r = r << 1 ^ (r >> 7) * 0x171; return b; }; return Array.from({ length: 24 }, () => { let c = 0n; for (let j = 0; j < 7; j++) if (bit()) c ^= 1n << BigInt(2 ** j - 1); return c; }); })();
/** The first so many bytes of it, in hex. what: a text, or bytes. */
export function keccak(what, bytes = 4) {
  const octets = [...typeof what === 'string' ? new TextEncoder().encode(what) : what], a = Array(25).fill(0n), full = Array(Math.ceil((octets.length + 1) / 136) * 136).fill(0);
  octets.forEach((x, i) => { full[i] = x; }); full[octets.length] ^= 1; full[full.length - 1] ^= 0x80;
  for (let at = 0; at < full.length; at += 136) {
    for (let i = 0; i < 17; i++) a[i] ^= full.slice(at + i * 8, at + i * 8 + 8).reduceRight((sum, x) => sum << 8n | BigInt(x), 0n);
    for (const constant of ROUNDS) {
      const c = [0, 1, 2, 3, 4].map(x => a[x] ^ a[x + 5] ^ a[x + 10] ^ a[x + 15] ^ a[x + 20]);
      for (let i = 0; i < 25; i++) a[i] ^= c[(i + 4) % 5] ^ turn(c[(i + 1) % 5], 1);
      let [x, y, held] = [1, 0, a[1]];
      for (let t = 0; t < 24; t++) { [x, y] = [y, (2 * x + 3 * y) % 5]; const next = a[x + 5 * y]; a[x + 5 * y] = turn(held, (t + 1) * (t + 2) / 2 % 64); held = next; }
      for (let row = 0; row < 25; row += 5) { const line = a.slice(row, row + 5); for (let i = 0; i < 5; i++) a[row + i] = line[i] ^ ~line[(i + 1) % 5] & MASK & line[(i + 2) % 5]; }
      a[0] ^= constant;
    }
  }
  return Array.from({ length: bytes }, (_, i) => Number(a[i >> 3] >> BigInt(8 * (i & 7)) & 255n).toString(16).padStart(2, '0')).join('');
}
if (keccak('transfer(address,uint256)') !== 'a9059cbb') throw Error('This Keccak is wrong');
