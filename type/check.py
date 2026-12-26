# Shapes text with the font, the way browsers and programs do, and checks what comes out:  python3 check.py
import os, sys
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from pictures import pictures
from words import cases, words

FILE = os.path.dirname(os.path.abspath(__file__)) + '/../site/fonts/siphons-deep.ttf'
face = hb.Face(hb.Blob.from_file_path(FILE)); font = hb.Font(face); tables = TTFont(FILE); order = tables.getGlyphOrder(); stacks = tables['COLR'].ColorLayers; fails = 0

def creatures(text, features=None):
    """The creatures in a line, as glyph names, and how many glyphs there are besides."""
    line = hb.Buffer(); line.add_str(text); line.guess_segment_properties(); hb.shape(font, line, features or {}); names = [order[g.codepoint] for g in line.glyph_infos]
    return [n for n in names if n in stacks], len([n for n in names if n not in stacks])

def check(text, creatures_wanted, rest=None, **features):
    global fails; got, other = creatures(text, features)
    if len(got) != creatures_wanted or (rest is not None and other != rest): fails += 1; print('FAIL', repr(text), got, other)
    return got

# The names of the species come with the font: its glyphs stand in the order of depth.
drawn, also = pictures(64); all_words = words([name for name, _ in drawn], also); by_name = {}
for name, spelling, two in all_words:
    for form in cases(spelling):
        got = check(form, 2 if two else 1, 0); by_name.setdefault(name, set()).update(got)
        check(f'A {form}, and more.', 2 if two else 1); check(f'x{form}', 0) if ' ' not in form else None; check(form + 'x', 0) if ' ' not in form else None
        check(form, 2 if two else 1, 0, calt=False); check(form, 2 if two else 1, 0, ccmp=False)
for name, glyphs in by_name.items():
    if len(glyphs) != 1: fails += 1; print('FAIL', name, 'has', glyphs)
if len({g for glyphs in by_name.values() for g in glyphs}) != 151: fails += 1; print('FAIL not 151 of them')
check("Kraken's", 1, 2); check('Kraken’s', 1, 2); check('krakenish', 0, 9); check('great white sharks', 2, 0); check('"kraken"', 1, 2); check('kraken/angler', 2, 1); check('#kraken', 1, 1); check('KrAkEn', 0, 6); check('kraken kraken', 2, 1); check('', 0, 0)
print(len(all_words), 'words,', sum(len(cases(w[1])) for w in all_words), 'ways to write them,', len(stacks), 'creatures,', sum(map(len, stacks.values())), 'shapes,', fails, 'failed'); sys.exit(fails > 0)
