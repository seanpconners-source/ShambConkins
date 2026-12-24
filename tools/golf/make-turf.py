#!/usr/bin/env python3
"""Pro Tour golf: seamless ground textures, drawn blade by blade / grain by grain (our own, no photos).
Colour with the blades already lit from the upper left (the shader reads brightness as height for the blends between lies).
Writes assets/golf/turf-<name>.webp (1024 square) and tuft-<name>.webp (grass clumps that stand up, 1024x256 = 4 clumps).
Usage: python3 tools/golf/make-turf.py [name ...]      Metres per tile are in src/engines/golf/ground.js."""
import sys, numpy as np, cv2
from PIL import Image
S=1024; SS=2; N=S*SS
rng=np.random.default_rng(7)

def noise(n,cells,seed,octaves=4,fall=.5):
    """tileable value noise 0..1"""
    r=np.random.default_rng(seed); out=np.zeros((n,n),np.float32); amp=1; tot=0
    for o in range(octaves):
        c=cells*2**o
        if c>n//2: break
        g=r.random((c,c)).astype(np.float32); g=np.pad(g,((2,2),(2,2)),mode='wrap')
        k=n/c; big=cv2.resize(g,(int((c+4)*k),int((c+4)*k)),interpolation=cv2.INTER_CUBIC)
        p=int(2*k); out+=amp*big[p:p+n,p:p+n]; tot+=amp; amp*=fall
    out/=tot; return (out-out.min())/(out.max()-out.min())

def wrap_pts(p,L):
    """copies of a polyline so it wraps round the tile"""
    x0,y0=p.min(0); x1,y1=p.max(0); xs=[0]; ys=[0]
    if x0<0: xs.append(N)
    if x1>N: xs.append(-N)
    if y0<0: ys.append(N)
    if y1>N: ys.append(-N)
    return [p+np.array([a,b]) for a in xs for b in ys]

def blades(img,hgt,count,length,width,lean,cols,seed,layers=6,bend=.5,clump=None,dirj=1.1):
    """grass from above at a slant: layers from dark and deep to light and high; each blade = a tapered bent strip with a lit side"""
    r=np.random.default_rng(seed)
    for lay in range(layers):
        k=lay/(layers-1); n=count//layers
        X=r.random(n)*N; Y=r.random(n)*N
        if clump is not None:
            keep=r.random(n)<(.25+.75*clump[(Y.astype(int))%N,(X.astype(int))%N]); X=X[keep]; Y=Y[keep]
        for x,y in zip(X,Y):
            a=lean+r.normal(0,dirj); l=length*(.55+.75*r.random())*(.75+.35*k); b=r.normal(0,bend)
            t=np.linspace(0,1,5); ang=a+b*t
            px=x+np.cumsum(np.concatenate([[0],np.sin(ang[1:])]))*l/4; py=y-np.cumsum(np.concatenate([[0],np.cos(ang[1:])]))*l/4*.8
            w=width*(.7+.6*r.random()); nx=np.cos(ang)*w; ny=np.sin(ang)*w; taper=(1-t**2.2)
            L=np.stack([px-nx*taper,py-ny*taper],1); R=np.stack([px+nx*taper,py+ny*taper],1); M=np.stack([px,py],1)
            c=np.array(cols[int(r.random()**1.2*len(cols))%len(cols)],np.float32)*(.42+.62*k)*(.86+.28*r.random())
            lit=np.clip(c*1.22+6,0,255); shade=c*.72
            poly=np.concatenate([L,R[::-1]]); 
            for q in wrap_pts(poly,l):
                d=q-poly
                cv2.fillPoly(img,[np.int32((q)*16)],[float(v) for v in shade],cv2.LINE_AA,4)
                half=np.concatenate([L,M[::-1]])+d[0]
                cv2.fillPoly(img,[np.int32(half*16)],[float(v) for v in lit],cv2.LINE_AA,4)
                cv2.fillPoly(hgt,[np.int32(q*16)],float(60+190*k),cv2.LINE_AA,4)

