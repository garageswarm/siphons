// The dress rehearsal: the very transactions that will be signed, and then what people do with it, on a copy of live Ink.
// They use the site's own code to do so, so that is rehearsed as well.
import { addressAt, call, numberAt, refusal, table as rows, textAt } from '../js/ink/abi.js';
import { ask, createCoin, wei } from '../js/ink/coin.js';
import { HKT, HOOKIT, NOBODY, PYTH } from '../js/ink/network.js';
import { createSiphons } from '../js/ink/siphons.js';
import { createLive } from '../js/live/index.js';
import { trades } from '../js/live/trades.js';
import { speciesOf } from '../js/model/species.js';
import { createCopy } from './copy-of-ink.js';
import { creaturesAreRight, enforcing, fitting, launching, opening, placing, progress } from './launch.js';

const RICH = '0x8ac7230489e80000', HOUR = 3600, DAY = 86400; // ten ETH for everybody
const [ANN, BEN, CAT, SHOP] = Array.from({ length: 4 }, (_, i) => '0x' + 'a11ce'.padEnd(39, '0') + (i + 1));
const HANDFUL = 11; // creatures: enough for a few species
const GAS = [750000, 250000]; // what Pyth gives an answer: for any, and for each creature
const TRANSFER = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef'; // Transfer(address,address,uint256)

const same = (one, other) => one.toLowerCase() === other.toLowerCase();
/** All tokens that came to somebody. logs: what the contracts said, see copy-of-ink.js. */
const arrivals = (logs, who) => logs.filter(({ topics }) => topics[0] === TRANSFER && topics.length === 3 && same(addressAt(topics[2]), who)).map(({ address, topics, data }) => ({ token: address, by: addressAt(topics[1]), amount: numberAt(data) }));

/** say(sentence, worked) is called for everything that was checked. Resolves to true when all of it worked. creatures: their
    contract, if it is up already. looks: the contract with everybody's looks, list: its SHA-256, table: see js/model/table.js. */
