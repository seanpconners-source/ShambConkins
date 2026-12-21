#!/usr/bin/env python3
# Measure a show's headless contestant sheets (wofSprites / dvSprites body-N: one row of BODY.w x BODY.h cells) after import:
# per pose, where the neck really ends (-> the face spot) and where the blank name tag is (-> the game writes the name there).
# Prints a BODY_FIT entry to paste into the sprites module:  python3 -I tools/gameshow/measure-bodies.py <sheet.png|webp> <cellW> [--tag]
import sys, json
from PIL import Image
import numpy as np
path, cw = sys.argv[1], int(sys.argv[2]); want_tag = '--tag' in sys.argv
im = np.asarray(Image.open(path).convert('RGBA')); H, W = im.shape[:2]; n = W // cw
GAP = 100  # template: the face circle's centre sits 100 px above the neck's end (spot 128, pink tick end 228)
spots, tags = [], []
for i in range(n):
    c = im[:, i * cw:(i + 1) * cw]; a = c[:, :, 3] > 128; mid = cw // 2
    # the neck: the topmost opaque run in the middle band that keeps going down into the body (raised arms are off to the sides)
    band = a[:, mid - 22:mid + 22]; rows = band.sum(1) >= 8; top = None
    for y in range(H - 60):
        if rows[y] and rows[y:y + 60].mean() > .9: top = y; break
    if top is None: spots.append(None); tags.append(None); continue
    xs = np.where(a[top + 4, :])[0]; xs = xs[np.abs(xs - mid) < 60]; nx = int(xs.mean()) if len(xs) else mid
    spots.append([nx, top - GAP])
    if want_tag:  # the biggest bright-white blob on the chest
        rgb = c[:, :, :3].astype(int); white = a & (rgb.min(2) > 222)
        y0, y1 = top + 30, min(H, top + 260); sub = white[y0:y1]
        ys, xs2 = np.where(sub)
        if len(ys) < 120: tags.append(None); continue
        from collections import deque
        seen = np.zeros_like(sub); best = None
        for sy, sx in zip(ys, xs2):
            if seen[sy, sx]: continue
            q = deque([(sy, sx)]); seen[sy, sx] = True; pts = []
            while q:
                yy, xx = q.popleft(); pts.append((yy, xx))
                for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    a2, b2 = yy + dy, xx + dx
                    if 0 <= a2 < sub.shape[0] and 0 <= b2 < sub.shape[1] and sub[a2, b2] and not seen[a2, b2]: seen[a2, b2] = True; q.append((a2, b2))
            if not best or len(pts) > len(best): best = pts
        py = [p[0] for p in best]; px = [p[1] for p in best]
        tags.append([min(px), min(py) + y0, max(px) - min(px) + 1, max(py) - min(py) + 1] if len(best) > 120 else None)
out = {'spots': spots}
if want_tag: out['tags'] = tags
print(json.dumps(out, separators=(',', ':'), default=int))
