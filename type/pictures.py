# What the site knows: all 151 as it draws them, on nothing, and what people call them. It has to be served, see tests/serve.py.
import base64, io, os
from PIL import Image
from playwright.sync_api import sync_playwright

URL = os.environ.get('URL', 'http://127.0.0.1:8775/')
# A portrait ends at its frame, softly. A letter has no frame, so here everybody gets the arms and tails that reach beyond it.
# Only those who stand on something keep the soft edge, or the ground would end like a plank.
STANDING = ['Sea Skater', 'Wind Sailor', 'Blue Dragon', 'Flying Fish', 'Mudskipper', 'Barnacle', 'Cassiopea', 'Anemone', 'Conch', 'Sand Dollar', 'Giant Clam', 'Brain Coral', 'Bobtail Squid', 'Garden Eels', 'Frogfish', 'Sea Otter', 'Moray',
            'Oyster', 'Walrus', 'Dolphin', 'Nessie', 'Sea Pen', 'Venus Basket', 'Seal', 'Tunicate', 'Elephant Seal', 'Tube Worm', 'Ping Pong Sponge', 'Iron Snail', 'Harp Sponge', 'Tripod Fish', 'Gummy Squirrel', 'Sea Pig', 'Sea Lily', 'Umibozu', 'Siren', 'Traveler']
FRAME, BEYOND = 512, 96                     # the frame of a portrait, and how far around it we look
DRAW = """async ({ side, standing, frame, beyond }) => {
  const { face } = await import('/js/art/pictures.js'), { SPECIES } = await import('/js/model/species.js'), { ALSO } = await import('/js/model/names.js'), out = [], whole = frame + 2 * beyond;
  for (const { i, name } of SPECIES) {
    let drawing = (await fetch(face(i)).then(got => got.text())).replace(`viewBox="0 0 ${frame} ${frame}"`, `viewBox="${-beyond} ${-beyond} ${whole} ${whole}"`);
    if (!standing.includes(name)) drawing = drawing.replace(/ mask="url\\(#\\w+_soft-edge\\)"/, '');
    const image = new Image(); image.src = URL.createObjectURL(new Blob([drawing], { type: 'image/svg+xml' })); await image.decode();
    const canvas = Object.assign(document.createElement('canvas'), { width: side, height: side }); canvas.getContext('2d').drawImage(image, 0, 0, side, side);
    out.push([name, canvas.toDataURL('image/png')]);
  }
  return [out, ALSO];
}"""

def pictures(side):
    """[(name, picture)] in the order of depth, and other names by name. side: pixels for the frame, the pictures are larger by what lies around it."""
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); page = browser.new_context(bypass_csp=True).new_page(); page.goto(URL)
        drawn, also = page.evaluate(DRAW, dict(side=round(side * (FRAME + 2 * BEYOND) / FRAME), standing=STANDING, frame=FRAME, beyond=BEYOND)); browser.close()
    unknown = set(STANDING) - {name for name, _ in drawn}; assert not unknown, unknown
    return [(name, Image.open(io.BytesIO(base64.b64decode(data.split(',')[1]))).convert('RGBA')) for name, data in drawn], also
