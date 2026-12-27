"""Louder Than Hell: GPT's painted originals (assets/originals/metal/<slot>.png, never changed) -> assets/art/metal/<slot>.webp, lossless.
Most pictures go in pixel for pixel. A few need a small repair first, listed in FIX:
  untear  a tower whose rows were pulled sideways one by one: neighbouring rows are matched and the jumps become soft bends
  retile  a wall texture with a hard seam: the bad columns go, the ends are joined along the cut that shows least
  crop    a beam that didn't fill its picture (what you see must be what hits you)
  slice3  a button or board with empty ends: the ends move out, the middle is made longer (mirrored copies, not stretched)
  gate    an arch whose opening was cut square: the painted icicles, chains and lamps come back
  mist    the flat upper end of something that hangs from the sky fades away
  rim     a dark line left at a picture's edge: the pixels next to it, mirrored, take its place
  specks  loose dots of a few pixels, and slivers at the picture's edge, left over from cutting out
python3 -I tools/metal/tidy-art.py [slot ...] (needs Pillow, numpy, scipy)"""
import sys,os
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from scipy.ndimage import gaussian_filter1d as g1
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));SRC=ROOT+'/assets/originals/metal/';OUT=ROOT+'/assets/art/metal/'
WORLDS=['skull','chrome','swamp','ice','forge','void'];XA,XB=51.,461.
def pre(A):a=A[...,3:]/255.;return np.concatenate([A[...,:3]*a,A[...,3:]],2)
def post(P):al=P[...,3:];return Image.fromarray(np.clip(np.concatenate([np.where(al>0,P[...,:3]*255/np.maximum(al,1e-3),0),al],2)+.5,0,255).astype(np.uint8),'RGBA')
def untear(im,top,sig=60):
    A=np.asarray(im).astype(np.float32);H,W=A.shape[:2];P=pre(A);S=g1(P*[1,1,1,.6],1.2,axis=1);xs=np.arange(54,459,3.);u=(xs-XA)/(XB-XA)
    def samp(row,X):X=np.clip(X,0,W-1.001);i=X.astype(int);f=(X-i)[...,None];return row[i]*(1-f)+row[i+1]*f
    def cost(y,DL,DR):return np.abs(samp(S[y:y+2].mean(0),xs+DL[...,None]*(1-u)+DR[...,None]*u)-samp(S[max(0,y-2):y].mean(0),xs)).mean((-1,-2))
    def best(y,l,r,w):a,b=np.meshgrid(l,r,indexing='ij');c=cost(y,a,b)+w*(np.abs(a)+np.abs(b));i=np.unravel_index(c.argmin(),c.shape);return a[i],b[i],c[i]
    base=np.array([0,0]+[cost(y,np.zeros(1),np.zeros(1))[0] for y in range(2,H-1)]+[0]);med=np.median(base[base>0]);D=np.zeros((H,2));G=np.arange(-3,3.01,.5);C=np.arange(-68,69,4.)
    for y in range(max(2,top),H-1):
        l,r,c=best(y,G,G,.12);D[y]=l,r
        if base[y]>med*2.2 and base[y]==base[max(0,y-3):y+4].max():
            l,r,_=best(y,C,C,.05)
            for st in (1.,.5):q=np.arange(-4,4.1)*st;l,r,c2=best(y,l+q,r+q,.05)
            if c2<c*.8 and max(abs(l),abs(r))>3:D[y]=l,r
    Q=np.cumsum(D,0);Q=Q-np.stack([g1(Q[:,i],sig,mode='nearest') for i in (0,1)],1);x=np.arange(W);u=(x-XA)/(XB-XA);O=np.zeros_like(P)
    for y in range(H):X=x+Q[y,0]*(1-u)+Q[y,1]*u;ok=(X>=0)&(X<=W-1);O[y]=np.where(ok[:,None],samp(P[y],X),0)
    return post(O)
def thin(im,n=4):  # rows of a stray line only a few pixels high
    A=np.asarray(im).copy();m=A[...,3]>8;k=nd.binary_opening(m,np.ones((n+1,1)));keep=nd.binary_dilation(k,np.ones((3,3)));A[~keep]=0;return Image.fromarray(A,'RGBA')
