#!/usr/bin/env python3
"""The bodies under the helmets in Louder Than Hell (comic pages, radio, cutscenes), cut out of the headliners' own paintings
(assets/art/metal/boss-*, idle pose) without their heads but WITH their necks: a head has to stand on something.
  barb   = the Barbarian Leader: steel shoulder, crossed belts, long hair (riders a, b; the gang's g)
  jacket = the Undead Aviator's flight jacket with the fur collar (wingmate 0; the gang's gj)
  shirt  = Hanover Fiste's torn shirt, bull neck (wingmate 1; the gang's gs)
  bare   = Den, nothing but muscle (wingmate 2)
Skin is a layer of its own (light and shade only): the game gives every body the skin of the face on top.
Writes assets/art/metal/busts.webp: 4 x 3 cells of 700 x 520, order below. In every cell the CHIN of the head goes on (350,150) ((350,215) for the jacket) and the head's
face is 136 px wide: engines/metal/cine.js BUST has the same numbers.      Run: python3 -I tools/metal/busts.py [preview.png]"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
from scipy import ndimage as nd
ROOT = Path(__file__).resolve().parents[2]
W, H, CX, F = 700, 520, 350, 136; CYS = {'jacket': 215}
# chin in the painting, how wide OUR face is there (a little bigger than his: it has to be recognised), what goes (polygons in painting px),
# what is filled with the dark inside of a collar first
BODY = {
 'barb': ('swamp', (603, 258), 81, [[(470, 100), (560, 100), (560, 205), (556, 218), (540, 222), (470, 208)], [(554, 100), (654, 100), (652, 205), (640, 206), (632, 192), (634, 222), (628, 236), (612, 244), (594, 244), (578, 236), (569, 224), (568, 205), (556, 200)], [(650, 100), (740, 100), (740, 200), (654, 206)]], []),
 'shirt': ('skull', (527, 172), 108, [[(484, 30), (572, 30), (573, 84), (571, 100), (566, 122), (562, 146), (556, 160), (546, 160), (502, 160), (492, 158), (482, 140), (478, 118), (470, 100), (470, 80)]], []),
 'bare': ('forge', (514, 132), 92, [[(440, 0), (570, 0), (563, 100), (556, 128), (549, 131), (492, 127), (486, 122), (480, 108), (474, 113), (440, 96)]], []),
 'jacket': ('ice', (645, 266), 128, [[(577, 20), (800, 20), (800, 190), (731, 190), (728, 172), (690, 152), (600, 146), (566, 108), (572, 80)]], [[(566, 104), (556, 112), (546, 116), (538, 130), (533, 150), (527, 180), (529, 205), (523, 226), (531, 238), (545, 240), (552, 262), (570, 300), (640, 288), (655, 270), (690, 262), (696, 280), (708, 268), (716, 240), (724, 214), (731, 190), (731, 130), (600, 100)]]),
}
def grab(k):
    boss, (cx, cy), fw, cut, dark = BODY[k]; s = F / fw; CY = CYS.get(k, 150); im = Image.open(ROOT / f'assets/art/metal/boss-{boss}.webp').convert('RGBA').crop((0, 0, 1024, 1024))
    x0, y0 = cx - CX / s, cy - CY / s; pm = np.asarray(im).astype(np.float32); a = pm[..., 3:] / 255; pm = np.concatenate([pm[..., :3] * a, pm[..., 3:]], -1).clip(0, 255)
    fit = lambda A: np.asarray(Image.fromarray(A).transform((W, H), Image.AFFINE, (1 / s, 0, x0, 0, 1 / s, y0), Image.BICUBIC, fillcolor=0))
    big = np.stack([fit(pm[..., c]) for c in range(4)], -1); al = big[..., 3].clip(0, 255); rgb = big[..., :3] / np.maximum(al[..., None] / 255, .02)
    # smooth, then the ink lines pulled tight again
    soft = np.stack([nd.gaussian_filter(rgb[..., c], 1.45 * s) for c in range(3)], -1); rgb = (rgb + (rgb - soft) * 1.15).clip(0, 255); al = 255 * ((al - 110) / 50).clip(0, 1)
    def mask(polys, blur=1.0):
        M = Image.new('L', (W, H), 0); d = ImageDraw.Draw(M)
        for p in polys: d.polygon([((x - x0) * s, (y - y0) * s) for x, y in p], fill=255)
        return np.asarray(M.filter(ImageFilter.GaussianBlur(blur))) / 255.
    if dark: m = mask(dark, 1.4)[..., None]; rgb = rgb * (1 - m) + np.array([24., 17, 20]) * m
    al = al * (1 - mask(cut)); lab, n = nd.label(al > 60); size = nd.sum(np.ones_like(lab), lab, range(1, n + 1)); keep = [i + 1 for i in range(n) if size[i] > 1500]; al = np.where(np.isin(lab, keep), al, 0)
    q = [nd.gaussian_filter(rgb[..., c], 1.6 * s) for c in range(3)]; gr, br = q[1] / np.maximum(q[0], 1), q[2] / np.maximum(q[0], 1); lq = (q[0] * .3 + q[1] * .59 + q[2] * .11) / 255
    return rgb, al, (rgb[..., 0] * .3 + rgb[..., 1] * .59 + rgb[..., 2] * .11) / 255, gr, br, lq
solid = lambda m, n: nd.binary_closing(nd.binary_opening(m, iterations=2), iterations=n)
out = {}
def put(name, rgb, al): out[name] = Image.fromarray(np.concatenate([rgb.clip(0, 255), al[..., None]], -1).round().clip(0, 255).astype(np.uint8), 'RGBA')
def skinned(name, core, lum, al):
    skin = nd.gaussian_filter(nd.binary_dilation(core, iterations=2).astype(np.float32), 1.0) * ((lum - .13) / .1).clip(0, 1); mid = np.median(lum[core & (al > 200)])
    g = (lum / mid * .8).clip(0, 1) * 255; put(name, np.stack([g] * 3, -1), al * skin); return skin
# the barbarian: leather, steel, hair
rgb, al, lum, gr, br, lq = grab('barb'); core = solid((gr > .79) & (br < .63) & (lq > .24), 3); skin = skinned('skin', core, lum, al)
metal = nd.gaussian_filter(solid((gr > .775) & (br > .685) & (lq > .25) & ~nd.binary_dilation(core, iterations=2), 5).astype(np.float32), 1.0)[..., None]
def look(leather, dark, steel):
    t = (lum / .30).clip(0, 1.9)[..., None]; c = np.asarray(leather)[None, None] * t * (1 - metal) + np.asarray(steel)[None, None] * (lum / .47).clip(0, 1.7)[..., None] * metal
    ink = (1 - ((lum - .1) / .1).clip(0, 1))[..., None]; c = c * (1 - ink) + np.asarray(dark)[None, None] * ink; return c * .78 + rgb * .22
for k, v in {'a': ((62, 55, 62), (14, 10, 14), (178, 182, 196)), 'b': ((58, 74, 96), (10, 12, 18), (214, 176, 96)), 'g': ((44, 38, 46), (8, 6, 8), (214, 60, 104)), 'f': ((84, 58, 116), (14, 8, 20), (190, 196, 212))}.items(): put(k, look(*v), al * (1 - skin))
# the torn shirt
rgb, al, lum, gr, br, lq = grab('shirt'); core = solid((gr < .78) & (br < .62) & (lq > .24), 3); skin = skinned('skin-shirt', core, lum, al)
def cloth(c, k=.36): t = (lum / k)[..., None]; ink = (1 - ((lum - .1) / .1).clip(0, 1))[..., None]; return (np.asarray(c)[None, None] * t.clip(0, 1.5)) * (1 - ink) + np.array([14, 9, 12]) * ink
put('1', cloth((74, 70, 80)), al * (1 - skin)); put('gs', cloth((150, 34, 76)), al * (1 - skin))
# nothing on
rgb, al, lum, gr, br, lq = grab('bare'); core = solid((gr > .52) & (br < .6) & (lq > .3), 3); skin = skinned('skin-bare', core, lum, al); put('2', rgb, al * (1 - skin))
# the flight jacket: as painted; the gang has it in black with a pink collar
rgb, al, lum, gr, br, lq = grab('jacket'); put('0', rgb, al); fur = nd.gaussian_filter(solid((lq > .5), 4).astype(np.float32), 1.2)[..., None]
put('gj', cloth((58, 52, 64), .33) * (1 - fur) + np.array([236, 96, 150])[None, None] * (lum / .66)[..., None].clip(0, 1.2) * fur, al)
order = ['a', 'b', '0', '1', '2', 'g', 'gs', 'gj', 'f', 'skin', 'skin-shirt', 'skin-bare']; sheet = Image.new('RGBA', (W * 4, H * 3))
for i, k in enumerate(order): sheet.paste(out[k], (i % 4 * W, i // 4 * H))
p = ROOT / 'assets/art/metal/busts.webp'; sheet.save(p, lossless=True, quality=100, method=5); print('busts.webp', sheet.size, p.stat().st_size // 1024, 'KB')
if len(sys.argv) > 1:
    P = Image.new('RGB', (W * 4, H * 2), (150, 70, 50))
    for i, k in enumerate(order[:8]):
        at = (i % 4 * W, i // 4 * H); s = {'a': 'skin', 'b': 'skin', 'g': 'skin', '1': 'skin-shirt', 'gs': 'skin-shirt', '2': 'skin-bare'}.get(k)
        if s: q = np.asarray(out[s]).astype(np.float32); q[..., :3] *= np.array([1, .68, .5]); q = Image.fromarray(q.astype(np.uint8), 'RGBA'); P.paste(q, at, q)
        P.paste(out[k], at, out[k])
    P.resize((W * 4 * 2 // 3, H * 2 * 2 // 3)).save(sys.argv[1])