def finish(name,img,hgt,macro=.10,seed=1,contrast=1.0,sat=1.0):
    im=cv2.resize(img,(S,S),interpolation=cv2.INTER_AREA).astype(np.float32); h=cv2.resize(hgt,(S,S),interpolation=cv2.INTER_AREA).astype(np.float32)
    m=noise(S,3,seed,3)[...,None]; im*=1-macro+2*macro*m
    # flatten slow brightness drift so tiles don't show, keep the fine detail
    g=im.mean(2); low=cv2.GaussianBlur(np.tile(g,(3,3)),(0,0),S/9)[S:2*S,S:2*S]; im*=(g.mean()/np.maximum(low,1))[...,None]**.8
    mean=im.mean((0,1)); im=mean+(im-mean)*contrast
    if sat!=1: gr=im.mean(2,keepdims=True); im=gr+(im-gr)*sat
    h=(h-h.min())/(h.max()-h.min())*255
    out=np.clip(im,0,255).astype(np.uint8)
    Image.fromarray(out).save(f'assets/golf/turf-{name}.webp',quality=91,method=6); print(name,im.mean((0,1)).round())

def base(col): 
    i=np.zeros((N,N,3),np.uint8); i[:]=col; return i,np.zeros((N,N),np.uint8)+30

def fairway():
    i,h=base((44,74,26)); blades(i,h,150000,34,2.6,.15,[(96,142,50),(108,154,56),(120,164,64),(88,132,46),(132,170,74)],1,dirj=.75,bend=.35); finish('fairway',i,h,.05,2)
def green():
    i,h=base((62,104,38)); blades(i,h,230000,15,1.7,.0,[(112,164,66),(122,174,72),(130,182,80),(104,156,60)],3,dirj=.8,bend=.25); finish('green',i,h,.03,4,.85)
def rough():
    c=noise(N,14,5,3); i,h=base((26,44,14)); blades(i,h,60000,120,4.6,.1,[(66,108,34),(76,120,38),(88,132,44),(58,98,30),(104,142,56),(134,146,74)],5,dirj=.95,bend=.9,clump=c); finish('rough',i,h,.09,6)
def fescue():
    c=noise(N,9,7,3); i,h=base((38,46,18)); blades(i,h,46000,190,4.2,.2,[(96,112,46),(122,128,58),(154,146,78),(176,160,92),(80,104,40),(190,172,108)],7,dirj=.8,bend=1.0,clump=c); finish('fescue',i,h,.12,8)
def dry():
    # desert floor: fine sandy dirt, pebbles, little stones, cracks
    r=np.random.default_rng(11); f=noise(N,40,9,5,.7); m=noise(N,6,10,5); g=r.normal(0,1,(N,N)).astype(np.float32); g=cv2.GaussianBlur(np.pad(g,4,mode='wrap'),(0,0),1.1)[4:-4,4:-4]*2.4
    v=(f-.5)*46+(m-.5)*34+g*9; i=np.clip(np.array([188,150,104],np.float32)+v[...,None]*np.array([1,.94,.82]),0,255).astype(np.uint8).copy(); h=np.clip(90+v,0,255).astype(np.uint8).copy()
    for k in range(4200):
        x,y=r.random(2)*N; s=1.2+r.random()**9*15; a=r.random()*180; e=.6+r.random()*.35; c=np.array([[168,132,96],[196,164,124],[150,116,86],[206,184,152],[138,104,78]][r.integers(5)])*(.8+.35*r.random())
        for ox in (-N,0,N):
            for oy in (-N,0,N):
                X,Y=x+ox,y+oy
                if X<-60 or X>N+60 or Y<-60 or Y>N+60: continue
                P=(int(X*16),int(Y*16)); ax=(int(s*16),int(s*e*16))
                cv2.ellipse(i,(P[0]+int(s*5),P[1]+int(s*8)),ax,a,0,360,[float(q)*.42 for q in c],-1,cv2.LINE_AA,4); cv2.ellipse(i,P,ax,a,0,360,[float(q) for q in c],-1,cv2.LINE_AA,4)
                if s>4: cv2.ellipse(i,(P[0]-int(s*4),P[1]-int(s*5)),(int(s*9),int(s*e*8)),a,0,360,[min(255,float(q)*1.22) for q in c],-1,cv2.LINE_AA,4)
                cv2.ellipse(h,P,ax,a,0,360,float(min(255,140+s*5)),-1,cv2.LINE_AA,4)
    finish('desert',i,h,.06,12)
