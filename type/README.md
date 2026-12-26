# Siphons Deep

A font in which the name of any of the 151 is the creature. Write "a kraken and two sea otters" in any program that knows fonts with colors, and there they are. The letters are Bagel Fat One. The creatures are the ones of the site, traced. The page [Write](https://garageswarm.github.io/siphons/#write) has a field to try it, and the file to install.

## How it works

- `pictures.py` asks the site for all 151 as it draws them, and for the other names that people use for some of them (`site/js/model/names.js`).
- `shapes.py` turns light and shade into twenty tones, so that a rare one like the white of a fang keeps a tone of its own, and traces them (vtracer).
- `words.py` has every way to write a name that counts: kraken, Kraken, KRAKEN, and krakens for two of them.
- `rules.py` writes the OpenType rules: a name that stands alone becomes one glyph, its plural two. Part of another word, like krakenish, stays as it is. The rules sit in `calt` and `ccmp`, which are on by default.
- `make.py` puts it together: about 170 flat shapes for each creature (COLR version 0, which all browsers and systems know), and a black shape for programs that know no colors.

## Making it

    pip install fonttools brotli vtracer pillow numpy playwright uharfbuzz
    python3 -m http.server 8775 --directory ../site &     # or tests/serve.py
    python3 make.py                                       # writes ../site/fonts/siphons-deep.ttf and .woff2, in two minutes
    python3 check.py                                      # shapes every name in every spelling
    python3 look.py .                                     # writes them all with Chrome and takes a picture

While somebody types letter by letter, Chrome only shapes the letters that are new. A field on a page has to make it look at the whole text again: `spell()` in `site/js/art/letters.js`.

## License

SIL Open Font License 1.1, like Bagel Fat One. The drawings are CC0.