def retile(im,first,ov):  # `first` = the first good column after the bad strip (the strip ends the row); joins the ends over `ov` columns
    a,b=first;A=np.asarray(im.convert('RGB')).astype(np.float32);R=np.roll(A,-a,1)[:,:(b-a)%A.shape[1] or A.shape[1]];H,W=R.shape[:2];L,E=R[:,:ov],R[:,W-ov:];d=np.abs(nd.gaussian_filter(L,(1,1,0))-nd.gaussian_filter(E,(1,1,0))).sum(2)**1.3
    bestc=None
    for s in range(8,ov-8,4):  # the cut starts and ends in the same column: top and bottom still meet
        c=np.full(ov,1e9);c[s]=d[0,s];back=np.zeros((H,ov),int)
        for y in range(1,H):q=np.stack([np.r_[1e9,c[:-1]],c,np.r_[c[1:],1e9]]);k=q.argmin(0);back[y]=k-1;c=q.min(0)+d[y]
        if bestc is None or c[s]<bestc[0]:bestc=(c[s],s,back)
    _,x,back=bestc;cut=np.zeros(H,int)
    for y in range(H-1,-1,-1):cut[y]=x;x+=back[y,x]
    m=np.clip((np.arange(ov)-cut[:,None])/4+.5,0,1)[...,None];O=np.concatenate([E*(1-m)+L*m,R[:,ov:W-ov]],1).clip(0,255).astype(np.uint8);w=O.shape[1];pad=16
    big=Image.fromarray(np.concatenate([O[:,-pad:],O,O[:,:pad]],1));return big.resize((A.shape[1],H),Image.LANCZOS,box=(pad,0,pad+w,H))
