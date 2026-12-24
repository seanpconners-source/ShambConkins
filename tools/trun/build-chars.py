#!/usr/bin/env python3
"""Temple Run (Boulder Run revamp) characters: Quaternius CC0 bodies + outfits -> game files.

  python3 tools/trun/build-chars.py [--only indy,lara] [--tex 2048]

Sources: assets/originals/trun (bodies/outfits/hair/anims/textures, CC0, see LICENSE-*.txt there).
Writes assets/trun/:
  <char>.skm.gz        one skinned mesh per character (see FORMAT below)
  <char>-<mat>.webp    its textures (clothes recoloured, garments painted on the skin)
  anims.skm.gz         the animation clips the game uses, sampled at 30 fps

FORMAT (little endian): 'SKM1' u32 jsonLen, JSON, pad to 4, binary blob. JSON has
  joints  [{n,p,t,r,s}]  (p = parent index or -1; rest pose; only joints the mesh needs + their parents)
  ibm     byte offset of joints*16 float32 inverse bind matrices (column-major)
  verts   count; vb = offset of verts*28 bytes: pos f32x3, nrm i8x4, uv u16x2 (0..1), joint u8x4, weight u8x4
  groups  [{mat,tex,first,count}] index ranges (u32 indices at ib)
  attach  {name:{joint,t,r}} bones for props the game adds (hat, braid root...)
anims.skm.gz JSON: {fps, joints:[names], clips:[{n,frames,loop,rot (byte offset of frames*J*4 int16), pel (frames*3 f32)}]}
"""
import os, sys, json, gzip, struct, io, argparse
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(__file__))
from gltf import Gltf

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
SRC = os.path.join(ROOT, 'assets/originals/trun')
OUT = os.path.join(ROOT, 'assets/trun')
TEXD = os.path.join(SRC, 'textures')

# ---------------------------------------------------------------- recipes
# parts: (file, mesh names to keep (substring match), materials to skip)
RECIPES = {
    'indy': dict(
        body='bodies/Superhero_Male_FullBody.gltf', skin='T_Superhero_Male_Dark.png',
        parts=[('outfits/Male_Ranger.gltf', ['Male_Ranger_Body', 'Male_Ranger_Body_Belt_1', 'Male_Ranger_Arms', 'Male_Ranger_Legs', 'Male_Ranger_Feet_Boots'], ['MI_Regular_Male']),
               ('hair/Hair_SimpleParted.gltf', ['Hair'], [])],
        cloth={'Male_Ranger_Body': 'jacket', 'Male_Ranger_Arms': 'jacket', 'Male_Ranger_Legs': 'trousers'},
        colors={'jacket': (20, .60, .30), 'trousers': (38, .40, .50)},  # hue deg, sat, median value
        cull_out=.13, cull_bones=['upperarm_l', 'upperarm_r', 'lowerarm_l', 'lowerarm_r'],
        hair=(25, .55, .30),
    ),
    'lara': dict(
        body='bodies/Superhero_Female_FullBody.gltf', skin='T_Superhero_Female_Dark_BaseColor.png',
        parts=[('outfits/Female_Ranger.gltf', ['Female_Ranger_Feet'], []),
               ('hair/Hair_BuzzedFemale.gltf', ['Hair'], [])],
        cloth={}, colors={},
        paint=True,
        hair=(20, .6, .35),
    ),
    # chasers (Hovitos warriors from Raiders' opening, Thuggee guards from Temple of Doom): no face decal, seen from behind/afar
    'hovitos': dict(
        body='bodies/Superhero_Male_FullBody.gltf', skin='T_Superhero_Male_Dark.png',
        parts=[('hair/Hair_Long.gltf', ['Hair'], [])],
        cloth={}, colors={}, paint='hovitos', hair=(20, .35, .14),
    ),
    'thuggee': dict(
        body='bodies/Superhero_Male_FullBody.gltf', skin='T_Superhero_Male_Dark.png',
        parts=[('outfits/Male_Peasant.gltf', ['Male_Peasant_Body', 'Male_Peasant_Arms', 'Male_Peasant_Legs', 'Male_Peasant_Feet'], ['MI_Regular_Male']),
               ('hair/Hair_Buzzed.gltf', ['Hair'], [])],
        atlas='T_Peasant_BaseColor.png', recolor_all=True,
        cloth={'Male_Peasant_Body': 'robe', 'Male_Peasant_Arms': 'robe', 'Male_Peasant_Legs': 'trousers', 'Male_Peasant_Feet': 'wraps'},
        colors={'robe': (356, .78, .42), 'trousers': (0, .10, .16), 'wraps': (28, .35, .30)},
        hair=(10, .2, .12),
    ),
    # the open-world city game: modern clothes painted on the skin, several outfits (players + people on the street)
    'citym': dict(
        body='bodies/Superhero_Male_FullBody.gltf', skin='T_Superhero_Male_Dark.png',
        parts=[('hair/Hair_SimpleParted.gltf', ['Hair'], [])],
        cloth={}, colors={}, paint='city', hair=(25, .45, .26),
        hair_alts=[(30, .25, .12), (35, .55, .55), (0, .0, .55)],
        outfits=[dict(top=(38, 52, 84), sleeve='short', bottom=(52, 74, 110), shoes=(236, 236, 230), logo=(220, 70, 50), botFab='denim'),
                 dict(top=(32, 32, 36), sleeve='long', hood=True, bottom=(60, 62, 66), denim=False, shoes=(30, 30, 30), topFab='fleece', topTint=True, botFab='darkdenim'),
                 dict(top=(168, 40, 36), sleeve='long', bottom=(70, 90, 130), shoes=(120, 80, 50), stripe=(30, 24, 22), topFab='flannel', botFab='denim'),
                 dict(top=(230, 228, 220), sleeve='short', bottom=(150, 130, 98), denim=False, leg='shorts', shoes=(40, 90, 180), topFab='jersey', botFab='khaki'),
                 dict(top=(60, 110, 70), sleeve='short', bottom=(40, 44, 60), shoes=(230, 230, 230), stripe=(240, 240, 240)),
                 dict(top=(214, 120, 36), sleeve='short', bottom=(28, 34, 52), shoes=(30, 30, 30), logo=(20, 20, 20)),
                 # Dec 24: outfits you buy in the stores (suit, tracksuit, gym, leather jacket, home-team jersey, summer)
                 dict(top=(40, 44, 58), sleeve='long', bottom=(38, 42, 54), denim=False, shoes=(22, 20, 20), logo=(150, 30, 40), belt=(20, 18, 18)),
                 dict(top=(28, 58, 140), sleeve='long', bottom=(28, 58, 140), denim=False, shoes=(240, 240, 240), stripe=(240, 240, 240)),
                 dict(top=(205, 205, 210), sleeve='none', bottom=(30, 30, 34), denim=False, leg='shorts', shoes=(230, 70, 40), topFab='jersey'),
                 dict(top=(30, 26, 24), sleeve='long', bottom=(40, 44, 60), shoes=(24, 22, 22), botFab='darkdenim'),
                 dict(top=(236, 90, 24), sleeve='short', bottom=(240, 236, 228), denim=False, shoes=(30, 30, 30), stripe=(24, 24, 24), topFab='jersey', topTint=True),
                 dict(top=(70, 170, 190), sleeve='short', bottom=(150, 130, 98), denim=False, leg='shorts', shoes=(150, 110, 70), topFab='floral', topTint=True, botFab='khaki')],
    ),
    'cityf': dict(
        body='bodies/Superhero_Female_FullBody.gltf', skin='T_Superhero_Female_Dark_BaseColor.png',
        parts=[('hair/Hair_Long.gltf', ['Hair'], [])],
        cloth={}, colors={}, paint='city', hair=(28, .5, .32),
        hair_alts=[(20, .3, .12), (42, .6, .62), (8, .65, .38)],
        outfits=[dict(top=(24, 24, 28), sleeve='short', bottom=(56, 80, 120), shoes=(236, 236, 230), botFab='denim'),
                 dict(top=(196, 80, 120), sleeve='none', bottom=(40, 40, 44), denim=False, leg='skirt', shoes=(30, 30, 30), botFab='floral'),
                 dict(top=(90, 140, 170), sleeve='long', bottom=(60, 70, 100), shoes=(230, 230, 230), botFab='darkdenim'),
                 dict(top=(240, 236, 226), sleeve='short', bottom=(110, 150, 190), leg='shorts', shoes=(200, 60, 70), topFab='jersey', botFab='denim'),
                 dict(top=(110, 40, 60), sleeve='long', hood=True, bottom=(30, 30, 34), denim=False, shoes=(220, 220, 220), topFab='fleece', topTint=True),
                 dict(top=(230, 190, 60), sleeve='none', bottom=(52, 74, 110), shoes=(240, 240, 240), botFab='denim'),
                 # Dec 24: store outfits (cocktail dress, business, gym, leather jacket, tracksuit, summer)
                 dict(top=(150, 18, 40), sleeve='none', bottom=(150, 18, 40), denim=False, leg='skirt', shoes=(24, 20, 20)),
                 dict(top=(52, 52, 62), sleeve='long', bottom=(46, 46, 56), denim=False, shoes=(24, 20, 20), belt=(24, 22, 22)),
                 dict(top=(232, 80, 140), sleeve='none', bottom=(30, 30, 34), denim=False, shoes=(240, 240, 240)),
                 dict(top=(30, 26, 24), sleeve='long', bottom=(30, 30, 34), denim=False, shoes=(24, 22, 22)),
                 dict(top=(110, 40, 140), sleeve='long', bottom=(110, 40, 140), denim=False, shoes=(240, 240, 240), stripe=(240, 240, 240)),
                 dict(top=(240, 200, 80), sleeve='none', bottom=(110, 150, 190), leg='shorts', shoes=(240, 200, 180), botFab='denim')],
    ),
}

