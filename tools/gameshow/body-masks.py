# SKIN MASKS for the game shows' headless bodies (owner, Dec 23: "why is broomhilda body cutout so bad"): the game recolours a body's hands
# and neck to the face it wears and dyes the clothes. It used to guess "is this pixel skin?" while drawing, which speckled velvet and wool.
# This tool finds the skin once, properly, per picture, and the result is looked at (--sheet). Writes <area>/<slot>-mask.webp, lossless:
#   red = skin (0..255, soft edge), green = the hand that goes IN FRONT of the head again (a fist on the chin, hands over the mouth).
# python3 -I tools/gameshow/body-masks.py [--sheet out.jpg] [slot ...]        (needs numpy, scipy, opencv, pillow)
import sys,os,re
import numpy as np,cv2
from PIL import Image
from scipy import ndimage as nd
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));WM=os.path.join(R,'assets/millionaire')
# the lightest cloth that could be taken for skin, per slot: (min L, min warmth) of skin there (Lab, 0..255 as opencv gives them)
SKIN={'family-body-1':(150,0),'ff-body-2':(105,12),'aud-body-2':(105,12)}
for _k in ('cheer','final','happy','lean','nervous','neutral','sad','shock','think'):SKIN['con-b-sit-'+_k]=(112,8)
for _k in ('check','jump','shake','walk1','walk2','walk3','walk4','wave'):SKIN['con-b-stand-'+_k]=(112,8)
# patches that are cloth after all (a crest on a shirt, a cream top): slot -> [x0,x1,y0,y1] in every cell
DROP={'ff-body-1':(160,212,285,355),'family-body-1':(0,56,165,262)}
# hands that come in front of the head: every patch of skin that isn't the neck (a fist by the hair, a finger on the cheek). Hands that
# touch the painted neck can't be told apart that way: their outline by hand, slot -> cell -> polygon (256 px cells); 'all' = hands over the mouth
ALL='all'
JOIN={'ff-body-1':{2:[[(60,330),(40,330),(60,250),(70,190),(88,150),(103,150),(104,182),(119,190),(119,215),(108,235),(95,270),(80,330)]],6:[[(115,235),(128,212),(135,203),(146,205),(147,240),(150,330),(150,480),(60,480),(110,330)]],7:ALL},
 'ff-body-2':{2:[[(40,90),(84,90),(88,140),(101,152),(99,185),(95,200),(85,235),(80,300),(40,300)]],6:[[(60,480),(110,330),(128,262),(134,235),(143,205),(152,180),(164,168),(176,170),(172,200),(185,175),(220,150),(235,330),(235,480)]],7:ALL},
 'ff-body-3':{7:ALL},'con-b-cu-shock':[[(655,410),(700,415),(700,500),(660,620),(610,760),(480,760),(485,660),(535,575),(605,515),(640,450)]],'ff-body-4':{2:[[(30,90),(75,90),(78,145),(97,155),(97,175),(90,210),(80,260),(65,330),(30,330)]],6:[[(100,330),(115,275),(128,245),(140,232),(150,240),(165,250),(165,330),(256,330),(256,480),(60,480)]],7:ALL},
 'family-body-1':{1:[[(118,330),(140,205),(150,160),(166,158),(174,200),(178,162),(206,166),(206,215),(232,330),(200,470),(20,512),(20,420)]],2:ALL,5:[[(0,60),(92,60),(90,150),(82,186),(72,215),(70,330),(60,480),(0,480)]],
  4:[[(127,165),(144,165),(148,205),(154,240),(166,300),(180,480),(90,480),(112,300),(120,240),(126,205)]],6:[[(127,165),(144,165),(148,205),(154,240),(166,300),(180,480),(90,480),(112,300),(120,240),(126,205)]],7:[[(60,250),(98,234),(138,198),(150,180),(166,156),(200,135),(225,135),(225,200),(200,215),(186,226),(170,222),(158,216),(143,242),(128,272),(110,310),(60,330)]]},
 'family-body-2':{2:ALL,4:[[(40,90),(82,90),(88,130),(90,170),(98,200),(108,230),(108,330),(40,330)]],6:[[(118,198),(142,198),(150,250),(165,330),(180,480),(80,480),(100,330),(116,250)]]},
 'family-body-3':{2:ALL,4:[[(60,190),(85,160),(101,157),(123,170),(125,195),(114,212),(106,226),(95,266),(85,330),(40,330)]]},
 'aud-body-1':{1:[[(148,194),(162,190),(250,180),(256,400),(40,480),(60,330),(120,300),(130,240),(142,215)]],7:[[(148,194),(162,190),(250,180),(256,400),(40,480),(60,330),(120,300),(130,240),(142,215)]]},
 'aud-body-2':{1:[[(125,215),(128,190),(136,172),(146,157),(175,150),(200,165),(200,250),(230,330),(230,480),(80,480),(110,290),(125,235)]],
  7:[[(60,100),(88,100),(98,150),(108,170),(118,215),(110,260),(100,310),(50,330)],[(150,250),(153,215),(160,190),(170,160),(178,140),(190,118),(215,118),(215,330),(170,310)]]},
 'aud-body-4':{7:[[(128,215),(135,195),(152,176),(163,163),(180,155),(256,120),(256,480),(60,480),(100,330)]]},
 'con-b-cu-sad':[[(340,660),(370,600),(410,590),(440,610),(470,630),(500,600),(560,585),(600,590),(605,660),(590,860),(460,860),(370,800)]],'con-b-sit-nervous':[[(345,360),(360,335),(395,332),(415,340),(425,355),(430,385),(450,430),(450,480),(340,480)]]}
