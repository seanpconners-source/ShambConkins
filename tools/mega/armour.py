"""Mega Mylo's armour, piece by piece (owner, Dec 30: "make these appear on mylo and look different than he does before getting them. Still blue but with white accents like in megaman x3").
Until GPT has painted the real sheets (kit 18) this makes them out of the painted hero-p1: assets/art/mega/hero-p1-a1..a5.webp (and dog-p1-a1..a5). a1 = boots, a2 = + arms, a3 = + chest,
a4 = + helmet, a5 = + back. White plates with a gold edge (gold = the colour of LOKI's armour: the pieces were his), everything else stays blue, so the weapon colours still work.
GPT gets the same sheets as a guide: --guide DIR writes them as PNG, twice as big.
  python3 -I tools/mega/armour.py [--guide DIR]     (needs Pillow, numpy, scipy). A sheet that lies in assets/originals/mega (painted by GPT) is never written over."""
import sys,os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));ART=ROOT+'/assets/art/mega/';ORG=ROOT+'/assets/originals/mega/'
Z=3;C=64  # a cell is 64 x 64 big pixels of 3 x 3
P='idle run1 run2 run3 run4 jump shoot run1s run2s run3s run4s jumps climb1 climb2 climbs dash dashs wall walls kick fall hurt beam win scared bark'.split()
# where the parts are, in big pixels: L boots, A arms (shoulder, fist, cannon), B chest
S={'idle':('26,52 39,52','25,34 40,36 26,26','33,32 35,37'),'run1':('17,51 38,54','27,32 50,35','35,29 34,41'),'run2':('28,54','28,34 44,37','33,28 28,43'),'run3':('16,50 42,52','26,34 51,33','37,29'),
'run4':('32,53 23,53','29,34 45,37','34,29'),'jump':('30,48 42,40','23,27 50,22','34,26'),'shoot':('20,54 33,54','16,39 40,30 20,30','26,32'),'run1s':('15,52 42,54','30,33 44,31','32,41'),'run2s':('24,52 24,57','28,33 44,31','26,41'),
'run3s':('14,52 42,54','27,32 44,31','28,41'),'run4s':('26,55 35,46','29,34 45,31','28,41'),'jumps':('25,46 37,36','16,25 44,20','30,24'),'climb1':('19,44 38,50','17,14 46,20','32,29'),'climb2':('25,51 44,44','18,14 45,14','32,29'),
'climbs':('32,51 21,49','13,14 43,27','26,29'),'dash':('20,54 35,55','32,47 58,47','40,48'),'dashs':('20,55 18,51','32,47 47,51','40,50'),'wall':('32,47 46,50','28,35 40,32','31,27'),'walls':('37,50 27,47','21,33 40,26','24,26'),
'kick':('45,34 28,47','15,29 41,21','24,23'),'fall':('19,52 37,49','16,22 41,17','29,30'),'hurt':('26,54 41,51','22,36 41,29','28,30'),'beam':('25,54 39,54','25,38 39,38','32,34'),'win':('20,54 42,53','43,18 18,38','28,32'),
'scared':('22,54 34,55','32,42 41,42','25,35'),'bark':('19,54 34,53','20,36 39,39','26,29 29,37')}
# the dog on four legs (no helmet, no pack here: the game leaves these poses out from a4 on until GPT has painted them) and the storm at the end of the first stage (boots only)
DOG={'sniff1':('10,50 24,54','31,38','24,33'),'sniff2':('8,50 24,52 36,53','31,40','25,34'),'pee':('8,41 25,54 36,53 44,53','38,38','28,32'),'shake1':('15,52 28,52 42,52','33,42','28,34'),'shake2':('13,51 27,51 40,51','34,42','28,35'),'sit':('22,50 32,50 41,50','28,38','37,36')}
PULL={'run1':('31,70 55,71','47,53','55,52'),'run2':('26,70 55,70','48,56','60,56'),'slip':('20,70 51,66','40,58','40,58'),'turn':('34,73 58,73','40,53','50,48'),'leap':('32,65 48,58','40,38','55,45'),'fly1':('67,48 55,66','35,48','46,48'),'fly2':('48,30 69,39','34,42','46,46'),'fly3':('62,35 66,56','40,54','48,44')}
WHITE=np.array([(70,82,122),(128,142,180),(190,201,224),(232,238,247),(255,255,255)],float);GOLD=np.array([(104,60,12),(188,120,24),(242,184,52),(255,232,140)],float)
def ramp(R,u):
    u=np.clip(u,0,1)*(len(R)-1);i=np.minimum(u.astype(int),len(R)-2);f=(u-i)[...,None];return R[i]*(1-f)+R[i+1]*f