CLIPS = {  # game name: (source clip, loop)
    'run': ('Sprint_Loop', True), 'jog': ('Jog_Fwd_Loop', True), 'idle': ('Idle_Loop', True),
    'jumpStart': ('Jump_Start', False), 'jumpAir': ('Jump_Loop', True), 'jumpLand': ('Jump_Land', False),
    'slideStart': ('Slide_Start', False), 'slide': ('Slide_Loop', True), 'slideEnd': ('Slide_Exit', False),
    'roll': ('Roll', False), 'die': ('Death01', False), 'hit': ('Hit_Knockback', False), 'stumble': ('Hit_Chest', False),
    'climb': ('ClimbUp_1m', False), 'swim': ('Swim_Fwd_Loop', True), 'dance': ('Dance_Loop', True),
    'ninjaStart': ('NinjaJump_Start', False), 'ninjaAir': ('NinjaJump_Idle_Loop', True), 'ninjaLand': ('NinjaJump_Land', False),
    'yes': ('Yes', False), 'walk': ('Walk_Loop', True), 'pickup': ('PickUp_Table', False),
    # the open-world city game
    'drive': ('Driving_Loop', True), 'gunIdle': ('Pistol_Idle_Loop', True), 'gunShoot': ('Pistol_Shoot', False),
    'gunAim': ('Pistol_Aim_Neutral', True), 'gunReload': ('Pistol_Reload', False),
    'jab': ('Punch_Jab', False), 'cross': ('Punch_Cross', False), 'hitHead': ('Hit_Head', False),
    'sit': ('Sitting_Idle_Loop', True), 'talk': ('Idle_Talking_Loop', True), 'interact': ('Interact', False),
    'crouch': ('Crouch_Idle_Loop', True), 'crouchWalk': ('Crouch_Fwd_Loop', True), 'phone': ('Idle_TalkingPhone_Loop', True),
    'foldArms': ('Idle_FoldArms_Loop', True), 'push': ('Push_Loop', True), 'walkFormal': ('Walk_Formal_Loop', True),
    # city game fights + street life (Dec 24): hook punch, getting up off the ground, guard, shaking the head, a throw, a shoulder charge
    'hook': ('Melee_Hook', False), 'hookRec': ('Melee_Hook_Rec', False), 'getUp': ('LayToIdle', False), 'guard': ('Idle_Shield_Loop', True),
    'no': ('Idle_No_Loop', True), 'throw': ('OverhandThrow', False), 'charge': ('Shield_Dash', False), 'sitDown': ('Sitting_Enter', False),
    'sitUp': ('Sitting_Exit', False), 'sitTalk': ('Sitting_Talking_Loop', True),
}
# more clips for the act-kit games (Dec 24 evening), in their own file so the older games don't load them: anims2.skm.gz
CLIPS2 = {
    'swIdle': ('Sword_Idle', True), 'swA': ('Sword_Regular_A', False), 'swARec': ('Sword_Regular_A_Rec', False), 'swB': ('Sword_Regular_B', False), 'swBRec': ('Sword_Regular_B_Rec', False),
    'swC': ('Sword_Regular_C', False), 'swBlock': ('Sword_Block', False), 'swDash': ('Sword_Dash', False), 'swAtk': ('Sword_Attack', False),
    'shieldBreak': ('Idle_Shield_Break', False), 'torchIdle': ('Idle_Torch_Loop', True), 'lantern': ('Idle_Lantern_Loop', True), 'drink': ('Consume', False), 'chestOpen': ('Chest_Open', False),
    'spellIn': ('Spell_Simple_Enter', False), 'spell': ('Spell_Simple_Idle_Loop', True), 'spellShoot': ('Spell_Simple_Shoot', False), 'spellOut': ('Spell_Simple_Exit', False),
    'zIdle': ('Zombie_Idle_Loop', True), 'zWalk': ('Zombie_Walk_Fwd_Loop', True), 'zScratch': ('Zombie_Scratch', False), 'chop': ('TreeChopping_Loop', True), 'carry': ('Walk_Carry_Loop', True),
    'kneel': ('Fixing_Kneeling', True), 'railIdle': ('Idle_Rail_Loop', True), 'railCall': ('Idle_Rail_Call', False), 'water': ('Farm_Watering', False), 'harvest': ('Farm_Harvest', False), 'swimIdle': ('Swim_Idle_Loop', True),
}


