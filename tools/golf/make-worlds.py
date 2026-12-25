#!/usr/bin/env python3
"""Pro Tour golf, the four far-from-home courses: skies (2048x512, horizon at y 400, wraps left-right) and ground textures (1024 seamless).
All our own: clouds, mountains, sea, stars and dust made from noise. Writes assets/golf/sky-<theme>.webp and turf-<name>.webp.
Usage: python3 tools/golf/make-worlds.py <out dir> [sky-links sky-island sky-snow sky-moon turf-snow turf-dust turf-beach]"""
import sys, numpy as np, cv2
from PIL import Image
W,H,HZ=2048,512,400
def fbm(w,h,cx,cy,seed,oc=6,fall=.52,wrapy=False):
    r=np.random.default_rng(seed); out=np.zeros((h,w),np.float32); a=1; tot=0
    for o in range(oc):
        gx,gy=cx*2**o,cy*2**o
        if gx>w//2 or gy>h//2: break
        g=r.random((gy+(0 if wrapy else 1),gx)).astype(np.float32); g=np.pad(g,((3,3),(3,3)),mode='wrap')
        kx,ky=w/gx,h/gy; b=cv2.resize(g,(int(round(g.shape[1]*kx)),int(round(g.shape[0]*ky))),interpolation=cv2.INTER_CUBIC)
        x0,y0=int(round(3*kx)),int(round(3*ky)); out+=a*b[y0:y0+h,x0:x0+w]; tot+=a; a*=fall
    out/=tot; return (out-out.min())/(out.max()-out.min())
def hx(s): return np.array([int(s[i:i+2],16) for i in (1,3,5)],np.float32)/255
def ramp(t,stops):
    t=np.clip(t,0,1); out=np.zeros(t.shape+(3,),np.float32)
    for (a,c0),(b,c1) in zip(stops,stops[1:]):
        k=np.clip((t-a)/(b-a+1e-9),0,1)[...,None]; m=(t>=a)[...,None]; out=np.where(m,hx(c0)*(1-k)+hx(c1)*k,out)
    return out
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
Y,X=np.mgrid[0:H,0:W].astype(np.float32)
def clouds(img,seed,cover,lo,hi,light,dark,sun=(-1,-1),stretch=(6,5),top=0,bot=HZ,soft=.22,haze=None):
    """soft lit clouds: density from noise, light from the density toward the sun, flattened toward the horizon"""
    v=np.clip((bot-Y)/(bot-top),0,1); persp=.35+.65*v
    n=fbm(W,H,stretch[0],stretch[1],seed,7,.56); n2=fbm(W,H,stretch[0]*4,stretch[1]*5,seed+1,5,.6)
    d=n*.8+n2*.2; dens=ss(cover,cover+soft,d)*ss(0,.10,v)*(1 if hi>=1 else ss(1,hi,v))
    sh=np.roll(np.roll(d,-14*sun[0],1),-10*sun[1],0); lit=np.clip(.55+(d-sh)*3.2,0,1)
    core=np.clip((d-cover)/(soft*2.4),0,1); lit=lit*(1-.38*core)+.1
    c=hx(dark)*(1-lit[...,None])+hx(light)*lit[...,None]
    if haze is not None: c=c*(.35+.65*persp[...,None])+hx(haze)*(1-(.35+.65*persp[...,None]))
    a=(dens*lo)[...,None]; return img*(1-a)+c*a
def ridge(seed,cells,base,amp,oc=7,fall=.55,gap=0):
    n=np.abs(fbm(W,8,cells,1,seed,1)[0]*2-1)*0; r=np.random.default_rng(seed); x=np.arange(W); out=np.zeros(W); a=1; tot=0
    for o in range(oc):
        g=r.random(cells*2**o); g=np.pad(g,(2,2),mode='wrap'); k=W/(cells*2**o); xx=x/k+2; i=xx.astype(int); f=xx-i; v=g[i]*(1-f)+g[i+1]*f; v=1-np.abs(v*2-1) if o<3 else v; out+=a*v; tot+=a; a*=fall
    out/=tot; out=(out-out.min())/(out.max()-out.min()); out=np.clip(out-gap,0,1)/(1-gap); return base-amp*out
