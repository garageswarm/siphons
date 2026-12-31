// Checks BASE in src/parts/Pad.sol and the bits in src/recipes/Bits.sol against Hookit's own kit: node tools/modules.mjs
import { readFileSync } from 'node:fs';
import { buildHookConfig, decodeHookConfig } from 'hookit-launch-sdk';

/** What Hookit's kit says for a coin of ours whose own fee of 2% goes to these, in hundredths of a percent of it. */
const kit = ({ holders, pool, burned, forwarded }) => decodeHookConfig(buildHookConfig({
	hookTaxBps: 200, antiMev: true,
	holderAirdrop: { potBps: holders, epochSeconds: 3600 }, deepenLps: { potBps: pool }, autoBurn: { potBps: burned },
}, { plugins: [{ moduleId: 37, potBps: forwarded }] })).modules;

/** What the contracts say: BASE of Pad, and what the recipe adds to it (see Bits). */
const base = BigInt(readFileSync(new URL('../src/parts/Pad.sol', import.meta.url), 'utf8').match(/BASE = (0x[0-9a-f]+);/)[1]);
const ours = ({ holders, pool, burned }) => base
	| 1n << 111n | BigInt(burned) << 113n
	| 1n << 145n | BigInt(holders) << 146n | 3600n << 228n
	| 1n << 112n | BigInt(pool) << 129n;

for (const [name, split] of Object.entries({
	'a coin paired with a stock': { holders: 3500, pool: 2500, burned: 500, forwarded: 3500 },
	'a coin paired with anything else': { holders: 3500, pool: 4000, burned: 500, forwarded: 2000 },
})) {
	const [a, b] = [kit(split), ours(split)];
	console.log(`${a === b ? 'same' : 'DIFFERENT'}  ${name}  0x${a.toString(16)}`);
	if (a !== b) { console.log(`           ours would be 0x${b.toString(16)}`); process.exitCode = 1; }
}