# ---------------------------------------------------------------- helpers
def tex(name):
    return Image.open(os.path.join(TEXD, name)).convert('RGB')


def rgb2hsv(a):
    a = a.astype(np.float32) / 255
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx = a.max(-1); mn = a.min(-1); d = mx - mn
    h = np.zeros_like(mx)
    m = d > 1e-6
    rr = m & (mx == r); gg = m & (mx == g) & ~rr; bb = m & ~rr & ~gg
    h[rr] = ((g - b)[rr] / d[rr]) % 6
    h[gg] = (b - r)[gg] / d[gg] + 2
    h[bb] = (r - g)[bb] / d[bb] + 4
    h *= 60
    s = np.where(mx > 0, d / np.maximum(mx, 1e-6), 0)
    return h, s, mx


def hsv2rgb(h, s, v):
    c = v * s; hp = (h / 60) % 6; x = c * (1 - np.abs(hp % 2 - 1)); z = np.zeros_like(h)
    r, g, b = [np.select([hp < 1, hp < 2, hp < 3, hp < 4, hp < 5, hp >= 5], c_) for c_ in
               ([c, x, z, z, x, c], [x, c, c, x, z, z], [z, z, x, c, c, x])]
    m = v - c
    return np.clip(np.stack([r + m, g + m, b + m], -1) * 255, 0, 255).astype(np.uint8)


def raster_uv(prims_tris, size, attr=None):
    """Rasterise triangles in UV space. prims_tris: list of (uv (n,2), idx (m,3), values (n,k) or None).
    Returns mask (size,size) bool and, if values given, an interpolated (size,size,k) map."""
    mask = np.zeros((size, size), bool)
    out = None
    for uv, idx, val in prims_tris:
        P = uv * size  # glTF uv: origin top-left, v down = image rows
        if val is not None and out is None:
            out = np.zeros((size, size, val.shape[1]), np.float32)
        for t in idx:
            a, b, c = P[t[0]], P[t[1]], P[t[2]]
            x0 = int(max(0, np.floor(min(a[0], b[0], c[0])))); x1 = int(min(size - 1, np.ceil(max(a[0], b[0], c[0]))))
            y0 = int(max(0, np.floor(min(a[1], b[1], c[1])))); y1 = int(min(size - 1, np.ceil(max(a[1], b[1], c[1]))))
            if x1 < x0 or y1 < y0:
                continue
            xs, ys = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5)
            den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
            if abs(den) < 1e-12:
                continue
            w0 = ((b[1] - c[1]) * (xs - c[0]) + (c[0] - b[0]) * (ys - c[1])) / den
            w1 = ((c[1] - a[1]) * (xs - c[0]) + (a[0] - c[0]) * (ys - c[1])) / den
            w2 = 1 - w0 - w1
            e = -.02  # include edge texels (pad against seams)
            ins = (w0 >= e) & (w1 >= e) & (w2 >= e)
            if not ins.any():
                continue
            yy = (ys[ins] - .5).astype(int); xx = (xs[ins] - .5).astype(int)
            mask[yy, xx] = True
            if val is not None:
                out[yy, xx] = (w0[ins, None] * val[t[0]] + w1[ins, None] * val[t[1]] + w2[ins, None] * val[t[2]])
    return mask, out


def dilate(m, n=2):
    m = m.copy()
    for _ in range(n):
        m[1:] |= m[:-1]; m[:-1] |= m[1:]; m[:, 1:] |= m[:, :-1]; m[:, :-1] |= m[:, 1:]
    return m


def recolor(img, mask, hue, sat, vk, only_green=True):
    """Greens inside mask -> hue/sat; brightness scaled so the garment's median value lands on vk (shading kept)."""
    a = np.asarray(img).copy()
    h, s, v = rgb2hsv(a)
    sel = mask & ((h > 55) & (h < 175) & (s > .18) if only_green else True)
    if not sel.any():
        return img
    med = float(np.median(v[sel]))
    nv = np.clip(v / max(med, 1e-3) * vk, 0, 1)
    rgb = hsv2rgb(np.full_like(h, hue), np.full_like(h, sat), nv)
    a[sel] = rgb[sel]
    return Image.fromarray(a)


