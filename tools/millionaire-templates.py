#!/usr/bin/env python3
# Templates for WHO WANTS TO BE A MILLIONAIRE art (slots in src/data/wmSprites.js; brief docs/art-for-gpt/MILLIONAIRE-ART.md).
# Every slot gets <slot>-template.png at the exact size: pink guides on grey (= opaque picture) or a checkerboard
# (= transparent), with labels saying what goes where. Also LIST.md = every slot with its tier, size and what to paint.
#   python3 tools/millionaire-templates.py [outDir]   (default docs/art-for-gpt/millionaire-templates)
import os, sys, json, subprocess
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'docs/art-for-gpt/millionaire-templates')
os.makedirs(OUT, exist_ok=True)
js = r"""const {req}=await import(process.argv[1]+'/tests/load.mjs');const S=req('src/data/wmSprites.js');
console.log(JSON.stringify({SLOTS:S.SLOTS,tiers:Object.fromEntries(S.SLOT_NAMES.map(n=>[n,S.tierOf(n)]))}));"""
G = json.loads(subprocess.run(['node', '--input-type=module', '-e', js, ROOT], capture_output=True, text=True, cwd=ROOT, check=True).stdout)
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
def circle(d, cx, cy, dia, w=5):
    r = dia / 2; d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=PINK, width=w); d.line([cx - 12, cy, cx + 12, cy], fill=PINK, width=3); d.line([cx, cy - 12, cx, cy + 12], fill=PINK, width=3)
def hline(d, y, w, text, px=24, col=PINK):
    d.line([0, y, w, y], fill=col, width=4); label(d, text, 16, y + 8, px, col)
def save(im, slot): im.save(os.path.join(OUT, slot + '-template.png'))
def figure_box(d, cx, floor, h, text, px):
    # a seated grown-up is ~ h tall from the floor up to the top of the head
    d.rectangle([cx - h * .28, floor - h, cx + h * .28, floor], outline=BLUE, width=4); label(d, text, cx - h * .27, floor - h + 6, px, BLUE)
