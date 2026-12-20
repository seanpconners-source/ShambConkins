# Music beds for the game shows' movie trailers: real recordings by Kevin MacLeod (incompetech.com, CC BY 4.0, credited in
# docs/CREDITS.md and on each trailer's end card). Downloads each piece, keeps the ~32 s that builds most toward its end (the
# trailer's title card lands there), fades, -19 LUFS -> assets/music/cm-bed-<style>-<n>.mp3. The list is BEDS in
# src/data/commercials.js (style, title, start second or null = find the build).
#   python3 tools/gameshow/trailer-beds.py
import json, os, subprocess, sys, tempfile, urllib.parse
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
src = open(os.path.join(ROOT, 'src/data/commercials.js'), encoding='utf8').read()
BEDS = json.loads(src[src.index('/*@@BEDS*/') + 10:src.index('/*BEDS@@*/')])
LEN = 32.0
tmp = tempfile.mkdtemp()
def pcm(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', '8000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768
def best_start(x, sr=8000):
    hop = sr // 2; e = np.array([np.sqrt(np.mean(x[i:i + hop] ** 2) + 1e-9) for i in range(0, len(x) - hop, hop)])
    n = int(LEN * 2)
    if len(e) <= n: return 0.0
    best, at = -1, 0
    for k in range(0, len(e) - n):
        w = e[k:k + n]; score = w[-24:].mean() * 1.4 + w.mean() + (w[-24:].mean() - w[:16].mean()) * .8
        if score > best: best, at = score, k
    return at / 2
for i, (style, n, title, start) in enumerate(BEDS):
    f = os.path.join(tmp, f'{i}.mp3')
    subprocess.run(['curl', '-sS', '-m', '180', '-o', f, 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/' + urllib.parse.quote(title + '.mp3')], check=True)
    x = pcm(f); dur = len(x) / 8000
    a = best_start(x) if start is None else start
    l = min(LEN, dur - a)
    out = os.path.join(ROOT, 'assets/music', f'cm-bed-{style}-{n}.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(a), '-t', str(l), '-i', f, '-af', f'afade=t=in:d=0.4,afade=t=out:st={l - 2.5}:d=2.5,loudnorm=I=-19:TP=-1.5:LRA=14',
                    '-ar', '44100', '-b:a', '128k', out], check=True)
    print(f'{out}: "{title}" from {a:.1f}s ({l:.1f}s)')
