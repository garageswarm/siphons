// The few things that differ from one place to another, and the facts about the launch.

/** The wallet that launches the coin. The page follows the first coin with this ticker that this wallet launches for our
    creatures, and no other. Until there is one, the page says that it is not live yet. */
export const MAKER = '0x6a6536a9A883fC0f575fD0eE88957130F004DCD5';
export const SYMBOL = 'SIPHON';

/** The coin, now that it is live: id is Hookit's number for the launch. With this the page need not look for it first, so it
    opens much faster. null: it looks for the coin by the two above. */
export const COIN = { token: '0xECFEF29306BFC7b8d4cE714A289a54f251e06338', id: 111, creatures: '0x14ecc39161A4AC8B33c32952E37629CeE2B8eE19' };

/** When it opens, in UTC, like '2026-12-28T18:00:00Z'. Empty means: the page names no time. */
export const OPENS = '';
