#!/usr/bin/env python3
# Deal or No Deal's GPT templates (slots: src/data/dealSprites.js): the shared generator (show-templates.py) for everything, then the
# model sheets again with their own guides (faces are painted, the number plate and the inside of the lid stay empty), the guide
# promo still and the Arcade background. Writes docs/art-for-gpt/deal-templates/ + LIST.md. Run: python3 tools/gameshow/deal-templates.py
import os, sys, json, subprocess
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); os.chdir(ROOT)
OUT = 'docs/art-for-gpt/deal-templates'
subprocess.run([sys.executable, 'tools/gameshow/show-templates.py', 'src/data/dealSprites.js', OUT], check=True)
G = json.loads(subprocess.run(['node', '--input-type=module', '-e', "const {req}=await import(process.cwd()+'/tests/load.mjs');const S=req('src/data/dealSprites.js');console.log(JSON.stringify(S.SLOTS))"], capture_output=True, text=True, check=True).stdout)
PINK, BLUE = (255, 42, 106, 255), (40, 110, 255, 255)
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
font = lambda px: ImageFont.truetype(F, px) if os.path.exists(F) else ImageFont.load_default()
def label(d, x, y, s, px, col):
    b = d.textbbox((x, y), s, font=font(px)); d.rectangle([b[0] - 5, b[1] - 3, b[2] + 5, b[3] + 3], fill=(255, 255, 255, 235)); d.text((x, y), s, font=font(px), fill=col)
n = 0
for name, s in G.items():
    if s['type'] != 'models': continue
    M = s['sheet']; cw, h = M['w'], M['h']; im = Image.new('RGBA', (s['w'], h), (236, 236, 236, 255)); d = ImageDraw.Draw(im)
    for y in range(0, h, 32):
        for x in range(0, s['w'], 32):
            if (x // 32 + y // 32) % 2: d.rectangle([x, y, x + 31, y + 31], fill=(214, 214, 214, 255))
    for i, pose in enumerate(M['frames']):
        x0 = i * cw; fx, fy = M['feet']; top = fy - M['unit']
        if i: d.line([x0, 0, x0, h], fill=BLUE, width=3)
        d.line([x0 + 20, fy, x0 + cw - 20, fy], fill=BLUE, width=3); d.line([x0 + 60, top, x0 + cw - 60, top], fill=BLUE, width=2)
        w = M['plate'].get(pose) or M['lid'].get(pose); d.rectangle([x0 + w[0], w[1], x0 + w[0] + w[2], w[1] + w[3]], outline=PINK, width=4)
        label(d, x0 + w[0], w[1] + w[3] + 6, 'NUMBER PLATE (empty)' if pose in M['plate'] else 'INSIDE OF THE LID (empty)', 15, PINK)
        label(d, x0 + 10, 8, f'{i + 1}. {pose.upper()}', 22, PINK)
    label(d, 12, M['feet'][1] - 30, 'FEET', 18, BLUE); label(d, 90, M['feet'][1] - M['unit'] + 6, 'TOP OF THE HAIR', 16, BLUE); label(d, 10, 66, f"{name} {s['w']}x{h} transparent PNG", 16, PINK)
    im.save(f'{OUT}/{name}-template.png'); n += 1
subprocess.run([sys.executable, 'tools/gameshow/guide-promo-templates.py', 'guide-promo-deal'], check=True)
im = Image.new('RGB', (1600, 900), (118, 118, 124)); d = ImageDraw.Draw(im)
d.rectangle([620, 90, 1540, 720], outline=(255, 42, 106), width=6)
label(d, 640, 110, 'KEEP THE MAIN THING IN HERE', 30, PINK[:3]); label(d, 30, 840, 'deal-or-no-deal 1600x900 opaque (Arcade background + the commercial on the other shows)', 24, PINK[:3])
im.save(f'{OUT}/deal-or-no-deal-template.png'); print(n, 'model sheets redone,', len(G), 'slots')
