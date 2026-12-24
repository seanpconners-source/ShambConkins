#!/usr/bin/env python3
"""Costumes for the 3D action games (src/engines/act/body3d.js): painted onto the CC0 Superhero bodies' skin, same UVs as the city people, so
only pictures are made: assets/art/body/<m|f>-<costume>.webp -> art:body:<m|f>-<costume>.
  python3 -I tools/act/build-costumes.py [--only regex]
A costume = a list of layers painted in order: (region, colour, options). Regions work in body space (metres, feet at 0, 1.75 tall)."""
import argparse, importlib.util, os, re, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'trun'))
spec = importlib.util.spec_from_file_location('build_chars', os.path.join(ROOT, 'tools', 'trun', 'build-chars.py'))
BC = importlib.util.module_from_spec(spec); spec.loader.exec_module(BC)
OUT = os.path.join(ROOT, 'assets', 'art', 'body')
SIZE = 1024

R_, G_, B_, K_, W_ = (178, 34, 30), (52, 110, 58), (38, 70, 160), (26, 26, 30), (232, 230, 222)
GOLD = (214, 168, 58); BROWN = (104, 66, 38); DENIM = (54, 84, 134)


def fighter(a, b):
    """a = main colour, b = second colour (the two player palettes)"""
    return {
        'ninja': [('torso', K_), ('sleeves', K_), ('legs', K_), ('vneck', None), ('panel', a, .055), ('sash', a), ('wraps', a), ('shin', a), ('feet', K_), ('hands', K_)],
        'brawler': [('tank', a), ('legs', DENIM, 'twill'), ('belt', K_), ('knees', (96, 124, 170)), ('gloves', K_), ('feet', BROWN), ('shin', BROWN)],
        'grappler': [('trunks', a), ('singlet', a), ('belt', GOLD), ('wraps', W_), ('shin', b), ('feet', b), ('stripe', b)],
        'kicker': [('shorts', a), ('belt', W_), ('stripe', W_), ('wraps', b), ('hands', b), ('ankle', b)],
        'heavy': [('vest', a), ('legs', (74, 72, 58), 'camo'), ('belt', K_), ('gloves', BROWN), ('feet', K_), ('shin', K_), ('strap', BROWN)],
        'mystic': [('torso', a), ('sleeves', a), ('legs', b), ('skirt', a), ('vneck', None), ('panel', b, .075), ('sash', GOLD), ('hemgold', GOLD), ('cuff', GOLD), ('feet', b)],
    }


def costumes():
    C = {}
    for v, (a, b) in enumerate([((186, 34, 34), (236, 226, 200)), ((36, 84, 190), (240, 206, 90))]):
        for k, L in fighter(a, b).items():
            C['%s-%d' % (k, v + 1)] = L
    C['runner'] = [('tee', (232, 116, 26)), ('legs', (46, 88, 164), 'twill'), ('belt', BROWN), ('gloves', BROWN), ('feet', (198, 34, 34)), ('sole', W_), ('ankle', W_)]
    C['runner2'] = [('tank', (222, 60, 130)), ('overall', (46, 88, 164), 'twill'), ('legs', (46, 88, 164), 'twill'), ('gloves', W_), ('feet', (240, 240, 240)), ('sole', (222, 60, 130)), ('ankle', (222, 60, 130))]
    C['paddys'] = [('tee', (28, 74, 46)), ('logo', (226, 200, 110)), ('legs', (44, 58, 92), 'twill'), ('belt', K_), ('feet', (60, 44, 34)), ('sole', K_)]
    return C