def mountain(img,seed,cells,base,amp,rock,rockd,snow=None,snowline=.5,haze='#bcd0e4',hz=.5,sun=-1,gap=0):
    top=ridge(seed,cells,base,amp,gap=gap); m=Y>top[None,:]; dep=np.clip((Y-top[None,:])/(HZ-top[None,:]+1),0,1)
    n=fbm(W,H,26,7,seed+5,7,.6); n=1-np.abs(n*2-1); gx=np.roll(n,4*sun,1)-n+.5*(np.roll(n,-3,0)-n); sl=np.gradient(cv2.GaussianBlur(top.astype(np.float32)[None,:],(0,0),5)[0]); lit=np.clip(.5+gx*7+(-sl[None,:]*sun*-.55)*(1-dep*.7),0,1)
    c=hx(rockd)*(1-lit[...,None])+hx(rock)*lit[...,None]
    if snow:
        s=ss(snowline+.12,snowline-.16,dep+(n-.5)*.55-(lit-.5)*.12)[...,None]; sc=hx('#8fa8cc')*(1-lit[...,None])+hx(snow)*lit[...,None]; c=c*(1-s)+sc*s
    k=(hz*(.55+.45*dep))[...,None]; c=c*(1-k)+hx(haze)*k
    e=np.clip(Y-top[None,:],0,1.5)[...,None]/1.5; return img*(1-e*m[...,None])+c*(e*m[...,None])
def sea(img,seed,near,far,glit=.5,sunx=None,scol='#ffffff',y0=HZ):
    v=np.clip((Y-y0)/(H-y0),0,1); m=(Y>=y0)[...,None]; c=hx(far)*(1-v[...,None])+hx(near)*v[...,None]
    n=fbm(W,H,160,128,seed,3,.6); st=ss(.62,.8,n)*(.25+.75*v); g=st*.18*glit
    if sunx is not None: dx=np.minimum(np.abs(X-sunx),W-np.abs(X-sunx)); g=g+ss(.45,.75,n)*np.exp(-(dx/(26+150*v))**2)*glit
    c=c+g[...,None]*hx(scol); return np.where(m,c,img)
def glow(img,x,y,r,col,k):
    dx=np.minimum(np.abs(X-x),W-np.abs(X-x)); d=np.sqrt(dx**2+(Y-y)**2); a=(np.exp(-(d/r)**1.3)*k)[...,None]; return img*(1-a)+hx(col)*a+a*a*.25*hx(col)
def trees(img,seed,base,amp,col,cells=40,spiky=True):
    t=ridge(seed,cells,base,amp*.5,4); r=np.random.default_rng(seed); s=np.zeros(W)
    for i in range(520):
        x=r.integers(0,W); h=amp*(.35+.65*r.random()); w=(h*.22 if spiky else h*.6); xs=np.arange(int(-w)-1,int(w)+2)
        for q in xs: s[(x+q)%W]=max(s[(x+q)%W],h*max(0,1-abs(q)/w) if spiky else h*np.sqrt(max(0,1-(q/w)**2)))
    top=t-s; e=np.clip(Y-top[None,:],0,1)[...,None]; n=fbm(W,H,128,60,seed+3,3)[...,None]; return img*(1-e)+(hx(col)*(.75+.5*n))*e
def save(img,out,name):
    img=np.clip(img+(np.random.default_rng(1).random(img.shape)-.5)/200,0,1); Image.fromarray((img*255).astype(np.uint8)).save(f'{out}/{name}.webp',quality=92,method=6)
def sky_links(o):
    v=Y/HZ; i=ramp(v,[(0,'#54708f'),(.45,'#8ea6bb'),(.78,'#e8c9a0'),(1,'#ffe3b0')]); i=glow(i,620,372,330,'#ffd99a',.85)
    i=clouds(i,11,.5,.95,1,'#fff1dc','#5d6b80',(-1,1),(5,6),0,HZ,.26,'#f0d2ac'); i=clouds(i,31,.6,.7,1,'#ffe9c8','#76829a',(-1,1),(9,9),120,HZ+10,.2,'#ffdcae'); i=glow(i,620,376,60,'#fffbe6',.9)
    i=mountain(i,77,5,HZ+1,58,'#a09a86','#5c6470',None,0,'#d8c2a2',.5,1,.42); i=sea(i,5,'#4d6a7c','#cdb793',.8,620,'#fff0c8'); return i