S = G['SLOTS']
for name, s in S.items():
    w, h, t = s['w'], s['h'], s['type']
    px = max(18, min(w, h) // 34)
    if t == 'bg':
        im, d = canvas(w, h, False); sp = s.get('spots') or {}
        label(d, f"{name}  {w} x {h}  OPAQUE photo", 16, 14, px)
        cov = sp.get('cover')
        if cov is not None and cov < 1:
            y = int(h * cov); ov = Image.new('RGBA', (w, h - y), (255, 42, 106, 40)); im.alpha_composite(ov, (0, y)); d = ImageDraw.Draw(im)
            hline(d, y, w, 'the QUESTION graphic covers below this line during questions: keep faces/key things ABOVE it', px)
        fl = sp.get('floor')
        if fl is not None and 'desks' not in sp: hline(d, int(h * fl), w, 'FLOOR line: where people\'s feet / chair feet stand', px, BLUE)
        if 'chairs' in sp:
            fy = h * fl; ph = h * sp['scale']
            for x, who in zip(sp['chairs'], ['REGIS sits here (facing right)', 'CONTESTANT sits here (facing left)']):
                figure_box(d, w * x, fy, ph, who, max(14, px * .7))
            label(d, 'NO chairs, NO people painted: the game draws them on the floor line', 16, 14 + px * 1.8, px * .8)
        if 'desks' in sp:
            for i, (x, y, k) in enumerate(sp['desks']):
                bw = w * .088 * k / .56 if w > h else w * .17 * k / .36
                d.rectangle([w * x - bw / 2, h * y - bw * .55, w * x + bw / 2, h * y], outline=BLUE, width=4); label(d, f'desk {i + 1}', w * x - bw / 2 + 4, h * y - bw * .55 + 4, max(14, px * .6), BLUE)
            label(d, 'NO desks/people: the game draws 10 desks with people on the riser here (bottoms of the boxes = riser floor)', 16, 14 + px * 1.8, px * .8)
        if 'path' in sp:
            (x0, y0), (x1, y1) = sp['path']; d.line([w * x0, h * y0, w * x1, h * y1], fill=BLUE, width=6); label(d, 'the walk: feet travel along this line, left to right', w * x0, h * y0 + 10, px * .8, BLUE)
            label(d, 'Regis waits here', w * sp['host'] - 60, h * y1 - h * .3, px * .8, BLUE)
        if 'seats' in sp and isinstance(sp['seats'], list):
            for x, y, k in sp['seats']: figure_box(d, w * x, h * y, h * k, 'seat', max(14, px * .7))
            hline(d, int(h * sp['rail']), w, 'low rail top (in front of their legs)', px * .8, BLUE)
            label(d, 'three EMPTY seats: the game sits the family in them', 16, 14 + px * 1.8, px * .8)
        if 'rows' in sp:
            for r, (y, k) in enumerate(zip(sp['rows'], sp['scale'])):
                d.line([0, h * y, w, h * y], fill=BLUE, width=4); n = sp['seats']
                for i in range(n): cx = w * (i + .5) / n; d.rectangle([cx - h * k * .2, h * y - h * k * .55, cx + h * k * .2, h * y], outline=BLUE, width=3)
                label(d, f'row {r + 1} seat backs top', 16, h * y + 6, px * .7, BLUE)
            label(d, f"{sp['seats']} EMPTY seats per row, rows rising away from the camera; boxes = a seated person's size", 16, 14 + px * 1.8, px * .8)
        f = font(px * .75); words = s['desc'].split(); line = ''; y = h - px * 1.4 * 4
        lines = []
        for wd in words:
            if d.textlength(line + ' ' + wd, font=f) > w - 40: lines.append(line); line = wd
            else: line = (line + ' ' + wd).strip()
        lines.append(line)
        y = h - (len(lines) + .6) * px * 1.05
        for ln in lines: label(d, ln, 16, y, px * .75, (40, 40, 60, 255)); y += px * 1.05
        save(im, name)
    elif t == 'person':
        im, d = canvas(w, h, True)
        label(d, f"{name}  {w} x {h}  TRANSPARENT", 12, 10, px)
        if s.get('face'):
            x, y, dia = s['face']; circle(d, x, y, dia)
            label(d, 'FACE circle: leave EMPTY (headless) - the neck ends here', x - dia * .7, y + dia / 2 + 8, max(14, px * .62))
        if s.get('seat'): hline(d, s['seat'], w, 'SEAT line (bottom of the thighs sits here)', max(14, px * .7), BLUE)
        if s.get('feet'): hline(d, s['feet'], w, 'FEET line', max(14, px * .7), BLUE)
        fac = s.get('facing');
        if fac in ('left', 'right'):
            ax = w - 120 if fac == 'right' else 120; d.line([w / 2, h * .62, ax, h * .62], fill=BLUE, width=8)
            d.polygon([(ax, h * .62 - 24), (ax + (30 if fac == 'right' else -30), h * .62), (ax, h * .62 + 24)], fill=BLUE); label(d, 'FACES ' + fac.upper(), w / 2 - 80, h * .62 - 50, px * .8, BLUE)
        label(d, 'POSE: ' + s['pose'], 12, 10 + px * 1.6, px * .85, (40, 40, 60, 255))
        f = font(px * .62); words = s['desc'].split(); line = ''; lines = []
        for wd in words:
            if d.textlength(line + ' ' + wd, font=f) > w - 30: lines.append(line); line = wd
            else: line = (line + ' ' + wd).strip()
        lines.append(line); y = 10 + px * 3.2
        for ln in lines: label(d, ln, 12, y, px * .62, (40, 40, 60, 255)); y += px * .95
        save(im, name)
    elif t == 'strip':
        im, d = canvas(w, h, True); cw = w // s['cells']
        for i in range(s['cells']):
            x0 = i * cw; d.line([x0, 0, x0, h], fill=BLUE, width=3)
            fx, fy, dia = s['face']; circle(d, x0 + fx, fy, dia, 4)
            label(d, f"{i + 1}", x0 + 8, 8, 22, BLUE)
            ws = s['poses'][i].split(); half = len(ws) // 2 or 1
            label(d, ' '.join(ws[:half]), x0 + 6, h - 64, 15, (40, 40, 60, 255)); label(d, ' '.join(ws[half:]), x0 + 6, h - 38, 15, (40, 40, 60, 255))
        hline(d, int(h * .64), w, 'below about here: hidden by the desk / the row in front (paint the body to the bottom anyway)', 18, BLUE)
        label(d, f"{name}  {w} x {h}  8 poses of the SAME person ({s['who']}), 256 px each, HEADLESS: neck under each circle", 40, 40, 20)
        save(im, name)
    else:
        im, d = canvas(w, h, True)
        label(d, f"{name}  {w} x {h}  TRANSPARENT", 12, 10, px)
        if s.get('win'):
            x, y, ww, hh = s['win']; d.rectangle([x, y, x + ww, y + hh], outline=PINK, width=5); label(d, 'window: leave plain (the game writes / draws here)', x + 8, y + 8, max(14, px * .7))
        if s.get('seat'): hline(d, s['seat'], w, 'SEAT top', max(14, px * .7), BLUE)
        if s.get('feet'): hline(d, s['feet'], w, 'FLOOR (chair feet)', max(14, px * .7), BLUE)
        f = font(px * .62); words = s['desc'].split(); line = ''; lines = []
        for wd in words:
            if d.textlength(line + ' ' + wd, font=f) > w - 30: lines.append(line); line = wd
            else: line = (line + ' ' + wd).strip()
        lines.append(line); y = h - (len(lines) + .5) * px * .95
        for ln in lines: label(d, ln, 12, y, px * .62, (40, 40, 60, 255)); y += px * .95
        save(im, name)
# the list
rows = ['# Millionaire art: every slot', '', 'Tier 1 = makes the show work, do these first. Tier 2 = the Fastest Finger, the walk-down, the family, the audience, the',
        'lifeline screens. Tier 3 = more poses and variants. File name = slot name + .png. Size = the template size exactly.', '']
for tier in (1, 2, 3):
    rows += [f'## Tier {tier}', '', '| slot | size | background | what |', '|---|---|---|---|']
    for name, s in S.items():
        if G['tiers'][name] != tier: continue
        what = s['desc'] if s['type'] != 'strip' else f"{s['who']}, 8 poses: " + '; '.join(f'{i + 1} {p}' for i, p in enumerate(s['poses']))
        if s['type'] == 'person': what = f"POSE {s['pose']}: {s['desc']}"
        rows.append(f"| {name} | {s['w']}x{s['h']} | {'opaque' if s['type'] == 'bg' else 'transparent'} | {what.replace('|', '/')} |")
    rows.append('')
open(os.path.join(OUT, 'LIST.md'), 'w').write('\n'.join(rows) + '\n')
print(len(S), 'templates ->', OUT)
