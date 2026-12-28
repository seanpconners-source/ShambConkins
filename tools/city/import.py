#!/usr/bin/env python3
"""Import city-game textures from GPT (slots in src/data/cityTextures.js, brief docs/art-for-gpt/CITY-TEXTURES.md).

  python3 -I tools/city/import.py <picture or folder> [...] [--fixseam] [--crop|--stretch] [--preview DIR] [--dry]

Each file is named after its slot (srupper.png, room-floor.png, any case, a trailing ' (2)' or '-final' is ignored).
For each picture:
  * the size: pictures are resized to the slot's exact size (1024 wide). A picture whose shape is more than 8% off the
    slot's is refused unless --crop (cut the middle out to the right shape) or --stretch is given.
  * seams: for slots that repeat, the step across each wrapping edge is compared with the steps inside the picture.
    'SEAM' = it will show as a line in the game; --fixseam cross-fades the edges with a copy shifted half a tile
    (fine for ground/plaster/wood; on a facade it can ghost a window: look at the preview, better to ask GPT again).
  * writes assets/city/<slot>.webp (lossless, the game resamples it once on load), the original to
    assets/originals/city/<slot>.<ext>, and a 2x2 tiled preview (or the picture itself) to --preview
    (default local-test-reports/city-import).
"""
import json, os, re, shutil, subprocess, sys
from PIL import Image
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))

def slots():
    code = ("import {req} from '%s/tests/load.mjs';const T=req('src/data/cityTextures.js');"
            "const K=req('src/engines/mw/cars.js'),RL=req('src/engines/mw/radioLogos.js');const S=T.SLOTS;"
            # car sheets (docs/art-for-gpt/city-cars, file <Model>.png or car-<Model>.png) and radio logos (radio-<id>.png)
            "for(const n of K.CAR_ART)S['car-'+n]={kind:'car',px:[1024,1024],m:[1,1]};"
            "for(const r of RL.SLOTS)S[r.slot]={kind:'logo',px:[1024,1024],m:[1,1]};"
            # map blips (docs/art-for-gpt/city-map-icons, file map-<kind>.png): 256 square, transparent
            "const MI=req('src/engines/mw/mapIcons.js');for(const k of Object.keys(MI.KINDS))S['map-'+k]={kind:'logo',px:[256,256],m:[1,1]};"
            # loading screen (docs/art-for-gpt/CITY-LOADING.md, files load-<name>-fig|bg|tall.png)
            "const CL=req('src/data/cityLoading.js');for(const s of CL.SCENES)for(const k in CL.SIZE)S['load-'+s.id+'-'+k]={kind:k==='fig'?'logo':'front',px:CL.SIZE[k],m:[1,1]};"
            "console.log(JSON.stringify(S))") % ROOT
    out = subprocess.run(['node', '--input-type=module', '-e', code], capture_output=True, text=True, check=True).stdout
    return json.loads(out)

def wraps(d, slot):
    k = d['kind']
    x = k in ('tile', 'ground') or (k == 'room' and slot != 'room-street') or d.get('tileX')
    y = k in ('tile', 'ground') or (k == 'room' and slot != 'room-street')
    return x, y

def seam(a, axis):
    """step across the wrap edge / median step between neighbouring rows or columns (1 = invisible)"""
    a = a.astype(np.float32)
    if axis == 'x':
        inner = np.abs(np.diff(a, axis=1)).mean(axis=(0, 2)); edge = np.abs(a[:, 0] - a[:, -1]).mean()
    else:
        inner = np.abs(np.diff(a, axis=0)).mean(axis=(1, 2)); edge = np.abs(a[0] - a[-1]).mean()
    return float(edge / max(1e-3, np.median(inner)))

