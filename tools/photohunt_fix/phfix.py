# Photo Hunt pair repair: audit every pair, reframe letterboxed photos, drop differences nobody can see, and add new
# visible ones on real objects. B is always rebuilt from A: start from A, paste back the kept old differences, then
# apply the new edits. Run from the repo root:
#   python3 -I tools/photohunt_fix/phfix.py audit            -> local-test-reports/photohunt-audit.json + .md
#   python3 -I tools/photohunt_fix/phfix.py fix [ids...]     -> rewrites assets/photohunt/<id>.* from the untouched pair
#                                                             (copied to local-test-reports/photohunt-prefix/ the first time;
#                                                             re-running always starts from that copy)
#   python3 -I tools/photohunt_fix/phfix.py sheet [ids...]   -> review sheets (A | B with circles) in local-test-reports
# Per-pair choices live in tools/photohunt_fix/overrides.json: {"<id>": {"drop":[i..], "keep":[i..], "ban":[[x,y,r]..],
# "focus":[x,y], "add":[{op...}], "n":5, "skip":true}} (x,y in 0..1 of the final 740x640 picture).
import sys, os, json, glob, shutil, math
import numpy as np, cv2
from PIL import Image
from scipy import ndimage
from skimage.segmentation import felzenszwalb

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = os.path.join(ROOT, 'assets/photohunt')
PRE = os.path.join(ROOT, 'local-test-reports/photohunt-prefix')  # untouched GPT pairs (also in git history)
OUT = os.path.join(ROOT, 'local-test-reports')
OV = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'overrides.json')
W, H = 740, 640
YUNET = os.path.join(ROOT, 'tools/models/face_detection_yunet_2023mar.onnx')

def load(p): return np.asarray(Image.open(p).convert('RGB')).astype(np.float32)
def save(a, p): Image.fromarray(np.clip(a + .5, 0, 255).astype(np.uint8)).save(p, 'WEBP', quality=92, method=6)
def ids_all(): return [json.load(open(f))['id'] for f in sorted(glob.glob((PRE if os.path.isdir(PRE) else D) + '/*.json'))]
def overrides():
  return json.load(open(OV)) if os.path.exists(OV) else {}

# ---------- measuring ----------
def bars(a):
  g = a.mean(2)
  def run(rows):
    n = 0
    for r in rows:
      if r.std() < 7 and r.mean() < 45: n += 1
      else: break
    return n
  return run(g), run(g[::-1]), run(g.T), run(g.T[::-1])

def emask(h, w, r, k=1.0):
  yy, xx = np.ogrid[:h, :w]
  return ((xx - r['x'] * w) / max(r['rx'] * w * k, 1)) ** 2 + ((yy - r['y'] * h) / max(r['ry'] * h * k, 1)) ** 2 <= 1

def judge(a, b, r):
  """How findable one difference is. px = pixels that changed clearly (max channel > 30)."""
  h, w = a.shape[:2]
  d = np.abs(a - b).max(2); m = emask(h, w, r)
  px = int((d[m] > 30).sum()); s = float(d[m][d[m] > 30].mean()) if px else 0.
  diam = 2 * math.sqrt(r['rx'] * w * r['ry'] * h)
  if px < 120: v = 'invisible'
  elif px < 450 or diam < 20: v = 'tiny'
  elif s < 55 and px < 1500: v = 'faint'
  elif px > 16000: v = 'huge'
  else: v = 'ok'
  return dict(px=px, str=round(s), d=round(diam), v=v)

def flip_ok(j):
  """Flips change shape, not colour: only strong ones read as a difference to a person."""
  return j['str'] >= 65 and j['px'] >= 1100

def bright_ok(a, m):
  """Recolouring a dim object (dark or stage-lit scenes) reads as a painted blob: only recolour things that are lit."""
  mm = m > .5
  return mm.any() and float(np.asarray(a)[mm].max(1).mean()) >= 80

