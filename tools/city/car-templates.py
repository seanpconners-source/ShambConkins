#!/usr/bin/env python3
"""Templates for the city game's CAR PICTURES (one per car model).

    python3 -I tools/city/car-templates.py [outDir]      (default docs/art-for-gpt/city-cars)

Reads the car models (CAR1 format, see tools/city/build-cars.py): the ones the game makes in code (Dec 27), written by
    node tools/city/export-cars.mjs  -> local-test-reports/citycars-gen.bin.gz (or CARS=<file>),
and draws, for every model the game uses,
the four straight-on views the game maps the picture onto (src/engines/mw/cars.js CAR_SHEET / sheetUV):

    SIDE   x 0..1    y 0..0.40   the car from the side, FRONT TO THE RIGHT (both sides of the car use it)
    TOP    x 0..0.62 y 0.42..1   from above, front to the right, the car's left side at the top
    FRONT  x 0.64..1 y 0.42..0.71
    REAR   x 0.64..1 y 0.71..1

Each view spans the model's whole length/width/height, so the silhouette fills it edge to edge. Writes
<Model>-template.png (the model faint + pink guides) and <Model>-reference.png (the model shaded at full strength),
1024 x 1024, plus PROMPTS.md.
"""
import gzip, json, os, struct, sys
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(ROOT, 'docs/art-for-gpt/city-cars')
SHEET = {'side': (0, 0, 1, .4), 'top': (0, .42, .62, 1), 'front': (.64, .42, 1, .71), 'rear': (.64, .71, 1, 1)}
S = 1024
PINK = (255, 42, 106)
# the models the game uses (cars.js VARIANTS) and what each should look like
MODELS = {
 'Sedan': 'a mid-size four-door family sedan (a generic late-2010s American/Japanese sedan, no badges)',
 'SUV': 'a mid-size crossover SUV, roof rails, black plastic wheel-arch trim',
 'Hatchback': 'a compact five-door hatchback',
 'Muscle': 'a classic late-1960s American muscle car coupe, chrome bumpers, a bonnet scoop',
 'Muscle_2': 'a modern American muscle coupe (2010s retro style), sharp lines',
 'Sports': 'a low mid-engine sports car, big side intakes',
 'Roadster': 'a two-seat convertible roadster with the top down',
 'Pickup': 'a full-size American pickup truck, crew cab, chrome grille without a badge',
 'Van': 'a full-size panel van / cargo van, sliding side door',
 'Police_Sedan': 'a police sedan in a black-and-white Midwestern city livery (black doors and roof, white elsewhere, or white with blue stripes), the word POLICE on the doors is fine, a light bar painted dark on the roof (the game adds the lights)',
 'Police_SUV': 'a police SUV (Ford Explorer Interceptor shape, no badge) in the same black-and-white police livery, POLICE on the doors',
 'Police_Muscle': 'a police muscle car (Charger-style pursuit car, no badge) in the black-and-white police livery, POLICE on the doors',
 'Police_Sports': 'a highway patrol sports car in the black-and-white police livery, STATE PATROL on the doors',
 'Taxi': 'a yellow city taxi sedan, a black-and-white checker stripe along the sides, a roof sign painted plain (no words)',
 'Bus': 'a 40-foot city transit bus in a clean white livery with a blue and green swoosh, big side windows, a destination sign above the windscreen left blank',
 'Ambulance': 'a box ambulance: white body, a red stripe, the word AMBULANCE on the sides and reversed on the front is fine, star-of-life symbols',
 'Firetruck': 'a red fire engine with chrome and white stripes, ladders on the side, equipment lockers',
 'Truck': 'a box truck (rental-moving-truck shape): white cab, plain white box with no company name',
 'Truck_with_trailer': 'a semi tractor (long-nose American truck) with a plain silver box trailer, no company name',
}


def load():
    raw = gzip.open(os.environ.get('CARS') or os.path.join(ROOT, 'local-test-reports/citycars-gen.bin.gz'), 'rb').read()
    assert raw[:4] == b'CAR1'
    jl = struct.unpack_from('<I', raw, 4)[0]
    meta = json.loads(raw[8:8 + jl])
    buf = raw[8 + jl:]
    return meta, buf


def verts(buf, v):
    o = v * 28
    x, y, z, nx, ny, nz = struct.unpack_from('<6f', buf, o)
    r, g, b, a = buf[o + 24:o + 28]
    return (x, y, z), (nx, ny, nz), (r, g, b)


def tris(meta, buf, m, ranges):
    ibo = meta['ib']
    out = []
    for key in ranges:
        rg = m.get(key)
        if not rg:
            continue
        first, count = rg
        for t in range(first, first + count, 3):
            vs = struct.unpack_from('<3I', buf, ibo + t * 4)
            out.append((key, [verts(buf, v) for v in vs]))
    return out


def view(meta_m, p, fn):
    L, W, H = meta_m['L'], meta_m['W'], meta_m['H']
    cl = lambda v: max(0., min(1., v))
    x, y, z = p
    u0, xs, yh = cl(z / L + .5), cl(x / W + .5), cl(y / H)
    ax, ay, az = abs(fn[0]), abs(fn[1]), abs(fn[2])
    if ax >= ay and ax >= az:
        return 'side', u0, 1 - yh
    if ay >= az:
        return 'top', u0, 1 - xs
    if fn[2] > 0:
        return 'front', xs, 1 - yh
    return 'rear', 1 - xs, 1 - yh


