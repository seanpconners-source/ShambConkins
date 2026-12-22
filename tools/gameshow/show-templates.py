#!/usr/bin/env python3
# Templates for a game show's art (any sprites module shaped like src/data/wofSprites.js: SLOTS {type bg|person|prop, w, h,
# spots / feet / win / head, desc, who}, SLOT_NAMES, tierOf, LOOK). Each slot gets <slot>-template.png at the exact size:
# pink guides on grey (= an opaque picture) or a checkerboard (= transparent around the subject), with labels saying what goes
# where. Also LIST.md = every slot with its tier, size and what to paint.
#   python3 tools/gameshow/show-templates.py src/data/wofSprites.js docs/art-for-gpt/wof-templates
import os, sys, json, subprocess
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
MOD, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
js = r"""const {req}=await import(process.argv[1]+'/tests/load.mjs');const S=req(process.argv[2]);
console.log(JSON.stringify({SLOTS:S.SLOTS,LOOK:S.LOOK||'',tiers:Object.fromEntries(S.SLOT_NAMES.map(n=>[n,S.tierOf(n)]))}));"""
G = json.loads(subprocess.run(['node', '--input-type=module', '-e', js, ROOT, MOD], capture_output=True, text=True, cwd=ROOT, check=True).stdout)
PINK, BLUE = (255, 42, 106, 255), (40, 110, 255, 255)
def font(px):
    for f in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf']:
        if os.path.exists(f): return ImageFont.truetype(f, int(px))
    return ImageFont.load_default()
def canvas(w, h, transparent):
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    if transparent:
        s = 32
        for y in range(0, h, s):
            for x in range(0, w, s):
                d.rectangle([x, y, x + s - 1, y + s - 1], fill=(236, 236, 236, 255) if (x // s + y // s) % 2 else (214, 214, 214, 255))
    else: d.rectangle([0, 0, w, h], fill=(150, 150, 160, 255))
    return im, d
def label(d, text, x, y, px=26, col=PINK):
    f = font(px); b = d.textbbox((x, y), text, font=f)
    d.rectangle([b[0] - 6, b[1] - 4, b[2] + 6, b[3] + 4], fill=(255, 255, 255, 235)); d.text((x, y), text, font=f, fill=col)
def wrap(text, n):
    out, line = [], ''
    for w in text.split():
        if len(line) + len(w) + 1 > n: out.append(line); line = w
        else: line = (line + ' ' + w).strip()
    if line: out.append(line)
    return out
rows = []
for name, s in G['SLOTS'].items():
    w, h, t = s['w'], s['h'], s['type']
    if t == 'wheelkit' or s.get('palm'): continue  # own templates: tools/wof/wheel-kit.mjs, tools/wof/vanna-row-templates.py
    im, d = canvas(w, h, t != 'bg')
    px = max(18, min(w, h) // 30)
    if t == 'bg':
        for k, v in (s.get('spots') or {}).items():
            if isinstance(v, list) and len(v) == 3:  # [cx, cy, width] fractions
                cx, cy, ww = v[0] * w, v[1] * h, v[2] * w
                d.ellipse([cx - ww / 2, cy - ww * .12, cx + ww / 2, cy + ww * .12], outline=PINK, width=4) if k == 'wheel' else d.rectangle([cx - ww / 2, cy - ww * .2, cx + ww / 2, cy + ww * .2], outline=PINK, width=4)
                label(d, k.upper() + ' (the game draws it: leave it empty)', cx - ww / 2 + 10, cy - 14, px)
            elif isinstance(v, list):
                for x in v: d.line([x * w, 0, x * w, h], fill=BLUE, width=3)
                label(d, k.upper() + ' (blue lines)', 10, h * .12, px, BLUE)
            elif isinstance(v, (int, float)):
                d.line([0, v * h, w, v * h], fill=BLUE, width=3); label(d, k.upper(), 10, v * h - px - 8, px, BLUE)
    if t == 'person':
        if s.get('feet'): d.line([0, s['feet'], w, s['feet']], fill=BLUE, width=3); label(d, 'FEET HERE', 10, s['feet'] - px - 10, px, BLUE)
        if s.get('head'):
            cx, cy, dd = s['head']; d.ellipse([cx - dd / 2, cy - dd / 2, cx + dd / 2, cy + dd / 2], outline=PINK, width=5); label(d, 'FACE (empty)', cx - dd / 2, cy - dd / 2 - px - 12, px)
    if t == 'sheet':  # one row of poses: cell lines, pose names, the FACE circle and the FEET line in every cell, the name TAG box
        B = s['sheet']; cw, ch = B['w'], B['h']; fx, fy = B['feet']; sx, sy = B['spot']; fd = B['faceW'] * B['unit'] * 1.25
        for i, pose in enumerate(B['frames']):
            x0 = i * cw
            if i: d.line([x0, 0, x0, h], fill=BLUE, width=3)
            d.line([x0 + 20, fy, x0 + cw - 20, fy], fill=BLUE, width=3); d.ellipse([x0 + fx - 9, fy - 9, x0 + fx + 9, fy + 9], fill=BLUE)
            d.ellipse([x0 + sx - fd / 2, sy - fd * .62, x0 + sx + fd / 2, sy + fd * .62], outline=PINK, width=5)
            d.line([x0 + sx, sy + fd * .62, x0 + sx, sy + fd * .62 + 22], fill=PINK, width=4)
            if B.get('tag'): tx, ty, tw, th = B['tag']; d.rectangle([x0 + tx, ty, x0 + tx + tw, ty + th], outline=BLUE, width=3)
            label(d, f'{i + 1}. {pose.upper()}', x0 + 12, 10, px)
        label(d, 'FACE (empty: the neck ends at the pink tick)', sx - fd / 2, sy + fd * .62 + 28, max(14, px - 6))
        if B.get('tag'): label(d, 'NAME TAG (blank)', B['tag'][0] - 60, B['tag'][1] + B['tag'][3] + 8, max(14, px - 6), BLUE)
        label(d, 'FEET ON THE LINE', 12, fy - px - 14, px, BLUE)
    if s.get('win'):
        x, y, ww, hh = s['win']; d.rectangle([x, y, x + ww, y + hh], outline=PINK, width=4); label(d, 'EMPTY WINDOW (the game fills it)', x + 8, y + 8, px)
    y = h - (px + 14) * 4
    for ln in wrap(f"{name}  {w}x{h}  {'opaque' if t == 'bg' else 'transparent PNG'}", max(20, w // (px // 1.6 + 1)))[:3]:
        label(d, ln, 10, y, px); y += px + 14
    im.save(os.path.join(OUT, f'{name}-template.png'))
    rows.append(f"| {G['tiers'][name]} | `{name}` | {w}x{h} | {'opaque' if t == 'bg' else 'transparent'} | {(s.get('who') + ': ' if s.get('who') else '') + s.get('desc', '') + (' POSES, left to right: ' + '; '.join(f"{i + 1}. {k.upper()}: {v}" for i, (k, v) in enumerate(s['poses'].items())) if s.get('poses') else '')} |")
rows.sort(key=lambda r: r.split('|')[1])
open(os.path.join(OUT, 'LIST.md'), 'w').write(f"# Slots ({len(rows)})\n\nLook: {G['LOOK']}\n\n| Tier | Slot | Size | Kind | What to paint |\n|---|---|---|---|---|\n" + '\n'.join(rows) + '\n')
print(len(rows), 'templates in', OUT)