# ---------------------------------------------------------------- body under clothes
def cull_hidden(body, cloth_prims, OUT=.09, any_vert=False):
    """Drop body triangles hidden under cloth: a body vertex is covered if a cloth surface lies along its normal
    within IN (inside the skin) .. OUT (outside). Triangles with every vertex covered go (any_vert: any covered vertex)."""
    IN = .045
    tris = []
    for p in cloth_prims:
        tris.append(p['pos'][p['idx']])
    T = np.concatenate(tris)  # (m,3,3)
    cell = .06
    lo = T.min((0, 1)) - .2
    keyset = {}
    mn = np.floor((T.min(1) - lo) / cell).astype(int); mx = np.floor((T.max(1) - lo) / cell).astype(int)
    for i in range(len(T)):
        for x in range(mn[i, 0], mx[i, 0] + 1):
            for y in range(mn[i, 1], mx[i, 1] + 1):
                for z in range(mn[i, 2], mx[i, 2] + 1):
                    keyset.setdefault((x, y, z), []).append(i)
    P, N = body['pos'], body['nrm'] / np.maximum(np.linalg.norm(body['nrm'], axis=1, keepdims=True), 1e-9)
    cov = np.zeros(len(P), bool)
    for vi in range(len(P)):
        o = P[vi] - N[vi] * IN; d = N[vi]; L = IN + OUT
        cand = set()
        for k in np.linspace(0, L, 4):
            c = tuple(np.floor((o + d * k - lo) / cell).astype(int))
            cand.update(keyset.get(c, ()))
        if not cand:
            continue
        tt = T[list(cand)]
        e1 = tt[:, 1] - tt[:, 0]; e2 = tt[:, 2] - tt[:, 0]
        pv = np.cross(d, e2); det = (e1 * pv).sum(1)
        ok = np.abs(det) > 1e-10
        inv = np.where(ok, 1 / np.where(ok, det, 1), 0)
        tv = o - tt[:, 0]
        u = (tv * pv).sum(1) * inv
        qv = np.cross(tv, e1)
        v = (qv * d).sum(1) * inv
        t = (e2 * qv).sum(1) * inv
        hit = ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (t >= 0) & (t <= L)
        cov[vi] = hit.any()
    idx = body['idx']
    keep = ~(cov[idx].sum(1) >= (1 if any_vert else 2))
    body = dict(body); body['idx'] = idx[keep]
    print('  cull: %d of %d body verts covered, %d of %d tris dropped' % (cov.sum(), len(P), (~keep).sum(), len(idx)))
    return body


# ---------------------------------------------------------------- Lara's painted garments
def paint_lara(skin_img, body, size):
    """Tank top (teal) + shorts (brown) + fingerless gloves painted on the skin texture from each texel's 3D spot."""
    P = body['pos']
    J = body['joints']
    jw = np.zeros((len(P), len(J)), np.float32)
    for k in range(4):
        jw[np.arange(len(P)), body['jt'][:, k]] += body['wt'][:, k]
    nm = {n: i for i, n in enumerate(J)}
    def w(*names): return sum(jw[:, nm[n]] for n in names)
    arm = w('upperarm_l', 'upperarm_r', 'lowerarm_l', 'lowerarm_r', 'hand_l', 'hand_r')
    hand = sum(jw[:, i] for n, i in nm.items() if n.startswith(('hand', 'index', 'middle', 'ring', 'pinky', 'thumb')))
    thigh = w('thigh_l', 'thigh_r', 'calf_l', 'calf_r')
    vals = np.concatenate([P, arm[:, None], hand[:, None], thigh[:, None]], 1)
    mask, M = raster_uv([(body['uv'], body['idx'], vals)], size)
    x, y, z = M[..., 0], M[..., 1], M[..., 2]
    A, H, TH = M[..., 3], M[..., 4], M[..., 5]
    # body proportions from the mesh
    top = P[:, 1].max(); s = top / 1.75
    a = np.asarray(skin_img.resize((size, size), Image.LANCZOS)).astype(np.float32)
    lum = a.mean(-1, keepdims=True)
    _, sat_, _ = rgb2hsv(a.astype(np.uint8))
    bikini = (sat_ < .22)[..., None] & (lum < 110)
    skin_med = float(np.median(lum[mask & ~bikini[..., 0]]))
    lum = np.where(bikini, skin_med, lum) / skin_med
    out = a.copy()
    # tank top: waist .. armpit, straps over the shoulders, no arms
    yw, ya, yn = 1.03 * s, 1.415 * s, 1.50 * s
    strap = (np.abs(np.abs(x) - .075 * s) < .022 * s)
    tank = mask & (A < .45) & (y > yw) & ((y < ya) | ((y < yn) & strap))
    # scoop neck at the front, lower back
    tank &= ~((z > .03) & (y > ya - .03 * s) & (np.abs(x) < .055 * s))
    tank &= ~((z < -.03) & (y > ya - .02 * s) & (np.abs(x) < .06 * s))
    # anything still showing the old bikini outside the garments becomes skin
    rest = mask & bikini[..., 0]
    teal = np.array([46, 128, 138], np.float32)
    out[tank] = (teal * np.clip(lum[tank] * 1.05, .45, 1.35)).clip(0, 255)
    # shorts: from below the navel to upper thigh
    yb, yt = .99 * s, .80 * s
    leg_len = np.clip((y - yt) / (yb - yt), 0, 1)
    shorts = mask & (y < yb + .02 * s) & (y > yt) & (A < .4) & ~tank
    brown = np.array([112, 84, 52], np.float32)
    out[shorts] = (brown * np.clip(lum[shorts] * 1.05, .45, 1.3)).clip(0, 255)
    left = rest & ~tank & ~shorts
    if left.any():
        sk = np.median(a[mask & ~bikini[..., 0]], 0)
        out[left] = sk
    # hem lines
    hem = mask & (np.abs(y - yt) < .006 * s) & (A < .4)
    out[hem] *= .6
    belt = mask & (np.abs(y - (yb - .01 * s)) < .012 * s) & (A < .4)
    out[belt] = np.array([58, 40, 26], np.float32) * np.clip(lum[belt], .6, 1.2)[:, :1]
    # fingerless gloves: hand weight high, but leave the finger tips
    tips = sum(jw[:, i] for n, i in nm.items() if n.endswith(('_03_l', '_03_r', '_04_leaf_l', '_04_leaf_r')))
    glove = mask & (H > .6)
    out[glove] = (np.array([60, 44, 30], np.float32) * np.clip(lum[glove] * 1.1, .5, 1.3))
    return Image.fromarray(out.clip(0, 255).astype(np.uint8)), mask


