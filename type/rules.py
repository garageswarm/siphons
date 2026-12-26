# The OpenType rules: a name that stands alone becomes the glyph of its creature, its plural becomes two of them.
from words import cases

SAME = {"'": "'’", ' ': ' \u00a0'}

def rules(cmap, words, glyph):
    """The feature code. cmap: glyph names by character. words: from words.py. glyph: name of a species to its glyph."""
    known = lambda text: all(ord(c) in cmap for c in text); spell = lambda text: ' '.join(cmap[ord(c)] for c in text)
    any_case = lambda c: '[' + ' '.join(dict.fromkeys(cmap[ord(x)] for x in SAME.get(c, (c.lower(), c.upper())) if ord(x) in cmap)) + ']'
    code = ['languagesystem DFLT dflt;', 'languagesystem latn dflt;', '@letters = [' + ' '.join(name for c, name in sorted(cmap.items()) if chr(c).isalnum()) + '];']
    code += ['lookup one {'] + list(dict.fromkeys(f'  sub {spell(form)} by {glyph(name)};' for name, spelling, _ in words for form in cases(spelling) if known(form))) + ['} one;']
    code += ['lookup two {'] + [f'  sub {g} by {g} {g};' for g in sorted({glyph(name) for name, _, two in words if two})] + ['} two;']
    code.append('lookup names {')
    for _, spelling, two in words:
        first, *rest = [any_case(c) + "'" for c in spelling]; whole = ' '.join([first, *rest])
        code += [f'  ignore sub @letters {whole}, {whole} @letters;', f'  sub {first} lookup one{" lookup two" if two else ""} {" ".join(rest)};']
    # Both features are on by default. Programs that leave the one out know the other.
    return '\n'.join(code + ['} names;', 'feature ccmp { lookup names; } ccmp;', 'feature calt { lookup names; } calt;'])
