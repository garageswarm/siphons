# Writes every name with the font, in Chrome, and takes a picture:  python3 look.py <folder>
import sys
from pictures import URL
from playwright.sync_api import sync_playwright

PAGE = """names => { document.body.innerHTML = '<style>@font-face{font-family:Deep;src:url(/fonts/siphons-deep.woff2)}*{box-sizing:border-box}body{margin:0;background:#04050d;color:#f1f6f7;font-family:Deep}main{display:grid;grid-template-columns:repeat(17,1fr);padding:10px}'
  + 'div{text-align:center;font-size:84px;line-height:1.3}small{display:block;font:11px sans-serif;color:#b5bdd3}section{padding:14px 20px;font-size:34px;line-height:1.5}.paper{background:#f3efe4;color:#14151c}</style>'
  + '<main>' + names.map(name => `<div>${name}<small>${name}</small></div>`).join('') + '</main>'
  + '<section>I saw a kraken eat a clownfish and two sea otters. KRAKEN, Kraken’s friends, krakenish. Great white sharks, 3 jellies, an octopus.</section><section class=paper>On paper: a nautilus, a lobster, an orca, a leviathan and a siren. <span style="font-size:18px">Small: an angler, a hammerhead, the traveler and umibozu.</span></section>';
  return document.fonts.load('40px Deep', 'kraken').then(faces => faces.length); }"""

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); page = browser.new_context(bypass_csp=True, viewport=dict(width=2200, height=1400)).new_page(); page.goto(URL)
    names = page.evaluate("async () => (await import('/js/model/species.js')).SPECIES.map(s => s.name)"); print(page.evaluate(PAGE, names), 'face'); page.wait_for_timeout(1200)
    page.screenshot(path=sys.argv[1] + '/font.jpg', type='jpeg', quality=88, full_page=True); browser.close()
