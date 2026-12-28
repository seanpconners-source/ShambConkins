#!/usr/bin/env python3
"""Songs for the rhythm games (Shred Hero, Twist Contest): finds the exact tempo and the first bar of a steady song, cuts it there and writes how hard
every eighth note is hit, so the notes on the screen are the notes in the song (src/data/rhythmSongs.js, played by src/engines/beatSong.js).

  python3 tools/music/beats.py <raw folder>      raw folder: <slug>.mp3 for every row of SONGS below (needs numpy + librosa + ffmpeg)

A song only fits when it was played to a click: the drift it prints must stay within about 15 ms over the whole song."""
import json, os, re, subprocess, sys
import numpy as np
import librosa
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
# slug: game, title, artist, from second (the first bar is the next one after it), bars, kbps, page, licence
SONGS = json.load(open(ROOT + '/tools/music/rhythm.json', encoding='utf8'))
HOP = 128


def envelope(f):
    y, sr = librosa.load(f, sr=22050, mono=True)
    o = librosa.onset.onset_strength(y=y, sr=sr, hop_length=HOP, aggregate=np.median)
    return y, sr, np.maximum(0, o - np.percentile(o, 40))


def tempo(o, sr, lo=90, hi=180):
    dur = len(o) * HOP / sr
    t0 = float(librosa.feature.tempo(onset_envelope=o, sr=sr, hop_length=HOP, start_bpm=130)[0])

    def score(b, ph):
        i = np.round((ph + np.arange(int((dur - ph) / b)) * b) * sr / HOP).astype(int)
        i = i[i < len(o) - 2]
        return np.maximum(np.maximum(o[i], o[i - 1]), o[np.minimum(i + 1, len(o) - 1)]).mean()
    best = (-1, 0, 0)
    for c in [t0 * m for m in (1, .5, 2, 2 / 3, 1.5) if lo <= t0 * m <= hi] or [t0]:
        for bpm in np.arange(round(c) - 3, round(c) + 3.01, .25):
            for ph in np.arange(0, 60 / bpm, 60 / bpm / 32):
                best = max(best, (score(60 / bpm, ph), bpm, ph))
    for st, sp in ((.02, .004), (.004, .002), (.001, .001)):
        v, bpm, ph = best
        for q in np.arange(bpm - st * 12, bpm + st * 12.01, st):
            for p in np.arange(ph - sp * 8, ph + sp * 8.01, sp):
                best = max(best, (score(60 / q, p % (60 / q)), q, p % (60 / q)))
    _, bpm, ph = best
    b, drift = 60 / bpm, []
    for a in np.arange(6, dur - 14, 12):
        ks = np.arange(int((a - ph) / b), int((a - ph) / b) + int(12 / b))
        v = []
        for d in np.arange(-.08, .081, .004):
            i = np.round((ph + ks * b + d) * sr / HOP).astype(int)
            v.append(o[i[(i > 1) & (i < len(o) - 1)]].mean())
        drift.append(int(round((np.argmax(v) - 20) * 4)))
    return float(bpm), float(ph), drift


def bar_of(y, sr, bpm, ph):
    """which of the four beats is the ONE: the chords change there and the low end is hit there"""
    b = 60 / bpm
    ch = librosa.feature.chroma_cqt(y=y, sr=sr, hop_length=512)
    low = librosa.feature.melspectrogram(y=y, sr=sr, hop_length=512, n_mels=40, fmax=2000)[:3].sum(0)
    n = int((len(y) / sr - ph) / b) - 2
    c = np.array([ch[:, int((ph + k * b) * sr / 512):max(int((ph + (k + 1) * b) * sr / 512), int((ph + k * b) * sr / 512) + 1)].mean(1) for k in range(n)])
    l = np.array([low[int((ph + k * b) * sr / 512):int((ph + k * b + .09) * sr / 512) + 1].max() for k in range(n)])
    c /= np.linalg.norm(c, axis=1, keepdims=True) + 1e-6
    ch2 = np.array([0, 0] + [1 - float(c[k] @ c[k - 1]) + .6 * (1 - float((c[k] + c[min(n - 1, k + 1)]) @ (c[k - 1] + c[k - 2])) / 4) for k in range(2, n)])
    s = [ch2[r::4].mean() / ch2.mean() + .5 * l[r::4].mean() / l.mean() for r in range(4)]
    return int(np.argmax(s)), [round(float(x), 2) for x in s]