def paint_hovitos(skin_img, body, size):
    """Hovitos warrior: darker skin, a straw loincloth with a front flap, ochre stripes on chest and face."""
    P = body['pos']
    J = body['joints']
    jw = np.zeros((len(P), len(J)), np.float32)
    for k in range(4):
        jw[np.arange(len(P)), body['jt'][:, k]] += body['wt'][:, k]
    nm = {n: i for i, n in enumerate(J)}
    arm = sum(jw[:, nm[n]] for n in ('upperarm_l', 'upperarm_r', 'lowerarm_l', 'lowerarm_r', 'hand_l', 'hand_r'))
    mask, M = raster_uv([(body['uv'], body['idx'], np.concatenate([P, arm[:, None]], 1))], size)
    x, y, z, A = M[..., 0], M[..., 1], M[..., 2], M[..., 3]
    s = P[:, 1].max() / 1.75
    a = np.asarray(skin_img.resize((size, size), Image.LANCZOS)).astype(np.float32)
    lum = a.mean(-1, keepdims=True)
    _, sat_, _ = rgb2hsv(a.astype(np.uint8))
    under = (sat_ < .22)[..., None] & (lum < 110)
    skin_med = float(np.median(lum[mask & ~under[..., 0]]))
    sk = np.median(a[mask & ~under[..., 0]], 0) * np.array([.78, .66, .58])
    rel = np.clip(np.where(under, skin_med, lum) / skin_med, .5, 1.4)
    out = sk[None, None, :] * rel
    cloth = mask & (A < .4) & (((y > .86 * s) & (y < 1.0 * s)) | ((y > .70 * s) & (y < 1.0 * s) & (np.abs(x) < .085 * s) & (np.abs(z) > .02 * s)))
    straw = np.array([150, 118, 64], np.float32)
    stripes = 1 + .18 * np.sin(y * 900 / s)[..., None]
    out[cloth] = (straw * rel[cloth] * stripes[cloth]).clip(0, 255)
    belt = mask & (np.abs(y - .99 * s) < .014 * s) & (A < .4)
    out[belt] = np.array([70, 44, 24], np.float32)
    ochre = np.array([200, 120, 40], np.float32)
    chest = mask & (A < .3) & (z > 0) & (np.abs(y - 1.30 * s) < .012 * s)
    chest |= mask & (A < .3) & (z > 0) & (np.abs(y - 1.25 * s) < .010 * s)
    face = mask & (z > .03 * s) & (np.abs(y - 1.62 * s) < .012 * s)
    out[chest | face] = ochre
    return Image.fromarray(out.clip(0, 255).astype(np.uint8)), mask


# ---------------------------------------------------------------- city clothes (the open-world game): several outfits per body
# GPT fabric swatches fabric-<name>.webp|png (cityTextures.js batch 6): kept with the originals, NOT shipped in the app
# (the game only gets the outfit atlases this tool paints). CITY_FABRICS=<dir> to try other ones.
FAB = os.environ.get('CITY_FABRICS') or os.path.join(ROOT, 'assets/originals/city/fabrics')
FAB_M = .5  # metres per swatch copy (the slot's m)


def fabric(name):
    """A fabric swatch as float RGB, or None when it isn't delivered yet (then the flat painted colour is used)."""
    for ext in ('webp', 'png', 'jpg'):
        f = os.path.join(FAB, 'fabric-%s.%s' % (name, ext))
        if os.path.exists(f):
            return np.asarray(Image.open(f).convert('RGB').resize((512, 512), Image.LANCZOS)).astype(np.float32)
    return None


