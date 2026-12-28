#!/usr/bin/env python3
"""The bodies under the helmets in Louder Than Hell (comic pages, radio, cutscenes): cut from the Barbarian Leader's painted torso
(assets/originals or assets/art/metal/boss-swamp, idle), without his head, in the band's own leathers. Skin is a layer of its own (light and
shade only), so the game can give every body the skin of the face on top. Writes assets/art/metal/busts.webp:
  4 x 2 cells of 760 x 620: a b 0 1 2 g (the leathers of the riders, the three friends, the rival band), skin (grey, multiplied by the game).
NECK = middle of the neck at the chin, SHOULDER = half the width of his old helmet (cell px): engines/metal/cine.js BUST has the same numbers.
Run: python3 -I tools/metal/busts.py [preview.png]"""
import sys, colorsys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
from scipy import ndimage as nd
ROOT = Path(__file__).resolve().parents[2]
src = Image.open(ROOT / 'assets/art/metal/boss-swamp.webp').convert('RGBA').crop((404, 225, 784, 535))
W, H = 760, 620
# twice the size: smooth, then the ink lines pulled tight again
pm = np.asarray(src).astype(np.float32); a = pm[..., 3:] / 255; pm = np.concatenate([pm[..., :3] * a, pm[..., 3:]], -1).clip(0, 255)
big = np.stack([np.asarray(Image.fromarray(pm[..., c]).resize((W, H), Image.LANCZOS)) for c in range(4)], -1)
al = big[..., 3].clip(0, 255); rgb = big[..., :3] / np.maximum(al[..., None] / 255, .02)
soft = np.stack([nd.gaussian_filter(rgb[..., c], 2.4) for c in range(3)], -1); rgb = (rgb + (rgb - soft) * 1.15).clip(0, 255)
al = (255 * ((al - 110) / 50).clip(0, 1))
# away with his head: everything above the shoulders in the middle, the face and what hangs in front of it (cell px)
M = Image.new('L', (W, H), 0); d = ImageDraw.Draw(M); d.polygon([(216, 0), (606, 0), (576, 26), (536, 30), (500, 40), (468, 84), (436, 92), (392, 96), (352, 92), (326, 80), (312, 34), (256, 20), (216, 10)], fill=255)
al = al * (1 - np.asarray(M.filter(ImageFilter.GaussianBlur(1))) / 255.)
lab, n = nd.label(al > 60); size = nd.sum(np.ones_like(lab), lab, range(1, n + 1)); al = np.where(np.isin(lab, [i + 1 for i in range(n) if size[i] > 900]), al, 0)
r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]; lum = (r * .3 + g * .59 + b * .11) / 255
q = [nd.gaussian_filter(rgb[..., c], 2.2) for c in range(3)]; gr, br = q[1] / np.maximum(q[0], 1), q[2] / np.maximum(q[0], 1); lq = (q[0] * .3 + q[1] * .59 + q[2] * .11) / 255
solid = lambda m, n: nd.binary_closing(nd.binary_opening(m, iterations=2), iterations=n)
core = solid((gr > .79) & (br < .63) & (lq > .24), 3); skin = nd.gaussian_filter(nd.binary_dilation(core, iterations=2).astype(np.float32), 1.0) * ((lum - .13) / .1).clip(0, 1)
metal = nd.gaussian_filter(solid((gr > .775) & (br > .685) & (lq > .25) & ~nd.binary_dilation(core, iterations=2), 5).astype(np.float32), 1.0)
hair = nd.gaussian_filter((lum < .2).astype(np.float32), 1.5)
def look(leather, dark, steel, k=1.0):
    t = (lum / .30).clip(0, 1.9)[..., None]; L = np.asarray(leather)[None, None] * t; c = L * (1 - metal[..., None]) + np.asarray(steel)[None, None] * (lum / .47).clip(0, 1.7)[..., None] * metal[..., None]
    ink = (1 - ((lum - .1) / .1).clip(0, 1))[..., None]; c = c * (1 - ink) + np.asarray(dark)[None, None] * ink
    keep = .22; c = c * (1 - keep) + rgb * keep * k; return np.concatenate([c.clip(0, 255), (al * (1 - skin))[..., None]], -1)
looks = {'a': look((62, 55, 62), (14, 10, 14), (178, 182, 196)), 'b': look((58, 74, 96), (10, 12, 18), (214, 176, 96)), '0': look((112, 30, 24), (18, 6, 8), (150, 150, 160)), '1': look((104, 74, 48), (16, 10, 6), (186, 160, 120)), '2': look((72, 50, 100), (14, 8, 20), (176, 186, 200)), 'g': look((44, 38, 46), (8, 6, 8), (214, 60, 104))}
g1 = (lum / .44).clip(0, 1.25) / 1.25 * 255; looks['skin'] = np.stack([g1, g1, g1, al * skin], -1)
sheet = Image.new('RGBA', (W * 4, H * 2)); order = ['a', 'b', '0', '1', '2', 'g', 'skin']
for i, k in enumerate(order): sheet.paste(Image.fromarray(looks[k].round().clip(0, 255).astype(np.uint8), 'RGBA'), (i % 4 * W, i // 4 * H))
sheet.save(ROOT / 'assets/art/metal/busts.webp', lossless=True, quality=100, method=5); print('busts.webp', sheet.size, (ROOT / 'assets/art/metal/busts.webp').stat().st_size // 1024, 'KB')
if len(sys.argv) > 1:
    P = Image.new('RGB', (W * 3, H * 2), (150, 70, 50)); sk = looks['skin'].copy(); tone = np.array([214, 150, 112]) * 1.15
    sk[..., :3] = (sk[..., :3] / 255 * tone).clip(0, 255); sk = Image.fromarray(sk.astype(np.uint8), 'RGBA')
    for i, k in enumerate(order[:6]): at = (i % 3 * W, i // 3 * H); P.paste(sk, at, sk); m = Image.fromarray(looks[k].clip(0, 255).astype(np.uint8), 'RGBA'); P.paste(m, at, m)
    P.resize((W * 3 // 2, H)).save(sys.argv[1])