def skin(rgba,slot,sheet=False):
    a=rgba[...,3];lab=cv2.cvtColor(rgba[...,:3],cv2.COLOR_RGB2LAB).astype(np.float32);L,A,B=lab[...,0],lab[...,1]-128,lab[...,2]-128
    lo,warm=SKIN.get(slot,(70,8));r,g,b=[rgba[...,i].astype(np.float32) for i in range(3)]
    ok=(a>60)&(L>lo)&(A>4)&(B>warm*.6)&(r>g*1.08)&(g>b*.9)&(B>A*.35)
    # learn this picture's own skin from the sure pixels (big smooth patches), then ask every pixel how far it is from it
    sm=cv2.GaussianBlur(rgba[...,:3],(0,0),1.6);ls=cv2.cvtColor(sm,cv2.COLOR_RGB2LAB).astype(np.float32)
    sure=nd.binary_erosion(ok,iterations=3)
    if sure.sum()<200:return np.zeros(a.shape,np.uint8)
    if sheet:  # Wheel / Mega Money sheets: the neck in every cell says what skin is here (tan shirts and khakis are close to it)
        sure=np.zeros(a.shape,bool)
        for c in range(a.shape[1]//384):sure[232:246,c*384+180:c*384+204]=True
        sure&=a>200
    p=ls[sure][:,1:];mu=np.median(p,0);sc=np.array([5.,6.] if sheet else [9.,10.]);d=np.sqrt((((ls[...,1:]-mu)/sc)**2).sum(-1))
    m=(a>40)&(d<2.1)&(ls[...,0]>lo*.72)&(ok|(d<1.5))
    m=nd.median_filter(m.astype(np.uint8),7).astype(bool);m=nd.binary_closing(m,iterations=3)&(a>20)
    if sheet:m[405:]=False
    if slot in DROP:
        x0,x1,y0,y1=DROP[slot]
        for c in range(8):m[y0:y1,c*CW(a)+OFF(a)+x0:c*CW(a)+OFF(a)+x1]&=(c in (3,4,5) if slot[0:2]=='fa' else c in (2,4,6,7))
    lb,n=nd.label(m);sz=nd.sum(m,lb,range(1,n+1));k=(rgba.shape[0]/512)**2
    for i,s in enumerate(sz):
        if s<170*k:m[lb==i+1]=False
    hb,n=nd.label(~m&(a>200));sz=nd.sum(np.ones_like(a),hb,range(1,n+1))
    for i,s in enumerate(sz):
        if s<60*k:m[hb==i+1]=True
    return cv2.GaussianBlur(nd.binary_dilation(m,iterations=1).astype(np.float32)*255,(0,0),1.1).clip(0,255).astype(np.uint8)
def CW(a):return a.shape[1]//8  # a strip's cell (256 px of person + the same air each side, strip-cells.py)
def OFF(a):return (CW(a)-256)//2
from json import loads
NECKS=loads(re.search(r'NECKS=(\{.*\});',open(os.path.join(R,'src/data/wmNecks.js')).read()).group(1))
def front(sk,al,neck,join=None):
    # one person: skin patches that aren't the neck under (x, chin y, face width)
    f=np.zeros(sk.shape,np.uint8)
    if join is ALL:
        f[120:,40:sk.shape[1]-40]=sk[120:,40:sk.shape[1]-40];return f
    x,y,w=neck;x=int(x);cut=next((yy for yy in range(max(0,int(y-w*.9)),sk.shape[0]) if al[yy,x-3:x+4].max()>128),int(y));on=sk>90
    # hands that only just touch the neck: shrink until they let go, name the pieces, let every piece grow back
    r=max(2,round(w*.05));seed,n=nd.label(nd.binary_erosion(on,iterations=r))
    d,(iy,ix)=nd.distance_transform_edt(seed==0,return_indices=True);lb=np.where(on,seed[iy,ix],0);lone,q=nd.label(on&(d>r*3));lb[lone>0]=n+lone[lone>0]
    box=lb[cut:cut+int(w*.42),max(0,x-int(w*.14)):x+int(w*.14)];own=np.bincount(box[box>0].ravel()) if (box>0).sum()>w*w*.004 else [0];nk=int(np.argmax(own)) if max(own)>0 else -1
    for i,c in enumerate(np.bincount(lb.ravel())):  # crumbs of the neck or the ears of a collar are no hands: they would sit on the face as specks
        if i and i!=nk and c<w*w*.05:lb[lb==i]=0
    m=nd.binary_dilation((lb>0)&(lb!=nk),iterations=2)&(lb!=nk);f[m]=sk[m]
    if join:
        from PIL import ImageDraw
        P=Image.new('L',(sk.shape[1],sk.shape[0]));[ImageDraw.Draw(P).polygon(q,fill=255) for q in join];P=cv2.GaussianBlur(np.array(P),(0,0),1.2);f=np.maximum(f,(sk.astype(np.float32)*P/255).astype(np.uint8))
    return f
def make(slot,d):
    im=np.array(Image.open(os.path.join(d,slot+'.webp')).convert('RGBA'));H,W=im.shape[:2];sk=skin(im,slot,slot.startswith('body-'))
    if d.endswith('megaquiz') and slot=='body-1':  # a tan shirt the colour of skin: only the neck
        k=np.zeros_like(sk)
        for c in range(W//384):k[200:256,c*384+166:c*384+218]=sk[200:256,c*384+166:c*384+218]
        sk=k
    fr=np.zeros((H,W),np.uint8);N=NECKS.get(slot)
    if N and isinstance(N[0],list):
        C,o=CW(im),OFF(im)
        for c,(x,y,w) in enumerate(N):
            j=JOIN.get(slot,{}).get(c);j=j if j is None or j is ALL else [[(px+o,py) for px,py in q] for q in j]
            fr[:,c*C:(c+1)*C]=front(sk[:,c*C:(c+1)*C],im[:,c*C:(c+1)*C,3],(x+o,y,w),j)
    elif N:fr=front(sk,im[...,3],N,JOIN.get(slot))
    out=np.dstack([sk,fr,np.zeros_like(sk)]);Image.fromarray(out).save(os.path.join(d,slot+'-mask.webp'),lossless=True,quality=100,method=6);return im,sk,fr
def slots():
    for f in sorted(os.listdir(WM)):
        if re.match(r'(con-[ab]-(cu|sit|stand)-\w+|(ff|family|aud)-body-\d)\.webp$',f):yield f[:-5],WM
    for area in ('wof','megaquiz'):
        for n in range(1,5):yield f'body-{n}',os.path.join(R,'assets',area)
if __name__=='__main__':
    av=sys.argv[1:];sheet=av.pop(av.index('--sheet')+1) if '--sheet' in av else None;av=[a for a in av if a!='--sheet'];T=[]
    from multiprocessing import Pool
    todo=[(s,d) for s,d in slots() if not av or s in av]
    with Pool() as pool:res=pool.starmap(make,todo)
    for im,sk,fr in res:
        if sheet:
            v=im[...,:3].astype(np.float32)*.55*(im[...,3:]/255.);m=sk[...,None]/255.;v=v*(1-m*.6)+np.array([0,255,60])*m*.6;m=fr[...,None]/255.;v=v*(1-m*.7)+np.array([255,40,200])*m*.7;t=Image.fromarray(v.clip(0,255).astype(np.uint8))
            t=t.crop((0,0,t.width,int(t.height*(.62 if t.width<t.height else 1))));T.append(t)
    if sheet:
        strips=[t for t in T if t.width>1100];ones=[t for t in T if t.width<=1100];P=[t.resize((1840,round(t.height*1840/t.width))) for t in strips];Q=[t.resize((184,round(t.height*184/t.width))) for t in ones]
        rows=[Q[i:i+10] for i in range(0,len(Q),10)];H=sum(p.height for p in P)+sum(max(q.height for q in r) for r in rows);S=Image.new('RGB',(1840,H));y=0
        for r in rows:
            for i,q in enumerate(r):S.paste(q,(i*184,y))
            y+=max(q.height for q in r)
        for p in P:S.paste(p,(0,y));y+=p.height
        S.save(sheet,quality=85);print(S.size)
