#!/usr/bin/env python3
"""Letter shapes for the built-in wordmarks (src/wordmarks.js): reads the letters needed (node tools/logos/need.mjs), takes their
outlines from free fonts (SIL OFL / Apache, github.com/google/fonts) and writes src/data/wordmarkFonts.js.
  pip install fonttools; python3 -I tools/logos/make-fonts.py [font folder]     (missing fonts are downloaded there)
Run again after adding a row with new letters to src/data/wordmarkSpecs.js."""
import json,os,re,subprocess,sys,urllib.request
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.varLib import instancer
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));DIR=sys.argv[1] if len(sys.argv)>1 else os.path.join(ROOT,'local-test-reports','logo-fonts')
FONTS=dict(l.split() for l in open(os.path.join(ROOT,'tools/logos/fonts.txt')) if l.strip())
UP=400 # units per em in the game's file
class Pen(BasePen):
    def __init__(s,gs,k):super().__init__(gs);s.k=k;s.d='';s.p=(0,0)
    def q(s,p):return(round(p[0]*s.k),round(p[1]*s.k))
    def r(s,*pts):
        o=[];b=s.p
        for p in pts:o+=[p[0]-b[0],p[1]-b[1]]
        s.p=pts[-1];t=''
        for v in o:t+=str(v) if (v<0 or not t) else ' '+str(v)
        return t
    def _moveTo(s,p):p=s.q(p);s.p=p;s.d+=f'M{p[0]}'+(str(p[1]) if p[1]<0 else ' '+str(p[1]))
    def _lineTo(s,p):
        p=s.q(p)
        if p==s.p:return
        if p[1]==s.p[1]:s.d+=f'h{p[0]-s.p[0]}';s.p=p
        elif p[0]==s.p[0]:s.d+=f'v{p[1]-s.p[1]}';s.p=p
        else:s.d+='l'+s.r(p)
    def _curveToOne(s,a,b,c):a,b,c=map(s.q,(a,b,c));s.d+='c'+s.r(a,b,c) if (a!=s.p or b!=s.p or c!=s.p) else ''
    def _qCurveToOne(s,a,b):
        a,b=map(s.q,(a,b));
        if a!=s.p or b!=s.p:s.d+='q'+s.r(a,b)
    def _closePath(s):s.d+='z'
    def _endPath(s):s.d+='z'
need=json.loads(subprocess.check_output(['node','tools/logos/need.mjs'],cwd=ROOT));os.makedirs(DIR,exist_ok=True);out={};miss=[]
for f,chars in sorted(need.items()):
    path=os.path.join(DIR,f+'.ttf')
    if not os.path.exists(path):urllib.request.urlretrieve('https://raw.githubusercontent.com/google/fonts/main/'+FONTS[f],path)
    t=TTFont(path)
    if 'fvar' in t:t=instancer.instantiateVariableFont(t,{a.axisTag:(min(a.maxValue,900) if a.axisTag=='wght' else 11 if a.axisTag=='opsz' else a.defaultValue) for a in t['fvar'].axes})
    gs,cm,em=t.getGlyphSet(),t.getBestCmap(),t['head'].unitsPerEm;k=UP/em;g={}
    bp=BoundsPen(gs);gs[cm[ord('H')]].draw(bp);cap=round(bp.bounds[3]*k)
    for ch in chars:
        c=ord(ch) if ord(ch) in cm else {'’':0x27,'‘':0x27,'×':ord('x'),'·':ord('.')}.get(ch)
        if c not in cm:miss.append(f+':'+ch);continue
        n=cm[c];p=Pen(gs,k);gs[n].draw(p);b=BoundsPen(gs);gs[n].draw(b);w=round(gs[n].width*k)
        g[ch]=[w] if not p.d else [w,p.d]+[round(v*k) for v in (b.bounds[0],b.bounds[2],b.bounds[1],b.bounds[3])]
    out[f]={'em':UP,'cap':cap,'g':g}
js='// Made by tools/logos/make-fonts.py from free fonts (SIL Open Font License / Apache 2.0, see docs/CREDITS.md): only the letters the\n// wordmarks use. font -> {em, cap, g: letter -> [advance, outline, left, right, bottom, top]}, y up.\nconst FONTS={\n'+',\n'.join(json.dumps(f)+':'+json.dumps(v,ensure_ascii=False,separators=(',',':')) for f,v in out.items())+'\n};\nObject.assign(exports,{FONTS});\n'
open(os.path.join(ROOT,'src/data/wordmarkFonts.js'),'w').write(js);print(len(out),'fonts',sum(len(v['g']) for v in out.values()),'letters',len(js)//1024,'KB');print('missing',miss)
