// What may come up: every creature in the water is as likely as any other, so it is all a matter of counting.

/** The part of those in the water whose species somebody does not have yet. water: see water.js. log: see log.js. */
export const partNew = (water, log) => water.size ? log.missing.reduce((sum, kind) => sum + water.of(kind), 0) / water.size : 0;
