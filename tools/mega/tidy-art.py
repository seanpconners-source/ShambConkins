"""Mega Mylo: GPT's painted originals (assets/originals/mega/<slot>.png, never changed) -> assets/art/mega/<slot>.webp, lossless.
Pictures go in pixel for pixel; these are repaired here:
  talk-suck  the white paper left round Lord Suckulon goes
  chaser     the same, and the painted floor and runner go too (the game draws its own)
  eater      a stray line down the edge of the cells goes
  talk-kc    was painted squashed: a third taller
  family     loose specks beside the people go
  maw-wind   its wide end was a white wall: thins out, see-through
  scene-*    the plain strip under the picture goes (the game puts the words where there is room), and a thin frame round it; eight of the first round had been
             squeezed to make room for that strip (wide dogs, flat eyes): as tall again as they were painted (owner, Dec 29: "make sure all images arent stretched")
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
def talk_kc(a):
    # she was painted squashed (her round ear piece is a flat oval): made as tall as she's meant to be, one art pixel = 4
    s=a[2::4,2::4].copy();rows=np.where((s[...,3]>40).any(1))[0];y0,y1=rows[0],rows[-1]+1;h=round((y1-y0)*1.36);o=np.zeros_like(s);bot=y1;top=bot-h
    pick=y0+np.minimum(((np.arange(h)+.5)/1.36).astype(int),y1-y0-1);dy=0
    if top<1:dy=1-top
    dy=73-(top+h);n=min(h,80-top-dy);o[top+dy:top+dy+n]=s[pick[:n]];a[:]=np.kron(o,np.ones((4,4,1),int)).astype(np.uint8)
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
END={'after-1':776,'after-2':732,'after-2b':732,'after-3':800,'after-3b':800,'after-4':728,'arcade':766,'bag-2':766,'bag-3':804,'bowl-1':808,'bowls':732,'core':788,'cygnus':800,'end-1':772,'fall-1':772,'fall-2':796,'fall-3':860,'fall-4':796,'find-1':786,'find-2':720,'gate-1':752,'gate-2':764,'gate-3':760,'gate-4':780,'gate-5':808,'grid':800,'home-1':776,'home-2':816,'last-1':776,'last-2':772,'lose-1':808,'lose-2':804,'lose-3':816,'mall':800,'mid-1':800,'mill':748,'ocp':800,'open-1':728,'open-2':724,'open-3':724,'open-4':724,'open-5':804,'pup-1':724,'pup-2':732,'saloon':812,'ship':808,'truckstop':844}
FLAT={'ocp':1.25,'mall':1.25,'mid-1':1.25,'grid':1.25,'cygnus':1.25,'open-2':1.35,'open-3':1.35,'open-4':1.35}
def scene(im,n):
    a=np.array(im.convert('RGB'));e=END.get(n,900);k=FLAT.get(n,1);b=a[e+14:890:4,16:-16:4].astype(float).mean(-1)
    if e<880 and (len(b)<4 or np.abs(np.diff(b[:,:b.shape[1]//8*8].reshape(len(b),-1,8).mean(2),axis=1)).mean()>7.5):e=900;k=1  # repainted: no strip any more, nothing squeezed
    a=a[8:min(e,892),8:-8]
    if k!=1:
        q=a[2::4];h=round(len(q)*4*k);a=q[np.minimum((np.arange(h)/(4*k)).astype(int),len(q)-1)]
    return Image.fromarray(a,'RGB')
FIX={'maw-wind':maw_wind,'suck':suck,'talk-kc':talk_kc,'family':family,'eater':eater,'hero-p1':hero,'hero-p2':hero,'talk-suck':talk_suck,'chaser':chaser}
for n in sys.argv[1:] or [os.path.basename(f)[:-4] for f in glob.glob(SRC+'*.png') if 'squashed' not in f]:
    im=Image.open(SRC+n+'.png')
    if im.mode!='RGB':im=im.convert('RGBA')
    if n.startswith('scene-'):im=scene(im,n[6:])
    elif n in FIX:
        a=np.array(im);FIX[n](a);im=Image.fromarray(a,'RGBA')
    elif im.mode=='RGBA' and im.getextrema()[3][0]==255:im=im.convert('RGB')
    im.save(OUT+n+'.webp',lossless=True,quality=100,method=4)
