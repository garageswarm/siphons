// Amounts of money and time, written the way people read them.

/** 0.004716, 1.42, 0: small amounts keep their first digits. */
export function ether(n) {
  if (!n) return '0';
  return n.toFixed(n >= 1 ? 3 : Math.min(3 + Math.floor(-Math.log10(n)), 8)).replace(/\.?0+$/, '');
}
export const dollars = n => '$' + (n >= 1000 ? Math.round(n).toLocaleString('en-US') : n >= 100 ? n.toFixed(0) : n.toFixed(2));
/** Whole coins from ten up, a few digits below. */
export const coins = n => n >= 10 || !n ? Math.floor(n).toLocaleString('en-US') : n >= 1 ? n.toFixed(1) : ether(n);
/** 12, 2.47, 0.0344 */
export const part = n => n < 1 ? ether(n) : n.toLocaleString('en-US', { maximumFractionDigits: 2 });
/** 3 creatures, 0.41 of a creature, 2.5 creatures */
export const creatures = n => part(n) + (n < 1 ? ' of a creature' : ' creature' + (n === 1 ? '' : 's'));
/** 0x12ab…cd34 */
export const short = address => address.slice(0, 6) + '…' + address.slice(-4);
/** 9:59 */
export const clock = seconds => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
/** One, two and three */
export const listed = words => words.length < 2 ? words.join('') : words.slice(0, -1).join(', ') + ' and ' + words.at(-1);

/** 3 days, 5 hours, 12 minutes */
export function span(days) {
  const [n, unit] = days >= 1 ? [days, 'day'] : days >= 1 / 24 ? [days * 24, 'hour'] : [Math.max(days * 1440, 1), 'minute'], whole = Math.round(n);
  return whole + ' ' + unit + (whole === 1 ? '' : 's');
}
/** Thursday, December 31, 1:00 PM, on the visitor's own clock. */
export const moment = date => date.toLocaleString('en-US', { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
