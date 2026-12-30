"""Mega Mylo: GPT's painted originals (assets/originals/mega/<slot>.png, never changed) -> assets/art/mega/<slot>.webp, lossless.
Pictures go in pixel for pixel; these are repaired here:
  talk-suck  the white paper left round Lord Suckulon goes
  chaser     the same, and the painted floor and runner go too (the game draws its own)
  eater      a stray line down the edge of the cells goes
  family     loose specks beside the people go
  maw-wind   its wide end was a white wall: thins out, see-through
  liquid     GPT had blurred the tiles' edges to make them meet: a light line round every tile. They meet by themselves now, and the filling is no longer lighter at its top
  fence      empty above and below: the two frames fill their cells
  giant-blower  its breath ended in a straight cut at the cell's edge: only the glow in its mouth stays, the game blows painted fire out of it
  scene-*    the plain strip under the picture goes (the game puts the words where there is room), and a thin frame round it; eight of the first round had been
             squeezed to make room for that strip (wide dogs, flat eyes): as tall again as they were painted (owner, Dec 29: "make sure all images arent stretched")
  fur        Mylo and KC came out brown in some pictures; both are near black (owner's photos, Dec 30): FUR / BOX = where the dark brown is turned to that, tan, white and
             armour stay. NOTIP = KC's tail had a white tip: hers is black to the end (Mylo's ends pale, Loki's is white)
  boss-*     dust, smoke, headlights and a muzzle flash that ended in a straight cut at the cell's edge (EDGE): dust ends in round puffs, light in rays. The bosses stay
  charge     the full charge (second row) was cut flat along its top: its lower half, which is whole, stands on its head there; the pale blocks round every spark go
  ground-punch  the 200 px left free for Mylo cut the light on the floor off straight on both sides: the same floor, mirrored, closes it under his feet. Its first
             picture (two crumbs) is the burst of white-ring, painted for the same light
  hero-p1/2  some poses stood up to 16 px over the ground line: every pose that stands is set down on it
python3 -I tools/mega/tidy-art.py [slot ...] (needs Pillow, numpy, scipy)"""
import sys,os,glob
import numpy as np
from PIL import Image
from scipy import ndimage as nd
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));SRC=ROOT+'/assets/originals/mega/';OUT=ROOT+'/assets/art/mega/'
def paper(a,z,lo=150,sat=26,pocket=6):
    s=a[z//2::z,z//2::z].astype(int);rgb,al=s[...,:3],s[...,3]>0;pale=al&(rgb.min(-1)>lo)&(rgb.max(-1)-rgb.min(-1)<sat)
    l,n=nd.label(pale|~al);keep=set(np.unique(l[~al]))-{0};size=nd.sum(np.ones(l.shape),l,range(n+1))
    for i in range(1,n+1):
        if i not in keep and size[i]>pocket*40:keep.add(i)
    go=np.isin(l,list(keep))&pale;s[go]=0;a[:]=np.kron(s,np.ones((z,z,1),int)).astype(np.uint8)[:a.shape[0],:a.shape[1]]
def biggest(a,least=.02):
    l,n=nd.label(a[...,3]>0,np.ones((3,3)));s=nd.sum(np.ones(l.shape),l,range(1,n+1));a[np.isin(l,1+np.where(s<s.max()*least)[0])]=0
def talk_suck(a):
    paper(a,4)
    for c in range(4):biggest(a[:,c*320:c*320+320],.006)
def chaser(a):
    paper(a,4,165,30)
    for c in range(3):
        q=a[:,c*640:c*640+640];q[644:]=0;x0=[424,420,452][c];q[424:,x0:]=0;biggest(q,.01)
def hero(a):
    c=192;stand=[0,1,2,3,4,6,7,8,9,10,15,16,20,21,22,23,24,25]
    for i in stand:
        q=a[i//6*c:i//6*c+c,i%6*c:i%6*c+c];y=np.where((q[...,3]>40).sum(1)>4)[0]
        if len(y):
            d=182-y[-1];o=q.copy();q[:]=0
            if d>=0:q[d:]=o[:c-d]
            else:q[:c+d]=o[-d:]
def eater(a):
    for c in range(3):
        q=a[:,c*640:c*640+640];q[:,632:]=0
        if c:q[210:,:8]=0
        q[636:,:60]=0;biggest(q,.0012)
def family(a):
    for c in range(4):biggest(a[:,c*320:c*320+320],.05)
def suck(a):
    # the wind (cell 6) and the light (cell 9) in front of his mouth ended in a straight cut at the cell's edge (owner, Dec 29): they thin out to nothing now
    z=a.shape[1]//2048
    for c,r,y0,w in ((1,1,137,112),(0,2,140,150)):
        X=c*512*z;Y=(r*448+y0)*z;f=np.clip((np.arange(w*z)//(4*z)*4*z)/(w*z),0,1)**1.4;q=a[Y:(r*448+420)*z,X:X+w*z,3].astype(float)
        keep=np.zeros_like(q,bool)
        if r==2:keep[:16*z,50*z:]=1
        if r==1:keep[:16*z,38*z:]=1
        a[Y:(r*448+420)*z,X:X+w*z,3]=np.where(keep,q,q*f).astype(np.uint8)
def maw_wind(a):
    # the wide end was a solid white wall with a straight edge that hid the dogs (and lines of the guide were left between the cells): it thins out to nothing, all of it see-through
    for c in range(4):
        q=a[c//2*512:c//2*512+512,c%2*1024:c%2*1024+1024];q[:6]=0;q[-6:]=0;q[:,:4]=0;q[:,-4:]=0
        f=np.clip((np.arange(1024)//4*4-24)/560,0,1)**1.25*.66;q[...,3]=(q[...,3]*f).astype(np.uint8)
# where the plain strip begins (rows of the original, 900 high), and how much too flat a picture is
def meet(q,ax,pat=8):
    # q = blocks (h,w,4) whose edges don't meet along `ax`: turned by half, and the seam in the middle covered with a ragged patch from the middle of the tile itself
    q=np.moveaxis(q,ax,0);n=q.shape[0];r=np.roll(q,n//2,0);m=np.random.default_rng(7).random(q.shape[1]);m=(np.convolve(np.r_[m,m,m],np.ones(3)/3,'same')[q.shape[1]:2*q.shape[1]]-.5)*7
    for j in range(q.shape[1]):
        a=n//2-pat+int(round(m[j]));b=n//2+pat+int(round(m[(j*7+3)%q.shape[1]]));r[a:b,j]=q[a:b,j]
    return np.moveaxis(r,0,ax)
def liquid(a):
    s=a[2::4,2::4].astype(float)
    for y in range(0,128,32):
        top=s[y:y+32,:64]
        for c in (0,32):  # the light bar at the side of the first wave, and its neighbours
            t=top[:,c:c+32];t[:,31]=t[:,29];t[:,30]=t[:,28]if c else t[:,29];t[:,0]=t[:,1]
        want=top[14:27,:,:3].mean()
        for c in (0,32):  # the wave's foot is as light as what lies under it
            t=top[:,c:c+32,:3];L=np.convolve(np.pad(t.mean((1,2)),2,'edge'),np.ones(5)/5,'valid');t*=(1+(want/np.maximum(L,1)-1)*np.clip((np.arange(32)-15)/9,0,1))[:,None,None]
        f=s[y:y+32,64:96];f[:2]=f[4:2:-1];f[30:]=f[27:25:-1];f[:,31]=f[:,30]
        L=f[...,:3].mean((1,2));L=np.convolve(np.pad(L,4,'edge'),np.ones(9)/9,'valid');f[...,:3]*=(want/L)[:,None,None];f[:]=meet(meet(f,0),1)
    a[:]=np.kron(s.clip(0,255),np.ones((4,4,1))).astype(np.uint8)
def fence(a):
    for c in (0,96):
        q=a[:,c:c+96];y=np.where((q[...,3]>40).any(1))[0];o=q[y[0]:y[-1]+1].copy();q[:]=o[(np.arange(512)//4*len(o)//512*4+2).clip(0,len(o)-1)]
def blower(a):
    q=a[640:1280,:896][2::4,2::4];r=np.random.default_rng(3).random(q.shape[:2]);c=q[...,:3].astype(int)
    fire=np.zeros(q.shape[:2],bool)
    for k in ((214,126,58),(240,217,172),(244,243,221),(206,182,156),(247,247,244),(184,156,139)):fire|=np.abs(c-k).sum(-1)<14
    X=np.arange(q.shape[1])[None];Y=np.arange(q.shape[0])[:,None];go=fire&(Y>54)&(Y<112)&(X<54)&(r>=np.clip((X-37)/15,0,1));go|=(Y>57)&(Y<112)&(X<36);q=q.copy();q[go]=0
    a[640:1280,:896]=np.kron(q,np.ones((4,4,1),int)).astype(np.uint8)
END={'after-1':776,'after-2':732,'after-2b':732,'after-3':800,'after-3b':800,'after-4':728,'arcade':766,'bag-2':766,'bag-3':804,'bowl-1':808,'bowls':732,'core':788,'cygnus':800,'end-1':772,'fall-1':772,'fall-2':796,'fall-3':860,'fall-4':796,'find-1':786,'find-2':720,'gate-1':752,'gate-2':764,'gate-3':760,'gate-4':780,'gate-5':808,'grid':800,'home-1':776,'home-2':816,'last-1':776,'last-2':772,'lose-1':808,'lose-2':804,'lose-3':816,'mall':800,'mid-1':800,'mill':748,'ocp':800,'open-1':728,'open-2':724,'open-3':724,'open-4':724,'open-5':804,'pup-1':724,'saloon':812,'ship':808,'truckstop':844}
FLAT={'ocp':2,'mall':2,'mid-1':2,'grid':2,'cygnus':2,'open-2':1.35,'open-3':1.35,'open-4':1.35}  # the five at 2 were painted as squares (owner, Dec 30: "is the campfire picture stretched?"): the wheel and
# the lamps in the mall are round at 2, all the other pictures' moons, eyes and wheels are round as they are
def double(q):
    # every row twice; a slanted edge gets a step in between, so the pixels don't turn into tall bricks
    c=q.astype(int);H,W=c.shape[:2];o=np.zeros((H*2,W,3),int);up=np.vstack([c[:1],c[:-1]]);dn=np.vstack([c[1:],c[-1:]]);D=lambda a,b:np.abs(a-b).sum(-1);T=40
    L=np.pad(c,((0,0),(1,0),(0,0)),'edge')[:,:-1];R=np.pad(c,((0,0),(0,1),(0,0)),'edge')[:,1:]
    for k,n,m in ((0,up,dn),(1,dn,up)):
        go=(D(c,n)>=T)&(((D(L,n)<T)&(D(L,m)>=T)&(D(n,R)>=T))|((D(R,n)<T)&(D(R,m)>=T)&(D(n,L)>=T)));e=c.copy();e[go]=n[go];o[k::2]=e
    return o.astype(np.uint8).repeat(4,0).repeat(4,1)
def nogreen(a):
    # what the green paper left at KC's edges (kit 13): nothing about her is green
    c=a[...,:3].astype(int);go=(c[...,1]>c[...,0]+12)&(c[...,1]>c[...,2]+12);a[...,1][go]=np.maximum(c[...,0],c[...,2])[go]
def snap(im):
    # GPT's scenes stand on a grid of 4 px in 96 colours; one that came soft (hundreds of thousands of colours) is put on the same grid.
    # Colours are picked from the colours there are, not from how much of each: or a small bright spot loses its own
    im=im.convert('RGB')
    if len(im.getcolors(1<<24) or [])<5000:return im
    q=im.resize((im.width//4,im.height//4),Image.BOX);u=np.unique(np.array(q).reshape(-1,3)//6*6+3,axis=0).astype(np.uint8);pal=Image.fromarray(u[None],'RGB').quantize(192,method=Image.MEDIANCUT,kmeans=4)
    return q.quantize(palette=pal,dither=Image.NONE).convert('RGB').resize(im.size,Image.NEAREST)
def scene(im,n):
    im=snap(im)
    if im.height>900:return im.convert('RGB')  # repaint.py's ocp + cygnus: already whole and unpressed
    a=np.array(im.convert('RGB'));e=END.get(n,900);k=FLAT.get(n,1);b=a[e+14:890:4,16:-16:4].astype(float).mean(-1)
    if e<880 and (len(b)<4 or np.abs(np.diff(b[:,:b.shape[1]//8*8].reshape(len(b),-1,8).mean(2),axis=1)).mean()>7.5):e=900;k=1  # repainted: no strip any more, nothing squeezed
    a=a[8:min(e,892),8:-8]
    if k==2:a=double(a[2::4,2::4])
    elif k!=1:
        q=a[2::4];h=round(len(q)*4*k);a=q[np.minimum((np.arange(h)/(4*k)).astype(int),len(q)-1)]
    return Image.fromarray(a,'RGB')
def black(a,top=112,red=40,k=.85):
    c=a[...,:3].astype(float);r,g,b=c[...,0],c[...,1],c[...,2];m=c.max(-1);go=(m<=top)&(m>6)&(r>=g-2)&(r>b-8)&(r-g<=np.minimum(red,m*.56+3))
    L=c@np.array([.4,.4,.2]);n=np.stack([L*.90,L*.86,L*.95],-1);c[go]=c[go]*(1-k)+n[go]*k;a[...,:3]=c.clip(0,255).astype(np.uint8)
FUR=('hero-pull',)  # hero-p2, dog-p2, talk-kc, core and ship-after were painted anew by GPT (kit 13, Dec 30): nothing to recolour
W=dict(top=140,red=60)
BOX={'arcade':((690,400,215,150,W),),'lose-1':((370,500,150,230),(520,546,140,184)),'lose-2':((110,470,210,150),),'fall-1':((520,520,330,250),),'fall-2':((240,510,300,230,W),),'gate-1':((30,360,320,260),(30,620,160,130)),
 'ocp-after':((390,250,240,160),),'truckstop-after':((810,150,360,230),(450,270,350,480)),'saloon-after':((850,330,140,90),)}
NOTIP={'grid-after':(1105,640,40,48),'cygnus-after':(268,612,44,46)}
EYE={'loki-3':(1296,514,44,30)}  # KC's eye was blue: hers are dark brown
def fur(a,n):
    if n in EYE:
        x,y,w,h=EYE[n];q=a[y:y+h,x:x+w,:3].astype(float);go=q[...,2]>q[...,0]+45;L=q.mean(-1);q[go]=np.stack([L*.95,L*.5,L*.36],-1)[go];a[y:y+h,x:x+w,:3]=q.astype(np.uint8)
    for b in BOX.get(n,()):
        x,y,w,h=b[:4];q=a[y:y+h,x:x+w].copy();black(q,**(b[4] if len(b)>4 else {}));a[y:y+h,x:x+w]=q
    if n in NOTIP:
        x,y,w,h=NOTIP[n];q=a[y:y+h,x:x+w,:3].astype(float);L=q.mean(-1);pale=(L>95)&(q.max(-1)-q.min(-1)<75);q[pale]=np.stack([L*.24,L*.22,L*.27],-1)[pale];a[y:y+h,x:x+w,:3]=q.astype(np.uint8)
def charge(a):
    # (owner, Dec 30: "weird white all over electric effect when charged. Bad cropping?") GPT's paper was only half rubbed out: grey and dirty green blocks hung on every spark
    a[320:480]=a[480:640][::-1];z=a[2::4,2::4].astype(int);r,g,b=z[...,0],z[...,1],z[...,2];mx,mn=z[...,:3].max(-1),z[...,:3].min(-1);on=z[...,3]>40
    blue=np.arange(z.shape[0])[:,None]<80
    core=mn>232;gold=(r>200)&(r-b>70)&(g>90);mint=(g>150)&(g-r>45)&(b>90);cool=blue&(b>150)&((b-r>40)|core)
    keep=on&(gold|mint|core|cool);l,n=nd.label(keep,np.ones((3,3)))
    # white that hangs on nothing coloured was paper too
    col=on&(gold|mint|cool&~core);near=nd.binary_dilation(col,np.ones((3,3)));keep&=~core|nd.binary_propagation(core&near,mask=core)
    z[~keep]=0;a[:]=np.kron(z,np.ones((4,4,1),int)).astype(np.uint8)
def ground_punch(a):
    for f,y in ((1,400),(2,368),(3,376)):
        q=a[f*480+y:f*480+480];q[:,540:640]=q[:,440:540][:,::-1];q[:,640:740]=q[:,440:540] if f==1 else q[:,740:840][:,::-1]
    q=a[480:960];e=q[392:404,740:744];e[e[...,3]>0]=(0,24,112,255);q[386:392,740:748]=0  # the stone cut in two gets an end
    r=np.array(Image.open(SRC+'white-ring.png').convert('RGBA'))[:256,:1024];q=a[:480];q[:]=0;q[440-236:440+20,128:1152]=r
EDGE={'boss-truckstop':[(512,384,7,'Rdust Llight')],'boss-mill':[(320,320,3,'Lflash'),(320,320,7,'Lsmoke Rsmoke')],'boss-core':[(512,384,7,'Lsmoke Rsmoke')],'boss-mall':[(320,320,7,'Lsmoke Rsmoke')],'boss-ship':[(320,320,7,'Lsmoke Rsmoke')]}
def edge(a,n):
  for w,h,i,what in EDGE[n]:
    c=a.shape[1]//w;q=a[i//c*h:i//c*h+h,i%c*w:i%c*w+w]
    for e in what.split():
        z=q[2::4,2::4].copy();z=z if e[0]=='L' else z[:,::-1];on=z[...,3]>40;x0=np.where(on.any(0))[0][0];ys=np.where(on[:,x0:x0+3].any(1))[0];y0,y1=ys[0],ys[-1];m=(y0+y1)/2;t=(y1-y0)/2+.6
        for y in range(y0,y1+1):
            u=min(1,abs(y-m)/t);r=1-(1-u*u)**.5
            if e[1:]=='dust':
                k=(y-y0)%11;k0=(y-y0)//11;d=round(3+[2,0,4,1,3][k0%5]+11*r**1.5+5.5*(1-(1-((k-5)/5.6)**2)**.5))
            elif e[1:]=='smoke':
                k=(y-y0)%9;d=round([0,2,1,0,2][(y-y0)//9%5]+4*r**2+4*(1-(1-((k-4)/4.7)**2)**.5))
            else:d=round((5 if e[1:]=='light' else 4)*r**.8)
            X=x0+d;z[y,:X,3]=0
            if e[1:]=='flash':
                for g,col in ((0,(228,84,20)),(1,(255,168,48))):
                    if z[y,X+g,3]>0 and (g==0 or u<.8):z[y,X+g,:3]=col
        if e[1:]=='dust':z[y1+1:,:x0+13,3]=0
        if e[1:]=='smoke':z[y1+1:,:x0+4,3]=0
        z=z if e[0]=='L' else z[:,::-1];q[:]=np.kron(z,np.ones((4,4,1),np.uint8))
FIX={'charge':charge,'ground-punch':ground_punch,'giant-blower':blower,'liquid':liquid,'fence':fence,'maw-wind':maw_wind,'suck':suck,'family':family,'eater':eater,'hero-p1':hero,'hero-p2':hero,'talk-suck':talk_suck,'chaser':chaser}
for n in sys.argv[1:] or [os.path.basename(f)[:-4] for f in glob.glob(SRC+'*.png') if 'squashed' not in f]:
    im=Image.open(SRC+n+'.png')
    if im.mode!='RGB':im=im.convert('RGBA')
    if n.startswith('scene-'):
        im=scene(im,n[6:]);k=n[6:]
        if k in BOX or k in NOTIP or k in EYE:a=np.array(im);fur(a,k);im=Image.fromarray(a,'RGB')
    elif n in FIX:
        a=np.array(im);FIX[n](a);im=Image.fromarray(a,'RGBA')
    elif im.mode=='RGBA' and im.getextrema()[3][0]==255:im=im.convert('RGB')
    if n in ('hero-p2','talk-kc','dog-p2'):a=np.array(im);nogreen(a);im=Image.fromarray(a,im.mode)
    if n in EDGE:a=np.array(im);edge(a,n);im=Image.fromarray(a,im.mode)
    if n in FUR:a=np.array(im);black(a);im=Image.fromarray(a,im.mode)
    im.save(OUT+n+'.webp',lossless=True,quality=100,method=4)