def sky_island(o):
    v=Y/HZ; i=ramp(v,[(0,'#1f77c4'),(.5,'#56b0e8'),(.86,'#bfe9fa'),(1,'#eefaff')]); i=clouds(i,21,.52,.98,1,'#ffffff','#8fb2cc',(-1,-1),(6,5),20,HZ,.2,'#eaf8ff'); i=clouds(i,41,.6,.8,1,'#ffffff','#b8d4e6',(-1,-1),(12,9),200,HZ+4,.14,'#ffffff')
    i=mountain(i,52,4,HZ+1,210,'#7ab068','#1f4a3c',None,0,'#b4dcec',.42,-1,.38); i=mountain(i,53,6,HZ+1,110,'#5a9a48','#17402c',None,0,'#a8d8e4',.16,-1,.5); i=sea(i,6,'#0e86a8','#6fd0dc',.7,1500,'#ffffff'); return i
def sky_snow(o):
    v=Y/HZ; i=ramp(v,[(0,'#4a78b0'),(.55,'#9dbfdf'),(1,'#f2f6fb')]); i=clouds(i,61,.5,.85,1,'#ffffff','#9fb2c8',(-1,-1),(5,5),0,HZ,.3,'#f4f8fc')
    i=mountain(i,14,5,404,250,'#8b8d98','#3e4a60','#ffffff',.62,'#cfdef0',.42); i=mountain(i,24,8,408,150,'#777c88','#2e3a50','#ffffff',.7,'#c4d6ea',.2); i=trees(i,8,408,26,'#2d4648',30); i=np.where((Y>HZ+6)[...,None],hx('#e4edf6')*np.ones_like(i),i); return i
def sky_moon(o):
    i=ramp(Y/HZ,[(0,'#010206'),(.8,'#04060c'),(1,'#080b14')]); r=np.random.default_rng(3); band=np.exp(-((Y-150-70*np.sin(X/W*2*np.pi))/70)**2)*fbm(W,H,8,6,9,6,.6); i=i+(band**1.6)[...,None]*hx('#6a7296')*.42
    s=np.zeros((H,W,3),np.float32)
    for k in range(2600):
        x,y=r.integers(0,W),r.integers(0,HZ); b=r.random()**6; c=np.array([1,.92+.08*r.random(),.82+.18*r.random()]) if r.random()<.5 else np.array([.82,.9,1]); s[y,x]+=c*(.25+.75*b)
        if b>.55: cv2.circle(s,(int(x),int(y)),1,tuple(float(q)*b for q in c),-1,cv2.LINE_AA)
    i=i+s+cv2.GaussianBlur(s,(0,0),1.6)*.8
    # the Earth, half lit
    ex,ey,R=1430,150,92; dx,dy=(X-ex)/R,(Y-ey)/R; q=dx**2+dy**2; m=q<1; z=np.sqrt(np.clip(1-q,0,1)); lit=np.clip(dx*-.55+dy*-.45+z*.7,0,1)
    lon=np.arcsin(np.clip(dx/np.sqrt(np.clip(1-dy**2,.001,1)),-1,1)); lat=np.arcsin(np.clip(dy,-1,1)); n=fbm(512,256,6,4,12,6,.56); cl=fbm(512,256,8,8,19,6,.6); U=((lon/np.pi+.5)*300+60).astype(int)%512; V=((lat/np.pi+.5)*255).astype(int)%256
    land=ss(.52,.58,n[V,U])[...,None]; cc=ss(.5,.72,cl[V,U])[...,None]; ice=ss(1.0,1.25,np.abs(lat))[...,None]; e=hx('#123f86')*(1-land)+(hx('#4e7a3a')*.7+hx('#a08850')*.3)*land; e=e*(1-ice)+ice; e=e*(1-cc*.9)+cc*.9; e=e*(lit[...,None]*1.25+.015)+hx('#6ab4ff')*((1-z)**3*lit)[...,None]*.9
    a=np.clip((1-np.sqrt(q))*R,0,1)[...,None]; i=i*(1-a*m[...,None])+e*(a*m[...,None]); halo=np.exp(-np.clip(np.sqrt(q)-1,0,9)*9)*(~m); i=i+(halo*np.clip(.6-dx*.5-dy*.4,0,1)*.32)[...,None]*hx('#5aa8ff')
    i=mountain(i,91,5,404,86,'#c2c3c8','#1c1d22',None,0,'#000000',0); i=mountain(i,92,9,408,40,'#a8a9b0','#222328',None,0,'#000000',0); i=np.where((Y>HZ+8)[...,None],hx('#8a8b90')*np.ones_like(i),i); return i
