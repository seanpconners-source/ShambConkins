# Mega Mylo's songs: the owner's covers (one file, 34 songs) cut into assets/music/mm-<name>.mp3 + src/data/megaSongs.js.
#   python3 -I tools/mega/songs.py [names...]      (from the repo root; needs ffmpeg)
# ROWS: name: (start in the file, end, jump, back, used). A song plays from its start to `jump` seconds, then goes on `back` seconds earlier, for ever:
# nearly every song is played twice and faded out in the recording, so the jump lands on the same bar. jump 0 = plays once (jingles).
# Constant bit rate on purpose: a browser can't jump to an exact place in a variable one.
import subprocess, sys, re, json
SRC = 'assets/originals/music/megamylo/megamylo-all-songs.mp3'
ROWS = {
    'logo': (.23, 3.65, 0, 0, 1), 'title': (6.30, 31.33, 18.87, 10.757, 1), 'password': (33.67, 110.62, 62.25, 36.905, 0), 'opening': (113.18, 203.71, 80.75, 43.0, 1),
    'vile1': (203.90, 237.93, 20.50, 16.454, 1), 'vile2': (240.81, 297.51, 50.50, 27.646, 1), 'zero': (300.71, 336.74, 27.25, 13.325, 1), 'demo': (339.88, 405.10, 57.50, 27.667, 1),
    'select': (407.52, 457.80, 44.0, 23.04, 1), 'start': (458.26, 467.90, 0, 0, 1), 'octopus': (470.57, 570.22, 85.5, 48.588, 1), 'penguin': (570.20, 649.71, 75.0, 32.807, 1),
    'mammoth': (652.98, 761.61, 99.0, 53.005, 1), 'kuwanger': (763.80, 894.04, 126.25, 60.799, 1), 'chameleon': (896.26, 966.28, 62.75, 33.823, 1), 'mandrill': (968.83, 1070.03, 95.25, 50.062, 1),
    'eagle': (1070.04, 1140.03, 66.25, 31.022, 1), 'armadillo': (1143.02, 1254.52, 107.0, 55.293, 1), 'boss1': (1257.20, 1273.51, 10.91, 8.333, 1), 'boss2': (1276.55, 1336.56, 47.25, 28.151, 1),
    'clear': (1339.36, 1346.80, 0, 0, 1), 'weapon': (1349.94, 1372.64, 16.24, 8.635, 1), 'select2': (1376.18, 1413.18, 25.0, 16.382, 1), 'sigma1': (1416.20, 1527.43, 102.25, 49.168, 1),
    'sigma2': (1530.05, 1656.13, 114.0, 61.489, 1), 'sigma3': (1658.82, 1760.34, 94.5, 46.155, 1), 'sigma4': (1762.77, 1805.18, 29.75, 18.46, 1), 'sigb1': (1808.20, 1846.56, 32.0, 17.691, 1),
    'rebirth': (1849.79, 1860.19, 0, 0, 1), 'sigb2': (1863.04, 1915.53, 39.5, 14.62, 0), 'light': (1918.83, 1952.35, 26.25, 15.372, 1), 'ending': (1954.77, 2061.49, 0, 0, 1),
    'cast': (2064.20, 2175.02, 101.25, 46.135, 1), 'staff': (2177.27, 2305.40, 94.0, 51.252, 1),
    # the talk with Bowlzo in the fog (owner, Dec 30: "This page needs more ominous music. He is talking with the villain's sidekick", it had the bright 'password'): the villain's own theme, slower and deeper
    'fog': (203.90, 237.93, 20.50, 16.454, 1, .8),
    # Loki's memory (owner, Jan 1, 2027: "sentimental memory type music"; he picked the soft beginning of the ending): the same song, its quiet first minute brought up so it can be heard under the talk
    'memory': (1954.77, 2061.49, 0, 0, 1)}
AF = {'memory': 'acompressor=threshold=-26dB:ratio=3:attack=30:release=600:makeup=7dB,alimiter=limit=0.9'}
only, T = sys.argv[1:], {}
for n, (a, b, jump, back, used, *slow) in ROWS.items():
    if not used:            # the last world (batch 8 of docs/MEGA-MYLO-PLAN.md) gets these: set used to 1 then
        continue
    f, L = f'assets/music/mm-{n}.mp3', (jump + 1.2 if jump else b - a + .1)
    fx = ['-af', f'aresample=44100,asetrate={round(44100 * slow[0])},aresample=44100,bass=g=4:f=90,lowpass=f=5200,aecho=0.9:0.7:97|211|353:0.2|0.15|0.1'] if slow else ['-af', AF[n]] if n in AF else []
    if not only or n in only:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', SRC, '-ss', f'{a - .02:.3f}', '-t', f'{(L + .02) / (slow[0] if slow else 1):.3f}', '-map', '0:a', '-map_metadata', '-1', '-id3v2_version', '0', *fx, '-c:a', 'libmp3lame', '-b:a', '224k', f], check=True)
    o = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    i = float(re.findall(r'(?m)^\s+I:\s+(-?[\d.]+)', o)[-1])
    # g: every song as loud as the free ones (-16 LUFS, then VOL .7 of src/realMusic.js)
    if slow:
        jump, back = jump / slow[0], round(back / slow[0], 3)
    T[n] = [round(jump + .02, 3) if jump else 0, back, round(10 ** ((-16 - i) / 20) * .7, 2)]
    print(f'{n:10} {L:6.1f} s  {i:.1f} LUFS  {T[n]}')
open('src/data/megaSongs.js', 'w').write("// Mega Mylo's songs (the owner's covers), assets/music/mm-<name>.mp3: [jump at, seconds back (0 0 = plays once), loudness].\n"
    "// Made by tools/mega/songs.py: don't edit by hand. Which song plays where: src/engines/megaShamb.js.\nconst SONGS={" + ',\n '.join(f"{k}:{json.dumps(v)}" for k, v in T.items()) + '};\nObject.assign(exports,{SONGS});\n')