def draw(meta_m, T, faint):
    im = Image.new('RGB', (S, S), (255, 255, 255) if faint else (238, 240, 243))
    d = ImageDraw.Draw(im)
    light = (.35, .8, .45)
    polys = []
    for key, vs in T:
        a, b, c = [v[0] for v in vs]
        e1 = [b[i] - a[i] for i in range(3)]; e2 = [c[i] - a[i] for i in range(3)]
        fn = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]
        ln = sum(q * q for q in fn) ** .5 or 1
        fn = [q / ln for q in fn]
        reg = None; pts = []
        for p, n, col in vs:
            r, u, v = view(meta_m, p, fn)
            reg = r
            R = SHEET[r]
            pts.append(((R[0] + (R[2] - R[0]) * u) * S, (R[1] + (R[3] - R[1]) * v) * S))
        # depth so nearer faces paint last
        if reg == 'side' and sum(v[0][0] for v in vs) < 0:
            continue  # both sides share the side view: draw the car's left only (the right would interleave with it)
        dep = {'side': sum(abs(v[0][0]) for v in vs), 'top': sum(v[0][1] for v in vs), 'front': sum(v[0][2] for v in vs), 'rear': -sum(v[0][2] for v in vs)}[reg]
        col = vs[0][2]
        if key == 'paint' and not meta_m.get('livery'):
            col = (240, 240, 240)
        if key == 'glass':
            col = (70, 90, 110)
        k = .55 + .45 * max(0, abs(fn[0]) * light[0] + abs(fn[1]) * light[1] + abs(fn[2]) * light[2])
        c = tuple(int(q * k) for q in col)
        if faint:
            c = tuple(int(255 - (255 - q) * .32) for q in c)
        polys.append((dep, pts, c))
    polys.sort(key=lambda q: q[0])
    for _, pts, c in polys:
        d.polygon(pts, fill=c, outline=c)  # the models made in code are finely divided: no edge lines
    return im


def guides(im, name):
    d = ImageDraw.Draw(im)
    try:
        f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
        fb = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 24)
    except OSError:
        f = fb = ImageFont.load_default()
    lab = {'side': 'SIDE  (front of the car  →)', 'top': 'TOP  (front →, the car\'s left side up)', 'front': 'FRONT', 'rear': 'REAR'}
    for k, (x0, y0, x1, y1) in SHEET.items():
        d.rectangle([x0 * S, y0 * S, x1 * S - 1, y1 * S - 1], outline=PINK, width=3)
        d.text((x0 * S + 8, y0 * S + 6), lab[k], fill=PINK, font=f)
    d.text((S - 8, S - 8), f'{name}  1024 x 1024', fill=PINK, font=fb, anchor='rd')


def main():
    meta, buf = load()
    os.makedirs(OUT, exist_ok=True)
    lines = ['# City cars: one picture per model', '',
             'Made by `python3 -I tools/city/car-templates.py`. Attach `<Model>-template.png` (and `-reference.png`) with each prompt.', '',
             'Rules for every car picture:',
             '- **Exactly 1024 x 1024**, PNG, named `<Model>.png` (e.g. `Sedan.png`). Four views, each filling its pink box edge to edge, '
             'exactly where the template shows the car: SIDE (front of the car to the RIGHT), TOP (seen straight down, front to the right, the '
             'car\'s left side at the top), FRONT, REAR. **Straight-on, no perspective**, even soft studio light, no shadows on the ground, no background '
             'outside the car (plain light grey is fine there: it is never seen).',
             '- **Ordinary cars: paint the body panels pure clean WHITE** (the game tints each car its own colour), with real detail in them: panel '
             'gaps, door handles, fuel flap, mirrors, rubber seals, chrome or black trim, a soft reflection. Windows dark tinted glass, lights, '
             'grille and bumpers in their real materials. **No badges, no logos, no brand names, no number plates with letters** (a blank plate is fine).',
             '- Police, taxi, bus, ambulance, fire engine: their real livery colours (they are not tinted). The words POLICE / STATE PATROL / '
             'AMBULANCE are fine; no city or company names, no phone numbers.',
             '- Keep the car\'s outline where the template\'s faint car is: the game maps each face of the 3D model to the view it faces, so a wheel '
             'or window painted somewhere else ends up on the wrong part of the body.', '']
    n = 0
    for name, what in MODELS.items():
        m = meta['models'].get(name)
        if not m:
            print('missing model', name); continue
        T = tris(meta, buf, m, ['paint', 'trim', 'glass'])
        ref = draw(m, T, False)
        ref.save(os.path.join(OUT, f'{name}-reference.png'), optimize=True)
        tm = draw(m, T, True)
        guides(tm, name)
        tm.save(os.path.join(OUT, f'{name}-template.png'), optimize=True)
        n += 1
        lines += [f'### `{name}`  ({m["L"]:.1f} m long, {m["W"]:.1f} m wide, {m["H"]:.1f} m tall)', '',
                  f'> Make a photo-real game texture sheet, 1024 x 1024 px, for a modern open-world game, of {what}. Four straight-on '
                  'views laid out exactly like the attached template (side with the front to the right, top, front, rear), each filling '
                  'its box. ' + ('Paint its real livery colours.' if m.get('livery') else 'Body panels in clean WHITE paint (the game tints them).') +
                  ' No logos, no brand names, no readable plates. Remove every pink guide.', '']
    open(os.path.join(OUT, 'PROMPTS.md'), 'w').write('\n'.join(lines) + '\n')
    print(n, 'car templates in', OUT)


if __name__ == '__main__':
    main()
