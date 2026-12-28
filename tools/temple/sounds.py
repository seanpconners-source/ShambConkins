# Legends of the Hidden Temple: the show's real sounds (docs/SOUND-SOURCES-TEMPLE.md), cut, levelled and packed into ONE file.
#   python3 -I tools/temple/sounds.py      (from the repo root; needs numpy + ffmpeg)
# reads assets/originals/music/temple-tpirepguide/lotht-*.wav (old web sounds: 11 kHz, 8 bit), writes assets/music/loht-sfx.mp3 and
# src/data/templeSounds.js. ROWS: name in the game -> (takes, level of the loudest 100 ms in dB). Where each one plays: src/engines/temple/sound.js.
import subprocess, json
import numpy as np
R = 44100
SRC = 'assets/originals/music/temple-tpirepguide/lotht-'
OUT, TAB = 'assets/music/loht-sfx.mp3', 'src/data/templeSounds.js'
ROWS = {
    'lh-gong': (['gong1', 'gong2'], -12), 'lh-buzz': (['buzzin1', 'buzzin2'], -13), 'lh-hits': (['synthhits'], -12), 'lh-late': (['timeup2'], -13),
    'lh-timeup': (['timeup'], -11), 'lh-clock': (['clock1', 'clock2', 'clock3'], -14), 'lh-gate': (['lowergate'], -12),
    'lh-door': (['door1', 'door2', 'door3', 'door4', 'door5', 'door6', 'door7'], -13), 'lh-open': (['doorsopen'], -11), 'lh-guard': (['guard'], -11),
    'lh-treeguard': (['treeguard'], -12), 'lh-alive': (['alive'], -12), 'lh-pots': (['pots2', 'pots3'], -13), 'lh-monkey': (['monkhead'], -12),
    'lh-medusa': (['maducahead'], -13), 'lh-snakes': (['snakes', 'releasesnakes'], -15), 'lh-tomb': (['pullbind'], -13), 'lh-column': (['column'], -13),
    'lh-slab': (['liftslab'], -14), 'lh-rock': (['throwrocks'], -13), 'lh-laugh': (['laff'], -14), 'lh-arms': (['ancworriers'], -14), 'lh-squirt': (['squirt'], -14)}


def loud(y, w=4410):
    y = np.pad(y, (0, max(0, w - len(y))))
    c = np.concatenate([[0.], np.cumsum(y * y)])
    return 10 * np.log10((c[w:] - c[:-w]).max() / w + 1e-12)


def make(f, lv):
    # up to 44.1 kHz; nothing real is left above the old files' own top, so what is there goes; the DC offset too
    y = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{SRC}{f}.wav', '-ac', '1', '-af', f'highpass=f=30,aresample={R}:resampler=swr:filter_size=64', '-f', 'f32le', '-'],
                                     capture_output=True, check=True).stdout, np.float32).astype(float)
    k = np.nonzero(np.abs(y) > .02 * np.abs(y).max())[0]
    y = y[max(0, k[0] - 40):k[-1] + 1].copy()
    n = min(int(.002 * R), len(y) // 4)
    y[:n] *= np.linspace(0, 1, n)
    n = min(int(.06 * R), len(y) // 4)          # the web files stop dead: a short fade instead of a click
    y[-n:] *= np.cos(np.linspace(0, np.pi / 2, n))
    y *= 10 ** ((lv - loud(y)) / 20)
    y = np.where(np.abs(y) > .6, np.sign(y) * (.6 + .36 * np.tanh((np.abs(y) - .6) / .36)), y)
    b = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', '-map_metadata', '-1', '-id3v2_version', '0', '-write_xing', '0',
                        '-c:a', 'libmp3lame', '-b:a', '96k', '-f', 'mp3', '-'], input=y.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
    return b, len(y) / R, loud(y), np.abs(y).max()


pack, T = b'', {}
for name, (takes, lv) in ROWS.items():
    T[name] = []
    for f in takes:
        b, d, l, pk = make(f, lv)
        T[name].append([len(pack), len(b)])
        pack += b
        print(f'{name:13} {f:14} {d:.2f}s {l:.1f} dB peak {pk:.2f}')
open(OUT, 'wb').write(pack)
rows = ',\n '.join(f"'{k}':{json.dumps(v, separators=(',', ':'))}" for k, v in T.items())
open(TAB, 'w').write('// Legends of the Hidden Temple: where each real sound of the show sits in assets/music/loht-sfx.mp3, [byte, length] per take.\n'
                     "// Made by tools/temple/sounds.py: don't edit by hand.\nconst SOUNDS={\n " + rows + '};\nObject.assign(exports,{SOUNDS});\n')
print(sum(map(len, T.values())), 'clips', len(pack) // 1024, 'KB')