def fix(a, axis, strip=.08):
    """cross-fade the wrap edges with a copy rolled half a tile: the copy's own seam sits in the middle, where it isn't used"""
    a = a.astype(np.float32); n = a.shape[1] if axis == 'x' else a.shape[0]
    rolled = np.roll(a, n // 2, axis=1 if axis == 'x' else 0); s = max(4, int(n * strip))
    t = np.ones(n, np.float32); ramp = np.linspace(0, 1, s, dtype=np.float32)
    t[:s] = ramp; t[-s:] = ramp[::-1]
    w = t[None, :, None] if axis == 'x' else t[:, None, None]
    return a * w + rolled * (1 - w)

def main():
    args = sys.argv[1:]
    opt = {k: (k in args) for k in ('--fixseam', '--crop', '--stretch', '--dry')}
    prev = os.path.join(ROOT, 'local-test-reports', 'city-import')
    if '--preview' in args: i = args.index('--preview'); prev = os.path.abspath(args[i + 1]); del args[i:i + 2]
    files = []
    for p in [a for a in args if not a.startswith('--')]:
        if os.path.isdir(p): files += [os.path.join(p, f) for f in sorted(os.listdir(p)) if re.search(r'\.(png|jpe?g|webp)$', f, re.I)]
        else: files.append(p)
    if not files: print(__doc__); sys.exit(1)
    S = slots(); low = {k.lower(): k for k in S}
    dst = os.path.join(ROOT, 'assets', 'city'); orig = os.path.join(ROOT, 'assets', 'originals', 'city')
    for d in (dst, orig, prev): os.makedirs(d, exist_ok=True)
    bad = 0
    for f in files:
        base = re.sub(r'(\s*\(\d+\)|[-_ ]?(final|v\d+|fixed))$', '', os.path.splitext(os.path.basename(f))[0], flags=re.I).lower()
        slot = low.get(base) or low.get('car-' + base)
        if not slot: print(f'?? {os.path.basename(f)}: no slot named {base!r}'); bad += 1; continue
        d = S[slot]; W, H = d['px']
        im = Image.open(f).convert('RGBA' if d['kind'] == 'logo' else 'RGB'); w, h = im.size
        if d['kind'] == 'logo' and im.getextrema()[3][0] > 0: print(f'NO {slot}: no transparent background'); bad += 1; continue
        off = (w / h) / (W / H) - 1
        note = []
        if abs(off) > .08 and not (opt['--crop'] or opt['--stretch']):
            print(f'NO {slot}: {w}x{h} is {off:+.0%} off the slot shape {W}x{H} (use --crop or --stretch, or ask GPT again)'); bad += 1; continue
        if abs(off) > .01 and opt['--crop']:
            if off > 0: nw = round(h * W / H); im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
            else: nh = round(w * H / W); im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
            note.append(f'cropped {off:+.0%}')
        elif abs(off) > .01: note.append(f'stretched {off:+.0%}')
        im = im.resize((W, H), Image.LANCZOS) if im.size != (W, H) else im
        a = np.asarray(im)
        wx, wy = wraps(d, slot); flags = []
        for ax, on in (('x', wx), ('y', wy)):
            if not on: continue
            r = seam(a, ax)
            if r > 2.2 and opt['--fixseam']: a = fix(a, ax); r2 = seam(a, ax); flags.append(f'{ax}-seam {r:.1f} -> {r2:.1f} fixed')
            else: flags.append(f'{ax}-seam {r:.1f}' + (' SEAM' if r > 2.2 else ''))
        out = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
        if wx or wy:
            tw, th = W * (2 if wx else 1), H * (2 if wy else 1); t = Image.new('RGB', (tw, th))
            for ix in range(2 if wx else 1):
                for iy in range(2 if wy else 1): t.paste(out, (ix * W, iy * H))
            t.thumbnail((1400, 1400)); t.save(os.path.join(prev, slot + '-tiled.jpg'), quality=88)
        else:
            show = out
            if out.mode == 'RGBA': show = Image.new('RGB', out.size, (255, 0, 255)); show.paste(out, (0, 0), out)  # on magenta: a halo shows at once
            show.save(os.path.join(prev, slot + '.jpg'), quality=88)
        if not opt['--dry']:
            # tool slots (fabric swatches) are not shipped: they go with the originals for tools/trun/build-chars.py
            to = os.path.join(orig, 'fabrics') if d.get('tool') else dst; os.makedirs(to, exist_ok=True)
            out.save(os.path.join(to, slot + '.webp'), lossless=True, method=6)
            for old in os.listdir(to):
                if old.lower().startswith(slot.lower() + '.') and old != slot + '.webp': os.remove(os.path.join(to, old))
            shutil.copyfile(f, os.path.join(orig, slot + '-gpt' + os.path.splitext(f)[1].lower()) if d.get('tool') else os.path.join(orig, slot + os.path.splitext(f)[1].lower()))
        kb = os.path.getsize(os.path.join(os.path.join(orig, 'fabrics') if d.get('tool') else dst, slot + '.webp')) // 1024 if not opt['--dry'] else 0
        print(f'ok {slot:12s} {w}x{h} -> {W}x{H} {" ".join(note + flags)}' + (f'  {kb} KB' if kb else ''))
    print(f'previews in {os.path.relpath(prev, ROOT)}' + (f'; {bad} not imported' if bad else ''))
    sys.exit(1 if bad else 0)

main()
