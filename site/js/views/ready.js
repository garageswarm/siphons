// Before the launch: what one needs for it, checked ahead of time, so that nobody has to look for a bridge while everybody
// else is buying.
import { OPENS } from '../config.js';
import { coins, ether, moment, short } from '../lib/amounts.js';
import { el, fill } from '../lib/dom.js';
import { BRIDGE_HELP } from '../ink/network.js';

const ENOUGH = { ETH: .002, HKT: 600 }; // about one creature in the first minutes, opening fee included
const stamp = date => date.toISOString().replace(/[-:]|\.\d+/g, '');

/** The hour that matters, for a calendar. */
function calendar() {
  const event = (at, minutes, title) => ['BEGIN:VEVENT', 'UID:' + stamp(new Date(at)) + '@siphons', 'DTSTAMP:' + stamp(new Date()), 'DTSTART:' + stamp(new Date(at)), 'DTEND:' + stamp(new Date(+new Date(at) + minutes * 60000)), 'SUMMARY:' + title, 'URL:' + location.origin + location.pathname, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + title, 'TRIGGER:-PT10M', 'END:VALARM', 'END:VEVENT'];
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Siphons//EN', ...event(OPENS, 60, 'Siphons opens'), 'END:VCALENDAR'];
  return URL.createObjectURL(new Blob([lines.join('\r\n') + '\r\n'], { type: 'text/calendar' }));
}

/** purse(address): resolves to { ETH, HKT } on Ink. */
export function createReady(section, { wallet, connect, purse }) {
  const title = el('h2', { tabindex: -1 }, 'Be ready on ' + new Date(OPENS).toLocaleString('en-US', { weekday: 'long' })), list = el('ol', { class: 'needs' });
  const go = el('button', { class: 'btn main', onclick: async () => { await connect(); look(); } }), save = el('a', { class: 'btn', href: calendar(), download: 'siphons.ics' }, 'Put it in my calendar');
  fill(section, title, el('p', { class: 'soft measure' }, 'It opens ' + moment(new Date(OPENS)) + ', your time. Whoever has these three things by then only has to press one button.'), list, el('div', { class: 'acts' }, go, save));
  let has = null;

  const step = (done, name, more) => el('li', { class: done ? 'done' : '' }, el('b', {}, name), el('span', { class: 'soft' }, more));
  function draw() {
    const { account } = wallet, enough = has && Object.keys(ENOUGH).some(kind => has[kind] >= ENOUGH[kind]);
    fill(list,
      step(!!account, 'A wallet', account ? short(account) + ' is connected.' : 'MetaMask, Rabby or any other. On a phone, open this page inside it.'),
      step(!!account, 'Ink', account ? 'Your wallet knows the way.' : 'The network it runs on. Connecting adds it to your wallet.'),
      step(enough, 'ETH or HKT on Ink', has ? ether(has.ETH) + ' ETH and ' + coins(has.HKT) + ' HKT are there.' + (enough ? '' : ' That is not enough for a whole creature yet, but any amount works.') : ['Either will do, and any amount. ', el('a', { href: BRIDGE_HELP, target: '_blank', rel: 'noopener' }, 'How to get ETH onto Ink')]));
    go.textContent = !account ? 'Connect and check' : 'Check again';
  }
  async function look() {
    has = wallet.account ? await purse(wallet.account).catch(() => null) : null;
    draw();
  }
  wallet.changed.on(look);
  look();
}
