#!/usr/bin/env python3
"""Dan Vega's real lines (Mega Money Quiz): cuts them out of the owner's recording of the sketch.

  python3 -I tools/gameshow/dan-clips.py <recording.mp3> [assets/music] [--only slug,slug]

Writes assets/music/dv-real-<slug>.mp3 (mono, 128k). The recording itself isn't in the repo (the owner has it, 3:48 long).
A row = slug, pieces [from, to] in seconds (more than one = said back to back, e.g. to leave out a contestant's name), level.
Every end is moved to the quietest spot close by, gets a tiny fade, and all clips end up equally loud (yelling +1.5 dB).
Who uses what: src/data/dvLines.js (the words) and src/engines/megaquiz/chunkyTime.js (when).
"""
import subprocess, sys, os
import numpy as np

SR = 48000
C = {
 'open': [[1.38, 6.72]], 'hi': [[7.12, 9.12], [9.22, 10.55]], 'rules': [[13.12, 14.50], [15.53, 20.60]], 'warn': [[20.68, 26.62]],
 'first': [[27.93, 29.92]], 'up': [[44.56, 45.42]], 'flip': [[47.66, 49.14]], 'right-1': [[40.0, 40.64]], 'right-2': [[119.5, 120.27]],
 'good-job': [[42.14, 42.80]], 'control-1': [[105.31, 106.86]], 'control-2': [[123.10, 124.34]],
 'again': [[174.30, 175.46]], 'yeesh': [[102.6, 104.08]], 'frick': [[131.5, 132.4]], 'okay': [[111.08, 111.82]],
 'its-a': [[49.48, 50.66]], 'you-got': [[51.56, 53.52]], 'here': [[53.50, 58.44]], 'uh-oh': [[126.95, 128.98]], 'thats-a': [[179.64, 180.56]],
 'came-up': [[182.08, 185.98]], 'eating': [[71.95, 73.55]],
 'plan': [[67.45, 69.86], 1], 'hell': [[84.66, 86.56], 1], 'shirt': [[86.60, 88.05], 1], 'before': [[88.15, 92.52], 1], 'go': [[92.56, 93.28], 1],
 'swear': [[95.34, 96.68], 1], 'omg': [[186.94, 188.14], 1], 'swearing': [[98.92, 102.0], 1],
 'bag': [[133.5, 134.84]], 'green-room': [[136.44, 138.74]], 'with-it': [[137.84, 138.74]], 'laptop': [[144.62, 148.32], 1],
 'expensive': [[147.50, 148.32], 1], 'no': [[150.40, 152.60], 1], 'freaking': [[152.94, 155.30], 1], 'pay': [[155.48, 157.16], 1],
 'dont-talk': [[157.96, 160.62], 1], 'over-by-me': [[162.08, 165.60], 1], 'figure': [[165.84, 167.48], 1], 'summer': [[167.66, 170.44], 1],
 # Chunky himself, mumbling in the suit right before Dan blows up (owner, Dec 24)
 'chunky-1': [[157.18, 157.94]], 'chunky-2': [[216.32, 217.36]],
 'what-is-it': [[186.44, 190.26], 1], 'thing': [[192.58, 193.74]], 'hat-on': [[192.58, 195.34]], 'see': [[195.58, 197.82]], 'stop': [[198.70, 199.76], 1],
 'suck': [[210.46, 211.13], [211.80, 216.30]], 'fake': [[217.38, 224.56], 1], 'dump': [[225.02, 227.05]],
}

def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    only = next((a.split('=', 1)[1].split(',') for a in sys.argv if a.startswith('--only=')), None)
    src, out = args[0], args[1] if len(args) > 1 else 'assets/music'
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32)
    h = SR // 200
    lev = np.convolve(np.abs(x), np.ones(h * 2) / (h * 2), 'same')

    def snap(t, w=.05):
        a = int((t - w) * SR); s = lev[max(0, a):int((t + w) * SR):h // 4]
        return (max(0, a) + int(np.argmin(s)) * (h // 4)) / SR

    for slug, row in C.items():
        if only and slug not in only: continue
        mad = 1 if row and row[-1] == 1 else 0
        parts = []
        for a, b in [p for p in row if isinstance(p, list)]:
            a, b = snap(a), snap(b)
            y = x[int(a * SR):int(b * SR)].copy(); f = int(.012 * SR); g = int(.03 * SR)
            y[:f] *= np.linspace(0, 1, f); y[-g:] *= np.linspace(1, 0, g)
            parts += [y, np.zeros(int(.05 * SR), np.float32)]
        y = np.concatenate(parts[:-1])
        fr = y[:len(y) // 960 * 960].reshape(-1, 960); r = np.sqrt((fr ** 2).mean(1)); loud = r[r > r.max() * .2]
        y *= 10 ** ((-17.5 + 1.5 * mad) / 20) / np.sqrt((loud ** 2).mean())
        lim = .89; k = np.abs(y) > .6; y[k] = np.sign(y[k]) * (.6 + (lim - .6) * np.tanh((np.abs(y[k]) - .6) / (lim - .6)))
        p = os.path.join(out, f'dv-real-{slug}.mp3')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '128k', p], input=y.astype(np.float32).tobytes(), check=True)
        print(f'{slug:12} {len(y) / SR:5.2f}s')

main()
