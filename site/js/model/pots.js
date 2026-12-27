// The six pots, by the same rules as contracts/src/parts/Pots.sol. The first one is for every creature alike, the other
// five for all creatures of everybody who has enough different species.

/** How many different species it takes to share a deep pot. */
export const NEEDS = [3, 10, 30, 75, 151];
/** What each pot gets of the HKT that comes in. */
export const PARTS = [.6, ...NEEDS.map(() => .08)];
const EASE = [1, ...NEEDS.map(() => 10)]; // days after which half of what was in a pot has come out

/** How many deep pots a number of species reaches. */
export const reached = species => NEEDS.filter(need => species >= need).length;
/** How many of somebody's creatures a pot pays: all of them, or none where there are not enough species. */
export const sharesIn = (pot, { creatures, species }) => pot && species < NEEDS[pot - 1] ? 0 : creatures;
/** What a pot lets out in some days. */
export const flow = (pot, inside, days) => inside * days / (days + EASE[pot]);

/** Every deep pot from where somebody stands: [{ need, short, reached, pays }]. short: how many species are missing for it. pays: HKT
    a day for the creatures they have now, once they share it. */
export const levels = (pots, { creatures, species }) => NEEDS.map((need, i) => {
  const { inside, shares } = pots[i + 1], short = Math.max(need - species, 0), all = short ? shares + creatures : Math.max(shares, creatures);
  return { need, short, reached: !short, pays: creatures && flow(i + 1, inside, 1) * creatures / all };
});

/** HKT a day for somebody out of all six. pots: [{ inside, shares }], who: { creatures, species } */
export const income = (pots, who) => pots.reduce((sum, { inside, shares }, pot) => {
  const mine = sharesIn(pot, who);
  return mine ? sum + flow(pot, inside, 1) * mine / Math.max(shares, mine) : sum;
}, 0);
