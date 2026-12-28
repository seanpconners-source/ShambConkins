#!/usr/bin/env python3
"""Louder Than Hell's recorded sounds (owner, Dec 27: "sfx that sound close to what would have been in the movie").
None of it is from the film: public-domain (CC0) recordings from Freesound, cut, layered, pitched and levelled here, plus a gong and a hum made
from scratch. Out: assets/music/metal-sfx.mp3 = every clip's own little mp3 one after the other (one file, not sixty) and
src/data/metalSounds.js = {name:[[byte, length], ...takes]}, played by engines/act/sfx.js bank().
  python3 -I tools/metal/sounds.py            (needs numpy + ffmpeg; sources assets/originals/music/metal-freesound/<freesound id>.mp3)
A row = name: [take, ...]; take = [layer, ...]; layer = (source, from, seconds, dB, starts at, speed; a minus = backwards). from None = where the sound begins,
'loud' = round its loudest moment. After the row: loudness of the loudest 100 ms in dBFS (LV), fade out seconds (FO)."""
import json,os,subprocess,sys,numpy as np
R=44100;SRC='assets/originals/music/metal-freesound/';OUT='assets/music/metal-sfx.mp3';TAB='src/data/metalSounds.js'
L=lambda s,a=None,d=9,g=0,at=0,sp=1:(s,a,d,g,at,sp)
rng=np.random.default_rng(7)
ROWS={
 # the rider: a ray gun that grows with its power, the lock-on lightning, the winged mount
 # shot-0 (owner, Dec 27: "the og green ones sound bad"): the old one was a thin beep, all of it round 2 kHz. Now a small brother of the blue one:
 # a snap, a tone that falls from 2 kHz to 260 Hz, a little punch below, a trace of the blue recording on top; four takes, because it is heard so often
 'shot-0':([[L('synth:ray1',0,.24),L('878328',g=-7,sp=1.22)],[L('synth:ray2',0,.24),L('878328',g=-8,sp=1.3)],[L('synth:ray3',0,.24),L('878328',g=-7,sp=1.15)],[L('synth:ray4',0,.24),L('878328',g=-9,sp=1.26)]],-15,.07),'shot-1':([[L('878328')],[L('878328',sp=.93)]],-15,.05),'shot-2':([[L('523205',d=.34)],[L('523205',d=.32,sp=1.08)]],-15,.12),
 'zap':([[L('136542',d=.75),L('512471',g=-3)],[L('853286',d=1.0)],[L('512471'),L('881279',d=.6,g=-3)]],-14,.2),
 'flap':([[L('389633',d=.9)],[L('389633',d=.9,sp=.84)],[L('389633',d=.8,sp=1.12)]],-15,.25),'mount':([[L('413826',d=1.3,sp=.72),L('389633',at=.7,g=-4)],[L('640636',d=1.3,sp=.8),L('389633',at=.7,g=-4)]],-15,.3),
 'hurt':([[L('475221',d=.8),L('616492',g=-6)],[L('733887',d=.8),L('475221',d=.6,g=-3,sp=.85)]],-13,.25),
 'fall':([[L('482993',d=3.4),L('413826',d=2,sp=.62,g=-1),L('814052',d=2,g=-4)]],-11,1.2),
 'pass':([[L('synth:whoosh',0,.55)],[L('synth:whoosh',0,.42)]],-17,.1),
 # things coming apart
 'kill':([[L('315826',d=.9)],[L('552024')],[L('315826',d=.8,sp=1.25),L('616492',g=-9)]],-15,.3),
 'boom':([[L('814052',d=1.7)],[L('335152',d=1.7)],[L('482993',d=1.8),L('315826',g=-5)]],-13,.8),
 'huge':([[L('482993',d=3.8),L('414050','loud',3.8,-3),L('814052',d=2.4,g=-4,sp=.7)],[L('814052',d=3.4,sp=.85),L('414050','loud',3.6,-5,0,1.2),L('315826',g=-6,sp=.6)]],-10.5,1.6),
 'squeal':([[L('483823',d=.7,sp=1.4)],[L('640636',d=.75,sp=1.2)],[L('568000',d=.9,sp=1.35)],[L('413826','loud',.7,0,0,1.15)]],-17,.25),
 'melt':([[L('512471'),L('540073',d=.7,g=-2,sp=.8)],[L('853286',d=.8,g=-2),L('synth:orb',0,.8)]],-16,.3),
 'wreck':([[L('315826',d=.9),L('733887',d=.7,g=-2,sp=.8)],[L('552024'),L('724095',d=.8,g=-1)]],-14.5,.3),
 # steel on steel
 'ping':([[L('616492',d=.3)],[L('616492',d=.28,sp=1.18)],[L('521972',d=.3,sp=1.3)]],-19,.12),
 'clash':([[L('326868',d=.6)],[L('547042',d=.55)],[L('440069',d=.4)],[L('326868',d=.5,sp=.88)]],-17,.25),
 'parry':([[L('611767',d=1.3)],[L('760636',d=1.2)]],-15,.7),'select':([[L('707339')]],-18,.08),'sword':([[L('581594',d=1.6)]],-17,.6),
 # who is coming
 'cry-bat':([[L('263530',d=.6,sp=1.3)],[L('640636',d=.8)]],-19,.2),'cry-beast':([[L('418394',d=1.1,sp=1.1)],[L('614012',d=1.2,sp=1.2)]],-19,.4),
 'cry-ufo':([[L('221517',d=.9)]],-20,.3),'cry-orb':([[L('synth:orb',0,1.1)]],-21,.3),'cry-wheel':([[L('760636',d=.6,sp=.55),L('724095',d=.6,g=-4)]],-20,.25),
 'bomber':([[L('507446','loud',2.6)]],-17,.9),'horn':([[L('mws-horn-2',d=.32),L('mws-horn-2',d=.6,at=.42)],[L('mws-horn-1',d=.9)]],-15,.1),'cab':([[L('637719','loud',1.7)]],-15,.6),
 'gunner':([[L('648733')],[L('648733',sp=1.1)]],-17,.08),'orb':([[L('406084',d=.4,sp=.8)],[L('540073',d=.35,sp=1.3)]],-18,.15),
 # the headliners: their voices and what they do
 'gong':([[L('synth:gong',0,5),L('482993',d=1.6,g=-9,sp=.8)]],-12,2),
 'roar-skull':([[L('687315',d=2.6,sp=.88)],[L('418394',d=1.75,sp=.82)]],-12,.5),'roar-chrome':([[L('528692',d=3)],[L('343987',d=2)]],-14,.4),
 'roar-swamp':([[L('539956',d=2.8)],[L('720204',d=2.6)]],-14,.6),'roar-ice':([[L('426628',d=2.8)],[L('426628',d=2.8,sp=.82)]],-14,.4),
 'roar-forge':([[L('661242',sp=.92),L('394959','loud',2.4,-5),L('418394',g=-9,sp=.8)],[L('661242',sp=.82),L('840628','loud',2.4,-5),L('418394',g=-9,sp=.7)]],-14,.6),'roar-void':([[L('585799',.9,3.4,0,0,-.9)],[L('585799',.9,3.4,0,0,-.75)]],-13,.8),
 'fist':([[L('475221',d=.9,sp=.8),L('315826',d=.6,g=-7,sp=.7)],[L('724095',d=.9,sp=.85),L('475221',d=.8,g=-4,sp=.7)]],-13,.3),
 'beam-stick':([[L('475221',d=1.1,sp=.62),L('814052',d=1.1,g=-5)]],-12,.4),'beam-light':([[L('881254',d=1.4),L('575804',d=1.4,g=-9)]],-15,.4),'beam-tongue':([[L('529925',d=.5),L('445109',at=.12,g=-3)],[L('615761',d=.7),L('751338',at=.15,g=-4)]],-14,.15),
 'beam-note':([[L('165393',d=.8),L('212606',d=.5,g=-6,sp=.8)]],-13,.15),'beam-hammer':([[L('521972',sp=.7),L('475221',d=1,g=-1,sp=.7),L('482993',d=1.1,g=-7)]],-12,.4),
 'beam-chain':([[L('440069',d=.5,sp=.7),L('326868',d=.8,at=.18,g=-2,sp=.75)]],-14,.3),'beam-amp':([[L('881275',d=.9),L('136542',d=.7,g=-3,sp=.8)]],-13,.3),
 'hum':([[L('853286',d=.9,g=-3),L('synth:hum',0,.9)]],-18,.4),'spit':([[L('447929',d=.6)],[L('751338'),L('445109',g=-4,sp=.8)]],-15,.15),
 # blood (owner, Dec 28: "doom level bloody violence"): somebody bursts, somebody big bursts, what's left hits the ground, a headliner comes apart.
 # fd-* = the splat and bite sounds of Freedoom (BSD, already in the game for DOOM), synth:wet = our own bubbles and torn cloth
 'gore':([[L('fd-SLOP',d=.6),L('synth:wet1',0,.5,-3),L('mws-punch-1',d=.45,g=-3,sp=.8)],[L('fd-SLOP',.18,.6,sp=1.18),L('synth:wet2',0,.5,-2),L('mws-punch-2',d=.45,g=-3,sp=.75)],[L('fd-SLOP',d=.55,sp=.86),L('synth:wet3',0,.45,-3),L('mws-punch-3',d=.45,g=-4,sp=.8)],[L('fd-CLAW',d=.4,sp=.8,g=-2),L('synth:wet4',0,.6),L('445109',g=-5,sp=.8)]],-14.5,.2),
 'gore-big':([[L('fd-SLOP',d=1.0,sp=.72),L('synth:wet5',0,1,-1),L('315826',d=.7,g=-6,sp=.6),L('mws-punch-4',d=.8,g=-2,sp=.55)],[L('fd-SLOP',.1,1.0,sp=.62),L('fd-SLOP',at=.16,g=-4),L('synth:wet6',0,1.1,-1),L('475221',d=.8,g=-6,sp=.6)],[L('fd-SLOP',d=1.1,sp=.8),L('synth:wet7',0,1.2),L('fd-BGDTH1',d=.8,g=-8,sp=.55),L('mws-punch-1',d=.8,g=-2,sp=.5)]],-12.5,.35),
 'gore-bone':([[L('fd-SKLDTH',d=.4,sp=.9),L('synth:wet8',0,.35,-6)],[L('fd-SKLDTH',d=.4,sp=1.2),L('724095',d=.25,g=-7,sp=1.5),L('synth:wet9',.05,.3,-7)]],-16,.15),
 'gore-huge':([[L('fd-SLOP',d=1.1,sp=.5),L('fd-SLOP',at=.22,g=-3,sp=.7),L('synth:wet10',0,2.4,-1),L('482993',d=2.6,g=-3,sp=.8),L('814052',d=1.8,g=-6,sp=.6),L('synth:wet11',0,1.6,-5,.7)]],-10.5,1.1),
 # small things
 'ring':([[L('880770',d=.6)],[L('880770',d=.6,sp=1.12)]],-20,.3),'gold':([[L('639429',d=1.7)]],-17,.7),'power':([[L('886823',d=1.6)]],-16,.5),'warn':([[L('514080',d=1.05)]],-17,.1),
 'radio':([[L('47646')],[L('760245',d=.35)],[L('522164')]],-19,.05),'cheer':([[L('mws-cheer-1',d=5)],[L('mws-cheer-2',d=5)]],-15,1.6),
 # the places, going round and round very low (LOOP: no fade, the game joins the ends)
 'amb-skull':([[L('645305',4,9)]],-22,0),'amb-chrome':([[L('817225',6,9),L('221517',0,3.5,-22,3)]],-22,0),'amb-swamp':([[L('479575',4,9),L('474850',2,9,-4)]],-22,0),
 'amb-ice':([[L('515293',8,9)]],-21,0),'amb-forge':([[L('474850',4,9,0,0,.7),L('645305',20,9,-6)]],-21,0),'amb-void':([[L('474852',6,9,0,0,.8),L('702668',14,9,-8)]],-21,0)}