def painter(body, skin_img):
    P = body['pos']; J = body['joints']; size = SIZE
    jw = np.zeros((len(P), len(J)), np.float32)
    for k in range(4):
        jw[np.arange(len(P)), body['jt'][:, k]] += body['wt'][:, k]
    nm = {n: i for i, n in enumerate(J)}
    def w(*names): return sum(jw[:, nm[n]] for n in names)
    up = w('upperarm_l', 'upperarm_r'); low = w('lowerarm_l', 'lowerarm_r')
    hand = sum(jw[:, i] for n, i in nm.items() if n.startswith(('hand', 'index', 'middle', 'ring', 'pinky', 'thumb')))
    fing = sum(jw[:, i] for n, i in nm.items() if n.startswith(('index', 'middle', 'ring', 'pinky', 'thumb')))
    foot = w('foot_l', 'foot_r', 'ball_l', 'ball_r', 'ball_leaf_l', 'ball_leaf_r'); neck = w('neck_01', 'Head')
    vals = np.concatenate([P] + [q[:, None] for q in (up, low, hand, foot, neck, fing)], 1)
    mask, M = BC.raster_uv([(body['uv'], body['idx'], vals)], size)
    s = P[:, 1].max() / 1.75
    x, y, z = M[..., 0] / s, M[..., 1] / s, M[..., 2] / s
    U, L, H, F, N, FI = (M[..., i] for i in range(3, 9)); A = U + L + H
    a = np.asarray(skin_img.resize((size, size), Image.LANCZOS)).astype(np.float32); lum = a.mean(-1, keepdims=True)
    _, sat, _ = BC.rgb2hsv(a.astype(np.uint8)); under = (sat < .22)[..., None] & (lum < 110); u0 = under[..., 0]
    med = float(np.median(lum[mask & ~u0])); rel = np.clip(np.where(under, med, lum) / med, .45, 1.35)
    base = a.copy(); base[mask & u0] = np.median(a[mask & ~u0], 0)
    rng = np.random.default_rng(5); noise = rng.normal(0, 1, (size, size, 1)).astype(np.float32)
    knit = 1 + .03 * noise; twill = 1 + .07 * np.sin((x + y) * 2200)[..., None] + .05 * noise
    # folds: soft wavy shading so cloth doesn't look sprayed on
    fold = 1 + .10 * np.sin(y * 62 + np.sin(x * 34) * 2.2 + z * 21)[..., None] * np.clip(np.abs(np.sin(y * 9 + x * 13)), 0, 1)[..., None]
    camo = np.sin(x * 47 + np.sin(y * 31) * 2) + np.sin(y * 39 + np.sin(z * 43 + x * 17) * 2)
    arm = A > .45; tor = mask & ~arm & (N < .55); yw, ya = 1.0, 1.415
    crew = (z > .02) & (y > ya + .01) & (np.abs(x) < .06)
    hips = mask & (A < .4) & (y <= yw + .012) & (F < .5); front = z > .0
    # x along the arm (T pose): 0 at the shoulder, 1 at the wrist
    ax = np.abs(x); wrist = np.median(ax[mask & (H > .5) & (FI < .1)]) - .03 if (mask & (H > .5)).any() else .62
    el = np.median(ax[mask & (L > .45) & (U > .3)]) if (mask & (L > .45) & (U > .3)).any() else .42
    reg = {
        'torso': tor & (y > yw - .02) & ~crew, 'tee': (tor & (y > yw - .02) & ~crew) | (mask & (U > .45) & (L < .4) & (H < .3) & (ax < (el + .16) / 2 + .06)),
        'tank': tor & (y > yw - .02) & ((y < 1.36) | (np.abs(ax - .085) < .03)), 'vest': tor & (y > yw - .02) & ~crew & ~((z > .02) & (ax < .045 + (y - 1.0) * .10)),
        'singlet': tor & (y > yw - .02) & (y < 1.22), 'sleeves': mask & (U + L > .5) & (H < .5), 'legs': hips & (y > .085), 'shorts': hips & (y > .60), 'trunks': hips & (y > .80),
        'skirt': hips & (y > .52), 'overall': tor & (y > yw - .03) & ((y < 1.24) | ((np.abs(ax - .095) < .022))), 'gloves': mask & (H > .4) & (FI < .75), 'hands': mask & (H > .35), 'wraps': mask & (L + H > .45) & (ax > (el + wrist) / 2) & (FI < .5),
        'cuff': mask & (ax > wrist - .035) & (ax < wrist + .02) & (L + H > .4), 'feet': mask & ((F > .45) | (y < .085)) & (A < .3), 'sole': mask & (y < .024) & (A < .3), 'shin': mask & (A < .3) & (y > .07) & (y < .40), 'ankle': mask & (A < .3) & (y > .07) & (y < .16),
        'knees': hips & (np.abs(y - .50) < .05) & front, 'belt': mask & (np.abs(y - (yw - .005)) < .016) & (A < .4), 'sash': mask & (np.abs(y - yw) < .036) & (A < .4), 'stripe': hips & (np.abs(z) < .035) & (ax > .13) & (y > .60),
        'strap': tor & (np.abs((y - 1.22) - x * 1.35) < .022) & (y > yw), 'hemgold': hips & (np.abs(y - .535) < .016), 'logo': tor & (z > .05) & (((x) ** 2 + (y - 1.27) ** 2) < .062 ** 2) & (((x) ** 2 + (y - 1.27) ** 2) > .04 ** 2),
    }
    def vneck(): return tor & front & (ax < (y - 1.20) * .30) & (y > 1.20)
    def panel(wd): return tor & front & (np.abs(ax - np.maximum(0, (y - 1.20) * .30)) < wd * .35) & (y > yw)
    def paint(layers):
        out = base.copy()
        for q in layers:
            name, col = q[0], q[1]; opt = q[2] if len(q) > 2 else None
            if name == 'vneck': m = vneck(); out[m] = base[m]; continue
            m = panel(opt) if name == 'panel' else reg[name]
            c = np.array(col, np.float32); t = twill if opt == 'twill' else knit
            v = c * np.clip(rel[m] * 1.05, .4, 1.3) * t[m] * (fold[m] if name not in ('sole', 'belt', 'gloves', 'hands', 'feet', 'logo') else 1)
            if opt == 'camo': v = v * np.where(camo[m] > .5, .62, np.where(camo[m] < -.6, 1.35, 1.0))[:, None]
            if name == 'wraps': v = v * (1 - .16 * (np.sin(ax[m] * 260)[:, None] > .5))
            if name == 'shin' and False: v = v
            out[m] = v.clip(0, 255)
            # a dark line where a garment ends
            e = m & ~(np.roll(m, 2, 0) & np.roll(m, -2, 0) & np.roll(m, 2, 1) & np.roll(m, -2, 1)) & mask
            if name not in ('logo', 'sole'): out[e] *= .78
        return Image.fromarray(out.clip(0, 255).astype(np.uint8))
    return paint


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--only', default=''); a = ap.parse_args(); os.makedirs(OUT, exist_ok=True)
    for sex, f, sk in (('m', 'bodies/Superhero_Male_FullBody.gltf', 'T_Superhero_Male_Dark.png'), ('f', 'bodies/Superhero_Female_FullBody.gltf', 'T_Superhero_Female_Dark_BaseColor.png')):
        g = BC.Gltf(os.path.join(BC.SRC, f)); body = [dict(p) for p in g.prims() if p['mat'].startswith('MI_Superhero')][0]
        paint = painter(body, BC.tex(sk))
        for n, L in costumes().items():
            if a.only and not re.search(a.only, sex + '-' + n): continue
            # women keep their chest covered whatever the costume
            if sex == 'f' and not any(q[0] in ('torso', 'tee', 'tank', 'vest', 'singlet') for q in L): L = [('singlet', L[0][1])] + L
            if sex == 'f' and any(q[0] == 'vest' for q in L): L = [('tank', (40, 40, 44))] + L
            if sex == 'f' and any(q[0] == 'singlet' for q in L): L = [('tank', L[0][1])] + [q for q in L if q[0] != 'singlet']
            p = os.path.join(OUT, '%s-%s.webp' % (sex, n)); paint(L).save(p, 'WEBP', quality=88, method=6); print(sex, n, os.path.getsize(p) // 1024, 'KB')


if __name__ == '__main__':
    main()
