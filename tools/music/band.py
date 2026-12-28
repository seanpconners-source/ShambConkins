#!/usr/bin/env python3
"""The recorded music of the game (src/realMusic.js): download -> cut -> level -> assets/music/jb-<slug>.mp3 (mc-<slug>.mp3 for the short
clips of title cards and fanfares, which are part of the install).

tools/music/songs.json is the one place to change something:
  tunes: {tune name: [slug, ...]}       which songs play where (they take turns); the names are the ones the engines ask for
  songs: {slug: {title, artist, page, file, licence, ...}}
         page = where a person can look it up, file = the download, licence = "CC0" | "PD" | "CC BY 4.0" | "CC BY-SA 3.0" ...
         start / end = seconds of the original (default: silence cut off, at most MAX seconds, faded out where it is cut)
         out = another file name under assets/music/ (drop-ins with a name of their own: boss-any-1, dv-theme, louder-than-hell/<slot>/<name>), use = where it plays
         fade_in / fade_out, kbps, mono, short (a title card or fanfare: exact cut, no fade-in), gain (dB on top of the level)
  python3 -I tools/music/band.py [--only slug,slug] [--force] [--raw DIR]     makes what is missing, then writes
     src/data/gameMusic.js (TUNES, TRACKS, CREDITS), docs/SOUND-SOURCES-MUSIC.md and the music part of docs/CREDITS.md
Only licences that allow a game to ship them and cut them: public domain, CC0, CC BY, CC BY-SA. Never NC or ND.
"""
import json, os, re, subprocess, sys, urllib.parse, urllib.request, hashlib, time
from concurrent.futures import ThreadPoolExecutor
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = ROOT + '/assets/music/'
DATA = ROOT + '/src/data/gameMusic.js'
LUFS, MAX, KBPS = -16.0, 170, 128
UA = {'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/126 Safari/537.36'}
OKAY = re.compile(r'^(CC0|PD|CC BY( 2\.0| 3\.0| 4\.0| 2\.5)?|CC BY-SA( 2\.0| 2\.5| 3\.0| 4\.0)?|OGA-BY 3\.0)$')


def sh(*a):
    return subprocess.run(a, capture_output=True, text=True)