export async function rehearse({ rpc, from, plan, card, folder, looks, list, creatures, table }, say) {
  const copy = await createCopy(rpc), { signs, later } = copy;
  let good = true;
  const check = (sentence, worked) => { good &&= !!worked; say(sentence, !!worked); return !!worked; };
  const holding = async (coin, who) => numberAt(await copy.rpc.call(ask(coin, 'balanceOf(address)', who)));
  /** Why Ink would say no to a transaction, or '' if it would not. */
  const refuses = async (who, transaction) => { try { await copy.rpc.call({ from: who, ...transaction }); return ''; } catch (error) { if (!error.refused) throw error; return refusal(error.data) || 'refused'; } };
  await copy.happen(1, [], Object.fromEntries([from, ANN, BEN, CAT, SHOP].map(who => [who, { balance: RICH }])));
  const had = await holding(HKT, from);

  // ---- the launch

  if (!creatures) {
    const placed = await signs(from, placing(plan, { folder, looks, list }));
    creatures = placed.logs?.[0]?.address;
    if (!check('The contract with the creatures stands', placed.worked && creatures)) return false;
  }
  check('It belongs to this wallet, and it knows its pictures and Pyth’s number', await creaturesAreRight(copy.rpc, creatures, { plan, maker: from, folder, looks, list }));
  const fit = await fitting({ rpc: copy.rpc, from, plan, card, creatures }), launched = await signs(from, launching(plan, fit.card, creatures));
  if (!check('The coin launches, at the address it was meant to get', launched.worked && addressAt(launched.data, 1).toLowerCase() === fit.token.toLowerCase())) return false;
  const found = { token: fit.token, id: Number(numberAt(launched.data)), creatures }, state = await progress(copy.rpc, found, plan);
  check('Fee, split and limits are exactly the chosen ones', state.settings && state.above);
  check('The pots’ part of every trade goes to the creatures, and nobody holds the key to point it elsewhere', state.sent);
  check('The creatures take no other coin', await refuses(from, opening(creatures, HKT)) === 'WrongCoin');

  // ---- people come

  const coin = await createCoin({ rpc: copy.rpc, ...found }), siphons = await createSiphons({ rpc: copy.rpc, address: creatures, coin });
  let luck = 0, silent = false;
  /** Pyth answers a few seconds later, with a made up number and no more gas than it was asked for. */
  async function answered(result) {
    if (result.worked && !silent) for (const { draw, many } of siphons.divesIn(result)) {
      const [answer] = await copy.happen(3, [{ from: PYTH.contract, gas: '0x' + (GAS[0] + GAS[1] * many).toString(16), ...ask(creatures, '_entropyCallback(uint64,address,bytes32)', draw, PYTH.drawer, '0x' + (++luck).toString(16).padStart(2, '0').repeat(32)) }]);
      if (!answer.worked) check('Pyth’s answer gets through', false);
    }
  }
  /** Somebody with the page open. */
  async function visitor(who) {
    let said = '';
    const world = await createLive({ ink: { rpc: copy.rpc, wallet: copy.wallet(who, answered) }, coin, siphons, table, say: text => { said = text || said; }, extra: trades });
    return { ...world, who, get said() { return said; } };
  }
  /** What came up: the new numbers, or nothing. */
  const up = async dive => dive ? await (await dive).up : [];
  const named = number => { const { skin, species } = table.row(number); return skin + ' ' + species; }, listed = numbers => numbers.slice(0, 3).map(named).join(', ') + (numbers.length > 3 ? ' and ' + (numbers.length - 3) + ' more' : '');
  const people = [];
  try {
    const ann = await visitor(ANN); people.push(ann);
    const { opening: rush } = ann.look();
    check('It is open, and the fee starts at ' + rush.fee.toFixed(0) + '%', rush.fee > coin.fee + 1 && rush.left > 0);
    const [first] = await up(await ann.buy({ money: 'ETH', many: 1 }));
    if (!check(first ? 'In that very minute somebody buys one, and up comes ' + named(first) : 'In that very minute somebody buys one. ' + ann.said, !!first)) return false;
    check('The first purchase has shown the coin to the creatures', (await progress(copy.rpc, found, plan)).opened);
    const { toll } = ann.look();
    check('Throwing back costs ' + Math.round(toll * 100) + '% of a coin while everybody rushes in', toll > .8);
    await later(610); await ann.see();
    const many = await up(await ann.buy({ money: 'ETH', many: HANDFUL })), calm = ann.look();
    check('Ten minutes later the fee is ' + coin.fee + '%, and throwing back costs ' + Math.round(calm.toll * 100) + '%', calm.opening.left === 0 && calm.opening.fee === 3 && calm.toll === .05);
    check(many.length === HANDFUL ? HANDFUL + ' at once: ' + listed(many) : HANDFUL + ' at once. ' + ann.said, many.length === HANDFUL && new Set(calm.numbers).size === HANDFUL + 1);

    // ---- the two ways to reroll. Hookit trades like on its own page
    const swap = (who, from, to, given, hops) => ({ to: HOOKIT.router, value: '0x' + (from === NOBODY ? wei(given) : 0n).toString(16), data: call('swapExactIn(address,address,uint256,uint256,(address,uint256,uint8,uint160)[],address,address,uint256)', from, to, wei(given), 1, rows(hops), who, NOBODY, copy.time + HOUR) });
    const back = calm.numbers.slice(0, 3), others = await up(await ann.reroll(back));
    check(others.length ? 'Three go back into the water, and up come ' + listed(others) : 'Three go back into the water. ' + ann.said, others.length >= 2 && ann.look().numbers.length === HANDFUL + 1 - 3 + others.length);
    // Rerolling burns a part of a coin. With nothing left over here for that, it has to come out of the wallet first.
    await signs(ANN, swap(ANN, NOBODY, found.token, .001, [[NOBODY, 1, 0, 0], [HOOKIT.factory, found.id, 0, 0]])); await ann.see(); await ann.takeOut([]);
    const one = ann.look().numbers[0], before = copy.sent, [now] = await up(await ann.restyle(one));
    check(now ? named(one) + ' becomes ' + named(now) + ', and the wallet pays for that' : 'One gets other looks. ' + ann.said, now && now !== one && speciesOf(now) === speciesOf(one) && copy.sent === before + 3);

    // ---- with HKT, and with coins from Hookit's own page
    await signs(BEN, swap(BEN, NOBODY, HKT, .01, [[NOBODY, 1, 0, 0]]));
    const ben = await visitor(BEN); people.push(ben);
    const forHkt = await ben.buy({ money: 'HKT', given: 2000 }), came = await up(forHkt);
    check(forHkt ? '2,000 HKT buy ' + forHkt.coins.toFixed(2) + ' coins and bring up ' + (listed(came) || 'nobody yet') : 'Buying with HKT. ' + ben.said, forHkt && came.length === forHkt.many && Math.abs(ben.look().change + came.length - forHkt.coins) < .2);
    await signs(CAT, swap(CAT, NOBODY, found.token, .003, [[NOBODY, 1, 0, 0], [HOOKIT.factory, found.id, 0, 0]]));
    const cat = await visitor(CAT); people.push(cat);
    const { loose } = cat.look().wallet, hers = await up(await cat.bringUp());
    check(hers.length ? 'Coins bought on Hookit’s own page bring up creatures here: ' + listed(hers) : 'Coins bought on Hookit’s own page. ' + cat.said, loose >= 1 && hers.length === Math.floor(loose));

    // ---- the money
    await later(2 * DAY); await ann.see();
    const { pots, fromPots, wallet: { waiting } } = ann.look(), held = await holding(HKT, ANN), got = await ann.collect();
    check('The pots are filling up, and pay everybody who holds', pots.every(({ inside }) => inside > 0) && fromPots > 0);
    check('Two days later ' + Math.floor(waiting) + ' HKT wait for the first one, and come when she asks', got > 0 && await holding(HKT, ANN) > held);
    const sum = () => siphons.read().then(({ pots }) => pots.reduce((all, { inside }) => all + inside, 0)), was = await sum();
    await signs(SHOP, { to: siphons.booth, value: '0x' + wei(.01).toString(16) });
    await signs(SHOP, siphons.claim(BEN));
    check('What marketplaces pay turns into HKT for the pots', await sum() > was);
    const { numbers: [goes, ...stay], wallet: { loose: already } } = ann.look(), out = await ann.takeOut([goes]), { loose: free, allLoose } = ann.look().wallet;
    check(out ? named(goes) + ' goes back, ' + out.coins.toFixed(2) + ' coins come into the wallet for it, and everybody else stays' : 'Taking a coin out. ' + ann.said, out && ann.look().numbers.join() === stay.join() && Math.abs(free - already - out.coins) < 1e-6);
    await signs(ANN, ask(found.token, 'approve(address,uint256)', HOOKIT.router, allLoose));
    check('And Hookit buys them', (await signs(ANN, swap(ANN, found.token, NOBODY, allLoose, [[HOOKIT.factory, found.id, 0, 0], [NOBODY, 1, 0, 0]]))).worked && await holding(found.token, ANN) === 0n);

    // ---- marketplaces
    const mine = ann.look().numbers[0], move = who => ask(creatures, 'transferFrom(address,address,uint256)', ANN, who, mine);
    await signs(ANN, ask(creatures, 'setApprovalForAll(address,bool)', SHOP, 1));
    const enforced = await signs(from, enforcing(creatures));
    check('A marketplace that does not pay the fee cannot sell a creature. Its holder can still send it to anybody', enforced.worked && !await refuses(ANN, move(BEN)) && !!await refuses(SHOP, move(BEN)));
    check('Marketplaces find the picture that the site shows', textAt(await copy.rpc.call(ask(creatures, 'tokenURI(uint256)', mine))) === folder + mine);

    // ---- when Pyth does not answer
    silent = true;
    const stuck = await cat.buy({ money: 'ETH', many: 1 }), { change } = cat.look(), [dive] = stuck ? siphons.divesIn(await copy.rpc.receipt(copy.sent - 1)) : [];
    const early = dive && await refuses(CAT, siphons.giveUp(dive));
    await later(HOUR);
    const freed = dive && await signs(CAT, siphons.giveUp(dive)); await cat.see();
    check('Should Pyth ever not answer, the coin comes back after an hour, less the usual 5%', early === 'StillTime' && freed?.worked && cat.look().change >= change + .95 - 1e-6);

    const all = await ann.sell({ money: 'HKT', back: ann.look().numbers, everything: true }); await ann.see();
    check('In the end she sells everything', !!all && !ann.look().numbers.length && ann.look().change < 1e-6);
  } finally { for (const { stop } of people) stop(); }
  // Whoever holds HKT is paid for that by Hookit while others trade, and this wallet may well hold some. Nothing else may come to it.
  const came = arrivals(copy.logs, from), drops = came.filter(({ token, by }) => same(token, HKT) && same(by, HOOKIT.drops)), paid = drops.reduce((sum, { amount }) => sum + amount, 0n);
  check(paid ? 'The launch wallet got nothing for the launch. ' + Math.round(Number(paid) / 1e18) + ' HKT came to it meanwhile, which Hookit pays to everybody who holds HKT' : 'The launch wallet got nothing, neither HKT nor coins',
    drops.length === came.length && await holding(HKT, from) === had + paid && await holding(found.token, from) === 0n);
  return good;
}