def synth(n,d):
    t=np.arange(int(R*d))/R
    if n=='gong':# a big tam-tam: partials that don't belong together, the high ones bloom late and die first
        y=np.zeros_like(t)
        for i,f in enumerate([61,93,118,151,187,226,271,318,377,431,502,588,690,811,953,1130,1330]):
            for q in (0,rng.uniform(.4,1.6)):y+=np.sin(2*np.pi*(f+q)*t+rng.uniform(0,6))*np.exp(-t*(.5+f/520))*(1-np.exp(-t*(60/(1+f/140))))/(1+i*.22)
        return y
    if n=='whoosh':# air torn past an ear: noise whose colour climbs and falls again
        N=1024;y=rng.normal(size=len(t)+N);o=np.zeros(len(t)+N);w=np.hanning(N);f=np.fft.rfftfreq(N,1/R)
        for i in range(0,len(t),N//4):k=i/len(t);c=500+2600*np.sin(np.pi*k**.8);o[i:i+N]+=np.fft.irfft(np.fft.rfft(y[i:i+N]*w)*np.exp(-(np.log2((f+1)/c)/.55)**2))*w*np.sin(np.pi*k)**2.2
        return o[:len(t)]
    if n.startswith('ray'):# the first ray gun; its own dice, so every other sound stays as it was
        q=np.random.default_rng(100+int(n[3:]));k=q.uniform(.95,1.06);sw=(260+1750*np.exp(-t/.034))*k;w=2*np.pi*np.cumsum(sw)/R;w2=2*np.pi*np.cumsum(sw*1.011)/R
        tone=(np.tanh(1.7*np.sin(w+1.3*np.exp(-t/.03)*np.sin(w*1.5)))+.7*np.tanh(1.5*np.sin(w2)))*np.exp(-t/.052)*np.minimum(1,t/.0012)
        N=np.fft.rfft(q.normal(size=len(t)));f=np.fft.rfftfreq(len(t),1/R);snap=np.fft.irfft(N*np.exp(-(np.log2((f+1)/4800)/1.0)**2),len(t));snap=snap/np.abs(snap).max()*np.exp(-t/.007)
        punch=np.sin(2*np.pi*np.cumsum(75+190*np.exp(-t/.018))/R)*np.exp(-t/.045)*np.minimum(1,t/.002)
        y=1.25*tone+2.1*snap+.62*punch;e=int(.071*R);y[e:]+=.2*y[:-e].copy();return y
    if n.startswith('wet'):# meat: many little bubbles that burst (each climbs a bit as it does), over cloth being torn; its own dice
        q=np.random.default_rng(500+int(n[3:]));y=np.zeros(len(t)+R);m=int(26+d*70)
        for i in range(m):
            at=int(R*d*.86*q.random()**2.1);f=np.exp(q.uniform(np.log(170),np.log(1900)));tau=q.uniform(.006,.03)*(700/f)**.35;u=np.arange(int(R*tau*7))/R;b=np.sin(2*np.pi*np.cumsum(f*(1+q.uniform(.3,1.6)*u/tau*.25))/R)*np.exp(-u/tau)*np.minimum(1,u/.0007);y[at:at+len(b)]+=b*q.uniform(.25,1)*(500/f)**.25*np.exp(-at/R/(d*.6))
        y=y[:len(t)];N=q.normal(size=len(t));F=np.fft.rfftfreq(len(t),1/R);A=np.fft.irfft(np.fft.rfft(N)*np.exp(-(np.log2((F+1)/1300)/1.1)**2),len(t));g=np.repeat(q.random(len(t)//220+1)**3,220)[:len(t)];A=A/np.abs(A).max()*g*np.exp(-t/(d*.28))
        return np.tanh(1.6*(y/np.abs(y).max()+.9*A))
    if n=='orb':# the green ball: a wavering pair of tones and their beating
        w=2*np.pi*np.cumsum(92+14*np.sin(2*np.pi*5.5*t)+6*np.sin(2*np.pi*.9*t))/R;return (np.sin(w)+.6*np.sin(w*1.51+1)+.35*np.sin(w*2.98)+.2*np.sin(w*5.03))*(.65+.35*np.sin(2*np.pi*7*t))*np.minimum(1,t*12)
    w=2*np.pi*60*t;return np.sign(np.sin(w))*.3+np.sin(w*2)*.5+np.sin(w*4)*.25
def avg(x,w):
    c=np.concatenate([[0.],np.cumsum(x)]);return (c[w:]-c[:-w])/w
C={}
def load(s):
    if s in C:return C[s]
    f=f'assets/music/{s}.mp3' if s.startswith('mws') else f'assets/originals/music/freedoom/{s}.wav' if s.startswith('fd-') else SRC+s+'.mp3'
    y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float);C[s]=y/np.abs(y).max();return C[s]
def layer(s,a,d,sp):
    if sp<0:return layer(s,a,d,-sp)[::-1].copy()
    if s.startswith('synth'):y=synth(s[6:],d);return y/np.abs(y).max()
    y=load(s);n=int(d*sp*R)
    if a is None:e=avg(y*y,441);a0=max(0,int(np.argmax(e>e.max()*.004))+120)
    elif a=='loud':a0=max(0,int(np.argmax(avg(y*y,R//4)))+R//8-int(n*.3))
    else:a0=int(a*R)
    y=y[a0:a0+n];m=len(y)
    if sp!=1:y=np.interp(np.arange(0,m-1,sp),np.arange(m),y)
    y=y.copy();k=min(60 if a is None else int(.05*R),len(y)//4);y[:k]*=np.linspace(0,1,k);k=min(int(.03*R),len(y)//3);y[-k:]*=np.linspace(1,0,k);return y
def loud(y,w=4410):
    if len(y)<w:y=np.pad(y,(0,w-len(y)))
    return 10*np.log10(avg(y*y,w).max()+1e-12)
def make(name):
    takes,lv,fo=ROWS[name];out=[]
    for tk in takes:
        P=[(layer(s,a,d,sp),g,at) for s,a,d,g,at,sp in tk];n=max(len(y)+int(at*R) for y,g,at in P);m=np.zeros(n)
        for y,g,at in P:i=int(at*R);r=np.sqrt((y*y).mean())+1e-9;m[i:i+len(y)]+=y*10**(g/20)/max(np.abs(y).max(),1e-9)
        if fo:k=min(n-1,int(fo*R));m[-k:]*=np.cos(np.linspace(0,np.pi/2,k))**1.4
        m*=10**((lv-loud(m))/20);m=np.where(np.abs(m)>.6,np.sign(m)*(.6+.36*np.tanh((np.abs(m)-.6)/.36)),m)
        r=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(R),'-ac','1','-i','-','-map_metadata','-1','-id3v2_version','0','-write_xing','0','-c:a','libmp3lame','-b:a','80k' if name.startswith('amb') else '112k','-f','mp3','-'],input=m.astype(np.float32).tobytes(),capture_output=True,check=True).stdout
        out.append((r,len(m)/R,loud(m),np.abs(m).max()))
    return name,out
if __name__=='__main__':
    from multiprocessing import Pool
    from functools import reduce
    with Pool(4) as p:A=p.map(make,list(ROWS),2)
    pack=b'';T={}
    for n,o in A:
        T[n]=[]
        for r,d,lv,pk in o:T[n].append([len(pack),len(r)]);pack+=r
        print(f"{n:12} "+'  '.join(f'{d:.2f}s {lv:.1f} pk{pk:.2f}' for r,d,lv,pk in o))
    open(OUT,'wb').write(pack);lines=',\n '.join(f"'{k}':{json.dumps(v,separators=(',',':'))}" for k,v in T.items())
    open(TAB,'w').write('// Louder Than Hell: where each recorded sound sits in assets/music/metal-sfx.mp3, [byte, length] per take.\n// Made by tools/metal/sounds.py: don\'t edit by hand.\nconst SOUNDS={\n '+lines+'};\nObject.assign(exports,{SOUNDS});\n')
    print(sum(len(o) for n,o in A),'clips',len(pack)//1024,'KB')
