#!/usr/bin/env python3
"""Listens to voice takes for tools/metal/voices.mjs: what was really said (NVIDIA Parakeet through sherpa-onnx), how clean it sounds
(Microsoft DNSMOS, 1..5) and how lively (spread of the pitch in semitones). voice-judge.py <model folder> <dnsmos.onnx> < paths > json lines"""
import sys, json, subprocess, numpy as np, onnxruntime as ort, sherpa_onnx, glob, os
M, D = sys.argv[1], sys.argv[2]; f = lambda n: sorted(glob.glob(os.path.join(M, n)))[0]
asr = sherpa_onnx.OfflineRecognizer.from_transducer(encoder=f('encoder*.onnx'), decoder=f('decoder*.onnx'), joiner=f('joiner*.onnx'), tokens=f('tokens.txt'), num_threads=max(1, (os.cpu_count() or 2) - 1), model_type='nemo_transducer')
mos = ort.InferenceSession(D, providers=['CPUExecutionProvider']); P = [np.poly1d(q) for q in ([-0.08397278, 1.22083953, 0.0052439], [-0.13166888, 1.60915514, -0.39604546], [-0.06766283, 1.11546468, 0.04602535])]
def load(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
def pitch(x):
    n, h, L = 1024, 320, []; e = [float(np.sqrt(np.mean(x[i:i + n] ** 2))) for i in range(0, len(x) - n, h)]; top = max(e or [1])
    for j, i in enumerate(range(0, len(x) - n, h)):
        if e[j] < top * .12: continue
        w = x[i:i + n] * np.hanning(n); r = np.fft.irfft(np.abs(np.fft.rfft(w, 2 * n)) ** 2)[:n]; a, b = 16000 // 500, 16000 // 60; k = a + int(np.argmax(r[a:b]))
        if r[0] > 0 and r[k] / r[0] > .45: L.append(12 * np.log2(16000 / k / 100))
    return (float(np.median(L)), float(np.percentile(L, 90) - np.percentile(L, 10))) if len(L) > 5 else (0., 0.)
for p in sys.stdin.read().split('\n'):
    if not p.strip(): continue
    try:
        x = load(p); s = asr.create_stream(); s.accept_waveform(16000, np.concatenate([np.zeros(3200, np.float32), x, np.zeros(6400, np.float32)])); asr.decode_stream(s)
        y = x
        while len(y) < 144160: y = np.concatenate([y, x if len(x) else np.zeros(16000, np.float32)])
        o = mos.run(None, {mos.get_inputs()[0].name: y[:144160][None].astype(np.float32)})[0][0]; m, sp = pitch(x)
        print(json.dumps({'p': p, 'said': s.result.text.strip(), 'sig': round(float(P[0](o[0])), 2), 'bak': round(float(P[1](o[1])), 2), 'ovr': round(float(P[2](o[2])), 2), 'st': round(m, 1), 'live': round(sp, 1), 'd': round(len(x) / 16000, 2), 'peak': round(float(np.abs(x).max()), 2), 'rms': round(float(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)), 1)}), flush=True)
    except Exception as e: print(json.dumps({'p': p, 'err': str(e)[:200]}), flush=True)