def sand():
    r=np.random.default_rng(13); yy,xx=np.mgrid[0:N,0:N].astype(np.float32); w=noise(N,5,14,3)
    ph=(yy/N*40+ (w-.5)*2.2)*2*np.pi; rip=np.sin(ph)*.6+np.sin(ph*2+.6)*.18   # rake lines
    g=r.normal(0,1,(N,N)).astype(np.float32); g2=cv2.GaussianBlur(np.pad(g,8,mode='wrap'),(0,0),1.3)[8:-8,8:-8]*3; m=noise(N,8,15,4)
    v=rip*13+g*4.5+g2*7+(m-.5)*20; i=np.clip(np.array([226,208,164],np.float32)+v[...,None]*np.array([1,.97,.88]),0,255).astype(np.uint8).copy(); h=np.clip(120+rip*50+g2*8,0,255).astype(np.uint8)
    for k in range(9000):
        x,y=(r.random(2)*N).astype(int); c=[(150,120,84),(250,240,214),(196,170,126)][r.integers(3)]; cv2.circle(i,(int(x),int(y)),int(1+r.random()*1.6),c,-1,cv2.LINE_AA)
    finish('sand',i,h,.03,16)
def dirt():
    # pine straw / leaf litter under trees
    i,h=base((58,42,26)); blades(i,h,60000,70,2.4,.0,[(120,84,46),(146,104,58),(98,68,38),(168,128,76),(82,60,36),(92,96,46)],17,dirj=3.1,bend=.5); finish('litter',i,h,.1,18)
def tufts(name,cols,seed,hk=1,seedheads=False):
    W,H=1024,256; i=np.zeros((H*2,W*2,3),np.uint8); a=np.zeros((H*2,W*2),np.uint8); i[:]=cols[0]; r=np.random.default_rng(seed)
    for c in range(4):
        cx=(c+.5)*512
        for k in range(150):
            f=k/150; x=cx+r.normal(0,70)*(1-.2*f); lean=(x-cx)/190+r.normal(0,.22); l=(230+220*r.random())*hk*(1-abs(x-cx)/420); t=np.linspace(0,1,9); ang=lean*(.25+1.1*t**1.4)
            px=x+np.cumsum(np.sin(ang))*l/9; py=508-np.cumsum(np.cos(ang))*l/9; w=(5.2-2.4*f)*(1-t**1.7)+.5; col=np.array(cols[r.integers(len(cols))])*(.5+.6*f)*(.85+.3*r.random())
            L=np.stack([px-w,py],1); R=np.stack([px+w,py],1)
            for q in range(8):
                kk=(.55+.6*t[q]); quad=np.int32(np.stack([L[q],R[q],R[q+1],L[q+1]])*16); cv2.fillPoly(i,[quad],[float(min(255,v*kk)) for v in col],cv2.LINE_AA,4); cv2.fillPoly(a,[quad],255,cv2.LINE_AA,4)
            if seedheads and r.random()<.3:
                for q in range(9): 
                    p=(int(px[-1]+r.normal(0,2.5)),int(py[-1]+q*4-14)); cv2.ellipse(i,p,(2,6),0,0,360,(206,184,122),-1,cv2.LINE_AA); cv2.ellipse(a,p,(2,6),0,0,360,255,-1,cv2.LINE_AA)
    i=cv2.resize(i,(W,H),interpolation=cv2.INTER_AREA); a=cv2.resize(a,(W,H),interpolation=cv2.INTER_AREA)
    # colour bleeds under the clear pixels so edges don't go dark
    f=i.astype(np.float32)*(a[...,None]/255); wt=(a/255).astype(np.float32); fb=cv2.GaussianBlur(f,(0,0),6); wb=cv2.GaussianBlur(wt,(0,0),6); bg=fb/np.maximum(wb,1e-3)[...,None]; k=(a>8)[...,None]; i=np.where(k,i,np.clip(bg,0,255)).astype(np.uint8)
    Image.fromarray(np.dstack([i,a]),'RGBA').save(f'assets/golf/tuft-{name}.webp',lossless=True,quality=100,exact=True); print('tuft',name)
JOBS=dict(fairway=fairway,green=green,rough=rough,fescue=fescue,desert=dry,sand=sand,litter=dirt,
 tuft_grass=lambda:tufts('grass',[(66,110,34),(82,128,42),(98,142,50),(58,96,30),(120,150,66)],21),
 tuft_fescue=lambda:tufts('fescue',[(150,142,76),(176,162,94),(120,128,58),(196,178,112),(98,116,46)],22,1.05,True),
 tuft_dry=lambda:tufts('dry',[(176,150,92),(196,172,112),(148,124,74),(124,118,64),(210,190,136)],23,.8))
for n in (sys.argv[1:] or JOBS): JOBS[n]()
