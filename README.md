# Siphons, 151 from the deep

10,000 creatures of 151 species on Ink, and the deeper a species lives, the fewer of it there are. One coin brings up one of them at random, about three seconds later. Trading pays HKT to everybody who holds, and the more different species you have, the deeper you get paid.

**[siphons.ink](https://siphons.ink/)** is the only page. Coins trade on [Hookit](https://www.hookit.fun), creatures on OpenSea, and the page itself sells nothing.

- `contracts` is everything that runs on Ink around the coin, with its tests. [Start there.](contracts/README.md)
- `audits` is what others found in them, and what became of it.
- `site` is the page, as it is online. `site/art` deals the traits of all 10,000 from one number and draws them, and the same code goes onto Ink. `site/desk` launches.
- `type` makes the font in which the name of any of the 151 is the creature.
- `tools` packs and checks.

## Check it yourself

    npm install
    node tools/drawing.mjs            # packs the code again and compares the pieces and the address
    node tools/unique.mjs             # deals from a random number, draws all 10,000, and looks for two that are alike
    node tools/verify.mjs 0x…         # after the launch: takes the code and Pyth's number from Ink, deals, and compares
    cd contracts && npm install && npm test

It needs Node 22.

## Licenses

Code MIT, art CC0. The fonts are under the SIL Open Font License 1.1: Bagel Fat One, Figtree, and Siphons Deep, which is made of the first.

The glints that some creatures wear are a bow to [Bibos](https://bibos.xyz), who glowed on chain, in the public domain, long before.
