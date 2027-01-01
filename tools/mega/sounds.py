#!/usr/bin/env python3
"""Mega Mylo's sound effects (owner, Dec 28: "sound effects for everything too... great royalty free sounds. I want them to sound as close to the actual megaman x
sounds as possible"). Nothing is taken from that game: our own 16-bit style sounds made here from scratch (synth) and laid over public-domain (CC0) recordings from
Freesound, all brought down to what a 16-bit sound chip could play (32 kHz, 12 bits, a short echo). Out: assets/music/mega-sfx.mp3 (every clip one after the other)
+ src/data/megaSounds.js {name:[[byte,length],...takes]}, played by engines/act/sfx.js bank().
  python3 tools/mega/sounds.py [--wav DIR] [names...]   names = only these are made again, every other clip stays byte for byte      (numpy + ffmpeg; the mixing itself is tools/metal/sounds.py, sources assets/originals/music/mega-freesound)"""
import importlib.util,json,os,re,subprocess,sys,numpy as np
sp=importlib.util.spec_from_file_location('metal','tools/metal/sounds.py');M=importlib.util.module_from_spec(sp);sp.loader.exec_module(M);R=M.R;L=M.L
OUT='assets/music/mega-sfx.mp3';TAB='src/data/megaSounds.js';OWN='assets/originals/music/mega-freesound/';TAU=2*np.pi
sq=lambda w,d=.5:np.where((w/TAU)%1<d,1.,-1.);tri=lambda w:2*np.abs(2*((w/TAU)%1)-1)-1;saw=lambda w:2*((w/TAU)%1)-1
ph=lambda f:TAU*np.cumsum(f)/R
def band(n,lo,hi,seed=1):# noise between two pitches
    y=np.fft.rfft(np.random.default_rng(seed).normal(size=n));f=np.fft.rfftfreq(n,1/R);y*=np.exp(-(np.log2((f+1)/np.sqrt(lo*hi))/(.5*np.log2(hi/lo)+.2))**4);y=np.fft.irfft(y,n);return y/np.abs(y).max()
def soft(y,fc):# a gentle low pass
    n=len(y);f=np.fft.rfftfreq(n,1/R);return np.fft.irfft(np.fft.rfft(y)/np.sqrt(1+(f/fc)**4),n)