def main(raw):
    out = {}
    for slug, q in SONGS.items():
        f = f'{raw}/{slug}.mp3'
        y, sr, o = envelope(f)
        bpm, ph, drift = tempo(o, sr)
        one, why = bar_of(y, sr, bpm, ph) if 'one' not in q else (q['one'], 'by hand')
        b = 60 / bpm
        k = int(np.ceil((q.get('from', 0) - ph) / b - 1e-6))
        while (k - one) % 4:
            k += 1
        s0 = ph + k * b
        steps = q['bars'] * 8
        at = [s0 + i * b / 2 for i in range(steps)]
        pk = np.array([o[max(0, int((t - .035) * sr / HOP)):int((t + .045) * sr / HOP) + 1].max() if t < len(y) / sr - .1 else 0 for t in at])
        ref = np.percentile(pk, 92) + 1e-6
        S = np.abs(librosa.stft(y, n_fft=2048, hop_length=512))
        fr = librosa.fft_frequencies(sr=sr, n_fft=2048)
        band = (fr > 150) & (fr < 3500)
        cen = []
        for t in at:                                  # how high the tone is just after the hit -> which lane
            i = int((t + .03) * sr / 512)
            w = S[band, i:i + 4].mean(1) if i + 4 < S.shape[1] else np.zeros(band.sum())
            cen.append(float((w * fr[band]).sum() / (w.sum() + 1e-6)))
        cen = np.array(cen)
        # lanes by rank within the surrounding four bars, so every part of the song uses all four
        lanes = [int(min(3, 4 * (cen[max(0, i - 16):i + 16] < cen[i]).mean())) for i in range(steps)]
        grid = ''.join(str(int(np.clip(round(9 * p / ref), 0, 9))) + str(l) for p, l in zip(pk, lanes))
        secs = q['bars'] * 4 * b + 1.6
        dst = f'{ROOT}/assets/music/jb-{slug}.mp3'
        e = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-ss', f'{s0:.3f}', '-t', f'{secs:.2f}', '-i', f, '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True).stderr
        g = -16 - float(re.findall(r'I:\s*(-?[\d.]+) LUFS', e)[-1])
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{s0:.3f}', '-t', f'{secs:.2f}', '-i', f, '-vn', '-af', f'volume={g:.2f}dB,alimiter=limit=0.87:level=false,afade=t=in:d=0.006,afade=t=out:st={secs - 1.5:.2f}:d=1.5',
                        '-map_metadata', '-1', '-metadata', f'title={q["title"]}', '-metadata', f'artist={q["artist"]}', '-metadata', f'comment={q["licence"]} {q["page"]}', '-ar', '44100', '-ac', '2', '-c:a', 'libmp3lame', '-b:a', f'{q["kbps"]}k', dst], check=True)
        out[slug] = dict(game=q['game'], title=q['title'], artist=q['artist'], bpm=round(bpm, 3), bars=q['bars'], secs=round(secs, 1), grid=grid)
        print(slug, f'{bpm:.3f} bpm, starts at {s0:.3f}, one={one} {why}, drift {drift} ms, {os.path.getsize(dst) / 1e6:.2f} MB, hits {sum(int(c) >= 4 for c in grid[::2])}/{steps}')
    js = '\n'.join(f' {json.dumps(k)}:{json.dumps(v, ensure_ascii=False, separators=(",", ":"))},' for k, v in out.items())
    open(ROOT + '/src/data/rhythmSongs.js', 'w', encoding='utf8').write(
        '// Written by tools/music/beats.py: the songs of the rhythm games. grid = two digits per eighth note from the first bar on: how hard it is hit (0-9), lane (0-3, low to high).\n'
        f'const RHYTHM={{\n{js}\n}};\nObject.assign(exports,{{RHYTHM}});\n')


if __name__ == '__main__':
    main(sys.argv[1])