def detail(a):
  """Mean detail lost by a 2x down/up resize: low = soft or upscaled picture."""
  g = cv2.cvtColor(np.clip(a, 0, 255).astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float32)
  s = cv2.resize(cv2.resize(g, (g.shape[1] // 2, g.shape[0] // 2), interpolation=cv2.INTER_AREA), (g.shape[1], g.shape[0]), interpolation=cv2.INTER_CUBIC)
  return float(np.abs(g - s).mean())

def audit_pair(i):
  j = json.load(open(f'{D}/{i}.json')); a = load(f'{D}/{i}.a.webp'); b = load(f'{D}/{i}.b.webp')
  t, bo, l, r = bars(a)
  regs = [judge(a, b, g) | dict(kind=g.get('kind')) for g in j['regions']]
  c = a[t:a.shape[0] - bo, l:a.shape[1] - r]
  return dict(id=i, title=j.get('title', ''), bars=[t, bo, l, r], det=round(detail(c), 2), regs=regs,
              good=sum(x['v'] in ('ok', 'faint') for x in regs), kinds=sorted(set(x['kind'] or '?' for x in regs)))

# ---------- faces ----------
_fd = None
def faces(a):
  global _fd
  h, w = a.shape[:2]
  if _fd is None: _fd = cv2.FaceDetectorYN.create(YUNET, '', (w, h), .6, .3, 50)
  _fd.setInputSize((w, h))
  _, f = _fd.detect(cv2.cvtColor(np.clip(a, 0, 255).astype(np.uint8), cv2.COLOR_RGB2BGR))
  return [] if f is None else [tuple(map(float, x[:4])) for x in f]

# ---------- reframe ----------
def reframe(a, b, regions, focus=None):
  """Cut away flat bars, then cut the largest 37:32 window out of what is left (centred on the focus point or the
  kept differences + faces) and scale it back to 740x640. Returns new a, b, regions (outside ones dropped), info."""
  h, w = a.shape[:2]; t, bo, l, r = bars(a)
  if t + bo + l + r < 16 and (w, h) == (W, H): return a, b, regions, None
  if t + bo + l + r < 16: t = bo = l = r = 0
  x0, y0, x1, y1 = l, t, w - r, h - bo
  cw, ch = x1 - x0, y1 - y0
  if cw / ch > W / H: nw, nh = ch * W / H, ch
  else: nw, nh = cw, cw * H / W
  if focus: fx, fy = focus[0] * w, focus[1] * h
  else:
    pts = [(g['x'] * w, g['y'] * h) for g in regions] + [(f[0] + f[2] / 2, f[1] + f[3] / 2) for f in faces(a[y0:y1, x0:x1])]
    fx = np.median([p[0] for p in pts]) if pts else (x0 + x1) / 2
    fy = np.median([p[1] for p in pts]) if pts else (y0 + y1) / 2
  cx = min(max(fx, x0 + nw / 2), x1 - nw / 2); cy = min(max(fy, y0 + nh / 2), y1 - nh / 2)
  bx0, by0 = cx - nw / 2, cy - nh / 2
  M = np.float32([[W / nw, 0, -bx0 * W / nw], [0, H / nh, -by0 * H / nh]])
  def wr(im):
    o = cv2.warpAffine(im, M, (W, H), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE)
    if nw < W * .92:  # upscaled: a light unsharp mask so it doesn't look smeared
      bl = cv2.GaussianBlur(o, (0, 0), 1.1); o = cv2.addWeighted(o, 1.35, bl, -.35, 0)
    return o
  out = []
  for g in regions:
    px, py = g['x'] * w, g['y'] * h
    nx, ny = (px - bx0) / nw, (py - by0) / nh
    rx, ry = g['rx'] * w / nw, g['ry'] * h / nh
    if .02 < nx < .98 and .02 < ny < .98: out.append(dict(g, x=nx, y=ny, rx=rx, ry=ry))
  return wr(a), wr(b), out, dict(cut=[round(bx0), round(by0), round(nw), round(nh)], zoom=round(W / nw, 2))

# ---------- new differences ----------
def hsv(a): return cv2.cvtColor(np.clip(a, 0, 255).astype(np.uint8), cv2.COLOR_RGB2HSV).astype(np.float32)
def feather(m, k=2.0):
  return cv2.GaussianBlur(m.astype(np.float32), (0, 0), k)

def op_recolor(a, m, rng, hue=None):
  """Turn one object another colour, following its outline. Rotates the hue of coloured things; anything that would
  barely change (grey, white, pale, dark) is tinted to a strong colour instead, so the change always reads."""
  hs = hsv(a); sel = m > .5
  sat = hs[..., 1][sel].mean() / 255
  def build(tint):
    o = hs.copy()
    if not tint:
      sh = hue if hue is not None else rng.choice([60, 70, 80, 100, 110, 120])  # opencv hue = 0..180
      o[..., 0] = (o[..., 0] + sh) % 180
      o[..., 1] = np.clip(o[..., 1] * 1.15, 0, 255)
    else:
      o[..., 0] = (hue if hue is not None else rng.choice([0, 15, 60, 110, 140, 165])) % 180
      o[..., 1] = np.maximum(o[..., 1], 170)
      v = o[..., 2]; o[..., 2] = np.clip(np.where(v < 70, v * 1.6 + 30, np.where(v > 225, v * .82, v)), 0, 255)
    return cv2.cvtColor(o.astype(np.uint8), cv2.COLOR_HSV2RGB).astype(np.float32)
  hh, ss = hs[..., 0], hs[..., 1] / 255
  skin = ((hh <= 22) | (hh >= 172)) & (ss > .12) & (ss < .72) & (hs[..., 2] > 50)
  if (skin & sel).sum() > .4 * sel.sum(): return a, 'color'  # skin / fur / wood: a recolour looks like paint
  m = m * ~skin
  rgb = build(sat <= .22)
  if (np.abs(rgb - a).max(2)[sel] > 40).mean() < .45: rgb = build(True)
  f = feather(m, 1.2)[..., None]
  return a * (1 - f) + rgb * f, 'color'

def op_remove(a, m, strict=False):
  """Take an object away by covering it with matching texture from nearby: try patches beside/above/below it, keep the
  one whose surroundings match best, and blend it in with Poisson cloning (seamless edges, no smear). Falls back to
  inpainting when nothing nearby fits."""
  h, w = a.shape[:2]
  mm = cv2.dilate((m > .5).astype(np.uint8), np.ones((7, 7), np.uint8))
  ys, xs = np.nonzero(mm)
  x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
  bw, bh = x1 - x0, y1 - y0
  ring = cv2.dilate(mm, np.ones((13, 13), np.uint8)) - mm
  ry, rx = np.nonzero(ring)
  best = None
  for k in (1.15, 1.6, 2.2):
    for ang in range(0, 360, 30):
      dx = int(round(np.cos(np.radians(ang)) * bw * k)); dy = int(round(np.sin(np.radians(ang)) * bh * k))
      if not (0 <= x0 + dx and x1 + dx <= w and 0 <= y0 + dy and y1 + dy <= h): continue
      sy, sx = ry + dy, rx + dx
      ok = (sy >= 0) & (sy < h) & (sx >= 0) & (sx < w)
      if ok.mean() < .97: continue
      # the source must not be the object itself
      src = np.zeros_like(mm); src[y0 + dy:y1 + dy, x0 + dx:x1 + dx] = mm[y0:y1, x0:x1]
      if (src & mm).sum() > .05 * mm.sum(): continue
      ring_d = np.abs(a[ry[ok], rx[ok]] - a[sy[ok], sx[ok]]).mean()
      inner = a[y0 + dy:y1 + dy, x0 + dx:x1 + dx][mm[y0:y1, x0:x1] > 0]
      score = ring_d + .25 * abs(inner.std() - a[ring > 0].std())
      if best is None or score < best[0]: best = (score, dx, dy)
  au = np.clip(a, 0, 255).astype(np.uint8)
  if best is None or best[0] > (22 if strict else 30):
    if strict and (bw * bh > 900 or a[ring > 0].std() > 10):  # inpainting would smear: refuse (caller drops it)
      return a, 'remove'
    fill = cv2.inpaint(au, mm * 255, 6, cv2.INPAINT_TELEA).astype(np.float32)
    f = feather(mm.astype(np.float32), 1.5)[..., None]
    return a * (1 - f) + fill * f, 'remove'
  _, dx, dy = best
  M = np.float32([[1, 0, dx], [0, 1, dy]])
  S = cv2.warpAffine(au, M, (w, h), flags=cv2.INTER_NEAREST | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REFLECT)
  mk = np.zeros((h, w), np.uint8); mk[max(1, y0 - 2):min(h - 1, y1 + 2), max(1, x0 - 2):min(w - 1, x1 + 2)] = 255
  mk &= cv2.dilate(mm, np.ones((5, 5), np.uint8)) * 255
  yy, xx = np.nonzero(mk); cx, cy = (xx.min() + xx.max() + 1) // 2, (yy.min() + yy.max() + 1) // 2
  try:
    out = cv2.seamlessClone(S, au, mk, (int(cx), int(cy)), cv2.NORMAL_CLONE).astype(np.float32)
  except cv2.error:
    out = S.astype(np.float32)
  f = feather(mk / 255., 1.2)[..., None]
  return a * (1 - f) + out * f, 'remove'

def op_mirror(a, m, box):
  """Flip one object left-right in place (text, arrows, people, anything lopsided)."""
  x0, y0, x1, y1 = box
  o = a.copy(); o[y0:y1, x0:x1] = a[y0:y1, x0:x1][:, ::-1]
  mm = np.zeros(a.shape[:2], np.float32); mm[y0:y1, x0:x1] = 1
  f = feather(cv2.erode(mm, np.ones((5, 5), np.uint8)), 2.5)[..., None]
  return a * (1 - f) + o * f, 'flip'

def op_shrink(a, m, box, k=.6):
  """Make an object smaller (fill the old outline first, then paste the shrunk object back on its middle)."""
  x0, y0, x1, y1 = box; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
  base, _ = op_remove(a, m)
  M = np.float32([[k, 0, cx * (1 - k)], [0, k, cy * (1 - k)]])
  obj = cv2.warpAffine(a, M, (a.shape[1], a.shape[0]), flags=cv2.INTER_AREA)
  om = cv2.warpAffine(m.astype(np.float32), M, (a.shape[1], a.shape[0]))
  f = feather(om > .5, 1.0)[..., None]
  return base * (1 - f) + obj * f, 'size'

def op_dup(a, m, box, dx, dy, remove_src=False, flip=False):
  """Copy an object to another spot (dx,dy in 0..1 of the picture); remove_src=True moves it instead."""
  h, w = a.shape[:2]; tx, ty = dx * w, dy * h
  base = op_remove(a, m)[0] if remove_src else a
  M = np.float32([[1, 0, tx], [0, 1, ty]])
  if flip:
    x0, _, x1, _ = box; c = (x0 + x1) / 2
    M = np.float32([[-1, 0, 2 * c + tx], [0, 1, ty]])
  obj = cv2.warpAffine(a, M, (w, h), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
  om = cv2.warpAffine(m.astype(np.float32), M, (w, h))
  f = feather(om > .5, 1.0)[..., None]
  return base * (1 - f) + obj * f, ('move' if remove_src else 'add')

def candidates(a, avoid, rng, relaxed=False):
  """Object-like patches: felzenszwalb segments of a sensible size that stand out from their ring."""
  h, w = a.shape[:2]
  sm = cv2.bilateralFilter(np.clip(a, 0, 255).astype(np.uint8), 7, 40, 7)
  seg = felzenszwalb(sm, scale=260, sigma=.8, min_size=220)
  hs = hsv(a); lab = cv2.cvtColor(np.clip(a, 0, 255).astype(np.uint8), cv2.COLOR_RGB2LAB).astype(np.float32)
  out = []
  objs = ndimage.find_objects(seg + 1)
  for n, sl in enumerate(objs):
    if sl is None: continue
    m = seg[sl] == n
    area = m.sum()
    if not ((.0018 if relaxed else .0035) * w * h <= area <= (.045 if relaxed else .03) * w * h): continue
    y0, y1, x0, x1 = sl[0].start, sl[0].stop, sl[1].start, sl[1].stop
    bw, bh = x1 - x0, y1 - y0
    if x0 < 6 or y0 < 6 or x1 > w - 6 or y1 > h - 6: continue
    if area / (bw * bh) < (.28 if relaxed else .38) or max(bw, bh) / max(1, min(bw, bh)) > (4.5 if relaxed else 3.2): continue
    cx, cy = (x0 + x1) / 2 / w, (y0 + y1) / 2 / h
    if any(math.hypot(cx - p[0], (cy - p[1]) * H / W) < p[2] for p in avoid): continue
    full = np.zeros((h, w), bool); full[sl] = m
    ring = cv2.dilate(full.astype(np.uint8), np.ones((15, 15), np.uint8)).astype(bool) & ~full
    if ring.sum() < 50: continue
    li, lr = lab[full].mean(0), lab[ring].mean(0)
    contrast = float(np.linalg.norm(li - lr))
    ringstd = float(lab[ring][:, 0].std())
    sat = float(hs[..., 1][full].mean() / 255)
    if contrast < (12 if relaxed else 18): continue
    hh, ss, vv = hs[..., 0][full], hs[..., 1][full] / 255, hs[..., 2][full] / 255
    earthy = float(((hh <= 22) | (hh >= 172)) .__and__((ss > .12) & (ss < .75) & (vv > .15)).mean())  # skin, fur, wood, dirt
    if earthy > .35 and sat < .6 and not relaxed: sat = 0.0  # never auto-recolor those: only removal stays possible
    # a real object stands apart from what is round it in colour or brightness (not a scrap of floor/grass/sky)
    def mh(sel_):
      hh_, ss_ = hs[..., 0][sel_].astype(np.float32) * np.pi / 90, hs[..., 1][sel_] / 255 + .02
      return math.atan2((np.sin(hh_) * ss_).sum(), (np.cos(hh_) * ss_).sum()) * 90 / np.pi
    dh = abs((mh(full) - mh(ring) + 90) % 180 - 90)
    distinct = dh > 16 or abs(li[0] - lr[0]) > 28
    leafy = float(((hh >= 30) & (hh <= 90) & (ss > .15)).mean())
    if leafy > .5 and float(lab[full][:, 0].std()) > 14 and not relaxed: sat = 0.0  # foliage/grass: a recolor looks like paint
    out.append(dict(m=full, box=(x0, y0, x1, y1), cx=cx, cy=cy, area=int(area), contrast=contrast, ringstd=ringstd, sat=sat,
                    innerstd=float(lab[full][:, 0].std()), distinct=distinct,
                    r=max(bw / w, bh / h * H / W) / 2))
  return out

def pick_ops(a, avoid, need, rng, kinds_have, relaxed=False):
  cands = candidates(a, avoid, rng, relaxed)
  rng.shuffle(cands)
  cands.sort(key=lambda c: -(c['contrast'] * (1 + .5 * c['sat']) * min(1, c['area'] / (.008 * W * H))))
  chosen = []; used = list(avoid)
  want = []  # kinds to rotate through for variety
  for c in cands:
    if len(chosen) >= need: break
    if any(math.hypot(c['cx'] - p[0], (c['cy'] - p[1]) * H / W) < max(.16, p[2] + c['r'] + .03) for p in used): continue
    removable = c['ringstd'] < 11 and c['area'] < .01 * W * H
    colorable = c['sat'] > .28 and c['contrast'] > 24 and c['innerstd'] < 28
    counts = {k: sum(1 for x in chosen if x[1] == k) + kinds_have.count(k) for k in ('color', 'remove', 'flip', 'size')}
    if removable and (counts['remove'] <= counts['color'] or not colorable): kind = 'remove'
    elif colorable and counts['color'] < 3: kind = 'color'
    elif removable: kind = 'remove'
    else: continue
    chosen.append((c, kind)); used.append((c['cx'], c['cy'], c['r']))
  return chosen

def auto_fill(a, avoid, need, rng, kinds_have, vetoed):
  """Automatic differences: walk the object candidates (clear objects first), try colour / remove / flip on each in the
  order that keeps the set varied, and keep the first edit that is visible, clean (texture_ok) and not vetoed."""
  seen = set(); cands = []
  for c in candidates(a, avoid, rng) + candidates(a, avoid, rng, relaxed=True):
    if c['box'] in seen: continue
    seen.add(c['box']); cands.append(c)
  cands.sort(key=lambda c: -(c['contrast'] * (1 + .5 * c['sat']) * min(1, c['area'] / (.008 * W * H))))
  used = list(avoid); got = []; kinds = list(kinds_have)
  for c in cands:
    if len(got) >= need: break
    if any(math.hypot(c['cx'] - p[0], (c['cy'] - p[1]) * H / W) < max(.12, p[2] + c['r'] + .02) for p in used): continue
    order = sorted(('color', 'remove', 'flip'), key=lambda k: (kinds.count(k) + (1 if k == 'flip' else 0), k))
    for kind in order:
      if kind == 'color' and (c['sat'] < .2 or c['innerstd'] > 30 or not c['distinct']): continue
      if kind == 'remove' and (c['ringstd'] > 26 or c['area'] > .012 * W * H): continue
      if kind == 'flip':
        x0, y0, x1, y1 = c['box']; pt = a[y0:y1, x0:x1]
        if c['ringstd'] > 26 or np.abs(pt - pt[:, ::-1]).mean() < 18 or not c['distinct']: continue
      b, kind2 = apply_op(a, c, kind, rng, strict=True)
      r = region_of(a, b, c['box'], kind); jj = judge(a, b, r)
      if jj['v'] in ('ok', 'faint', 'huge') and not vetoed(r) and texture_ok(a, b) and (kind != 'flip' or flip_ok(jj)):
        a = b; got.append(dict(r, new=2)); kinds.append(kind); used.append((c['cx'], c['cy'], c['r'])); break
  auto_fill.out = a
  return got

def apply_op(a, c, kind, rng, **kw):
  if kind == 'color': return op_recolor(a, c['m'], rng, kw.get('hue'))
  if kind == 'remove': return op_remove(a, c['m'], kw.get('strict', False))
  if kind == 'flip': return op_mirror(a, c['m'], c['box'])
  if kind == 'size': return op_shrink(a, c['m'], c['box'], kw.get('k', .6))
  if kind in ('add', 'move'): return op_dup(a, c['m'], c['box'], kw.get('dx', 0), kw.get('dy', 0), kind == 'move', kw.get('flip', False))
  raise ValueError(kind)

def texture_ok(a, b):
  """A new edit must keep the picture's grain: compare fine detail inside the changed area with the ring round it
  (smeared fills and flat colour blobs fail)."""
  d = np.abs(a - b).max(2) > 22
  if d.sum() < 30: return False
  g = cv2.cvtColor(np.clip(b, 0, 255).astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float32)
  hp = np.abs(g - cv2.GaussianBlur(g, (0, 0), 1.6))
  dm = d.astype(np.uint8); ring = (cv2.dilate(dm, np.ones((15, 15), np.uint8)) - dm) > 0
  inner, outer = hp[d].mean(), hp[ring].mean()
  return outer < 1.2 or inner >= .55 * outer

def region_of(a, b, box, kind, pad=1.18):
  """Answer ellipse round what really changed inside the op's box (+ margin)."""
  h, w = a.shape[:2]; x0, y0, x1, y1 = box
  g = 12; X0, Y0, X1, Y1 = max(0, x0 - g), max(0, y0 - g), min(w, x1 + g), min(h, y1 + g)
  d = np.abs(a[Y0:Y1, X0:X1] - b[Y0:Y1, X0:X1]).max(2) > 22
  ys, xs = np.nonzero(d)
  if len(xs) < 30: ys, xs = np.array([y0 - Y0, y1 - Y0]), np.array([x0 - X0, x1 - X0])
  cx, cy = (xs.min() + xs.max()) / 2 + X0, (ys.min() + ys.max()) / 2 + Y0
  rx = max(16, (xs.max() - xs.min()) / 2 * pad + 6); ry = max(16, (ys.max() - ys.min()) / 2 * pad + 6)
  return dict(x=round(cx / w, 6), y=round(cy / h, 6), rx=round(rx / w, 6), ry=round(ry / h, 6), kind=kind)

def pick_list(a, avoid):
  """Numbered candidates shown on the picking sheet (same order every run)."""
  c = candidates(a, avoid, None, relaxed=True)
  c.sort(key=lambda c: (-round(c['contrast'] * min(1, c['area'] / (.006 * W * H)), 1), c['box']))
  out = []
  for x in c:
    if any(math.hypot(x['cx'] - y['cx'], x['cy'] - y['cy']) < .035 for y in out): continue
    out.append(x)
    if len(out) >= 48: break
  return out

# ---------- manual ops (overrides "add") ----------
def manual(a, op, rng):
  """op = {"kind":"color|remove|flip|size", "x":..,"y":..,"r":.. (0..1 of width), optional "hue","k","box":[x0,y0,x1,y1]}
  The object is the felzenszwalb segment under (x,y) clipped to the circle, or the whole circle if none fits."""
  h, w = a.shape[:2]
  cx, cy, R = op.get('x', 0) * w, op.get('y', 0) * h, op.get('r', .05) * w
  if 'box' in op:
    x0, y0, x1, y1 = [int(v * (w if i % 2 == 0 else h)) for i, v in enumerate(op['box'])]
    m = np.zeros((h, w), bool); m[y0:y1, x0:x1] = True
    if op.get('ell', True) and op['kind'] != 'flip':
      m = np.zeros((h, w), np.uint8); cv2.ellipse(m, (int((x0 + x1) / 2), int((y0 + y1) / 2)), (int((x1 - x0) / 2), int((y1 - y0) / 2)), 0, 0, 360, 1, -1); m = m.astype(bool)
  else:
    m = np.zeros((h, w), np.uint8); cv2.circle(m, (int(cx), int(cy)), int(R), 1, -1); m = m.astype(bool)
    if op.get('seg', True):
      x0, y0, x1, y1 = int(max(0, cx - R * 1.6)), int(max(0, cy - R * 1.6)), int(min(w, cx + R * 1.6)), int(min(h, cy + R * 1.6))
      sub = cv2.bilateralFilter(np.clip(a[y0:y1, x0:x1], 0, 255).astype(np.uint8), 7, 40, 7)
      sg = felzenszwalb(sub, scale=op.get('scale', 200), sigma=.8, min_size=60)
      lab = sg[int(cy - y0), int(cx - x0)]
      s = np.zeros((h, w), bool); s[y0:y1, x0:x1] = sg == lab
      s &= m
      if s.sum() > .12 * m.sum(): m = s
      elif op['kind'] == 'color' and not op.get('disc'): return a, 'color'  # a recoloured disc looks painted on: refuse
  ys, xs = np.nonzero(m)
  box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
  c = dict(m=m.astype(np.float32), box=box)
  return apply_op(a, c, op['kind'], rng, **{k: v for k, v in op.items() if k != 'kind'})

# ---------- fix one pair ----------
def clean(a, spots):
  """Paint out watermarks (AI sparkle etc.): spots [[x,y,r]] in 0..1 of the source picture."""
  h, w = a.shape[:2]
  for x, y, r in spots:
    m = np.zeros((h, w), np.uint8); cv2.circle(m, (int(x * w), int(y * h)), int(r * w), 255, -1)
    a = cv2.inpaint(np.clip(a, 0, 255).astype(np.uint8), m, 9, cv2.INPAINT_TELEA).astype(np.float32)
  return a

def fix_pair(i, ov, log):
  o = ov.get(i, {})
  if o.get('skip'): return None
  if o.get('retire'):  # too dark/blurry/empty to make fun: out of the game; untouched pair kept in held/ too
    HELD = os.path.join(ROOT, 'assets/originals/photohunt/held'); os.makedirs(HELD, exist_ok=True)
    for ext in ('a.webp', 'b.webp', 'json'):
      if os.path.exists(f'{PRE}/{i}.{ext}'): shutil.copy2(f'{PRE}/{i}.{ext}', f'{HELD}/{i}.{ext}')
      if os.path.exists(f'{D}/{i}.{ext}'): os.remove(f'{D}/{i}.{ext}')
    log.append(dict(id=i, retired=True)); return None
  pa, pb, pj = f'{D}/{i}.a.webp', f'{D}/{i}.b.webp', f'{D}/{i}.json'
  src = PRE if os.path.exists(f'{PRE}/{i}.a.webp') else D
  a = load(f'{src}/{i}.a.webp'); b = load(f'{src}/{i}.b.webp'); j = json.load(open(f'{src}/{i}.json'))
  if o.get('clean'): a = clean(a, o['clean']); b = clean(b, o['clean'])
  rng = np.random.default_rng(abs(hash(i)) % 2 ** 32 if False else sum(map(ord, i)) * 7919)
  regs = j['regions']
  # judge on the original pixels, before any resampling
  verdict = [judge(a, b, g)['v'] for g in regs]
  for k in o.get('drop', []): verdict[k] = 'dropped'
  for k in o.get('keep', []): verdict[k] = 'ok'
  tagged = [dict(g, _k=k) for k, g in enumerate(regs)]
  a2, b2, tagged, info = reframe(a, b, tagged, o.get('focus'))
  keep = [g for g in tagged if verdict[g['_k']] in ('ok', 'faint')]
  # rebuild B: A + kept old differences (pasted with a soft edge a little wider than the circle)
  nb = a2.copy()
  for g in keep:
    m = feather(emask(H, W, g, 1.25), 3)[..., None]
    nb = nb * (1 - m) + b2 * m
  regions = [{k: v for k, v in g.items() if k != '_k'} for g in keep]
  avoid = [(g['x'], g['y'], max(g['rx'], g['ry'] * H / W) + .02) for g in regions] + [tuple(x) for x in o.get('ban', [])]
  veto = [tuple(v) for v in o.get('veto', [])]
  def vetoed(r): return any(((v[0] - r['x']) / (r['rx'] + .01)) ** 2 + ((v[1] - r['y']) / (r['ry'] + .01)) ** 2 <= 1 for v in veto)
  avoid0 = list(avoid)  # the picking sheet's numbering depends on exactly this list
  avoid += [(v[0], v[1], .05) for v in veto]
  for f in faces(a2):
    avoid.append(((f[0] + f[2] / 2) / W, (f[1] + f[3] / 2) / H, max(f[2], f[3]) / W * .8))
  # picked candidates (numbers from the picking sheet), then hand-placed edits, then automatic ones to reach n
  if o.get('pick'):
    pl = pick_list(a2, avoid0)
    # picks are a wish list in order: stop once the pair has n; kind 'any' tries colour, remove, flip in turn
    for pk in o['pick']:
      if len(regions) >= o.get('n', 5): break
      n_, kind0 = pk[0], pk[1]; kw = pk[2] if len(pk) > 2 else {}
      if n_ >= len(pl): continue
      c = pl[n_]
      if any(math.hypot(c['cx'] - g['x'], (c['cy'] - g['y']) * H / W) < .08 for g in regions): continue
      for kind in ((('color', 'remove') if o.get('noflip') else ('color', 'remove', 'flip')) if kind0 == 'any' else (kind0,)):
        before = nb.copy(); nb, kind = apply_op(nb, c, kind, rng, **kw)
        if kind in ('add', 'move'):
          x0, y0, x1, y1 = c['box']; ox, oy = int(kw.get('dx', 0) * W), int(kw.get('dy', 0) * H)
          if kind == 'move': regions.append(region_of(before, nb, c['box'], 'move'))
          regions.append(region_of(before, nb, (x0 + ox, y0 + oy, x1 + ox, y1 + oy), kind)); break
        r = region_of(before, nb, c['box'], kind)
        jj = judge(before, nb, r)
        if jj['v'] in ('ok', 'faint', 'huge') and not vetoed(r) and texture_ok(before, nb) and (kind != 'flip' or flip_ok(jj)): regions.append(r); break
        nb = before
    for r in regions[len(keep):]: r['new'] = 1
  for op in o.get('add', []):
    before = nb.copy(); nb, kind = manual(nb, op, rng)
    ys, xs = np.nonzero(np.abs(before - nb).max(2) > 8)
    if len(xs) < 30: nb = before; continue
    r = dict(region_of(before, nb, (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1), kind), new=1)
    if judge(before, nb, r)['v'] in ('ok', 'faint', 'huge') and not vetoed(r): regions.append(r)
    else: nb = before
  n = o.get('n', 5)
  if len(regions) < n and not o.get('noauto'):
    avoid += [(g['x'], g['y'], max(g['rx'], g['ry'] * H / W) + .02) for g in regions]
    regions += auto_fill(nb, avoid, n - len(regions), rng, [g.get('kind') for g in regions], vetoed)
    nb = auto_fill.out
  if not os.path.exists(f'{PRE}/{i}.a.webp'):
    os.makedirs(PRE, exist_ok=True)
    for p in (pa, pb, pj): shutil.copy2(p, PRE)
  save(a2, pa); save(nb, pb)
  for ext in ('a.webp', 'b.webp', 'json'):
    hp = os.path.join(ROOT, 'assets/originals/photohunt/held', f'{i}.{ext}')
    if os.path.exists(hp): os.remove(hp)
  # final check against the saved (compressed) files
  A, B = load(pa), load(pb)
  regions = [r for r in regions if judge(A, B, r)['v'] != 'invisible']
  minimum = o.get('min', 5)
  if len(regions) < minimum and not o.get('force'):
    # not enough clean differences: the pair leaves the game until it gets better edits or a new source photo;
    # the untouched delivered pair waits in assets/originals/photohunt/held/ (same bytes as before = no repo growth)
    HELD = os.path.join(ROOT, 'assets/originals/photohunt/held'); os.makedirs(HELD, exist_ok=True)
    for ext in ('a.webp', 'b.webp', 'json'):
      shutil.copy2(f'{PRE}/{i}.{ext}', f'{HELD}/{i}.{ext}')
      if os.path.exists(f'{D}/{i}.{ext}'): os.remove(f'{D}/{i}.{ext}')
    log.append(dict(id=i, held=len(regions), kept=len(keep), dropped=sum(v not in ('ok', 'faint') for v in verdict))); return None
  j2 = dict(id=i, title=j.get('title', i), regions=regions)
  if info: j2['reframed'] = info
  json.dump(j2, open(pj, 'w'), indent=1)
  log.append(dict(id=i, kept=len(keep), added=len(regions) - len(keep), total=len(regions), reframed=info,
                  dropped=sum(v not in ('ok', 'faint') for v in verdict)))
  return j2

# ---------- picking sheets ----------
def prep(i, o):
  """Reframed A + kept old regions, exactly as fix_pair sees them (for the picking sheet)."""
  src = PRE if os.path.exists(f'{PRE}/{i}.a.webp') else D
  a = load(f'{src}/{i}.a.webp'); b = load(f'{src}/{i}.b.webp'); j = json.load(open(f'{src}/{i}.json'))
  if o.get('clean'): a = clean(a, o['clean']); b = clean(b, o['clean'])
  verdict = [judge(a, b, g)['v'] for g in j['regions']]
  for k in o.get('drop', []): verdict[k] = 'dropped'
  for k in o.get('keep', []): verdict[k] = 'ok'
  tagged = [dict(g, _k=k) for k, g in enumerate(j['regions'])]
  a2, b2, tagged, info = reframe(a, b, tagged, o.get('focus'))
  keep = [g for g in tagged if verdict[g['_k']] in ('ok', 'faint')]
  avoid = [(g['x'], g['y'], max(g['rx'], g['ry'] * H / W) + .02) for g in keep] + [tuple(x) for x in o.get('ban', [])]
  return a2, b2, keep, avoid

def picksheet(ids, out):
  from PIL import ImageDraw, ImageFont
  try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
  except Exception: F = ImageFont.load_default()
  ov = overrides(); os.makedirs(out, exist_ok=True); files = []
  for s0 in range(0, len(ids), 2):
    im = Image.new('RGB', (2 * W + 8, H + 20), 'white'); d = ImageDraw.Draw(im)
    for k, i in enumerate(ids[s0:s0 + 2]):
      a2, b2, keep, avoid = prep(i, ov.get(i, {}))
      pl = pick_list(a2, avoid)
      A = Image.fromarray(np.clip(a2, 0, 255).astype(np.uint8)); B = Image.fromarray(np.clip(b2, 0, 255).astype(np.uint8))
      # kept old differences: show the B pixels there, inside a cyan ring
      for g in keep:
        m = Image.fromarray((emask(H, W, g, 1.1) * 255).astype(np.uint8)); A.paste(B, (0, 0), m)
      dA = ImageDraw.Draw(A)
      for g in keep:
        dA.ellipse([(g['x'] - g['rx']) * W, (g['y'] - g['ry']) * H, (g['x'] + g['rx']) * W, (g['y'] + g['ry']) * H], outline=(0, 255, 255), width=3)
      ov_ = np.zeros((H, W, 4), np.uint8)
      for n, c in enumerate(pl):
        e = c['m'].astype(np.uint8); edge = e - cv2.erode(e, np.ones((3, 3), np.uint8))
        col = [(255, 60, 60), (255, 220, 0), (80, 255, 80), (255, 80, 255)][n % 4]
        ov_[edge > 0] = col + (255,)
      A = Image.alpha_composite(A.convert('RGBA'), Image.fromarray(ov_)).convert('RGB'); dA = ImageDraw.Draw(A)
      for n, c in enumerate(pl):
        x0, y0, x1, y1 = c['box']; tx, ty = (x0 + x1) / 2 - 8, (y0 + y1) / 2 - 9
        dA.rectangle([tx - 2, ty - 1, tx + 20, ty + 17], fill=(0, 0, 0)); dA.text((tx, ty), str(n), fill=(255, 255, 255), font=F)
      # differences already in the live pair (old kept + earlier picks) in magenta: don't pick on top of them
      dA = ImageDraw.Draw(A); live = f'{D}/{i}.json'
      if os.path.exists(live):
        for g in json.load(open(live))['regions']:
          dA.ellipse([(g['x'] - g['rx']) * W, (g['y'] - g['ry']) * H, (g['x'] + g['rx']) * W, (g['y'] + g['ry']) * H], outline=(255, 0, 255), width=4)
      im.paste(A, (k * (W + 8), 0)); d.text((k * (W + 8) + 4, H + 3), f'{i}  kept {len(keep)}', fill='black', font=F)
    p = f'{out}/pick-{s0 // 2:03d}.jpg'; im.save(p, quality=84); files.append(p)
  return files

# ---------- review sheets ----------
def sheet(ids, out, per=6):
  from PIL import ImageDraw, ImageFont
  f = ImageFont.load_default(); T = 380; TH = int(T * H / W)
  os.makedirs(out, exist_ok=True); files = []
  for s in range(0, len(ids), per):
    chunk = ids[s:s + per]
    im = Image.new('RGB', (2 * T + 10, len(chunk) * (TH + 16)), 'white'); d = ImageDraw.Draw(im)
    for k, i in enumerate(chunk):
      j = json.load(open(f'{D}/{i}.json'))
      A = Image.open(f'{D}/{i}.a.webp').convert('RGB'); B = Image.open(f'{D}/{i}.b.webp').convert('RGB')
      w, h = A.size; dB = ImageDraw.Draw(B)
      for n, r in enumerate(j['regions']):
        dB.ellipse([(r['x'] - r['rx']) * w, (r['y'] - r['ry']) * h, (r['x'] + r['rx']) * w, (r['y'] + r['ry']) * h], outline=(0, 255, 255), width=3)
        dB.text((r['x'] * w - 4, (r['y'] - r['ry']) * h - 12), str(n), fill=(255, 255, 0), font=f)
      y = k * (TH + 16)
      im.paste(A.resize((T, TH)), (0, y)); im.paste(B.resize((T, TH)), (T + 10, y))
      d.text((2, y + TH + 2), f'{i}  {len(j["regions"])} diffs  ' + ' '.join(r.get('kind', '?')[:5] for r in j['regions']), fill='black', font=f)
    p = f'{out}/sheet-{s // per:03d}.jpg'; im.save(p, quality=86); files.append(p)
  return files

def main():
  cmd = sys.argv[1] if len(sys.argv) > 1 else 'audit'; ids = sys.argv[2:] or ids_all()
  os.makedirs(OUT, exist_ok=True)
  if cmd == 'audit':
    rows = [audit_pair(i) for i in ids]
    json.dump(rows, open(f'{OUT}/photohunt-audit.json', 'w'), indent=1)
    from collections import Counter
    print(Counter(x['v'] for r in rows for x in r['regs']), 'pairs with 5 findable:', sum(r['good'] >= 5 for r in rows),
          'letterboxed:', sum(sum(r['bars']) >= 16 for r in rows), 'soft (<1.6):', sum(r['det'] < 1.6 for r in rows))
  elif cmd == 'fix':
    ov = overrides(); log = []
    for i in ids:
      fix_pair(i, ov, log)
      if log and log[-1]['id'] == i: print(i, log[-1])
    json.dump(log, open(f'{OUT}/photohunt-fix-log.json', 'w'), indent=1)
  elif cmd == 'pick':
    for p in picksheet(ids, f'{OUT}/photohunt-pick'): print(p)
  elif cmd == 'sheet':
    for p in sheet(ids, f'{OUT}/photohunt-review'): print(p)

if __name__ == '__main__': main()
