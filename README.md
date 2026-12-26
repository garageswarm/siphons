# Siphons, 151 from the deep

10,000 creatures of 151 species on Ink, and the deeper a species lives, the fewer of it there are. One coin brings up one of them at random, about three seconds later. Trading pays HKT to everybody who holds, and the more different species you have, the deeper you get paid.

- `contracts` is everything that runs on Ink around the coin, with its tests. [Start there.](contracts/README.md)
- `site/art` deals the traits of all 10,000 from one number and draws them. The same code goes onto Ink.
- `site/desk/drawing.js` is that code the way it goes onto Ink, and the one address where it can lie.
- `tools` packs it, and checks it.

## Check it yourself

    npm install
    node tools/drawing.mjs            # packs the code again and compares the pieces and the address
    node tools/unique.mjs             # deals from a random number, draws all 10,000, and looks for two that are alike
    node tools/verify.mjs 0x…         # after the launch: takes the code and Pyth's number from Ink, deals, and compares
    cd contracts && npm install && npm test

It needs Node 22.

## Licenses

Code MIT, art CC0.