def lum(q):return (q[...,0]*.3+q[...,1]*.5+q[...,2]*.2)/255
def masks(q):
    r,g,b,a=[q[...,i].astype(int) for i in range(4)];on=a>60
    return on,on&(b>r+34)&(b>g+8)&(b>62),on&(r>120)&(g<90)&(b<90)&(r-g>60)
def owners(blue,seeds):
    """every blue pixel belongs to the part whose seed is nearest through blue"""
    own=np.full(blue.shape,-1);fr=[]
    ys,xs=np.where(blue)
    for i,(k,x,y) in enumerate(seeds):
        if not len(ys):continue
        d=(ys-y)**2+(xs-x)**2;j=d.argmin()
        if d[j]<50:own[ys[j],xs[j]]=i;fr.append((ys[j],xs[j]))
    while fr:
        nx=[]
        for y,x in fr:
            for dy,dx in ((0,1),(1,0),(0,-1),(-1,0)):
                v,u=y+dy,x+dx
                if 0<=v<own.shape[0] and 0<=u<own.shape[1] and blue[v,u] and own[v,u]<0:own[v,u]=own[y,x];nx.append((v,u))
        fr=nx
    return own
def plate(q,m,edge):
    """m = the pixels that become white, edge = those that become gold"""
    l=lum(q)
    if m.any():
        lo,hi=l[m].min(),l[m].max();q[m,:3]=ramp(WHITE,.18+.82*(l[m]-lo)/max(.08,hi-lo))
    if edge.any():q[edge,:3]=ramp(GOLD,.25+.75*(l[edge]-l[edge].min())/max(.08,np.ptp(l[edge])))
def boots(q,m,chest):
    ys,xs=np.where(m)
    if len(ys)<12:return
    c=np.array([xs.mean(),ys.mean()]);X=np.stack([xs,ys],1)-c;w,v=np.linalg.eigh(X.T@X);ax=v[:,1]
    if np.dot(ax,c-np.array(chest))<0:ax=-ax
    t=X@ax;t=(t-t.min())/max(1e-6,np.ptp(t));T=np.full(m.shape,-1.);T[ys,xs]=t;h=1.15/max(6,np.ptp(X@ax))
    g=h*.62;plate(q,(T>.16)&(T<.62-g),(T>=.62-g)&(T<=.62+g))
def arm(q,m):
    ys,xs=np.where(m)
    if len(ys)<8:return
    w,h=np.ptp(xs)+1,np.ptp(ys)+1;T=np.full(m.shape,-9.)
    if w>1.25*h:t=(xs-xs.min())/w;T[ys,xs]=t;e=1.05/w;plate(q,(T>.26+e)&(T<.72-e),((abs(T-.26)<=e)|(abs(T-.72)<=e)))
    else:t=(ys-ys.min())/h;T[ys,xs]=t;e=1.05/h/1.6;plate(q,(T>=0)&(T<.5-e),abs(T-.5)<=e)
def chest(q,m,red):
    near=nd.binary_dilation(red,np.ones((3,3)))&m;l=lum(q);hi=m&~near&(l>np.median(l[m]) if m.any() else m);plate(q,hi,near)
