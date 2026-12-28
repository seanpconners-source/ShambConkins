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
    # The Fresh Prince of Persia
    CREAM, SAND = (238, 230, 208), (206, 176, 124)
    C['prince'] = [('vest', CREAM), ('sleeves', CREAM), ('legs', (226, 218, 196)), ('sash', (178, 34, 40)), ('cuff', GOLD), ('ankle', (178, 34, 40)), ('feet', BROWN)]
    # player 1: loud early-90s clothes, like a certain other prince (owner, Dec 28)
    C['fresh'] = [('torso', (250, 206, 46)), ('hstripe', (228, 48, 132)), ('sleeves', (34, 178, 190)), ('legs', (74, 52, 158)), ('stripe', (250, 206, 46)), ('belt', K_), ('cuff', (228, 48, 132)), ('ankle', W_), ('feet', (222, 44, 44)), ('sole', W_)]
    C['prince2'] = [('vest', (58, 120, 170)), ('sleeves', (58, 120, 170)), ('legs', CREAM), ('sash', GOLD), ('cuff', GOLD), ('ankle', (58, 120, 170)), ('feet', BROWN)]
    for i, (a, b) in enumerate([((44, 74, 140), CREAM), ((150, 34, 36), (60, 34, 30)), ((40, 104, 74), (222, 200, 150)), ((34, 30, 36), (120, 20, 26))]):
        C['guard-%d' % (i + 1)] = [('torso', a), ('sleeves', a), ('legs', b), ('skirt', a), ('panel', GOLD, .05), ('sash', GOLD), ('hemgold', GOLD), ('cuff', GOLD), ('gloves', BROWN), ('shin', BROWN), ('feet', BROWN)]
    C['vizier'] = [('torso', (62, 24, 86)), ('sleeves', (62, 24, 86)), ('legs', (62, 24, 86)), ('panel', K_, .09), ('sash', (150, 30, 40)), ('cuff', GOLD), ('hands', (150, 130, 120)), ('feet', K_), ('ankle', GOLD)]
    C['princess'] = [('tank', (214, 78, 120)), ('legs', (240, 180, 196)), ('sash', GOLD), ('cuff', GOLD), ('ankle', GOLD), ('feet', GOLD)]
    C['skeleton'] = [('torso', (20, 18, 20)), ('sleeves', (20, 18, 20)), ('legs', (20, 18, 20)), ('hands', (226, 218, 192)), ('feet', (226, 218, 192)), ('bones', (232, 224, 198))]
    C['mirror'] = [('torso', (18, 26, 52)), ('sleeves', (18, 26, 52)), ('legs', (14, 20, 42)), ('hands', (30, 46, 84)), ('feet', (14, 20, 42)), ('sash', (70, 130, 220)), ('cuff', (70, 130, 220))]
    # Once Upon a Par: golfers and region folk
    KHAKI = (196, 174, 130)
    C['golf-1'] = [('tee', (216, 60, 52)), ('legs', KHAKI, 'twill'), ('belt', BROWN), ('hstripe', W_), ('feet', W_), ('sole', K_)]
    C['golf-2'] = [('tee', (60, 150, 210)), ('legs', (240, 238, 230), 'twill'), ('belt', K_), ('hstripe', (250, 214, 90)), ('feet', W_), ('sole', K_)]
    C['golf-3'] = [('tee', (240, 200, 70)), ('legs', (70, 110, 70), 'plaid'), ('belt', BROWN), ('feet', BROWN), ('sole', K_)]
    C['golf-4'] = [('tee', (238, 160, 190)), ('legs', (120, 150, 200), 'plaid'), ('belt', W_), ('feet', W_), ('sole', K_)]
    C['ranger'] = [('tee', KHAKI, 'twill'), ('shorts', KHAKI, 'twill'), ('belt', BROWN), ('strap', BROWN), ('shin', BROWN), ('feet', BROWN)]
    C['parka'] = [('torso', (222, 110, 40)), ('sleeves', (222, 110, 40)), ('legs', (70, 60, 56)), ('gloves', (110, 66, 40)), ('sash', (110, 66, 40)), ('feet', K_), ('shin', (110, 66, 40))]
    C['scrap'] = [('vest', (40, 34, 32)), ('legs', (84, 66, 50), 'twill'), ('belt', (150, 150, 156)), ('strap', (150, 90, 40)), ('wraps', (120, 104, 84)), ('shin', (150, 150, 156)), ('feet', K_), ('gloves', K_)]
    C['space'] = [('torso', (232, 236, 240)), ('sleeves', (232, 236, 240)), ('legs', (232, 236, 240)), ('stripe', (230, 90, 40)), ('sash', (120, 130, 146)), ('cuff', (230, 90, 40)), ('gloves', (120, 130, 146)), ('shin', (200, 206, 214)), ('feet', (120, 130, 146))]
    C['camp'] = [('tee', (246, 240, 226)), ('hstripe', (206, 70, 40)), ('shorts', (60, 110, 70)), ('ankle', W_), ('feet', (206, 70, 40)), ('sole', W_)]
    C['suit'] = [('torso', (50, 58, 78)), ('sleeves', (50, 58, 78)), ('legs', (50, 58, 78)), ('panel', W_, .06), ('tie', (170, 40, 44)), ('belt', K_), ('feet', K_)]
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
        'hstripe': tor & (np.abs(y - 1.22) < .035) & (y > yw), 'tie': tor & front & (ax < .014 + .012 * np.clip((1.30 - y) / .2, 0, 1)) & (y > yw + .03) & (y < 1.39),
    }
    legc = np.interp(y, [.08, .5, .95], [np.median(ax[mask & (A < .3) & (np.abs(y - q) < .03)]) if (mask & (A < .3) & (np.abs(y - q) < .03)).any() else .1 for q in (.12, .5, .9)])
    army = np.median(y[mask & (U + L > .6) & (H < .3)]) if (mask & (U + L > .6) & (H < .3)).any() else 1.42
    reg['bones'] = (tor & (((np.abs((y * 24) % 1 - .5) < .24) & (y > 1.12) & (y < 1.40) & (ax < .125)) | (ax < .016) | ((np.abs(y - 1.03) < .035) & (ax < .11)))) | (hips & (y > .1) & ((np.abs(ax - legc) < .022) | ((np.abs(y - .50) < .03) & (np.abs(ax - legc) < .04)))) | (mask & (U + L > .5) & (H < .5) & (np.abs(y - army) < .02))
    plaid = .5 * (np.sin(x * 150) > .55) + .5 * (np.sin(y * 150) > .55)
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
            if opt == 'plaid': v = v * (1 - .34 * plaid[m])[:, None]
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
