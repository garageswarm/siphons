# Makes the font Siphons Deep: whoever types the name of one of the 151, in any program, gets the creature.
# The letters are Bagel Fat One, the creatures are the drawings of the site, traced.   python3 make.py
import os
from fontTools.colorLib.builder import buildCOLR, buildCPAL
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.misc.transform import Transform
from fontTools.pens.areaPen import AreaPen
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.reverseContourPen import ReverseContourPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
import numpy as np
from pictures import pictures
from rules import rules
from shapes import outlines, tones
from words import words

HERE = os.path.dirname(os.path.abspath(__file__)); FONTS = HERE + '/../site/fonts/'
LETTERS = FONTS + 'bagel-fat-one.woff2'
FAMILY, VERSION, FILE = 'Siphons Deep', '1.000', 'siphons-deep'
SIDE = 640                                  # pixels of the picture that is traced
SIZE, MIDDLE, BESIDE = 1300, 400, 50        # font units: the longer side of a creature, the height of its middle, the space next to it
CLOSE, SPECK = 3.0, 60                      # how far a curve may be off, and the area below which nobody sees a shape
NAMES = {0: 'Copyright 2022 The Bagel Fat Project Authors (https://github.com/JAMO-TYPEFACE/BagelFat). Creatures by Siphons, 2026.', 1: FAMILY, 2: 'Regular', 3: f'{VERSION};{FILE}', 4: FAMILY, 5: f'Version {VERSION}', 6: 'SiphonsDeep-Regular',
         10: 'Type the name of any of the 151 species of Siphons and it turns into the creature.', 13: 'This Font Software is licensed under the SIL Open Font License, Version 1.1. This license is available with a FAQ at https://openfontlicense.org', 14: 'https://openfontlicense.org'}

def contours(recording):
    for step in recording.value:
        if step[0] == 'moveTo': one = RecordingPen()
        one.value.append(step)
        if step[0] in ('closePath', 'endPath'): yield one

def area(contour, fit):
    pen = AreaPen(); contour.replay(TransformPen(pen, fit)); return pen.value

def outline(recordings, fit, close):
    """A glyph of all these outlines. The outer ones turn to the right and the holes to the left, as TrueType wants it."""
    pen = TTGlyphPen(None); curves = Cu2QuPen(pen, close)
    for recording in recordings:
        parts = [(one, area(one, fit)) for one in contours(recording)]; turned = parts and max(parts, key=lambda part: abs(part[1]))[1] > 0
        for one, size in parts:
            if abs(size) > SPECK: one.replay(TransformPen(ReverseContourPen(curves) if turned else curves, fit))
    return pen.glyph()

def shadow(picture):
    """What programs without colors show: the shape, with the dark places left open."""
    alpha, grey = np.asarray(picture.getchannel('A')) > 110, np.asarray(picture.convert('L')).astype(int)
    ink = alpha & (grey > min(np.median(grey[alpha]) * .45, 60)); out = np.zeros((*ink.shape, 4), np.uint8); out[ink] = (0, 0, 0, 255); return out

def creature(picture):
    """(outline without colors, [(color, outline)], width) of one of them."""
    layers = outlines(tones(picture)); left, top, right, bottom = picture.getchannel('A').point(lambda v: 255 if v > 110 else 0).getbbox()
    scale = SIZE / max(right - left, bottom - top); fit = Transform(scale, 0, 0, -scale, BESIDE - left * scale, MIDDLE + (top + bottom) / 2 * scale)
    plain = [pen for _, pen in outlines(shadow(picture), hierarchical='cutout', filter_speckle=9, length_threshold=9.0)]
    return outline(plain, fit, CLOSE), [(color, outline([pen], fit, CLOSE)) for color, pen in layers], round((right - left) * scale) + 2 * BESIDE

def build(drawn, also):
    """The font for these [(name, picture)] and what else people call them."""
    font = TTFont(LETTERS); font.flavor = None
    for table in ('fpgm', 'prep', 'cvt ', 'gasp', 'GSUB'):
        if table in font: del font[table]
    glyphs, widths, order = font['glyf'], font['hmtx'], font.getGlyphOrder()
    for name in order: glyphs[name].removeHinting()
    named = lambda name: 'sea.' + ''.join(c for c in name.lower() if c.isalpha()); colors, stacks, new = {}, {}, []
    for name, picture in drawn:
        plain, layers, width = creature(picture); g = named(name); new.append((g, plain, width)); stacks[g] = []
        for i, (color, shape) in enumerate(layers):
            if not shape.numberOfContours: continue
            new.append((f'{g}.{i}', shape, 0)); stacks[g].append((f'{g}.{i}', colors.setdefault(color, len(colors))))
    font.setGlyphOrder(order + [name for name, _, _ in new])
    for name, shape, width in new:
        glyphs.glyphs[name] = shape; shape.recalcBounds(glyphs); widths.metrics[name] = (width, getattr(shape, 'xMin', 0))
    font['COLR'] = buildCOLR(stacks, version=0); font['CPAL'] = buildCPAL([[(r / 255, g / 255, b / 255, 1.0) for r, g, b in colors]])
    addOpenTypeFeaturesFromString(font, rules(font.getBestCmap(), words([name for name, _ in drawn], also), named), tables=['GSUB'])
    table = font['name']; table.names = []
    for number, text in NAMES.items(): table.setName(text, number, 3, 1, 0x409)
    font['post'].formatType = 3.0; font['OS/2'].fsType = 0; font['OS/2'].achVendID = 'DEEP'; font['head'].fontRevision = float(VERSION)
    print(f'{len(drawn)} creatures, {sum(map(len, stacks.values()))} shapes, {len(colors)} colors, {len(font.getGlyphOrder())} glyphs')
    return font

def save(font, path):
    for flavor, ending in ((None, '.ttf'), ('woff2', '.woff2')): font.flavor = flavor; font.save(path + ending); print(path + ending, os.path.getsize(path + ending) // 1024, 'KB')

if __name__ == '__main__': save(build(*pictures(SIDE)), FONTS + FILE)
