#!/usr/bin/env python3
"""The metal throats of Louder Than Hell's riders, for tools/metal/voices.mjs: throat.py <kind> <in.wav> <out.wav> (44.1 kHz mono).
The take is taken apart into pitch, mouth shape and breath (WORLD vocoder) and put back together the way such a singer does it:
  growl   death metal: the false cords. Pitch dropped far down, every pulse a little late or early, a second cord at half speed, much breath, a bigger throat
  doom    doom metal: deep and slow, almost no melody left, a low octave underneath, a stone hall behind it
  wail    heavy metal: the cry goes up, the last vowel is held with a slow vibrato, a second voice a third above it, like two guitars
  thrash  the rider: hardcore bark, a little lower, teeth, short room
Words must stay clear: the dry take is always in there. Needs numpy, scipy, pyworld."""
import sys, zlib, numpy as np, pyworld as W
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.ndimage import gaussian_filter1d
kind, src, out = sys.argv[1:4]
fs, x = wavfile.read(src); x = x.astype(np.float64) / (32768. if x.dtype == np.int16 else 1.); x = x if x.ndim == 1 else x.mean(1); x /= max(1e-6, np.abs(x).max()) / .8
R = np.random.default_rng(zlib.crc32(x[::97].tobytes()))
band = lambda y, lo=None, hi=None, n=2: sosfilt(butter(n, [lo, hi] if lo and hi else (lo or hi), 'band' if lo and hi else 'high' if lo else 'low', fs=fs, output='sos'), y)
rms = lambda y: float(np.sqrt(np.mean(y ** 2)) + 1e-9)
def synth(f, S, A, fs, P): return W.synthesize(*(np.ascontiguousarray(q, dtype=np.float64) for q in (f, S, A)), fs, P)
def fit(y): return y[:len(x)] if len(y) >= len(x) else np.pad(y, (0, len(x) - len(y)))
P = 5.; f0, t = W.harvest(x, fs, f0_floor=60, f0_ceil=1000, frame_period=P); sp = W.cheaptrick(x, f0, t, fs); ap = W.d4c(x, f0, t, fs)
voiced = f0 > 0; med = float(np.median(f0[voiced])) if voiced.any() else 150.
def warp(S, k):  # a longer (k<1) or shorter throat: the formants move
    n = S.shape[1]; b = np.arange(n) / k; i = np.clip(b.astype(int), 0, n - 2); w = np.clip(b - i, 0, 1); return S[:, i] * (1 - w) + S[:, i + 1] * w
def hall(y, secs, wet, dark, pre=.02):  # a made-up room: noise that dies away, darker the longer it lasts
    n = int(fs * secs); q = np.arange(n) / fs; ir = R.standard_normal(n) * np.exp(-6.9 * q / secs); ir = band(ir, 140, dark); ir /= np.sqrt(np.sum(ir ** 2)); y = np.concatenate([y, np.zeros(n)]); z = fftconvolve(y, np.concatenate([np.zeros(int(fs * pre)), ir]))[:len(y)]; return y + wet * z * rms(y) / rms(z)
def drive(y, k): y = y / rms(y) * .16; return np.tanh(k * y + .12 * k * np.abs(y)) / np.tanh(k)
def same(y, z): return y / rms(y) * rms(z)
def growl():
    base = np.clip(58 + 26 * np.tanh((np.where(voiced, f0, med) / med - 1) * 1.6), 40, 92); jit = np.exp(gaussian_filter1d(R.standard_normal(len(f0)), .7) * .16); f = np.where(voiced, base * jit, 0)
    S = warp(sp, .84); A = np.clip(ap + .32 + .3 * np.linspace(0, 1, ap.shape[1]) ** .5, 0, 1)
    a = fit(synth(f, S, A, fs, P)); b = fit(synth(f * .5 * np.exp(gaussian_filter1d(R.standard_normal(len(f0)), 1) * .12), warp(sp, .78), A, fs, P))
    n = fit(synth(np.zeros(len(f0)), S, np.ones_like(ap), fs, P)); q = np.arange(len(x)) / fs; rate = np.repeat(base * jit, int(fs * P / 1000) + 1)[:len(x)]; rate = np.pad(rate, (0, len(x) - len(rate)), 'edge'); n *= .35 + .65 * np.abs(np.sin(np.pi * np.cumsum(rate) / fs)) ** 2  # the breath rattles with the cords
    dry = fit(synth(np.where(voiced, 118 * (np.where(voiced, f0, med) / med) ** .7 * jit ** .4, 0), warp(sp, .87), np.clip(ap + .1, 0, 1), fs, P)); y = same(a, x) + .5 * same(b, x) + .55 * same(n, x) + .8 * same(dry, x)
    y = drive(y, 2.6); y = band(y, 55) + .5 * band(y, 60, 160) + .35 * band(y, 2200, 5200); return hall(y, .55, .2, 3800)