def secs(f):
    return float(sh('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f).stdout or 0)


def fetch(url, to):
    if os.path.exists(to) and os.path.getsize(to) > 20000:
        return
    u = urllib.parse.quote(urllib.parse.unquote(url), safe=':/?&=%,')
    for k in range(3):
        try:
            b = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=120).read()
            open(to + '.part', 'wb').write(b)
            os.replace(to + '.part', to)
            return
        except Exception as e:  # noqa
            err = e
            time.sleep(1 + k)
    raise SystemExit(f'cannot download {url}: {err}')


def loud(f, chain=''):
    e = sh('ffmpeg', '-hide_banner', '-nostats', '-i', f, '-af', (chain + ',' if chain else '') + 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-').stderr
    i = [float(x) for x in re.findall(r'I:\s*(-?[\d.]+) LUFS', e)]
    p = [float(x) for x in re.findall(r'Peak:\s*(-?[\d.]+) dBFS', e)]
    return (i[-1] if i else -70.0), (p[-1] if p else 0.0)


def ends(f, dur):
    """where the sound starts and stops (silence cut off)"""
    e = sh('ffmpeg', '-hide_banner', '-nostats', '-i', f, '-af', 'silencedetect=noise=-50dB:d=0.12', '-f', 'null', '-').stderr
    st = [float(x) for x in re.findall(r'silence_start: (-?[\d.]+)', e)]
    en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', e)]
    a = en[0] if st and st[0] < .05 and en else 0.0
    b = st[-1] if st and (len(en) < len(st) or en[-1] > dur - .1) else dur
    return max(0.0, a - .02), (b if b > a + 1 else dur)


def path(slug, q):
    return f'{OUT}{q.get("out") or (slug if slug.startswith("mc-") else "jb-" + slug)}.mp3'


def make(slug, q, rawdir, force):
    out = path(slug, q)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    raw = f'{rawdir}/{hashlib.sha1(q["file"].encode()).hexdigest()[:16]}'
    if os.path.exists(out) and not force:
        return slug, None
    fetch(q['file'], raw)
    dur = secs(raw)
    a0, b0 = ends(raw, dur)
    a = float(q.get('start', a0))
    b = min(float(q.get('end', b0)), dur)
    cut = b < b0 - .5
    if 'end' not in q and b - a > MAX:
        b, cut = a + MAX, True
    fi = q.get('fade_in', 0 if q.get('short') or 'start' not in q or a <= a0 + .3 else .35)
    fo = q.get('fade_out', 3.0 if cut and not q.get('short') else .05)
    n = b - a
    ch = [f'atrim={a:.3f}:{b:.3f}', 'asetpts=PTS-STARTPTS', 'aresample=44100']
    if fi:
        ch.append(f'afade=t=in:d={fi}')
    if fo:
        ch.append(f'afade=t=out:st={max(0, n - fo):.3f}:d={fo}')
    ch = ','.join(ch)
    i, p = loud(raw, ch)
    want = LUFS + q.get('gain', 0)
    g = want - i
    # a quiet file with high peaks: a soft limiter keeps it from clipping instead of leaving it quiet
    lim = f',alimiter=limit={10 ** (-1.2 / 20):.4f}:attack=5:release=80:level=false' if p + g > -1.2 else ''
    lic = q['licence']
    r = sh('ffmpeg', '-v', 'error', '-y', '-i', raw, '-vn', '-map', '0:a:0', '-af', f'{ch},volume={g:.2f}dB{lim}', '-map_metadata', '-1',
           '-metadata', f'title={q["title"]}', '-metadata', f'artist={q["artist"]}', '-metadata', f'comment={lic} {q["page"]}',
           '-ac', '1' if q.get('mono') else '2', '-c:a', 'libmp3lame', '-b:a', f'{q.get("kbps", KBPS)}k', out)
    if r.returncode:
        raise SystemExit(f'{slug}: {r.stderr[-400:]}')
    return slug, (round(i, 1), round(loud(out)[0], 1), round(secs(out), 1))


def js(v):
    return json.dumps(v, ensure_ascii=False, separators=(',', ':'))


def write(J):
    tr, facts = {}, J['songs']
    for slug in sorted(facts):
        q = facts[slug]
        f = path(slug, q)
        if not os.path.exists(f):
            continue
        tr[slug] = [q['title'], q['artist'], 0, 0, 1, round(secs(f), 1)]
    s = open(DATA, encoding='utf8').read()
    tunes = '{\n' + ',\n'.join(f' {js(k)}:{js(v)}' for k, v in J['tunes'].items()) + '\n}'
    s = re.sub(r'/\*@@TUNES\*/.*?/\*TUNES@@\*/', lambda m: f'/*@@TUNES*/\nconst TUNES={tunes};\n/*TUNES@@*/', s, flags=re.S)
    rows = '{\n' + ',\n'.join(f' {js(k)}:{js(v)}' for k, v in tr.items() if not facts[k].get('out')) + '\n}'
    s = re.sub(r'/\*@@TRACKS\*/.*?/\*TRACKS@@\*/', lambda m: f'/*@@TRACKS*/\nconst TRACKS={rows};\n/*TRACKS@@*/', s, flags=re.S)
    open(DATA, 'w', encoding='utf8').write(s)
    use = {}
    for k, v in J['tunes'].items():
        for x in v:
            use.setdefault(x, []).append(k)
    rh = json.load(open(ROOT + '/tools/music/rhythm.json', encoding='utf8'))
    names = {'shred': 'Shred Hero', 'twist': 'the Twist Contest', 'buff': 'Little Buff Boys'}
    facts = {**facts, **{k: {**q, 'use': names.get(q['game'], q['game'])} for k, q in rh.items()}}
    tr = {**tr, **{k: 0 for k in rh}}
    doc = ['# The recorded music (jb-*)', '', 'Written by `tools/music/band.py` from `tools/music/songs.json`. Every song may ship with a free game and be cut:',
           'public domain, CC0, CC BY or CC BY-SA (cut versions of CC BY-SA songs stay under that licence). Changes made: cut to length, faded, levelled to -16 LUFS, MP3.', '',
           '| Song | Artist | Licence | Plays in | Source |', '|---|---|---|---|---|']
    for k in sorted(tr, key=lambda k: (facts[k]['artist'].lower(), facts[k]['title'].lower())):
        q = facts[k]
        doc.append(f'| {q["title"]} | {q["artist"]} | {q["licence"]} | {", ".join(use.get(k, [])) or q.get("use", "")} | <{q["page"]}> |')
    open(ROOT + '/docs/SOUND-SOURCES-MUSIC.md', 'w', encoding='utf8').write('\n'.join(doc) + '\n')
    # by artist: the About card's list (CREDITS in gameMusic.js) and docs/CREDITS.md. Rows: [artist, site, [[licence, [titles]], ...]]
    by = {}
    for k in tr:
        q = facts[k]
        site = re.sub(r'^https?://(www\.)?', '', q['page']).split('/')[0]
        d = by.setdefault(q['artist'], [site, {}])
        t = d[1].setdefault(q['licence'], [])
        if q['title'] not in t:
            t.append(q['title'])
    rows = [[a, by[a][0], [[l, sorted(by[a][1][l], key=str.lower)] for l in sorted(by[a][1])]] for a in sorted(by, key=str.lower)]
    s = open(DATA, encoding='utf8').read()
    s = re.sub(r'/\*@@CREDITS\*/.*?/\*CREDITS@@\*/', lambda m: '/*@@CREDITS*/\nconst CREDITS=[\n' + ',\n'.join(' ' + js(r) for r in rows) + '\n];\n/*CREDITS@@*/', s, flags=re.S)
    open(DATA, 'w', encoding='utf8').write(s)
    c = open(ROOT + '/docs/CREDITS.md', encoding='utf8').read()
    m0, m1 = '<!-- MUSIC (written by tools/music/band.py) -->', '<!-- /MUSIC -->'
    text = [m0, '## The music (assets/music/jb-*, mc-* and the drop-ins named in docs/SOUND-SOURCES-MUSIC.md)',
            'Real recordings by the artists below, each under the licence named (https://creativecommons.org/licenses/by/4.0/ and its older versions, '
            'https://creativecommons.org/licenses/by-sa/4.0/, https://creativecommons.org/publicdomain/zero/1.0/). Cut to length, faded and levelled by us. '
            'Every song with its own link: docs/SOUND-SOURCES-MUSIC.md. The same credits are on the game\'s About card.', '']
    for a, site, ls in rows:
        text.append(f'- **{a}** ({site}): ' + '; '.join(f'{l}: ' + ', '.join(f'"{t}"' for t in ts) for l, ts in ls))
    text.append(m1)
    text = '\n'.join(text)
    c = re.sub(re.escape(m0) + '.*?' + re.escape(m1), lambda m: text, c, flags=re.S) if m0 in c else c.rstrip('\n') + '\n\n' + text + '\n'
    open(ROOT + '/docs/CREDITS.md', 'w', encoding='utf8').write(c)
    size = sum(os.path.getsize(path(k, facts[k])) for k in tr)
    print(f'{len(tr)} songs, {size / 1e6:.0f} MB, {len(J["tunes"])} tunes')
    miss = sorted({x for v in J['tunes'].values() for x in v} - set(tr))
    idle = sorted(k for k in tr if k not in use and not facts[k].get('use'))
    if miss:
        print('named in a tune but not made:', miss)
    if idle:
        print('made but played nowhere:', idle)


def main():
    a = sys.argv[1:]
    J = json.load(open(ROOT + '/tools/music/songs.json', encoding='utf8'))
    only = set(next((x.split('=', 1)[1] for x in a if x.startswith('--only=')), '').split(',')) - {''}
    raw = next((x.split('=', 1)[1] for x in a if x.startswith('--raw=')), '/tmp/jb-raw')
    os.makedirs(raw, exist_ok=True)
    for k, q in J['songs'].items():
        if not re.fullmatch(r'[a-z0-9-]+', k):
            raise SystemExit(f'{k}: small letters, digits and - only')
        if not OKAY.match(q['licence']):
            raise SystemExit(f'{k}: licence {q["licence"]!r} may not ship')
    todo = [(k, q) for k, q in J['songs'].items() if not only or k in only]
    limit = float(next((x.split('=', 1)[1] for x in a if x.startswith('--secs=')), 1e9))
    t0 = time.time()

    def one(kq):
        if time.time() - t0 > limit:
            return kq[0], 'later'
        return make(kq[0], kq[1], raw, '--force' in a)
    with ThreadPoolExecutor(4) as ex:
        for slug, r in ex.map(one, todo):
            if r:
                print(slug, r, flush=True)
    write(J)


if __name__ == '__main__':
    main()