def synth(n,d):
    t=np.arange(int(R*d))/R;N=len(t);e=lambda k:np.exp(-t/k);a=lambda s=.002:np.minimum(1,t/s);v=int(n[-1]) if n[-1].isdigit() else 1;q=n.rstrip('0123456789')
    if q=='pellet':# the little shot: a snap, then a hollow tone that drops an octave and a half
        k=[1,1.04,.97,1.08][v-1];w=ph((420+1500*np.exp(-t/.026))*k);return soft(.8*sq(w,.25)*e(.045)+.5*tri(w*.5)*e(.06),6500)*a(.001)+.9*band(N,2500,9000,v)*e(.009)
    if q=='mid':w=ph(260+1700*np.exp(-t/.06));return soft(.7*sq(w,.5)+.5*saw(w*1.007)+.5*tri(w*.5),5200)*e(.11)*a(.002)+.8*band(N,1200,7000,v)*e(.03)
    if q=='big':# the full one: a thump, a long falling roar, glitter on top
        w=ph(70+1250*np.exp(-t/.13));g=ph(1900+900*np.sin(TAU*17*t));return soft(.8*saw(w)+.6*sq(w*.503,.4),4200)*np.exp(-t/.26)*a(.003)+.9*np.sin(ph(48+170*np.exp(-t/.05)))*e(.16)+.7*band(N,500,5000,v)*np.exp(-t/.2)+.16*sq(g,.25)*np.exp(-t/.3)
    if q=='load':# energy gathers: tones climbing in a fast shake
        f=150*2**(3.1*(t/d)**.8);w=ph(f*(1+.03*np.sin(TAU*22*t)));return soft(.6*sq(w,.25)+.5*tri(w*2),5000)*(.55+.45*np.sin(TAU*(14+20*t/d)*t))*np.minimum(1,t/.15)*(.4+.6*t/d)
    if q=='hold':w=ph(1290*(1+.045*np.sin(TAU*24*t)));return soft(.55*sq(w,.25)+.5*tri(w*1.5)+.25*sq(w*.25,.5),5200)*(.7+.3*np.sin(TAU*24*t))*np.sin(np.pi*t/d)**.35
    if q=='jump':w=ph(210+260*(t/d));return .7*tri(w)*np.sin(np.pi*np.minimum(1,t/d))**.8+.35*band(N,700,4000)*e(.03)
    if q=='land':return np.sin(ph(60+110*np.exp(-t/.02)))*e(.045)+.45*band(N,300,2200)*e(.018)
    if q=='dash':# air out of two boots
        c=band(N,1500,8000,v)*np.exp(-t/.12)+.8*band(N,350,1700,v+3)*np.exp(-t/.09);return c*a(.006)+.35*saw(ph(90+260*np.exp(-t/.07)))*e(.08)
    if q=='airdash':return synth('dash',d)+.4*sq(ph(500+900*(t/d)),.25)*np.sin(np.pi*t/d)*.6
    if q=='kick':return .9*band(N,900,6000)*e(.014)+tri(ph(300+500*np.exp(-t/.02)))*e(.05)
    if q=='scrape':return band(N,1400,6000)*(.5+.5*np.sign(np.sin(TAU*46*t)))*np.sin(np.pi*t/d)
    if q=='tick':w=ph(np.where(t<.028,880.,1320.));return .6*sq(w,.25)*e(.05)*a(.001)
    if q=='choose':w=ph(np.select([t<.05,t<.1,t<.15],[660.,880.,1175.],1568.));return .6*sq(w,.25)*np.exp(-np.maximum(0,t-.15)/.12)
    if q=='fill':w=ph(np.where(t<.03,1050.,1400.));return (.6*sq(w,.25)+.4*tri(w))*e(.035)*a(.001)
    if q=='coin':w=ph(np.where(t<.06,1319.,1976.));return (.5*sq(w,.25)+.4*tri(w))*np.where(t<.06,1,np.exp(-(t-.06)/.12))
    if q=='heal':w=ph(np.select([t<.07,t<.14,t<.21,t<.28],[784.,988.,1175.,1568.],1976.));return (.5*sq(w,.25)+.5*tri(w))*np.where(t<.28,1-.25*((t%.07)/.07),np.exp(-(t-.28)/.16))
    if q=='gemy':w=ph(np.select([t<.05,t<.1],[1568.,2093.],2637.));return (.45*sq(w,.125)+.5*tri(w))*np.where(t<.1,1,np.exp(-(t-.1)/.15))
    if q=='block':# a block of light comes: two hollow notes, close together
        w=ph(np.where(t<.055,587.,880.));return (.6*sq(w,.5)*.6+.5*tri(w))*np.where(t<.055,1,np.exp(-(t-.055)/.09))
    if q=='hit':return .8*band(N,2200,9000,v)*e(.012)+.8*sq(ph(240+640*np.exp(-t/.014)),.25)*e(.03)
    if q=='tink':w=t*TAU;return (np.sin(w*2790)+.7*np.sin(w*4180)+.4*np.sin(w*6330))*e(.055)+.4*band(N,4000,11000)*e(.004)
    if q=='weak':return np.sin(ph(70+500*np.exp(-t/.05)))*e(.14)+.9*band(N,600,7000)*e(.06)+.5*sq(ph(1200*np.exp(-t/.12)+90),.25)*e(.14)
    if q=='boom':# crunchy: noise held in steps like a slow sample, falling, over a sub
        b=band(N,120,5200,v);k=np.maximum(2,(3+16*t/d)).astype(int);i=(np.arange(N)//k)*k;return b[np.minimum(i,N-1)]*np.exp(-t/(.3*d))*a(.002)+1.1*np.sin(ph(42+150*np.exp(-t/.05)))*np.exp(-t/(.22*d))
    if q=='hurt':# the suit's own yelp: a buzz that jerks down, twice
        w=ph(np.where(t<.09,520-2200*t,460-900*(t-.09)));return soft(.8*sq(w,.33)+.6*saw(w*.51),4200)*np.where(t<.09,1,np.exp(-(t-.09)/.09))*a(.002)+.5*band(N,800,5000)*e(.03)
    if q=='die':# rings of light fly out: the same falling cry again and again, each one further away
        y=np.zeros(N)
        for j in range(9):
            i=int(R*.105*j);u=t[:N-i];w=ph(2300*np.exp(-u/.05)+240);y[i:]+=(.7*sq(w,.25)+.4*tri(w*.5))*np.exp(-u/.09)*(.9**j)
        return soft(y,6000)
    if q=='alarm':w=ph(np.where((t%.5)<.25,622.,466.));return soft(.6*saw(w)+.6*sq(w*.5,.5),3000)*(1-.35*((t%.25)/.25))*np.minimum(1,(d-t)/.03)
    if q=='down':w=ph(2600*np.exp(-t/.16)+180);return (.6*sq(w,.25)+.5*tri(w))*np.minimum(1,t/.02)*(.6+.4*np.sin(TAU*30*t))*np.exp(-t/.4)
    if q=='up':w=ph(260*2**(4*(t/d)**1.4));return (.6*sq(w,.25)+.5*tri(w))*(.6+.4*np.sin(TAU*30*t))*np.minimum(1,(d-t)/.08)*np.minimum(1,t/.03)
    if q=='ratchet':# a shutter: teeth, teeth, teeth, thunk
        g=np.exp(-((t%.052))/.009)*(t<d*.72);y=band(N,500,5000)*g+.7*sq(ph(np.full(N,96.)),.3)*g;i=int(d*.74*R);u=t[:N-i];y[i:]+=1.3*np.sin(ph(50+120*np.exp(-u/.03)))*np.exp(-u/.07)+.9*band(N-i,300,4000)*np.exp(-u/.03);return y
    if q=='vac':# the villain breathes in: a motor and the wind it makes
        s=np.minimum(1,t/(d*.45));f=58+70*s;w=ph(f);return soft(.7*saw(w)+.6*saw(w*2.013)+.3*sq(w*4.02,.3),1500+0*d)*(.8+.2*np.sin(TAU*31*t))*s+.8*band(N,500,5200)*s**2*.8*np.minimum(1,(d-t)/.2)
    if q=='rev':w=ph(60+190*(t/d)**.7*(1+.05*np.sin(TAU*13*t)));return soft(.8*saw(w)+.6*sq(w*2.01,.4),2600)*np.minimum(1,t/.03)*np.minimum(1,(d-t)/.06)
    if q=='buzz':w=ph(104*(1+.05*np.sin(TAU*7*t)));return soft(.8*saw(w)+.7*saw(w*1.52),2200)*(.6+.4*np.sin(TAU*36*t))*np.sin(np.pi*t/d)**.4
    if q=='roar':w=ph((150-70*t/d)*(1+.11*np.sin(TAU*27*t)));return soft(np.tanh(2.2*(saw(w)+.7*saw(w*1.49)))+.8*band(N,200,2500),2600)*np.minimum(1,t/.05)*np.minimum(1,(d-t)/.3)
    if q=='boing':w=ph(180+420*np.abs(np.sin(TAU*3.2*t))*e(.3));return tri(w)*e(.18)
    if q=='nope':w=ph(np.where(t<.09,140.,110.));return soft(sq(w,.5),1800)*np.where((t>.075)&(t<.09),0,1)*np.minimum(1,(d-t)/.02)
    if q=='type':return tri(ph(np.full(N,700.)))*e(.014)
    if q=='slam':return 1.3*np.sin(ph(38+190*np.exp(-t/.05)))*np.exp(-t/.28)+band(N,300,6000)*e(.07)+.5*(np.sin(TAU*523*t)+np.sin(TAU*788*t)+.6*np.sin(TAU*1307*t))*np.exp(-t/.35)
    if q=='ready':w=ph(np.where((t%.16)<.08,988.,1319.));return .5*sq(w,.25)*(t<.46)*np.minimum(1,np.maximum(0,.46-t)/.04)
    if q=='won':# five notes up, the last one stays
        f=np.select([t<.1,t<.2,t<.3,t<.4],[523.,659.,784.,1047.],1319.);w=ph(f);return (.5*sq(w,.25)+.4*sq(ph(f*.749),.5)*.5+.5*tri(w*.5))*np.where(t<.4,1-.3*((t%.1)/.1),np.exp(-(t-.4)/.35))
    # LOKI's laser sword (owner, Dec 29: "way cooler like light saber swipes"): made here from nothing. A blade hums on two tones a hair apart + a buzz; swung past
    # you it gets louder, brighter and higher, then drops as it leaves
    if q in('sab','sabspin','sabstab','sabhum','sabhit','sabray'):
        rg=np.random.default_rng(100+v);k=[1,1.13,.9,1.22,.83,1.05][(v-1)%6];hum=lambda f,b=1:(np.sin(ph(f))+.8*np.sin(ph(f*1.031))+.7*np.sin(ph(f*2.01))+b*(.55*soft(saw(ph(f*1.004)),1500)+.45*soft(sq(ph(f*2.02),.3),2600)))
        def crk(n):# sparks: tiny clicks of noise
            y=np.zeros(N);m=int(R*.012)
            for z in rg.uniform(.01,d*.9,n):
                i=min(int(R*z),N-m);y[i:i+m]+=band(m,1500,9000,int(rg.integers(1,999)))*np.exp(-np.arange(m)/(R*.003))
            return y
        def swing(c,w,up=.62,dn=.42):# one pass: c = the moment it is closest, w = how wide
            b=np.exp(-((t-c)/w)**2);x=np.clip((t-c)/(w*1.6),-1,1);f=112*k*(1+up*b-dn*np.maximum(0,x)*.8);br=hum(f,.35+1.5*b);hi=saw(ph(f*4.02))*b**2
            return (br*(.16+.95*b)+.5*soft(hi,4200)+.55*band(N,700,3600,v+3)*b**2+.3*band(N,3000,9500,v+9)*b**3)
        if q=='sab':return (swing(d*.36,d*.21)+.5*crk(4))*a(.012)*np.minimum(1,(d-t)/.09)
        if q=='sabspin':return (swing(d*.22,d*.12)+swing(d*.62,d*.13,.8,.5)+.5*crk(6))*a(.012)*np.minimum(1,(d-t)/.1)
        if q=='sabstab':
            f=112*k*(1+1.5*(t/d)**.5);return (hum(f,1.5)*np.exp(-((t-.05)/.07)**2)+.9*band(N,1200,8000,v)*np.exp(-((t-.055)/.035)**2)+.4*hum(100*k)*np.exp(-t/.16)+.5*crk(3))*a(.005)
        if q=='sabhum':return hum(92,.7)*(.8+.2*np.sin(TAU*27*t))*np.sin(np.pi*t/d)**.7
        if q=='sabhit':# the blade goes through steel: a flash of noise, a scream that falls, sizzling after it
            f=(880*k)*np.exp(-t/.09)+190*k;return 1.1*band(N,900,9500,v)*np.exp(-t/.03)+.8*soft(saw(ph(f))+saw(ph(f*1.49)),5200)*np.exp(-t/.075)+.5*hum(135*k,2)*np.exp(-t/.13)+.55*band(N,3000,11000,v+5)*np.exp(-t/.16)*(.35+.65*(rg.random(N//120+1).repeat(120)[:N]>.45))+.8*np.sin(ph(60+120*np.exp(-t/.02)))*np.exp(-t/.06)
        f=62*(1+.5*np.exp(-t/.08));return (hum(f*2,2)+.8*saw(ph(f))+.7*band(N,400,5200,v))*(.75+.25*np.sin(TAU*33*t))*a(.01)*np.minimum(1,(d-t)/.25)+1.2*np.sin(ph(45+150*np.exp(-t/.05)))*np.exp(-t/.2)+.6*crk(12)
    if q=='air':# a fist goes past: only air, no tone in it ('sword' sings up and down, and white Mylo swings three times a second: it sounded like somebody whistling)
        u=t/d;return band(N,260,1500,v)*np.sin(np.pi*u**.7)**2+.55*band(N,1300,5200,v+5)*np.exp(-((u-.42)/.16)**2)
    if q=='sword':return band(N,1800,9000,v)*np.sin(np.pi*np.minimum(1,t/d)**.6)**2+.35*saw(ph(300+1500*np.sin(np.pi*t/d)))*np.sin(np.pi*t/d)**2
    if q=='thunder':return M.avg(np.pad(band(N,40,900,v),(0,30)),31)[:N]*np.exp(-t/(.35*d))*(.7+.3*np.sin(TAU*5*t))+band(N,900,7000,v+1)*e(.05)
    raise KeyError(n)
def chip(y):# what it sounds like out of the console: no treble over 11 kHz, 12 bits, one short dark echo
    n=len(y);f=np.fft.rfftfreq(n,1/R);y=np.fft.irfft(np.fft.rfft(y)/np.sqrt(1+(f/11500)**8),n);m=np.abs(y).max() or 1;return np.round(y/m*2048)/2048
def load(s):
    if s in M.C:return M.C[s]
    f=OWN+s+'.mp3'
    if not os.path.exists(f):return LOAD(s)
    y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float);M.C[s]=y/np.abs(y).max();return M.C[s]
def make(n):return M.make(n)
LOAD=M.load;M.load=load;M.synth=lambda n,d:chip(synth(n,d))
Y=lambda n,d,g=0,at=0,sp=1:L('synth:'+n,0,d,g,at,sp)
BOOM=.82 # 522572 whistles like a falling bomb for its first .8 s: only the explosion after it (owner, Jan 1, 2027: "one whistle like sound effect keeps playing over and over", it was every giant's footstep)
M.ROWS={
 # him: cannon, legs, armour
 'pulse':([[Y('pellet1',.2),L('414885',g=-9)],[Y('pellet2',.2),L('414888',g=-9)],[Y('pellet3',.2),L('414886',g=-9)],[Y('pellet4',.2),L('414885',g=-10,sp=1.1)]],-19,.05),
 'blaster':([[Y('mid1',.42),L('505235',g=-8)],[Y('mid2',.42),L('505235',g=-9,sp=1.08)]],-15.5,.12),
 'plasma':([[Y('big1',1.05),L('519414',d=1,g=-9),L('752035',d=.8,g=-10)],[Y('big2',1.05),L('519414',d=1,g=-9,sp=1.07),L('752035',d=.8,g=-11,sp=.93)]],-12,.5),
 'charge':([[Y('load',1.0),L('701702',d=1.0,g=-13)]],-22,.05),'hold':([[Y('hold',.5)]],-25,.03),
 'jump':([[Y('jump',.13)]],-25,.03),'land':([[Y('land',.14)]],-22,.03),'dash':([[Y('dash1',.34)],[Y('dash2',.34)]],-18.5,.1),'airdash':([[Y('airdash',.34)]],-18,.1),'kick':([[Y('kick',.16)]],-19,.04),'scrape':([[Y('scrape',.13)]],-29,.03),
 'hurt':([[Y('hurt',.34),L('501104',d=.3,g=-10)]],-14,.1),'die':([[Y('die',1.5),L('515005',d=1.9,g=-3,at=.02)]],-11.5,.7),'empty':([[Y('nope',.16)]],-22,.02),
 # them: a dent, a clank, the weak spot, a small, a big and a very big end
 'metal':([[Y('hit1',.12),L('878322',g=-6)],[Y('hit2',.12),L('363151',d=.14,g=-8)]],-20,.03),'clink':([[Y('tink',.22)]],-22,.1),'heavy':([[Y('weak',.5),L('387862',g=-5)]],-13,.2),
 'boom':([[Y('boom1',.5),L('630060',g=-2)],[Y('boom2',.5),L('404760',d=.55,g=-2)],[Y('boom3',.5),L('456169',g=-2)]],-15,.2),
 'bigboom':([[Y('boom4',1.7),L('522572',BOOM,d=2.2,g=-1),L('814052',d=2.2,g=-5)],[Y('boom5',1.7),L('441497',d=2.4,g=-1),L('814052',d=2.2,g=-6,sp=.85)]],-10.5,1),
 # picked up, opened, saved
 'coin':([[Y('coin',.3)]],-21,.1),'gem':([[Y('gemy',.42)]],-20,.2),'power':([[Y('heal',.65)]],-17.5,.25),'fill':([[Y('fill',.09)]],-22,.02),'ding':([[Y('coin',.3),Y('heal',.6,-3,.16)]],-18,.25),'win':([[Y('won',1.1)]],-15,.4),
 'door':([[Y('ratchet',.85),L('835550',g=-8,at=.5)]],-15,.12),'crate':([[L('404760',d=.5,sp=1.2),Y('boom6',.3,-5)]],-19,.12),'stick':([[L('530075',d=.3,sp=1.3),Y('land',.1,-6)]],-22,.1),'teleport':([[Y('block',.26)]],-20,.1),
 'warp':([[Y('down',.75),Y('land',.14,-2,.62)]],-16,.2),'beamout':([[Y('up',.8),L('220165',d=.9,g=-9)]],-16,.2),'ready':([[Y('ready',.5)]],-21,.03),
 # their weapons and noises
 'laser':([[Y('mid3',.4),L('453063',d=.5,g=-5)]],-16,.12),'zap':([[L('136542',d=.45),Y('hit1',.12,-4)]],-19,.15),'shot':([[L('363698',d=.5),Y('kick',.14,-4)]],-17,.15),'shotgun':([[L('519005'),L('363698',d=.6,g=-4,sp=.8)]],-14.5,.2),'mg':([[L('519005',d=.14,sp=1.7),Y('kick',.1,-6)],[L('519005',d=.14,sp=1.9),Y('kick',.1,-6)]],-20,.04),
 'rocket':([[Y('dash1',.6),L('585803',d=.6,g=-6)]],-16,.25),'nade':([[Y('boing',.24,-2),Y('kick',.14)]],-20,.06),'dbl':([[Y('boing',.34)]],-20,.12),'swish':([[Y('sword1',.24)]],-20,.06),'whoosh':([[Y('sword2',.42,0,0,.8)]],-18,.15),'air':([[Y('air1',.36)],[Y('air2',.36)],[Y('air3',.38)]],-18,.15),'slash':([[Y('sword1',.26),L('580307',d=.4,g=-4)],[Y('sword2',.26),L('580307',d=.4,g=-5,sp=1.12)]],-16,.1),
 'saber':([[Y('sab1',0.34),L('580307',d=.4,g=-9,sp=0.9)],[Y('sab2',0.3),L('580307',d=.4,g=-9,sp=1.1)],[Y('sab3',0.38),L('580307',d=.4,g=-9,sp=0.8)],[Y('sab4',0.28),L('580307',d=.4,g=-9,sp=1.2)],[Y('sab5',0.4),L('580307',d=.4,g=-9,sp=0.75)],[Y('sab6',0.32),L('580307',d=.4,g=-9,sp=1)]],-15.5,.09),'saber-spin':([[Y('sabspin1',0.5)],[Y('sabspin2',0.44)],[Y('sabspin3',0.54)],[Y('sabspin4',0.42)]],-15,.1),'saber-stab':([[Y('sabstab1',.3)],[Y('sabstab2',.26)],[Y('sabstab3',.32)]],-15,.08),
 'saber-hit':([[Y('sabhit1',.34),L('363151',d=.14,g=-9)],[Y('sabhit2',.3),L('878322',g=-9)],[Y('sabhit3',.38),L('363151',d=.14,g=-9,sp=.8)],[Y('sabhit4',.3),L('878322',g=-9,sp=1.2)]],-14,.12),'saber-big':([[Y('sabhit5',.5),Y('boom4',1.1,-3),Y('sabray1',.35,-4)],[Y('sabhit3',.5),Y('boom5',1.1,-3),Y('sabray2',.35,-4)]],-11,.6),
 'saber-shot':([[Y('mid1',.4,-2),Y('sabhit1',.2,-6),L('136542',d=.3,g=-8)],[Y('mid2',.4,-2,0,.9),Y('sabhit2',.2,-6),L('136542',d=.3,g=-8,sp=1.2)],[Y('mid3',.4,-2,0,1.1),Y('sabhit4',.2,-6),L('136542',d=.3,g=-9,sp=.85)]],-14.5,.15),'saber-burn':([[L('136542',d=.35),Y('sabhit2',.3,-3)],[L('136542',d=.35,sp=1.25),Y('sabhit4',.3,-3)]],-18,.2),
 'saber-ray':([[Y('sabray3',.95),Y('big1',1.05,-4),L('519414',d=1,g=-9)]],-11,.35),'saber-hum':([[Y('sabhum1',1.9)]],-26,.4),
 'thud':([[Y('land',.2,0,0,.7),Y('boom1',.3,-3)]],-14.5,.12),'clang':([[L('315826',d=.8,sp=1.1),Y('tink',.3,-6)]],-15,.3),'crash':([[Y('boom2',.8),L('552024',d=.9),L('403298',d=1.2,g=-3)]],-12,.4),'reload':([[L('835550',d=.5,sp=1.4)]],-19,.12),
 'flame':([[Y('dash2',.7,-2,0,.6),L('859026',d=.9,g=-5)]],-17,.35),'splash':([[Y('dash1',.5,0,0,.55),L('703887',g=-4)]],-20,.2),'squish':([[L('703887',sp=.7),L('404738',g=-4,sp=.8)]],-17,.08),'horn':([[L('mws-horn-2',d=.32),L('mws-horn-2',d=.6,at=.42)]],-15,.1),
 'alarm':([[Y('alarm',1.48)]],-15,.05),'rev':([[Y('rev',.6)]],-18.5,.05),'growl':([[Y('vac',1.7)]],-15.5,.3),'buzz':([[Y('nope',.24)]],-20,.02),'hornet':([[Y('buzz',.7)]],-24,.05),'roar':([[Y('roar',1.3),L('687315',d=1.4,g=-4,sp=1.1)]],-12.5,.4),'eat':([[L('404760',d=.4,sp=.8),Y('land',.12)],[L('630060',d=.4,sp=.8),Y('land',.12)]],-20,.12),
 'thunder':([[Y('thunder1',2.2),L('522572',BOOM,d=2,g=-5,sp=.6)]],-12,1),'wind':([[L('synth:sword1',0,.9,0,0,.3)]],-24,.4),'gong':([[L('synth:slam',0,1.6,0,0,.6)]],-14,.8),
 # the last world: his own voice (a real dog), the bark that brings every sound back, a step that weighs a ton, a heart, the wind in the bag, dust that breaks on him
 'bark':([[L('719810',g=0,sp=.86)],[L('535457',g=0,sp=.8)]],-12,.05),
 'bark-big':([[L('719810',g=0,sp=.6),L('535457',g=-3,sp=.56,at=.02),Y('big1',1.05,-9,0,.6),Y('thunder1',2.2,-6,.12)]+[L('719810',g=-7-4.5*j,sp=.6,at=.42*(j+1)) for j in range(6)]],-8.5,1.2),
 'tread':([[Y('land',.4,0,0,.42),L('522572',BOOM,d=.7,g=-7,sp=.7)],[Y('land',.4,0,0,.46),L('522572',BOOM,d=.7,g=-8,sp=.64)]],-17,.3),
 'heart':([[L('877805',0,1.7)]],-17,.1),'howl':([[L('478805',.4,4.2,sp=.8)]],-20,1.2),'shatter':([[L('859026',d=.9,g=-3,sp=.8),Y('dash2',.7,-2,0,.5),Y('land',.3,-2,0,.5)],[L('859026',d=.9,g=-4,sp=.7),Y('dash1',.7,-2,0,.45),Y('land',.3,-2,0,.45)]],-13,.35),
 # the screen
 'tick':([[Y('tick',.12)]],-22,.03),'flip':([[Y('tick',.1,0,0,1.25),Y('kick',.08,-6)]],-21,.02),'select':([[Y('choose',.4)]],-18,.12),'type':([[Y('type',.05)]],-28,.01),'shot0':([[Y('pellet1',.2),L('414885',g=-9)]],-17,.05),'ui-pick':([[Y('choose',.42),Y('boom6',.4,-6)]],-15,.15),'ui-slam':([[Y('slam',1.5),L('403298',d=1.2,g=-8)]],-12,.8)}
if __name__=='__main__':
    from multiprocessing import Pool
    V=sys.argv[1:];wav=V[V.index('--wav')+1] if '--wav' in V else None;only=[v for i,v in enumerate(V) if v!='--wav' and (not i or V[i-1]!='--wav')]
    with Pool(4) as p:A=dict(p.map(make,only or list(M.ROWS),2))
    old,was=open(OUT,'rb').read() if only else b'',json.loads(re.sub(r"'([\w-]+)':",r'"\1":',re.search(r'SOUNDS=(\{.*?\});',open(TAB).read(),re.S)[1])) if only else {}
    pack=b'';T={}
    for n in M.ROWS:
        T[n]=[]
        if n not in A:
            for at,l in was[n]:T[n].append([len(pack),l]);pack+=old[at:at+l]
            continue
        o=A[n]
        for j,(r,d,lv,pk) in enumerate(o):
            T[n].append([len(pack),len(r)]);pack+=r
            if wav:os.makedirs(wav,exist_ok=True);open(f'{wav}/{n}-{j}.mp3','wb').write(r)
        print(f"{n:9} "+'  '.join(f'{d:.2f}s {lv:.1f} pk{pk:.2f}' for r,d,lv,pk in o))
    open(OUT,'wb').write(pack);lines=',\n '.join(f"'{k}':{json.dumps(v,separators=(',',':'))}" for k,v in T.items())
    open(TAB,'w').write('// Mega Mylo: where each sound sits in assets/music/mega-sfx.mp3, [byte, length] per take.\n// Made by tools/mega/sounds.py: don\'t edit by hand.\nconst SOUNDS={\n '+lines+'};\nObject.assign(exports,{SOUNDS});\n')
    print(sum(len(o) for o in T.values()),'clips',len(pack)//1024,'KB')
