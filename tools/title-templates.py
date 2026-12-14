#!/usr/bin/env python3
"""Title screen templates (ROADMAP R82). Writes docs/art-for-gpt/title-templates/:
  wide-template.png  1600x900  = keyart:<slot> (the same picture as the Arcade background): where the logo/buttons go
                                 on wide screens (left), where faces must sit (right), what tall phones keep (centre).
  tall-template.png  1080x1920 = OPTIONAL keyart:<slot>-tall for tall phones: picture top 62%, logo + buttons below.
The game places the picture by its face box (KEY_BOX in src/arcadeConsole.js), so these are guides, not exact crops.
Usage: python3 tools/title-templates.py [out_dir]"""
import sys, os
from PIL import Image, ImageDraw, ImageFont
out = sys.argv[1] if len(sys.argv) > 1 else 'docs/art-for-gpt/title-templates'
os.makedirs(out, exist_ok=True)
def font(n):
    for f in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf']:
        if os.path.exists(f): return ImageFont.truetype(f, n)
    return ImageFont.load_default()
def box(d, r, fill, outline, label, f, col=(255, 255, 255)):
    d.rectangle(r, fill=fill, outline=outline, width=6)
    d.multiline_text(((r[0] + r[2]) / 2, (r[1] + r[3]) / 2), label, font=f, fill=col, anchor='mm', align='center')

# wide 1600x900: the text column is the left 46% of a 16:9 screen; faces go right of it; a tall phone sees the middle ~1/3
W, H = 1600, 900
im = Image.new('RGBA', (W, H), (30, 34, 52, 255)); d = ImageDraw.Draw(im, 'RGBA')
for x in range(0, W, 100): d.line([(x, 0), (x, H)], fill=(255, 255, 255, 18))
for y in range(0, H, 100): d.line([(0, y), (W, y)], fill=(255, 255, 255, 18))
box(d, (40, 40, 700, 860), (0, 0, 0, 90), (120, 170, 255, 255), 'LOGO + BUTTONS\n(darkened on wide screens)\nkeep busy detail\nand faces OUT of here', font(34))
box(d, (800, 90, 1500, 700), (255, 210, 60, 60), (255, 210, 60, 255), 'FACES / MAIN SUBJECT\n(Sean + Amber, the star)\nsafe on every screen', font(40), (255, 240, 180))
d.rectangle((533, 0, 1067, 900), outline=(255, 90, 120, 255), width=4)
d.text((800, 870), 'tall phones keep roughly this middle third (game centres it on the faces)', font=font(26), fill=(255, 140, 160), anchor='mm')
d.text((W / 2, 22), 'keyart:<slot>  1600 x 900  (same picture as the Arcade background)', font=font(26), fill=(255, 255, 255), anchor='mm')
im.save(os.path.join(out, 'wide-template.png'))

# tall 1080x1920 (optional, phones held upright): picture shows full height behind; logo + buttons sit over the lower part
W, H = 1080, 1920
im = Image.new('RGBA', (W, H), (30, 34, 52, 255)); d = ImageDraw.Draw(im, 'RGBA')
for x in range(0, W, 90): d.line([(x, 0), (x, H)], fill=(255, 255, 255, 18))
for y in range(0, H, 90): d.line([(0, y), (W, y)], fill=(255, 255, 255, 18))
box(d, (0, 0, W, 150), (0, 0, 0, 110), (180, 180, 200, 255), 'top bar: back button + best score + sound', font(30))
box(d, (90, 200, 990, 1000), (255, 210, 60, 60), (255, 210, 60, 255), 'FACES / MAIN SUBJECT\nkeep inside this box', font(46), (255, 240, 180))
box(d, (60, 1060, 1020, 1400), (0, 0, 0, 90), (120, 170, 255, 255), 'LOGO\n(drawn on top; calm, darker area)', font(40))
box(d, (60, 1430, 1020, 1880), (0, 0, 0, 150), (120, 170, 255, 255), 'SCORE CARD + BIG BUTTONS\n(the game darkens this part)', font(40))
d.text((W / 2, 1905), 'keyart:<slot>-tall  1080 x 1920  (optional)', font=font(24), fill=(255, 255, 255), anchor='mm')
im.save(os.path.join(out, 'tall-template.png'))
print('wrote', out)