# ---- grounds
S=1024
def tilef(c,seed,oc=6,fall=.55): return fbm(S,S,c,c,seed,oc,fall,True)
def relief(h,k): gx=np.roll(h,-1,1)-np.roll(h,1,1); gy=np.roll(h,-1,0)-np.roll(h,1,0); return np.clip(.62+(gx+gy)*k,0,1.3)
def turf_snow(o):
    h=tilef(3,1,7,.5); sp=np.random.default_rng(2).random((S,S)); w=np.sin((np.mgrid[0:S,0:S][0]/S*7+tilef(4,8,3)*1.6)*2*np.pi)*.018; l=relief(h+w,9); c=hx('#a9bdd6')*(1-np.clip(l,0,1)[...,None])+hx('#fbfdff')*np.clip(l,0,1)[...,None]; c+=(sp>.9985)[...,None]*.25; return c*(.95+.08*tilef(5,4)[...,None])
def turf_dust(o):
    r=np.random.default_rng(5); h=tilef(4,1,7,.58)*.5+tilef(40,3,3)*.10; yy,xx=np.mgrid[0:S,0:S]
    for k in range(330):
        x,y,R=r.integers(0,S),r.integers(0,S),4+r.random()**4*62; d=np.minimum(abs(xx-x),S-abs(xx-x))**2+np.minimum(abs(yy-y),S-abs(yy-y))**2
        if R<9:
            m=d<(R*2)**2; q=np.sqrt(d[m])/R; h[m]+=(-.05*np.clip(1-q*q,0,1)+.018*np.exp(-((q-1.05)/.25)**2))
        else: q=np.sqrt(d)/R; h+=(R/62)**.6*(-.13*np.clip(1-q*q,0,1)+.045*np.exp(-((q-1.05)/.2)**2))
    l=np.clip(relief(h,8),0,1.2); return hx('#5e5f64')*(1-l[...,None])+hx('#c4c3c0')*l[...,None]
def turf_beach(o):
    h=tilef(5,1,6,.5); yy=np.mgrid[0:S,0:S][0]; w=np.sin((yy/S*16+tilef(3,8,4)*2.4)*2*np.pi)*.02; l=np.clip(relief(h*.7+w+tilef(120,2,2)*.05,8),0,1.15); c=hx('#c9a56a')*(1-l[...,None])+hx('#f8e6bd')*l[...,None]; r=np.random.default_rng(4)
    for k in range(150):
        x,y=int(r.integers(20,S-20)),int(r.integers(20,S-20)); q=c[y-6:y+7,x-6:x+7].copy(); cv2.ellipse(q,(6,6),(int(r.integers(2,5)),2),float(r.random()*180),0,360,[float(v) for v in (hx('#fffaf0') if r.random()<.6 else hx('#a8794a'))],-1,cv2.LINE_AA); c[y-6:y+7,x-6:x+7]=q
    return c
FN={'sky-links':sky_links,'sky-island':sky_island,'sky-snow':sky_snow,'sky-moon':sky_moon,'turf-snow':turf_snow,'turf-dust':turf_dust,'turf-beach':turf_beach}
if __name__=='__main__':
    out=sys.argv[1]
    for n in sys.argv[2:] or FN: save(FN[n](out),out,n); print(n)
