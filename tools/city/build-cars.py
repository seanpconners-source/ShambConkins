#!/usr/bin/env python3
"""City game cars: rgsdev's Free Low Poly Vehicles Pack (CC0, opengameart.org/content/free-low-poly-vehicles-pack) -> one game file.

  1. FBX -> GLB:  npm i fbx2gltf ; for each <Name>/<Name>.fbx: FBX2glTF -b -i <fbx> -o <glbdir>/<Name with _>
  2. python3 -I tools/city/build-cars.py <glbdir>

Writes assets/originals/city/cars/citycars.bin.gz (NOT in the game since Dec 27: the cars are built in code now, src/engines/mw/carGen.js;
the file stays as a reference).
FORMAT (little endian): 'CAR1' u32 jsonLen, JSON, pad to 4, blob. JSON:
  models {Name: {L, W, H, paint:[first,count], trim:[first,count], wheel:[first,count], wheels:[[x,y,z],..], wr, ww, livery}}
  verts, vb (offset; verts * 28 bytes = pos f32x3, nrm f32x3, colour u8x4), ib (offset; u32 indices)
Models in metres, Y up, front = +Z, the car's left = +X, tyres on y=0, centred on x/z (the body; wheels as found).
glass = the windows (drawn see-through so the driver shows); paint = the main body colour's triangles in white (the game tints them per car); livery models (police, taxi, ambulance,
fire truck, bus) keep their own colours, everything in trim. wheel = one wheel normalised to radius 1, width 1, axis X
(the game scales it by wr/ww, like its drawn wheels). Originals: assets/originals/city/cars (FBX + LICENSE).
"""
import os, sys, json, gzip, struct, glob
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
OUT = os.path.join(ROOT, 'assets/originals/city/cars/citycars.bin.gz')
LIVERY = {'Police_Sedan', 'Police_SUV', 'Police_Muscle', 'Police_Sports', 'Taxi', 'Ambulance', 'Firetruck', 'Bus'}
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}


def load(p):
    b = open(p, 'rb').read()
    jl = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + jl])
    o = 20 + jl
    bl = struct.unpack('<I', b[o:o + 4])[0]
    return j, b[o + 8:o + 8 + bl]


def acc(j, bin_, i):
    a = j['accessors'][i]
    v = j['bufferViews'][a['bufferView']]
    n, c = a['count'], NC[a['type']]
    dt = np.dtype(CT[a['componentType']])
    st = v.get('byteStride') or dt.itemsize * c
    off = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    raw = np.frombuffer(bin_, np.uint8, count=st * (n - 1) + dt.itemsize * c, offset=off)
    out = np.lib.stride_tricks.as_strided(raw, shape=(n, c * dt.itemsize), strides=(st, 1)).copy().view(dt).reshape(n, c)
    return out.astype(np.float64) if dt == np.float32 else out


def qmat(q):
    x, y, z, w = q
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
                     [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
                     [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])


def prims(j, bin_, node):
    """(positions, normals, indices, material name) of a node, rotated + scaled, NOT translated; and the translation"""
    R = qmat(node.get('rotation', [0, 0, 0, 1])) * np.array(node.get('scale', [1, 1, 1]))
    out = []
    for p in j['meshes'][node['mesh']]['primitives']:
        P = acc(j, bin_, p['attributes']['POSITION']) @ R.T
        N = acc(j, bin_, p['attributes']['NORMAL']) @ np.linalg.inv(R).T
        N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9
        I = acc(j, bin_, p['indices']).reshape(-1) if 'indices' in p else np.arange(len(P))
        m = j['materials'][p['material']]
        col = m.get('pbrMetallicRoughness', {}).get('baseColorFactor', [1, 1, 1, 1])
        out.append((P, N, I.astype(np.uint32), m.get('name', ''), col))
    return out, np.array(node.get('translation', [0, 0, 0]), float)


def srgb(c):
    return [int(round(255 * min(1, max(0, v)) ** (1 / 2.2))) for v in c[:3]] + [255]


def area(P, I):
    t = P[I.reshape(-1, 3)]
    return float(np.linalg.norm(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), axis=1).sum() / 2)


