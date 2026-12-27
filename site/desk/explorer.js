// Hands the source of our contracts to Ink's explorer, so that everybody can read there what they do. Nothing depends on
// it, and anybody can do it again at any time.
import { CHAIN } from '../js/ink/network.js';

const COMPILER = 'v0.8.26+commit.8a97fa7a', TRIES = 6, PAUSE = 5000; // the explorer has to have seen the contract first
const wait = ms => new Promise(done => setTimeout(done, ms));

/** name: Looks, Siphons, Till or Booth, which are all in desk/source.json. Resolves to whether the explorer has taken it. */
export async function publishSource(name, address) {
  // The explorer only takes a file of exactly this kind, and servers like to add the way it is written.
  const file = new Blob([await (await fetch(new URL('source.json', import.meta.url))).arrayBuffer()], { type: 'application/json' });
  for (let i = 0; i < TRIES; i++) {
    const form = new FormData();
    for (const [key, value] of Object.entries({ compiler_version: COMPILER, contract_name: 'src/' + name + '.sol:' + name, autodetect_constructor_args: 'true', license_type: 'mit' })) form.append(key, value);
    form.append('files[0]', file, 'siphons.json');
    try {
      const answer = await fetch(CHAIN.blockExplorerUrls[0] + '/api/v2/smart-contracts/' + address + '/verification/via/standard-input', { method: 'POST', body: form });
      if (answer.ok && /started|verified/i.test((await answer.json()).message)) return true; // it says no with a 200 as well
    } catch { /* once more */ }
    await wait(PAUSE);
  }
  return false;
}
