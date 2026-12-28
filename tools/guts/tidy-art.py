"""GUTS! The Aggro Crag: GPT's originals (assets/originals/guts/<slot>.png, never changed) -> assets/art/guts/<slot>.webp, lossless.
FIX = the few that need a repair (a post cut off, things that must stand on the floor, neighbours that fell in); kid-*-mask = where skin is.
Everything else pixel for pixel (cut-outs lose loose dots). python3 -I tools/guts/tidy-art.py [slot ...]"""
import sys,os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));SRC=ROOT+'/assets/originals/guts/';OUT=ROOT+'/assets/art/guts/'
def specks(A,size=60):
    A=A.copy();l,n=nd.label(A[...,3]>8)
    if n:s=nd.sum(np.ones(l.shape),l,range(1,n+1));A[np.isin(l,[i+1 for i in range(n) if s[i]<size])]=0
    A[A[...,3]<=8]=0;return A
def largest(A,part=.02):  # what fell in from the picture next to it on GPT's sheet: only pieces that are big enough stay
    l,n=nd.label(A[...,3]>8);s=nd.sum(np.ones(l.shape),l,range(1,n+1));A=A.copy();A[np.isin(l,[i+1 for i in range(n) if s[i]<part*s.max()])]=0;return A
def box(A):y,x=np.where(A[...,3]>8);return x.min(),y.min(),x.max()+1,y.max()+1
def over(D,P,x,y):
    im=Image.fromarray(D);q=Image.new('RGBA',im.size);q.paste(Image.fromarray(P),(x,y));im.alpha_composite(q);return np.array(im)
def sit(A,w=None):  # stands on the bottom edge of its slot (the game puts that edge on the floor), as wide as the slot
    H,W=A.shape[:2];x0,y0,x1,y1=box(A);P=Image.fromarray(A[y0:y1,x0:x1]);k=min((w or W-4)/(x1-x0),(H-2)/(y1-y0));P=P.resize((round((x1-x0)*k),round((y1-y0)*k)),Image.LANCZOS);D=np.zeros_like(A);return over(D,np.asarray(P),(W-P.width)//2,H-P.height)
def goal(A):  # the right post was cut off (it lay in the cannon's picture): the left one, mirrored
    A=A.copy();M=A[:,::-1];W=A.shape[1];k=np.zeros(A.shape[:2],bool);k[:,W-226:W-160]=1;k[:]&=M[...,3]>0
    post=(M[...,1].astype(int)>M[...,2].astype(int)+70)&k;post[:,W-222:W-172]|=k[:,W-222:W-172];A[:,W-172:]=0
    A[post]=M[post];return A
def wall(A):  # a climbing wall as tall as its slot: the padded panel once more on top of itself, holds and all
    x0,y0,x1,y1=box(A);H,W=A.shape[:2];D=np.zeros_like(A);D=over(D,A[y0+14:y1],0,H-(y1-y0-14))
    y=H-(y1-y0-14);cut=slice(y0+14,y1-118);h=cut.stop-cut.start;P=A[cut].copy();P[:,:62]=0;P[:,196:]=0
    while y>16:y-=h;D=over(D,P[max(0,-y):],0,max(0,y))
    T=A[y0:y0+14].copy();D[:14]=0;return over(D,T,0,0)
def bar(A):  # posts up to the top of the slot, and the beam high enough to slide under
    x0,y0,x1,y1=box(A);H,W=A.shape[:2];D=np.zeros_like(A);P=A[y0:y1].copy();by0,by1=233-y0,261-y0;beam=P[by0:by1].copy();beam[:,:58]=0;beam[:,203:]=0;a,b=by0-4,by1+4;P[a:b]=P[a-46:b-46]
    D=over(D,P,0,H-(y1-y0));y=H-(y1-y0);mid=P[24:140]
    while y>0:y-=116;D=over(D,mid[max(0,-y):],0,max(0,y))
    q=np.asarray(Image.fromarray(beam).resize((W,34),Image.LANCZOS));return over(D,q,0,H-178)
FIX={'shark':largest,'cannon':lambda A:largest(np.where((np.arange(A.shape[1])<60)[None,:,None],0,A).astype(np.uint8)),'goal':lambda A:goal(largest(A)),'hurdle':lambda A:sit(largest(A)),'wall':lambda A:wall(largest(A)),'bar':lambda A:bar(largest(A)),'basket':lambda A:sit(largest(A)),'logo':lambda A:largest(A,.004),**{'helmet-'+c:largest for c in 'brp'}}
def mask(A):  # red = bare skin (heads.js bodyFor gives it the colour of the face); clothes are yellow, blue, red, purple or black
    f=A[...,:3].astype(float);r,g,b=f[...,0],f[...,1],f[...,2];mx=f.max(2);mn=f.min(2);s=(mx-mn)/np.maximum(mx,1);h=np.where(mx>mn,60*((g-b)/np.maximum(mx-mn,1)),0)
    m=(A[...,3]>120)&(mx>62)&(r==mx)&(b==mn)&(h>5)&(h<33)&(s>.22)&(s<.70);m=nd.binary_opening(m);l,n=nd.label(m);z=nd.sum(m,l,range(1,n+1));m=np.isin(l,[i+1 for i in range(n) if z[i]>120])
    hl,n=nd.label(~m&(A[...,3]>120));z=nd.sum(np.ones_like(m),hl,range(1,n+1));m|=np.isin(hl,[i+1 for i in range(n) if z[i]<70]);m=nd.binary_dilation(m,iterations=2)&(A[...,3]>8)&~((s>.72)&(mx>90));o=(nd.gaussian_filter(m.astype(float),.8)*255).clip(0,255).astype(np.uint8);return np.dstack([o,o*0,o*0])
if __name__=='__main__':
    for n in sys.argv[1:] or sorted(f[:-4] for f in os.listdir(SRC) if f.endswith('.png')):
        im=Image.open(SRC+n+'.png');A=np.asarray(im)
        if im.mode=='RGBA':A=FIX.get(n,lambda q:q)(specks(A))
        Image.fromarray(A,im.mode).save(OUT+n+'.webp',lossless=True,quality=100,method=6,exact=im.mode!='RGBA')
        B=np.asarray(Image.open(OUT+n+'.webp').convert(im.mode));v=A[...,3]>0 if im.mode=='RGBA' else np.ones(A.shape[:2],bool);assert (B[v]==A[v]).all(),n
        if n.startswith('kid-'):Image.fromarray(mask(A)).save(OUT+n+'-mask.webp',lossless=True,quality=100,method=6)
        print(n,im.size,os.path.getsize(OUT+n+'.webp')//1024,'KB',flush=True)