def main(glbdir):
    V, IB, models = [], [], {}
    nv = 0

    def put(P, N, I, col):
        nonlocal nv
        first = len(IB)
        c = np.tile(np.array(col, np.uint8), (len(P), 1))
        V.append((P.astype(np.float32), N.astype(np.float32), c))
        IB.extend((I + nv).tolist())
        nv += len(P)
        return first, len(I)

    for f in sorted(glob.glob(os.path.join(glbdir, '*.glb'))):
        name = os.path.splitext(os.path.basename(f))[0]
        j, bin_ = load(f)
        body = [n for n in j['nodes'] if 'mesh' in n and 'wheel' not in n.get('name', '').lower()]
        wheels = [n for n in j['nodes'] if 'mesh' in n and 'wheel' in n.get('name', '').lower()]
        parts = []
        for n in body:
            pr, t = prims(j, bin_, n)
            parts += [(P + t, N, I, m, c) for P, N, I, m, c in pr]
        if not parts or not wheels:
            print('skip', name)
            continue
        # tyres on the ground, body centred on x/z
        allP = np.concatenate([p[0] for p in parts])
        wpr, wt = prims(j, bin_, wheels[0])
        wP = np.concatenate([p[0] for p in wpr])
        wr = float(max(np.ptp(wP[:, 1]), np.ptp(wP[:, 2])) / 2)
        ww = float(np.ptp(wP[:, 0]))
        wts = [prims(j, bin_, w)[1] for w in wheels]
        ground = min(min(t[1] for t in wts) - wr, allP[:, 1].min())
        cx, cz = (allP[:, 0].min() + allP[:, 0].max()) / 2, (allP[:, 2].min() + allP[:, 2].max()) / 2
        shift = np.array([-cx, -ground, -cz])
        # main paint = the biggest 'body <colour>' material that isn't black/white trim (none on livery models)
        bodyA = {}
        for P, N, I, m, c in parts:
            if m.startswith('body') and not any(k in m for k in ('black', 'white')):
                bodyA[m] = bodyA.get(m, 0) + area(P, I)
        paintM = None if name in LIVERY or not bodyA else max(bodyA, key=bodyA.get)
        if paintM is None and name not in LIVERY and not bodyA:
            # some models are white/black bodied: take the bigger of those as paint
            for P, N, I, m, c in parts:
                if m.startswith('body'):
                    bodyA[m] = bodyA.get(m, 0) + area(P, I)
            paintM = max(bodyA, key=bodyA.get) if bodyA else None
        pf, pc, tf, tc = len(IB), 0, 0, 0
        for P, N, I, m, c in parts:
            if m == paintM:
                pc += put(P + shift, N, I, [255, 255, 255, 255])[1]
        tf = len(IB)
        for P, N, I, m, c in parts:
            if m != paintM and m != 'windows':
                tc += put(P + shift, N, I, srgb(c))[1]
        # the windows on their own (the game draws them see-through, so you can see who's driving)
        gf, gc = len(IB), 0
        for P, N, I, m, c in parts:
            if m == 'windows':
                gc += put(P + shift, N, I, srgb(c))[1]
        # one wheel, centred, scaled to radius 1 / width 1
        wf, wc = len(IB), 0
        for P, N, I, m, c in wpr:
            Q = P - (wP.min(0) + wP.max(0)) / 2
            Q = Q / np.array([ww, wr, wr])
            col = srgb(c)
            wc += put(Q, N, I, col)[1]
        lo, hi = allP.min(0) + shift, allP.max(0) + shift
        models[name] = {'L': round(float(hi[2] - lo[2]), 3), 'W': round(float(hi[0] - lo[0]), 3), 'H': round(float(hi[1]), 3),
                        'paint': [pf, pc], 'trim': [tf, tc], 'glass': [gf, gc], 'wheel': [wf, wc], 'wr': round(wr, 3), 'ww': round(ww, 3),
                        'wheels': [[round(float(v), 3) for v in (t + shift)] for t in wts], 'livery': name in LIVERY,
                        'paintCol': srgb([c for P, N, I, m, c in parts if m == paintM][0]) if paintM else None}
        print(f"{name:20s} L {models[name]['L']:5.2f} W {models[name]['W']:4.2f} H {models[name]['H']:4.2f} wr {wr:.2f} paint {paintM} tris {(pc + tc) // 3}")
    pos = np.concatenate([v[0] for v in V])
    nrm = np.concatenate([v[1] for v in V])
    col = np.concatenate([v[2] for v in V])
    vb = np.zeros(len(pos), dtype=[('p', '<f4', 3), ('n', '<f4', 3), ('c', 'u1', 4)])
    vb['p'], vb['n'], vb['c'] = pos, nrm, col
    vbb, ibb = vb.tobytes(), np.array(IB, '<u4').tobytes()
    meta = {'models': models, 'verts': len(pos), 'vb': 0, 'ib': len(vbb), 'indices': len(IB)}
    js = json.dumps(meta, separators=(',', ':')).encode()
    js += b' ' * ((4 - len(js) % 4) % 4)
    data = b'CAR1' + struct.pack('<I', len(js)) + js + vbb + ibb
    with gzip.open(OUT, 'wb', 9) as fo:
        fo.write(data)
    print('wrote', OUT, len(models), 'models', len(pos), 'verts', len(IB) // 3, 'tris', os.path.getsize(OUT) // 1024, 'KB')


if __name__ == '__main__':
    main(sys.argv[1])
