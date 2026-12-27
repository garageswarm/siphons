// Doubles for others. The visitor picks which of them go, so nobody loses one they wanted to keep.
import { othersFor } from '../model/world.js';

/** What to press for it, see js/ui/act.js, or null while the doubles do not pay for anybody else. */
export const rerolling = (state, deeds) => othersFor(state.doubles.length, state) > 0 ? { label: 'Reroll my ' + (state.doubles.length === 1 ? 'double' : 'doubles'), does: () => deeds.letGo('others'), main: true } : null;