# ---- the helmet: KC's painted hood in blue, white and gold; side view and from behind
def hood():
    k=np.array(Image.open(ART+'hero-p2.webp').convert('RGBA'))[Z//2::Z,Z//2::Z];out=[]
    for i,(x0,y0,x1,y1) in ((0,(11,0,48,26)),(12,(17,5,43,30))):
        q=k[i//6*C:i//6*C+C,i%6*C:i%6*C+C].copy();r,g,b,a=[q[...,j].astype(int) for j in range(4)];o=(a>60)&(r>g+30)&(r>b+40)&(r>96);l,n=nd.label(o,np.ones((3,3)));box=np.zeros(o.shape,bool);box[y0:y1,x0:x1]=1;o&=box
        l,n=nd.label(o,np.ones((3,3)));s=nd.sum(o,l,range(1,n+1));o=l==1+int(np.argmax(s));f=nd.binary_fill_holes(nd.binary_closing(o,np.ones((3,3)),1))
        if i==0:f[14:,30:]=o[14:,30:]
        w=nd.uniform_filter(o.astype(float),5);A=np.stack([nd.uniform_filter(np.where(o,q[...,j],0).astype(float),5)/np.maximum(w,.04) for j in range(3)],-1);h=f&~o;q[h,:3]=np.clip(A[h],0,255);q[h,3]=255;o=f;out.append((q,o))
    return out
def helmet(q,on,pose,HD,dx,dy):
    back=pose.startswith('climb');src,o=HD[1 if back else 0];ys,xs=np.where(o);l=lum(src);lo,hi=l[o].min(),l[o].max();cy=ys.min();cx=(xs.min()+xs.max())/2;H=np.ptp(ys)+1
    ring=nd.binary_dilation(o,np.ones((3,3)))&~o
    for mask,kind in ((ring,'k'),(o,'c')):
        for y,x in zip(*np.where(mask)):
            Y,X=y+dy,x+dx
            if not(0<=Y<C and 0<=X<C):continue
            if kind=='k':
                if y<cy+H*.55 and src[y,x,3]>60 and src[y,x,:3].max()<70 and not on[Y,X] or y<cy:q[Y,X]=(4,4,12,255)
                continue
            v=(l[y,x]-lo)/(hi-lo);u=(y-cy)/H;c=x-cx-(0 if back else 2);crest=abs(c)<2 and u<(.8 if back else .34)
            col=ramp(GOLD,.3+.7*v) if 2<=abs(c)<3 and u<(.8 if back else .34) else ramp(WHITE,.35+.65*v) if crest else ramp(np.array([(8,20,92),(18,58,190),(48,116,238),(150,206,255)],float),v)
            q[Y,X]=(*col.astype(int),255)
    if not back:
        # the round piece over the ear, as in his portrait: white, a red lamp in it
        yy,xx=np.where(o&(np.arange(C)[:,None]>cy+H*.55)&(np.arange(C)[None]<cx));ex,ey=round(xx.mean())+dx,round(yy.mean())+dy
        for y in range(-3,4):
            for x in range(-3,4):
                d=(x+.5)**2+(y+.5)**2
                if d<9.5 and 0<=ey+y<C and 0<=ex+x<C:q[ey+y,ex+x]=(*(((4,4,12) if d>6.4 else (214,34,40) if d<1 else (232,238,247) if y<0 else (150,163,196))),255)
        gx,gy=round(cx+2)+dx+3,cy+dy+5
        for y in range(3):
            for x in range(3-(y==2)):q[gy+y,gx+x]=(214,34,40,255) if y or x else (255,150,140,255)
def headof(cells):
    """how far the head has moved against `idle`: the tan, white and black of the face are the same in every pose"""
    t=cells[0][4:26,20:45].astype(int);M=t[...,3]>60;out=[]
    for q in cells:
        best=(1e18,0,0);q=np.pad(q.astype(int),((12,34),(24,30),(0,0)))
        for dy in range(-8,34):
            for dx in range(-18,22):
                w=q[12+4+dy:12+26+dy,24+20+dx:24+45+dx];e=(np.abs(w[...,:3]-t[...,:3]).sum(-1)*M+(w[...,3]<60)*M*300).sum()
                if e<best[0]:best=(e,dx,dy)
        out.append(best[1:])
    return out
# the pack: two short fins behind the shoulders
FIN=["..kkk...","..kwwk..",".kwwgk..",".kwwgk..","kwwgbk..","kwwgbk..","kwgbbk..","kwgbbbk.",".kgbbbk.","..kbbrk.","...kkk.."]
def fins(q,on,pose,b):
    col={'k':(4,4,12),'w':(236,242,250),'g':(242,184,52),'b':(30,80,214),'r':(214,34,40)};x0,y0=b
    def put(rows,X,Y,over):
        for j,r in enumerate(rows):
            for i,ch in enumerate(r):
                if ch!='.' and 0<=Y+j<C and 0<=X+i<C and (over or not on[Y+j,X+i]):q[Y+j,X+i]=(*col[ch],255)
    if pose.startswith('climb'):put([r[:6] for r in FIN],x0-10,y0-6,True);put([r[:6][::-1] for r in FIN],x0+5,y0-6,True)
    elif pose.startswith('dash'):put([''.join(FIN[j][i] for j in range(len(FIN)))[::-1] for i in range(8)],x0-19,y0-15,False)
    else:put(FIN,x0-17,y0-9,False);put(FIN,x0-14,y0-11,False)
def sheet(a,seeds,poses,cols,head=True):
    """a = big pixels, whole sheet -> five sheets"""
    cells=[a[i//cols*C:i//cols*C+C,i%cols*C:i%cols*C+C] for i in range(len(poses))];HD=hood() if head else None;hd=headof(cells) if head else None;out=[a.copy() for _ in range(5)]
    for i,p in enumerate(poses):
        L,A,B=[[tuple(map(int,s.split(','))) for s in g.split()] for g in seeds[p]];src=cells[i];on,blue,red=masks(src);sd=[('L',*q) for q in L]+[('A',*q) for q in A]+[('B',*q) for q in B];own=owners(blue,sd)
        for lv in range(1,6):
            q=out[lv-1][i//cols*C:i//cols*C+C,i%cols*C:i%cols*C+C]
            for j,(k,x,y) in enumerate(sd):
                m=own==j
                if k=='L':boots(q,m,B[0])
                if k=='A' and lv>1:arm(q,m)
                if k=='B' and lv>2:chest(q,m,red)
            if lv>4:fins(q,on.copy(),p,B[0])
            if lv>3 and head:helmet(q,on,p,HD,*HEAD.get(p,hd[i]))
    return out
HEAD={'climb1':(2,-3),'climb2':(2,-3),'climbs':(-3,-3)}  # from behind the face can't be searched for
def load(n):return np.array(Image.open(ART+n+'.webp').convert('RGBA'))
if __name__=='__main__':
    guide=sys.argv[sys.argv.index('--guide')+1] if '--guide' in sys.argv else None
    a=load('hero-p1');S6=[] if '--dogs' in sys.argv else sheet(a[Z//2::Z,Z//2::Z],S,P,6)
    for i,o in enumerate(S6):
        n=f'hero-p1-a{i+1}';im=Image.fromarray(np.kron(o,np.ones((Z,Z,1),np.uint8))[:a.shape[0],:a.shape[1]].astype(np.uint8))
        if guide:im.resize((im.width*2,im.height*2),0).save(f'{guide}/{n}-guide.png')
        elif os.path.exists(ORG+n+'.png'):print(n,'is painted: left alone')
        else:im.save(ART+n+'.webp',lossless=True,quality=100,method=6,exact=False);print(n,os.path.getsize(ART+n+'.webp')//1024,'KB')
    for base,seeds,cell,upto in (('dog-p1',DOG,192,3),('hero-pull',PULL,256,1)):
        a=load(base);n=len(seeds);cols=a.shape[1]//cell;out=[a.copy() for _ in range(upto)]
        for i,(p,sd0) in enumerate(seeds.items()):
            Y,X=i//cols*cell,i%cols*cell;big=a[Y:Y+cell,X:X+cell];src=big[Z//2::Z,Z//2::Z].copy();on,blue,red=masks(src);L,A,B=[[tuple(map(int,q.split(','))) for q in g.split()] for g in sd0];sd=[('L',*q) for q in L]+[('A',*q) for q in A]+[('B',*q) for q in B];own=owners(blue,sd)
            for lv in range(1,upto+1):
                q=src.copy()
                for j,(k,x,y) in enumerate(sd):
                    m=own==j
                    if k=='L':boots(q,m,B[0])
                    if k=='A' and lv>1:arm(q,m)
                    if k=='B' and lv>2:chest(q,m,red)
                ch=np.kron((q!=src).any(-1),np.ones((Z,Z),bool))[:cell,:cell];up=np.kron(q,np.ones((Z,Z,1),np.uint8))[:cell,:cell];d=out[lv-1][Y:Y+ch.shape[0],X:X+ch.shape[1]];d[ch]=up[ch]
        for lv in range(1,upto+1):
            n=f'{base}-a{lv}';im=Image.fromarray(out[lv-1])
            if guide:im.resize((im.width*2,im.height*2),0).save(f'{guide}/{n}-guide.png')
            elif os.path.exists(ORG+n+'.png'):print(n,'is painted: left alone')
            else:im.save(ART+n+'.webp',lossless=True,quality=100,method=6,exact=False);print(n,os.path.getsize(ART+n+'.webp')//1024,'KB')
