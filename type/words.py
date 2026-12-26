# What people may type, and what comes of it. The names are the ones of the site, see js/model/names.js there.
MANY = {'Garden Eels', 'Salps'}             # these are more than one already

def plural(word):
    if word.endswith('y') and word[-2] not in 'aeiou': return word[:-1] + 'ies'
    return word + ('es' if word.endswith(('s', 'x', 'sh', 'ch')) else 's')

def words(names, also):
    """[(name of the species, spelling, two of them?)], the longest first, so that a longer name wins over one inside it."""
    out = {}
    for name in names: out[name.lower()] = (name, False)
    for name in names:
        for spelling in also.get(name, []): out.setdefault(spelling, (name, False))
    for spelling, (name, _) in list(out.items()):
        if name not in MANY or spelling != name.lower(): out.setdefault(plural(spelling), (name, True))
    return sorted(((name, spelling, two) for spelling, (name, two) in out.items()), key=lambda w: (-len(w[1]), w[1]))

def cases(spelling):
    """The ways to write it that count: kraken, Kraken, KRAKEN, and for names of several words Great White and Great white. A space can be
    one at which no line ends, and an apostrophe can be a curly one."""
    title = ' '.join(part[:1].upper() + part[1:] for part in spelling.split(' '))
    forms = [spelling, spelling[:1].upper() + spelling[1:], title, title.replace(' O\'', ' o\'').replace(' Flower', ' flower'), spelling.upper()]
    return list(dict.fromkeys(form.replace("'", mark).replace(' ', space) for form in forms for mark in ("'", '’') for space in (' ', '\u00a0')))