def paint_city(skin_img, body, size, outfits):
    """Modern street clothes painted on the skin texture: a top (tee/hoodie/tank), trousers (jeans/shorts/skirt)
    and shoes. outfits = [dict(top=rgb, sleeve='short'|'long'|'none', bottom=rgb, leg='long'|'shorts'|'skirt',
    shoes=rgb, stripe=rgb|None, denim=bool)]. Returns one image per outfit (the masks are worked out once)."""
    P = body['pos']; J = body['joints']
    jw = np.zeros((len(P), len(J)), np.float32)
    for k in range(4):
        jw[np.arange(len(P)), body['jt'][:, k]] += body['wt'][:, k]
    nm = {n: i for i, n in enumerate(J)}
    def w(*names): return sum(jw[:, nm[n]] for n in names)
    up = w('upperarm_l', 'upperarm_r'); low = w('lowerarm_l', 'lowerarm_r')
    hand = sum(jw[:, i] for n, i in nm.items() if n.startswith(('hand', 'index', 'middle', 'ring', 'pinky', 'thumb')))
    foot = w('foot_l', 'foot_r', 'ball_l', 'ball_r', 'ball_leaf_l', 'ball_leaf_r')
    neck = w('neck_01', 'Head')
    vals = np.concatenate([P, up[:, None], low[:, None], hand[:, None], foot[:, None], neck[:, None]], 1)
    mask, M = raster_uv([(body['uv'], body['idx'], vals)], size)
    x, y, z = M[..., 0], M[..., 1], M[..., 2]
    U, L, H, F, N = M[..., 3], M[..., 4], M[..., 5], M[..., 6], M[..., 7]
    A = U + L + H
    s = P[:, 1].max() / 1.75
    a = np.asarray(skin_img.resize((size, size), Image.LANCZOS)).astype(np.float32)
    lum = a.mean(-1, keepdims=True)
    _, sat_, _ = rgb2hsv(a.astype(np.uint8))
    under = (sat_ < .22)[..., None] & (lum < 110)
    skin_med = float(np.median(lum[mask & ~under[..., 0]]))
    rel = np.clip(np.where(under, skin_med, lum) / skin_med, .45, 1.35)
    sk = np.median(a[mask & ~under[..., 0]], 0)
    base = a.copy(); base[mask & under[..., 0]] = sk
    rng = np.random.default_rng(7)
    noise = rng.normal(0, 1, (size, size, 1)).astype(np.float32)
    twill = (1 + .07 * np.sin((x + y) * 2200 / s)[..., None] + .05 * noise)
    knit = (1 + .03 * noise)
    # fabric pictures are laid in atlas space (the islands keep the cloth roughly undistorted; up on the swatch = up
    # the atlas), scaled by the atlas's own metres per pixel (median step between neighbouring body texels)
    dpos = np.sqrt(((M[1:, :, :3] - M[:-1, :, :3]) ** 2).sum(-1))
    both = mask[1:, :] & mask[:-1, :]
    mpp = float(np.median(dpos[both & (dpos < np.percentile(dpos[both], 90))])) / s * 1.75
    rr, cc = np.mgrid[0:size, 0:size]
    fu = ((cc * mpp / FAB_M) % 1 * 511).astype(np.int32)
    fv = ((rr * mpp / FAB_M) % 1 * 511).astype(np.int32)

    def cloth(region, o, part, colour, tex_):
        f = fabric(o[part + 'Fab']) if o.get(part + 'Fab') else None
        if f is None:
            return (colour * np.clip(rel[region] * 1.05, .4, 1.3) * tex_[region]).clip(0, 255)
        px = f[fv[region], fu[region]]
        if o.get(part + 'Tint'):  # a neutral swatch (fleece) coloured by the outfit colour
            px = px / max(1., float(f.mean())) * colour
        return (px * np.clip(rel[region], .55, 1.25)).clip(0, 255)
    yw, ya = 1.0 * s, 1.415 * s
    torso = mask & (A < .45) & (y > yw - .02 * s) & (N < .55)
    crew = (z > .02 * s) & (y > ya + .01 * s) & (np.abs(x) < .06 * s)
    hips = mask & (A < .4) & (y <= yw + .01 * s) & (F < .5)
    out_imgs = []
    for o in outfits:
        out = base.copy()
        sl = o.get('sleeve', 'short')
        top = torso & ~crew
        if sl == 'short':
            top |= mask & (U > .45) & (L < .4) & (H < .3) & (y > 1.22 * s)
        elif sl == 'long':
            top |= mask & (U + L > .5) & (H < .55)
            top = top & ~crew if not o.get('hood') else top | (mask & torso & crew)
        elif sl == 'none':
            strap = (np.abs(np.abs(x) - .07 * s) < .03 * s)
            top &= (y < ya) | strap
        t = np.array(o['top'], np.float32)
        out[top] = cloth(top, o, 'top', t, knit)
        if o.get('stripe') is not None and not (o.get('topFab') and fabric(o['topFab']) is not None):
            band = top & (np.abs(y - 1.30 * s) < .025 * s)
            out[band] = np.array(o['stripe'], np.float32) * np.clip(rel[band], .5, 1.2)
        if o.get('logo') is not None:
            chest = top & (z > .04 * s) & (np.abs(x - .045 * s) < .022 * s) & (np.abs(y - 1.34 * s) < .018 * s)
            out[chest] = np.array(o['logo'], np.float32)
        leg = o.get('leg', 'long')
        if leg == 'long':
            bot = hips & (y > .085 * s)
        elif leg == 'shorts':
            bot = hips & (y > .62 * s)
        else:
            bot = hips & (y > .70 * s)
        b = np.array(o['bottom'], np.float32)
        tex_ = twill if o.get('denim', True) else knit
        out[bot] = cloth(bot, o, 'bot', b, tex_)
        belt = mask & (np.abs(y - (yw - .005 * s)) < .012 * s) & (A < .4)
        out[belt] = np.array(o.get('belt', (40, 30, 24)), np.float32) * np.clip(rel[belt], .6, 1.2)
        hem = bot & (np.abs(y - (bot.any() and y[bot].min())) < .008 * s)
        out[hem] *= .7
        shoe = mask & ((F > .45) | (y < .085 * s)) & (A < .3)
        sh = np.array(o.get('shoes', (230, 230, 230)), np.float32)
        out[shoe] = (sh * np.clip(rel[shoe], .55, 1.2)).clip(0, 255)
        sole = shoe & (y < .022 * s)
        out[sole] = np.array(o.get('sole', (245, 245, 240)), np.float32)
        out_imgs.append(Image.fromarray(out.clip(0, 255).astype(np.uint8)))
    return out_imgs


