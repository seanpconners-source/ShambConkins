#!/usr/bin/env python3
# Templates + brief for The Price Is Right commercials (src/data/tpirAds.js; slot show:ad-<id>, 1920x1080 opaque, file
# assets/gameshow/ad-<id>.webp). Every ad without a picture yet (or all with --all) gets ad-<id>-template.png: grey = the
# picture, the pink box at the bottom = keep calm (the game writes the product name and slogan there), labels with the
# product, the show/film it's from and the tagline. Also writes docs/art-for-gpt/TPIR-ADS.md (the list GPT works from).
#   python3 tools/gameshow/ad-templates.py [outDir] [--all]
import os, sys, json, subprocess, textwrap
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
args = [a for a in sys.argv[1:] if not a.startswith('--')]; ALL = '--all' in sys.argv
OUT = args[0] if args else os.path.join(ROOT, 'docs/art-for-gpt/tpir-ad-templates')
os.makedirs(OUT, exist_ok=True)
js = r"""const {req}=await import(process.argv[1]+'/tests/load.mjs');console.log(JSON.stringify(req('src/data/tpirAds.js').ADS));"""
ADS = json.loads(subprocess.run(['node', '--input-type=module', '-e', js, ROOT], capture_output=True, text=True, cwd=ROOT).stdout)
have = set(f.rsplit('.', 1)[0] for f in os.listdir(os.path.join(ROOT, 'assets/gameshow')))
PINK = (255, 42, 106, 255)
def font(px):
    for f in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf']:
        if os.path.exists(f): return ImageFont.truetype(f, px)
    return ImageFont.load_default()
def label(d, text, x, y, px=26):
    f = font(px); b = d.textbbox((x, y), text, font=f)
    d.rectangle([b[0] - 8, b[1] - 6, b[2] + 8, b[3] + 6], fill=(255, 255, 255, 235)); d.text((x, y), text, font=f, fill=PINK); return b[3] + 14
todo = [a for a in ADS if ALL or ('ad-' + a[0]) not in have]
W, H = 1920, 1080
for (aid, title, tag, src, lines, brief) in todo:
    im = Image.new('RGBA', (W, H), (150, 150, 160, 255)); d = ImageDraw.Draw(im)
    y = label(d, f'ad-{aid}   1920 x 1080   opaque (no transparency)', 30, 30, 34)
    y = label(d, f'{title}   (from {src})', 30, y + 6, 44)
    for ln in textwrap.wrap(brief.split(': ', 1)[-1].split('. Leave the bottom')[0], 70)[:6]: y = label(d, ln, 30, y, 26)
    by = int(H * .68); d.rectangle([0, by, W - 1, H - 1], outline=PINK, width=6)
    label(d, 'BOTTOM THIRD: keep it calm and simple (sky, table, floor, wall). The game writes', 30, by + 24, 28)
    label(d, f'"{title}" and "{tag}" here, so no text of your own down here.', 30, by + 70, 28)
    label(d, 'Replace this whole grey picture with the commercial frame. A real TV-ad look for its era.', 30, H - 70, 26)
    im.save(os.path.join(OUT, f'ad-{aid}-template.png'))
# the brief
md = ['# The Price Is Right: commercial pictures', '',
 'The commercial breaks in THE PRICE IS RIGHT episode play one fake ad each (all products are made-up ones from films, shows',
 'and games). Each ad shows ONE picture while the announcer reads its lines. Make one picture per row below.', '',
 '**Every picture:** 1920 x 1080, opaque (no transparency), PNG. A still frame from a real-looking TV commercial of the',
 'product\'s era (50s/70s/80s/90s), funny and loud like the real thing. The product and its name big and clear in the TOP',
 'two thirds. The BOTTOM THIRD calm (the game writes the name and slogan there). No real-world brand logos: design the',
 'product\'s own label/logo. File name = the slot (e.g. `ad-skynet.png`). Templates: `ad-<id>-template.png` (pink box =',
 'keep calm).', '', '| Slot | Product (from) | Tagline | The picture |', '|---|---|---|---|']
for (aid, title, tag, src, lines, brief) in todo:
    md.append(f'| `ad-{aid}` | **{title}** ({src}) | {tag} | {brief} |')
md += ['', f'{len(todo)} pictures. Hand back: upload to Drive (Art Tally folder, a new folder "TPIR Commercials") with an UPLOADS-GPT note listing each file.']
open(os.path.join(ROOT, 'docs/art-for-gpt/TPIR-ADS.md'), 'w').write('\n'.join(md) + '\n')
print(len(todo), 'templates in', OUT)
