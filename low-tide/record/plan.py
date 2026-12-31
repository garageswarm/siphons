#!/usr/bin/env python3
"""The crowd for test/Life.t.sol: who puts how much on what, and what the coins trade. It is made up, except for the owners: so many
creatures as each wallet had on Ink on December 29, 2026. Everything else that happens in the test is the contracts."""
import json, random, sys

SALT = 7
DAYS = 420
rnd = random.Random(SALT)
counts = json.load(open('record/plan.json'))['counts']

# SIPHON that people put on ideas, day by day: a crowd until the first one is up, then it calms down and comes back in waves.
puts = []
for day in range(DAYS):
    mood = 3.0 if day < 12 else 0.7 + 0.6 * abs((day % 40) - 20) / 20
    for _ in range(max(1, round(rnd.gauss(6 * mood, 2)))):
        who = min(int(rnd.paretovariate(0.55)) - 1, len(counts) - 1) if rnd.random() < .4 else rnd.randrange(len(counts))
        place = 0 if rnd.random() < .45 else rnd.randrange(12)  # the leading idea, or one of the next few
        amount = round(min(40, rnd.lognormvariate(0.2, 0.9)), 2)
        puts.append([day, who, place, int(amount * 100)])

# Dollars that a coin trades on its first day, as wide as Hookit's coins are apart, but with a crowd behind each of them.
first = [int(min(2_000_000, max(200, rnd.lognormvariate(8.6, 1.7)))) for _ in range(151)]
# The ten stocks that Hookit has a price for, and how many people like each. If there is a coin for it already, it is the next one in the list.
STOCKS = dict(zip('ABCDEFGHIJ', (22, 15, 13, 10, 8, 8, 6, 8, 6, 4)))
wish = [rnd.choices(range(10), STOCKS.values())[0] for _ in range(151)]
order = list(range(151)); rnd.shuffle(order)
for i, species in enumerate(order[:12]): wish[species] = 0 if i < 7 else i - 6  # before the first coin, which is for the first stock, most ideas are for that
json.dump({'counts': counts, 'salt': SALT, 'day': [p[0] for p in puts], 'who': [p[1] for p in puts], 'place': [p[2] for p in puts],
           'amount': [p[3] for p in puts], 'first': first, 'wish': wish, 'order': order}, open('record/plan.json', 'w'))
print(len(puts), 'puts', sum(p[3] for p in puts) / 100, 'SIPHON', sum(first), 'dollars on first days', file=sys.stderr)