# ---------------------------------------------------------------- build one character
def build_char(name, R, texsize):
    print(name)
    bg = Gltf(os.path.join(SRC, R['body']))
    skel, ibm = bg.skeleton()
    jnames = [s[0] for s in skel]
    prims = []
    for p in bg.prims():
        prims.append(dict(p, part='body' if p['mat'].startswith('MI_Superhero') else p['name'].lower()))
    cloth = []
    for f, keep, skipmat in R['parts']:
        g = Gltf(os.path.join(SRC, f))
        assert g.joint_names() == jnames, f
        for p in g.prims():
            if not any(k in p['name'] for k in keep) or p['mat'] in skipmat:
                continue
            p['part'] = p['name']
            prims.append(p)
            if 'Hair' not in p['name']:
                cloth.append(p)
    body = [p for p in prims if p['part'] == 'body'][0]
    if cloth:
        nb = cull_hidden(body, cloth, OUT=R.get('cull_out', .09), any_vert=R.get('cull_any', False))
        body.update(nb)
    if R.get('cull_bones'):  # skin the sleeves cover all the way: drop body triangles weighted to these bones (it pokes through when the arm swings)
        J = body['joints']; nm = {n: i for i, n in enumerate(J)}
        w = np.zeros(len(body['pos']), np.float32)
        for b in R['cull_bones']:
            if b in nm:
                for k in range(4): w += np.where(body['jt'][:, k] == nm[b], body['wt'][:, k], 0)
        idx = body['idx']; keep = ~((w[idx] > .5).all(1))
        print('  cull bones: %d of %d tris dropped' % ((~keep).sum(), len(idx)))
        body['idx'] = idx[keep]
    # ---- textures per material
    mats = {}
    def mat_tex(p):
        if p['part'] == 'body':
            return 'skin'
        if p['mat'] in ('MI_Ranger', 'MI_Peasant'):
            return 'cloth'
        if p['mat'].startswith('MI_Hair'):
            return 'hair'
        if p['mat'] == 'MI_Eyes':
            return 'eyes'
        return p['mat'].lower()
    for p in prims:
        p['tex'] = mat_tex(p)
    # skin
    skin = tex(R['skin'])
    ssize = 1024
    extra_skins = []
    if R.get('paint') == 'city':
        imgs = paint_city(skin, body, ssize, R['outfits'])
        skin, extra_skins = imgs[0], imgs[1:]
    elif R.get('paint') == 'hovitos':
        skin, _ = paint_hovitos(skin, body, ssize)
    elif R.get('paint'):
        skin, _ = paint_lara(skin, body, ssize)
    else:
        skin = skin.resize((ssize, ssize), Image.LANCZOS)
    mats['skin'] = skin
    # cloth (ranger atlas), recoloured per part inside each part's UV footprint
    if any(p['tex'] == 'cloth' for p in prims):
        c = tex(R.get('atlas', 'T_Ranger_BaseColor.png')).resize((texsize, texsize), Image.LANCZOS)
        for part, garment in R['cloth'].items():
            ps = [p for p in prims if p['part'] == part]
            if not ps:
                continue
            m, _ = raster_uv([(p['uv'], p['idx'], None) for p in ps], texsize)
            hue, sat, vk = R['colors'][garment]
            c = recolor(c, dilate(m, 3), hue, sat, vk, only_green=not R.get('recolor_all'))
        mats['cloth'] = c
    if any(p['tex'] == 'hair' for p in prims):
        hp = [p for p in prims if p['tex'] == 'hair']
        hname = 'T_Hair_2_BaseColor.png' if any('Hair_2' in (p['img'] or '') or p['mat'] == 'MI_Hair_2' for p in hp) else 'T_Hair_1_BaseColor.png'
        h = tex(hname).resize((512, 512), Image.LANCZOS)
        hh, hs, hv = R['hair']
        a = np.asarray(h); H_, S_, V_ = rgb2hsv(a)
        h = Image.fromarray(hsv2rgb(np.full_like(H_, hh), np.minimum(S_ + hs * .5, 1) * 0 + hs, np.clip(V_ * hv * 1.6, 0, 1)))
        mats['hair'] = h
    if any(p['tex'] == 'eyes' for p in prims):
        mats['eyes'] = tex('T_Eye_Brown.png').resize((256, 256), Image.LANCZOS)
    # ---- joints actually used (+ parents)
    used = set()
    for p in prims:
        jt, wt = p['jt'], p['wt']
        used.update(np.unique(jt[wt > 0]).tolist())
    par = {i: (jnames.index(s[1]) if s[1] in jnames else -1) for i, s in enumerate(skel)}
    for nm_ in ('Head', 'hand_r', 'hand_l', 'pelvis', 'spine_03', 'thigh_l', 'thigh_r', 'foot_l', 'foot_r'):
        used.add(jnames.index(nm_))
    for i in list(used):
        while par[i] >= 0:
            i = par[i]; used.add(i)
    order = sorted(used)
    remap = {o: k for k, o in enumerate(order)}
    joints = [dict(n=skel[o][0], p=remap.get(par[o], -1), t=list(map(float, skel[o][2])), r=list(map(float, skel[o][3])), s=list(map(float, skel[o][4]))) for o in order]
    # ---- merge vertices by texture group
    groups = []
    VB = []; IB = []; base = 0
    order_tex = ['skin', 'cloth', 'hair', 'eyes']
    for tname in order_tex + sorted(set(p['tex'] for p in prims) - set(order_tex)):
        ps = [p for p in prims if p['tex'] == tname]
        if not ps:
            continue
        first = len(IB) and sum(len(i) for i in IB)
        cnt = 0
        for p in ps:
            n = len(p['pos'])
            nrm = p['nrm'] / np.maximum(np.linalg.norm(p['nrm'], axis=1, keepdims=True), 1e-9)
            jt = np.vectorize(lambda j: remap.get(int(j), 0))(p['jt']).astype(np.uint8)
            wt = p['wt'] / np.maximum(p['wt'].sum(1, keepdims=True), 1e-9)
            wq = np.round(wt * 255).astype(np.int32)
            wq[:, 0] += 255 - wq.sum(1)
            uv = np.clip(p['uv'], 0, 1)
            rec = np.zeros(n, dtype=[('p', '<f4', 3), ('n', 'i1', 4), ('u', '<u2', 2), ('j', 'u1', 4), ('w', 'u1', 4)])
            rec['p'] = p['pos']; rec['n'][:, :3] = np.round(nrm * 127); rec['u'] = np.round(uv * 65535)
            rec['j'] = jt; rec['w'] = np.clip(wq, 0, 255)
            VB.append(rec.tobytes())
            IB.append((p['idx'] + base).astype('<u4').ravel())
            base += n; cnt += p['idx'].size
        groups.append(dict(mat=tname, tex='trun:%s-%s' % (name, tname), first=int(first), count=int(cnt)))
    vb = b''.join(VB); ib = np.concatenate(IB).astype('<u4').tobytes()
    ibm_used = ibm[order].astype('<f4').tobytes()
    blob = io.BytesIO()
    def put(b):
        while blob.tell() % 4: blob.write(b'\0')
        o = blob.tell(); blob.write(b); return o
    J = dict(joints=joints, groups=groups, verts=base, indices=int(sum(i.size for i in IB)))
    J['ibm'] = put(ibm_used); J['vb'] = put(vb); J['ib'] = put(ib)
    J['height'] = float(max(p['pos'][:, 1].max() for p in prims))
    write_skm(os.path.join(OUT, name + '.skm.gz'), J, blob.getvalue())
    for k, im in mats.items():
        path = os.path.join(OUT, '%s-%s.webp' % (name, k))
        im.save(path, 'WEBP', quality=92, method=6)
        print('  tex', k, im.size, os.path.getsize(path) // 1024, 'KB')
    for k, im in enumerate(extra_skins):  # more outfits: <char>-skin-<k>.webp (same UVs, the game swaps the texture)
        path = os.path.join(OUT, '%s-skin-%d.webp' % (name, k + 1))
        im.save(path, 'WEBP', quality=90, method=6)
        print('  outfit', k + 1, os.path.getsize(path) // 1024, 'KB')
    for k, hc in enumerate(R.get('hair_alts', [])):  # more hair colours: <char>-hair-<k>.webp
        hp = [p for p in prims if p['tex'] == 'hair']
        if not hp:
            break
        hname = 'T_Hair_2_BaseColor.png' if any(p['mat'] == 'MI_Hair_2' for p in hp) else 'T_Hair_1_BaseColor.png'
        h = tex(hname).resize((512, 512), Image.LANCZOS); H_, S_, V_ = rgb2hsv(np.asarray(h))
        Image.fromarray(hsv2rgb(np.full_like(H_, hc[0]), np.full_like(S_, hc[1]), np.clip(V_ * hc[2] * 1.6, 0, 1))).save(
            os.path.join(OUT, '%s-hair-%d.webp' % (name, k + 1)), 'WEBP', quality=90, method=6)
    print('  verts %d tris %d joints %d' % (base, J['indices'] // 3, len(joints)))


def write_skm(path, J, blob):
    js = json.dumps(J, separators=(',', ':')).encode()
    head = b'SKM1' + struct.pack('<I', len(js)) + js
    while len(head) % 4: head += b' '
    data = head + blob
    with gzip.open(path, 'wb', 9) as f:
        f.write(data)
    print('  wrote', os.path.relpath(path, ROOT), len(data) // 1024, 'KB raw', os.path.getsize(path) // 1024, 'KB gz')


# ---------------------------------------------------------------- animations
def qslerp(a, b, t):
    d = (a * b).sum(-1, keepdims=True)
    b = np.where(d < 0, -b, b); d = np.abs(d)
    r = a + (b - a) * t
    return r / np.linalg.norm(r, axis=-1, keepdims=True)


def sample(times, vals, t, quat):
    i = np.searchsorted(times, t, side='right') - 1
    i = np.clip(i, 0, len(times) - 1); j = np.clip(i + 1, 0, len(times) - 1)
    span = np.where(j > i, times[j] - times[i], 1)
    f = np.clip((t - times[i]) / span, 0, 1)[:, None]
    if quat:
        return qslerp(vals[i], vals[j], f)
    return vals[i] + (vals[j] - vals[i]) * f


def build_anims(CL=None, name='anims.skm.gz'):
    CL = CL or CLIPS
    print(name)
    clips = {}
    names = None
    for f in ('anims/UAL1_Standard.glb', 'anims/UAL2_Standard.glb'):
        g = Gltf(os.path.join(SRC, f))
        if names is None:
            names = g.joint_names()
            rest = [dict(n=k[0], t=list(map(float, k[2])), r=list(map(float, k[3]))) for k in g.skeleton()[0]]
        clips.update(g.anims())
    fps = 30
    blob = io.BytesIO(); out = []
    def put(b):
        while blob.tell() % 4: blob.write(b'\0')
        o = blob.tell(); blob.write(b); return o
    # rest pelvis height of the animation mannequin: game scales pelvis motion by body/mannequin
    for gname, (src, loop) in CL.items():
        ch = clips[src]
        dur = max(v[0][-1] for c in ch.values() for v in c.values())
        frames = max(2, int(round(dur * fps)) + (0 if loop else 1))
        t = np.arange(frames) / fps
        if loop:
            t = t * (dur / (frames / fps)) if frames > 1 else t
        rot = np.zeros((frames, len(names), 4), np.float32)
        for k, n in enumerate(names):
            if n in ch and 'rotation' in ch[n]:
                tt, vv = ch[n]['rotation']
                rot[:, k] = sample(tt, vv.astype(np.float32), t, True)
            else:
                rot[:, k] = [0, 0, 0, 1]
        # keep quaternions in one hemisphere frame to frame
        for fi in range(1, frames):
            flip = (rot[fi] * rot[fi - 1]).sum(-1) < 0
            rot[fi][flip] *= -1
        pel = np.zeros((frames, 3), np.float32)
        if 'pelvis' in ch and 'translation' in ch['pelvis']:
            tt, vv = ch['pelvis']['translation']
            pel = sample(tt, vv.astype(np.float32), t, False).astype(np.float32)
        q = np.round(rot * 32767).astype('<i2').tobytes()
        out.append(dict(n=gname, src=src, frames=frames, loop=loop, dur=float(dur), rot=put(q), pel=put(pel.astype('<f4').tobytes())))
        print('  %-11s %-20s %3d frames %.2fs' % (gname, src, frames, dur))
    J = dict(fps=fps, joints=names, rest=rest, clips=out)
    write_skm(os.path.join(OUT, name), J, blob.getvalue())


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--only', default='')
    ap.add_argument('--tex', type=int, default=2048)
    ap.add_argument('--no-anims', action='store_true')
    a = ap.parse_args()
    os.makedirs(OUT, exist_ok=True)
    for n, R in RECIPES.items():
        if a.only and n not in a.only.split(','):
            continue
        build_char(n, R, a.tex)
    if not a.no_anims and (not a.only or 'anims' in a.only.split(',')):
        build_anims()
    if not a.no_anims and (not a.only or 'anims2' in a.only.split(',')):
        build_anims(CLIPS2, 'anims2.skm.gz')
