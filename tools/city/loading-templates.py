#!/usr/bin/env python3
"""The city game's loading pictures (src/data/cityLoading.js): layout templates + the brief for GPT, or stand-ins to try the loading screen.

  python3 -I tools/city/loading-templates.py                 docs/art-for-gpt/city-loading-templates/*.png + docs/art-for-gpt/CITY-LOADING.md
  python3 -I tools/city/loading-templates.py --standin DIR   a numbered stand-in for every picture (copy to assets/city of a PRIVATE build, never commit)

The real photos (people, home, work, Slow Ride, Mom & Dad's) are private: they go into the kit on Drive only, never into this public repo.
"""
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = ROOT + '/docs/art-for-gpt/city-loading-templates'
PINK, SOFT, INK = (236, 30, 140), (246, 170, 210), (60, 60, 80)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
font = lambda n: ImageFont.truetype(FONT, n) if os.path.exists(FONT) else ImageFont.load_default()

def scenes():
    code = "import {req} from '%s/tests/load.mjs';const m=req('src/data/cityLoading.js');console.log(JSON.stringify({S:m.SCENES,Z:m.SIZE}))" % ROOT
    d = json.loads(subprocess.run(['node', '--input-type=module', '-e', code], capture_output=True, text=True, check=True).stdout)
    return d['S'], d['Z']

def ghost(d, x, y, s, fill, outline=None, w=6):
    """a person from the thighs up, s = the figure picture's side, (x,y) = its top left corner"""
    P = lambda a, b: (x + a * s, y + b * s)
    d.polygon([P(.29, .39), P(.40, .33), P(.60, .33), P(.71, .39), P(.76, .68), P(.67, .70), P(.67, 1.04), P(.33, 1.04), P(.33, .70), P(.24, .68)], fill=fill, outline=outline, width=w)
    d.ellipse([*P(.405, .07), *P(.595, .335)], fill=fill, outline=outline, width=w)

def text(d, xy, lines, size, fill=INK, box=(255, 255, 255)):
    x, y = xy; f = font(size); ww = max(d.textlength(l, font=f) for l in lines); hh = len(lines) * size * 1.34
    d.rectangle([x - 14, y - 10, x + ww + 14, y + hh + 6], fill=box)
    for i, l in enumerate(lines): d.text((x, y + i * size * 1.34), l, font=f, fill=fill)

