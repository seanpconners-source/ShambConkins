# THE WAIST-UP STRIPS, ONE WHOLE PERSON PER CELL (owner, Dec 24: heads and bodies on Millionaire "perfect"). GPT drew the 8 poses 256 px
# apart, but raised arms are wider than that: the game cut them off in a straight line at the cell's edge and a slice of the neighbour hung
# in on the other side. This gives every pixel to the person it hangs on (the shortest way through the painted pixels to each chest) and
# writes the strip again with 320 px cells (32 px of air each side). Runs ONCE on a 2048 px strip; a 2560 px one is left alone.
#   python3 -I tools/millionaire/strip-cells.py            then  python3 -I tools/gameshow/body-masks.py <the 11 strips>
import os,heapq
import numpy as np
from PIL import Image
from scipy import ndimage as nd
A=os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),'assets/millionaire')
M=32
# leftovers of an older drawing beside the raised fists: nothing outside the 256 px cell above this row (strip, cell) -> row
JUNK={('family-body-2',3):62,('family-body-3',3):66,('ff-body-3',4):78}
def split(a):
    """a = alpha. -> for every opaque pixel the cell it belongs to"""
    H,W=a.shape;on=a>24;own=np.full((H,W),-1,np.int8);D=np.full((H,W),1e9,np.float32);Q=[]
    for c in range(8):
        ys,xs=np.where(on[300:505,c*256+100:c*256+156])
        for y,x in zip(ys+300,xs+c*256+100):D[y,x]=0;own[y,x]=c;Q.append((0.,int(y),int(x),c))
    heapq.heapify(Q)
    while Q:
        d,y,x,c=heapq.heappop(Q)
        if d>D[y,x]:continue
        for dy,dx,w in ((0,1,1.),(0,-1,1.),(1,0,1.),(-1,0,1.)):
            v,u=y+dy,x+dx
            if 0<=v<H and 0<=u<W and on[v,u]:
                e=d+w
                if e<D[v,u]:D[v,u]=e;own[v,u]=c;heapq.heappush(Q,(e,v,u,c))
    # loose bits (a finger past a gap) go to the cell they are in if they are inside it, and away from its edges; the rest is dirt
    lb,n=nd.label(on&(own<0))
    for i,s in enumerate(nd.find_objects(lb)):
        x0,x1=s[1].start,s[1].stop-1;m=lb==i+1
        if x0//256==x1//256 and x0%256>10 and x1%256<246 and m.sum()>30:own[m]=x0//256
    return own
def slivers(o,C):
    # hairlines and crumbs along the cut (thinner than 5 px, by the edges of the old cell)
    on=o[...,3]>24;ok=nd.binary_dilation(nd.binary_opening(on,np.ones((5,5))),np.ones((5,5)));band=np.zeros(on.shape,bool);band[:,:M+16]=band[:,C-M-16:]=True;o[band&~ok]=0
def one(n):
    p=os.path.join(A,n+'.webp');im=np.array(Image.open(p).convert('RGBA'))
    if im.shape[1]!=2048:return n+' done before'
    own=split(im[...,3]);C=256+2*M;out=np.zeros((512,C*8,4),np.uint8);wide=[]
    for c in range(8):
        x0,x1=max(0,c*256-M),min(2048,(c+1)*256+M);o=im[:,x0:x1].copy();o[own[:,x0:x1]!=c]=0;J=JUNK.get((n,c))
        if J:
            L=c*256-x0;o[:J,:L]=0;o[:J,L+256:]=0
        t=c*C+(x0-(c*256-M));q=np.zeros((512,C,4),np.uint8);q[:,t-c*C:t-c*C+x1-x0]=o;slivers(q,C);out[:,c*C:(c+1)*C]=q;xs=np.where((q[...,3]>60).any(0))[0];wide.append((int(xs[0])-M,int(xs[-1])-M))
    Image.fromarray(out).save(p,lossless=True,quality=100,method=6);return f'{n} {wide}'
if __name__=='__main__':
    from multiprocessing import Pool
    with Pool() as P:
        for r in P.imap(one,[f'{g}-body-{i}' for g,k in (('ff',4),('family',3),('aud',4)) for i in range(1,k+1)]):print(r)