def doom():
    f = np.where(voiced, 74 * (np.where(voiced, f0, med) / med) ** .45, 0); S = warp(sp, .87); a = fit(synth(f, S, np.clip(ap + .05, 0, 1), fs, P)); b = fit(synth(f * .5, warp(sp, .8), np.clip(ap + .1, 0, 1), fs, P)); y = same(a, x) + .42 * same(b, x)
    y = .6 * drive(y, 1.5) + .4 * same(y, drive(y, 1.5)); y = y + .45 * band(y, 55, 150) + .3 * band(y, 2500, 6000); n = len(y); return hall(y, 1.9, .3, 2600, .035)
def wail():
    # the last long vowel is held: its frames are repeated, vibrato on, pitch climbing
    v = voiced.astype(int); e = np.flatnonzero(np.diff(np.concatenate([[0], v, [0]]))); runs = [(a, b) for a, b in zip(e[::2], e[1::2]) if b - a > 16]; idx = np.arange(len(f0), dtype=float); lift = np.zeros(len(f0)); k = 1.12
    if runs:
        a, b = runs[-1]; a = max(a, b - 60); L = sp[a:b].sum(1); m = a + int(np.argmax(gaussian_filter1d(L, 3) * np.hanning(b - a + 2)[1:-1] ** .5)); w = 3; m0, m1 = max(a, m - w), min(b - 1, m + w); hold = int(min(76, 26 + (b - a) * .8)); loop = m0 + (m1 - m0) * (.5 - .5 * np.cos(np.arange(hold) / hold * np.pi * 3)); idx = np.concatenate([np.arange(m0), loop, np.arange(m1, len(f0))]); lift = np.concatenate([np.zeros(m0), np.linspace(0, 1, hold) ** .6, np.linspace(1, .7, len(f0) - m1)])
    i = np.clip(idx, 0, len(f0) - 1).astype(int); F, S, A = f0[i].copy(), sp[i].copy(), ap[i].copy(); q = np.arange(len(i)) * P / 1000; vib = 1 + lift * .028 * np.sin(2 * np.pi * 5.6 * q); hi = float(np.percentile(f0[voiced], 85)) if voiced.any() else med; F = np.where(F > 0, F * k * 2 ** (lift * 2.2 / 12) * vib, 0); F = np.minimum(F, 880)
    a = synth(F, S, A, fs, P); h = synth(F * 2 ** (4 / 12), S, A, fs, P); g = np.interp(np.arange(len(a)) / fs, q, gaussian_filter1d(lift, 6)); h = h[:len(a)] * g; y = a + .4 * h; y = .55 * same(y, x) + .45 * same(drive(y, 1.9), x); y = band(y, 95) + .22 * band(y, 2600, 6500); return hall(y, 1.35, .26, 5200, .045)
def thrash():
    a = fit(synth(np.where(voiced, f0 * .86, 0), warp(sp, .92), np.clip(ap + .08, 0, 1), fs, P)); b = fit(synth(np.where(voiced, f0 * .43 * np.exp(gaussian_filter1d(R.standard_normal(len(f0)), 1) * .06), 0), warp(sp, .88), np.clip(ap + .25, 0, 1), fs, P)); y = drive(same(a, x) + .38 * same(b, x), 2.2); y = band(y, 80) + .3 * band(y, 80, 180) + .3 * band(y, 2400, 5600); return hall(y, .5, .17, 4500)
y = dict(growl=growl, doom=doom, wail=wail, thrash=thrash)[kind](); y = y / np.abs(y).max() * .8
wavfile.write(out, fs, (y * 32767).astype(np.int16))
