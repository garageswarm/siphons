// Opens the made up world, and says what a visitor can do in it and where that is offered.
import { dollars } from '../lib/amounts.js';
import { createDeeds } from '../deeds.js';
import { sampleDeeds } from './deeds.js';
import { HANDFUL, guide } from './guide.js';
import { ASSUMED, createSample } from './index.js';

export function openSample({ table, sea, toast, go, share, reveal }) {
  const world = createSample(table), deeds = createDeeds({ world, sea, toast, reveal });
  Object.assign(deeds, sampleDeeds({ world, deeds, toast }));
  return {
    world, deeds,
    start() { const { logged, rising } = world.look(); if (!logged && !rising) deeds.take(HANDFUL); else go('species'); },
    door: () => ({ text: 'Preview', title: 'Every coin, trade and wallet on this page is made up' }),
    guide: state => guide(state, { world, deeds, share }),
    more: { missing: kind => [{ label: 'Buy one from somebody', does: () => deeds.trade(kind) }], own: () => [], any: () => [], get: { label: 'Get ' + HANDFUL + ' more', does: () => deeds.take(HANDFUL) } },
    underPots: () => 'Made up numbers, with ' + dollars(ASSUMED.trading) + ' of trading a day.',
    views: [],
  };
}