def dash(d, x0, y0, x1, y1, w=6, n=34):
    L = max(abs(x1 - x0), abs(y1 - y0)); k = max(1, int(L // n))
    for i in range(0, k, 2): d.line([x0 + (x1 - x0) * i / k, y0 + (y1 - y0) * i / k, x0 + (x1 - x0) * (i + 1) / k, y0 + (y1 - y0) * (i + 1) / k], fill=PINK, width=w)

def place(sc, kind, W, H):
    im = Image.new('RGB', (W, H), (238, 238, 242)); d = ImageDraw.Draw(im); up = kind == 'tall'; f = 44 if up else 46
    for i in range(1, 8): d.line([W * i / 8, 0, W * i / 8, H], fill=(224, 224, 230), width=2); d.line([0, H * i / 8, W, H * i / 8], fill=(224, 224, 230), width=2)
    # where the figure picture lands (engines/mw/loadScreen.js layer())
    s = W * 1.02 if up else H * .97; x = (W - s) / 2 if up else (W * .07 if sc['side'] == 'l' else W * .93 - s)
    ghost(d, x, H - s, s, SOFT)
    m = 60; [dash(d, *q) for q in ((m, m, W - m, m), (m, H - m, W - m, H - m), (m, m, m, H - m), (W - m, m, W - m, H - m))]
    d.rectangle([0, H * .9, W, H], fill=(250, 214, 232)); dash(d, 0, H * .9, W, H * .9)
    text(d, (m + 40, m + 40), [f"load-{sc['id']}-{kind}.png   {W} x {H}", sc['place'], 'THE PLACE ONLY: no person, no pink'], f)
    text(d, ((W * .62 if sc['side'] == 'l' else W * .06) if not up else m + 40, H * (.40 if not up else .19)), ['What makes the place', 'recognisable goes HERE'] if not up else ['What makes the place recognisable goes in this upper half'], f - 4 if not up else 36, fill=PINK)
    text(d, (W * .5 - (330 if not up else 300), H * .925), ['calm ground: the game writes here'], f - 6, fill=PINK, box=(250, 214, 232))
    return im

def figure(sc, S):
    im = Image.new('RGB', (S, S), (238, 238, 242)); d = ImageDraw.Draw(im); dog = sc['id'] in ('loki', 'mylo', 'kc')
    for i in range(1, 8): d.line([S * i / 8, 0, S * i / 8, S], fill=(224, 224, 230), width=2); d.line([0, S * i / 8, S, S * i / 8], fill=(224, 224, 230), width=2)
    if not dog: ghost(d, 0, 0, S, SOFT)
    else:
        d.ellipse([S * .33, S * .10, S * .67, S * .42], fill=SOFT); d.polygon([(S * .30, S * .52), (S * .42, S * .38), (S * .58, S * .38), (S * .70, S * .52), (S * .70, S * .80), (S * .30, S * .80)], fill=SOFT); d.rectangle([S * .08, S * .72, S * .92, S], fill=(250, 214, 232))
    dash(d, 0, S * .06, S, S * .06); dash(d, S * .05, 0, S * .05, S); dash(d, S * .95, 0, S * .95, S)
    text(d, (S * .07, S * .012), [f"load-{sc['id']}-fig.png   {S} x {S}   TRANSPARENT background"], 44)
    text(d, (S * .52, S * .066), ['top of the hair / ears'], 34, fill=PINK)
    text(d, (S * .062, S * .47), ['nothing may be', 'cut off at the', 'left and right'], 34, fill=PINK)
    text(d, (S * .27, S * .90), ['runs off the BOTTOM edge (no floor, no shadow blob)' if not dog else 'what the dog sits in runs off the BOTTOM edge'], 34, fill=PINK)
    return im

def standin(sc, kind, W, H, k):
    PAL = [((116, 186, 206), (250, 232, 180), (150, 140, 206)), ((246, 140, 150), (255, 206, 120), (98, 76, 166)), ((176, 110, 186), (255, 180, 140), (74, 60, 140))][k % 3]
    if kind != 'fig':
        im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im)
        for y in range(H): t = min(1, y / (H * .7)); d.line([0, y, W, y], fill=tuple(int(a + (b - a) * t) for a, b in zip(PAL[0], PAL[1])))
        for i in range(9): h = H * (.18 + .3 * ((i * 37 + k * 13) % 10) / 10); d.rectangle([W * i / 9, H * .74 - h, W * (i + .8) / 9, H * .74], fill=tuple(int(c * (.8 + .03 * i)) for c in PAL[2]))
        d.rectangle([0, H * .74, W, H], fill=tuple(int(c * .85) for c in PAL[1])); text(d, (W * .3, 60), [f"{sc['id']} {kind}"], 60); return im
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im); ghost(d, 0, 0, W, (52, 44, 96, 255), (255, 214, 120, 255), 14); f = font(120); d.text((W * .36, H * .5), sc['id'].upper(), font=f, fill='white'); return im

def main():
    S, Z = scenes()
    if '--standin' in sys.argv:
        out = sys.argv[sys.argv.index('--standin') + 1]; os.makedirs(out, exist_ok=True)
        for k, sc in enumerate(S):
            for kind, (w, h) in Z.items(): standin(sc, kind, w // 2, h // 2, k).save(f"{out}/load-{sc['id']}-{kind}.webp", quality=80)
        print(len(S) * 3, 'stand-ins'); return
    os.makedirs(OUT, exist_ok=True)
    for sc in S:
        for kind, (w, h) in Z.items():
            im = figure(sc, w) if kind == 'fig' else place(sc, kind, w, h)
            im.quantize(48).save(f"{OUT}/load-{sc['id']}-{kind}-template.png", optimize=True)
    L = [open(ROOT + '/tools/city/loading-brief.md').read().rstrip(), '', '## The 8 scenes', '']
    for i, sc in enumerate(S):
        L += [f"### {i + 1}. {sc['who']}, {sc['place']}", '', f"- **Light:** {sc['light']}", f"- **Look at first:** {sc['refs']}",
              f"- **`load-{sc['id']}-fig.png`** (2048 x 2048, transparent): {sc['fig']}",
              f"- **`load-{sc['id']}-bg.png`** (2560 x 1440): {sc['bg']} The person will stand on the {'left' if sc['side'] == 'l' else 'right'}, so the landmark goes on the {'right' if sc['side'] == 'l' else 'left'}.",
              f"- **`load-{sc['id']}-tall.png`** (1440 x 2560): the same place at the same moment, seen upright. The person covers the lower half, so the landmark goes in the upper half.", '']
    open(ROOT + '/docs/art-for-gpt/CITY-LOADING.md', 'w').write('\n'.join(L)); print(len(S) * 3, 'templates + CITY-LOADING.md')
main()