def slice3(im,x0,x1,cap):  # x0..x1 = the painted part; `cap` columns at each end keep their shape
    A=np.asarray(im);W=A.shape[1];m=A[:,x0+cap:x1-cap];n=W-2*cap;t=np.concatenate([m,m[:,::-1]],1);mid=np.concatenate([t]*(n//t.shape[1]+1),1)[:,:n]
    k=n/m.shape[1]
    if k<1.6:mid=np.asarray(Image.fromarray(m,'RGBA').resize((n,A.shape[0]),Image.LANCZOS))  # a little longer: simply stretch
    else:  # an odd number of copies, so that both ends fit on
        c=max(1,int(round(k)));c+=1-c%2;mid=np.asarray(Image.fromarray(np.concatenate([m if i%2==0 else m[:,::-1] for i in range(c)],1),'RGBA').resize((n,A.shape[0]),Image.LANCZOS))
    return Image.fromarray(np.concatenate([A[:,x0:x0+cap],mid,A[:,x1-cap:x1]],1),'RGBA')
def specks(im,size=60,edge=0):
    A=np.asarray(im).copy();l,n=nd.label(A[...,3]>8)
    if n:
        s=nd.sum(np.ones(l.shape),l,range(1,n+1));bad=[i+1 for i in range(n) if s[i]<size]
        if edge:
            for i,o in enumerate(nd.find_objects(l)):
                if (o[1].stop<=edge or o[1].start>=A.shape[1]-edge) and s[i]<s.max()*.1:bad.append(i+1)
        A[np.isin(l,bad)]=0
    A[A[...,3]<=8]=0;return Image.fromarray(A,'RGBA')
def horns(im):  # the board's horns were cut off flat at the picture's top: give them their points back
    W=im.width;m=Image.new('L',(W*4,240),0);d=ImageDraw.Draw(m)
    bz=lambda a,b,c:[tuple(4*((1-t)**2*a[i]+2*t*(1-t)*b[i]+t*t*c[i]) for i in (0,1)) for t in np.linspace(0,1,40)]
    for f in (1,-1):q=[(x if f>0 else W*4-1-x,y) for x,y in bz((121,60),(122,24),(150,9))+bz((150,9),(186,42),(250,60))];d.polygon(q,fill=255)
    d.rectangle([260*4,0,(W-260)*4,240],fill=255);k=np.asarray(m.resize((W,60),Image.LANCZOS))/255.;A=np.asarray(im).astype(np.float32).copy();e=np.clip(nd.gaussian_filter((k<.5).astype(float),1.6)*2.2,0,1)
    A[:60,:,:3]*=(1-e)[...,None];A[:60,:,3]*=k;return Image.fromarray(A.clip(0,255).astype(np.uint8),'RGBA')
def facade(im):  # Chrome City's towers: one column of windows was smeared; its good neighbour, mirrored, takes the place
    A=np.asarray(im).copy();A[:,205:309]=np.asarray(Image.fromarray(A[:,121:205][:,::-1]).resize((104,A.shape[0]),Image.LANCZOS));return Image.fromarray(A)
def gate(im):  # the opening was cut out as a plain rectangle, but the painted icicles, chains and lamps in it are still in the file, only see-through
    A=np.asarray(im).copy();h=(A[...,3]==0)&(A[...,:3].max(2)>0);box=np.zeros_like(h);box[344:,268:1012]=True;h&=box;m=(A[...,3]>127)|h;a=nd.gaussian_filter(m.astype(float),.7)*255;n=nd.binary_dilation(h,iterations=2)&box
    A[...,3]=np.where(n&m,np.maximum(a,A[...,3]),A[...,3]).clip(0,255).astype(np.uint8);return specks(Image.fromarray(A,'RGBA'),edge=24)
def mist(im,h=300):  # hanging things come out of the haze: on a tall screen their upper end is in view
    A=np.asarray(im).copy();y=np.clip(np.arange(h)/h,0,1);A[:h,:,3]=(A[:h,:,3]*(y*y*(3-2*y))[:,None]).astype(np.uint8);return Image.fromarray(A,'RGBA')
def rim(l=0,r=0,t=0,b=0):
    def f(im):
        A=np.asarray(im).copy()
        for n,g in ((l,lambda A:A),(r,lambda A:A[:,::-1]),(t,lambda A:A.transpose(1,0,2)),(b,lambda A:A[::-1].transpose(1,0,2))):
            if n:V=g(A);V[:,:n]=V[:,n:2*n][:,::-1].copy()
        return Image.fromarray(A)
    return f
crop=lambda a,b:lambda im:im.crop((a,0,b,im.height))
FIX={'pillar-skull':lambda i:specks(untear(i,505)),'pillar-swamp':lambda i:specks(thin(untear(i,420)),200),'pillar-ice':lambda i:specks(untear(i,424)),
 'side-ice':lambda i:retile(i,(0,967),150),'side-forge':lambda i:retile(i,(34,985),110),'side-chrome':facade,
 'lane':crop(140,477),'beam-light':crop(40,462),'beam-tongue':crop(60,434),'beam-note':crop(58,410),'beam-chain':crop(54,421),'beam-amp':crop(62,386),
 'btn-gold':lambda i:slice3(specks(i),154,871,232),'btn-dark':lambda i:slice3(specks(i),152,873,232),'panel':lambda i:slice3(horns(specks(i)),124,1076,300)}
for k in WORLDS:
    for p in ('name-','boss-name-','teeth-','pillar-'):FIX.setdefault(p+k,specks)
    FIX['arch-'+k]=gate;FIX['teeth-'+k]=lambda i:mist(specks(i))
for n in ('gate','beam-stick','beam-hammer','hud-boss','warn','pads'):FIX.setdefault(n,specks)
# round 2 (Dec 27)
for k in ('belt','bomber','rivals','core','cab'):
    for p in ('name-','boss-name-'):FIX[p+k]=lambda i:specks(i,600)
    FIX['cover-'+k]=rim(3,3,3,3)
for n in ('sign-1','sign-2','sign-3','sign-4','sign-5','sign-6','cloud-1','cloud-2','cloud-3','foe-coil','rider-p1-front','rider-p2-front'):FIX[n]=lambda i:specks(i,600)
for n in ('pads2','smoke','boss-cab','boss-bomber','boss-core')+tuple('helm-'+h for h in 'horn wing mohawk aviator skull bucket wizard astro'.split()):FIX[n]=lambda i:specks(i,20)
FIX.update({'page-pre-belt-3':rim(r=2),'page-pre-bomber-2':rim(r=3),'page-pre-skull-1':rim(l=2),'page-pre-swamp-1':rim(6,2,0,2),'page-prologue-2':rim(r=11),'page-prologue-3':rim(r=4)})
for n,q in {'page-post-bomber-2':dict(r=2),'page-post-chrome-1':dict(l=2),'page-post-rivals-1':dict(l=2),'page-post-void-1':dict(r=2),'page-post-core-1':dict(l=2),'page-end-throne-2':dict(r=2),'page-end-good-2':dict(r=2,b=2),'page-end-bitter-3':dict(l=2,b=2)}.items():FIX[n]=rim(**q)
for n in ('crowd','drop-lava','drop-acid','drop-ice','drop-sand','drop-slime'):FIX[n]=lambda i:specks(i,60)
if __name__=='__main__':
    todo=sys.argv[1:] or sorted(f[:-4] for f in os.listdir(SRC) if f.endswith('.png'))
    for n in todo:
        im=Image.open(SRC+n+'.png');q=FIX.get(n);o=q(im) if q else im;o.save(OUT+n+'.webp',lossless=True,quality=100,method=6,exact=not q)
        back=np.asarray(Image.open(OUT+n+'.webp').convert(o.mode));assert (back[...,:3]==np.asarray(o)[...,:3])[np.asarray(o)[...,-1]>0 if o.mode=='RGBA' else slice(None)].all(),n
        print(n,im.size,'->',o.size,'repaired' if q else 'as painted',os.path.getsize(OUT+n+'.webp')//1024,'KB',flush=True)
