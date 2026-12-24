# THE HOST'S WALK (owner, Dec 24: "Regis's entrance walk looks weird, like he's just rocking back and forth"): his two walking pictures
# were the SAME stride, so flipping between them only rocked him. This takes walk1 apart at the joints (near arm, far arm, jacket + head,
# a leg, a shoe), and moves the parts through a real walking cycle: heel down, roll over the foot, push off, knee through; the arms swing
# against the legs; the body rides on whichever foot is down. Writes assets/millionaire/host-walk.webp: 24 frames, 6 x 4 cells of 432 x 768,
# feet on the bottom line, and prints STRIDE (how far he gets per cycle, in cell heights: src/engines/wm/stage.js WALK) so his shoes never slide.
#   python3 -I tools/millionaire/regis-walk.py [--gif preview.gif]          (numpy, opencv, pillow)
import os,sys
import numpy as np,cv2
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));SRC=os.path.join(R,'assets/millionaire/host-stand-walk1.webp')
N,CW,CH,OX=24,720,1280,30
src=np.array(Image.open(SRC).convert('RGBA')).astype(np.float32);H,W=src.shape[:2]
def poly(p,blur=.8):
    m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.array(p,np.int32)],255);return cv2.GaussianBlur(m,(0,0),blur).astype(np.float32)/255
def layer(m):o=src.copy();o[...,3]*=m;return o
# cloth to fill what another part hid: a patch of the jacket / trouser repeated (mirrored) over the hole
def cloth(m,x0,y0,x1,y1,k=1.):
    t=src[y0:y1,x0:x1,:3];t=np.concatenate([t,t[::-1]],0);t=np.concatenate([t,t[:,::-1]],1);r=np.tile(t,(H//t.shape[0]+1,W//t.shape[1]+1,1))[:H,:W];o=np.zeros((H,W,4),np.float32);o[...,:3]=r*k;o[...,3]=m*255;return o
def over(a,b):
    A=b[...,3:]/255;B=a[...,3:]/255;al=A+B*(1-A);rgb=(b[...,:3]*A+a[...,:3]*B*(1-A))/np.maximum(al,1e-4);return np.dstack([rgb,al[...,0]*255])
# ---- the parts
ARM=[(172,268),(204,264),(238,284),(256,325),(263,390),(255,430),(232,480),(208,515),(200,545),(168,660),(152,712),(145,770),(130,845),(40,845),(30,700),(60,600),(110,440),(138,380),(145,300)]
FARM=[(470,345),(500,360),(545,440),(600,530),(640,560),(640,672),(570,655),(540,645),(446,528),(447,500),(456,440),(461,400),(466,365)]
HEM=[(0,0),(640,0),(640,600),(446,528),(441,640),(429,752),(424,755),(412,752),(396,757),(330,758),(262,757),(224,750),(190,741),(163,744),(150,744),(0,744)]
jac=poly(HEM);arm=poly(ARM);farm=poly(FARM)
torso=layer(jac*(1-arm)*(1-farm))
torso=over(cloth(poly([(186,274),(240,276),(268,330),(268,440),(240,490),(206,548),(203,500),(194,420),(184,340)],1.5),280,420,340,520,.8),torso)
near=layer(arm)
far=over(cloth(poly([(405,330),(455,325),(475,420),(462,500),(446,530),(410,470)],2),280,420,340,520,.62),layer(farm));far[...,:3]*=.9
# one leg does for both: the near one (whole), the top continued up under the jacket
LEG=[(232,752),(428,752),(445,810),(458,900),(464,1000),(470,1008),(500,1040),(540,1149),(480,1172),(422,1196),(405,1150),(360,1035),(320,940),(306,893),(281,830),(263,785),(250,755)]
leg=layer(poly(LEG));up=np.zeros_like(leg);y0=768
top=poly([(296,684),(384,684),(414,738),(430,775),(268,790),(262,745)],2);fl=np.zeros((H,W,4),np.float32);fl[660:y0]=src[y0:y0+(y0-660)][::-1];fl[...,3]*=top;leg=over(fl,leg)
SHOE=[(425,1190),(436,1172),(480,1150),(530,1145),(545,1160),(600,1168),(640,1170),(640,1215),(560,1240),(430,1250)]
shoe=layer(poly(SHOE)*(1-poly(LEG,.6)));shoe=over(cloth(poly([(440,1150),(520,1120),(534,1150),(490,1180),(434,1196)],2),440,1205,470,1225,1.),shoe)
# ---- bones: hip, knee, ankle on the picture; the picture's own angles (degrees from straight down, + = forward)
HIP=np.array([345.,735.]);KNEE=np.array([414.,960.]);ANK=np.array([478.,1168.]);SH=np.array([207.,325.]);EL=np.array([143.,505.]);FSH=np.array([432.,330.]);FEL=np.array([505.,455.])
ang=lambda a,b:np.degrees(np.arctan2(b[0]-a[0],b[1]-a[1]))
A1,A2=ang(HIP,KNEE),ang(KNEE,ANK)
def rot(p,c,d):# turn points round c so that + swings the lower end forward (screen right)
    t=np.radians(d);x,y=p[...,0]-c[0],p[...,1]-c[1];return np.stack([c[0]+x*np.cos(t)+y*np.sin(t),c[1]-x*np.sin(t)+y*np.cos(t)],-1)
sm=lambda v,a,b:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
def warp(im,F,box,st=8):
    # a mesh over the part, bent by F, every screen pixel looked up through its triangle
    x0,y0,x1,y1=box;xs=np.arange(x0,x1+st,st);ys=np.arange(y0,y1+st,st);P=np.stack(np.meshgrid(xs,ys),-1).astype(np.float32);Q=F(P.astype(np.float64));Q[...,0]+=OX
    mx=np.full((CH,CW),-9,np.float32);my=mx.copy();al=im[...,3]
    for j in range(len(ys)-1):
        for i in range(len(xs)-1):
            if al[max(0,ys[j]-1):ys[j]+st+1,max(0,xs[i]-1):xs[i]+st+1].max(initial=0)<4:continue
            for tri in (((j,i),(j,i+1),(j+1,i)),((j+1,i+1),(j+1,i),(j,i+1))):
                s=np.array([P[t] for t in tri],np.float64);d=np.array([Q[t] for t in tri]);a0,b0=np.floor(d.min(0)).astype(int);a1,b1=np.ceil(d.max(0)).astype(int)+1
                a0,b0,a1,b1=max(0,a0),max(0,b0),min(CW,a1),min(CH,b1)
                if a1<=a0 or b1<=b0:continue
                T=np.array([d[1]-d[0],d[2]-d[0]]).T;D=np.linalg.det(T)
                if abs(D)<1e-6:continue
                X,Y=np.meshgrid(np.arange(a0,a1),np.arange(b0,b1));I=np.linalg.inv(T);u=I[0,0]*(X-d[0,0])+I[0,1]*(Y-d[0,1]);v=I[1,0]*(X-d[0,0])+I[1,1]*(Y-d[0,1]);k=(u>=-1e-3)&(v>=-1e-3)&(u+v<=1.001)
                S=s[0]+u[...,None]*(s[1]-s[0])+v[...,None]*(s[2]-s[0]);mx[b0:b1,a0:a1][k]=S[...,0][k];my[b0:b1,a0:a1][k]=S[...,1][k]
    pm=im.copy();pm[...,:3]*=pm[...,3:]/255;o=cv2.remap(pm,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=(0,0,0,0)).clip(0,255);o[...,:3]=o[...,:3]*255/np.maximum(o[...,3:],1);return o.clip(0,255)
def curve(keys):# a smooth loop through (phase, value)
    k=sorted(keys);P=[k[-2][0]-1,k[-1][0]-1]+[a for a,_ in k]+[k[0][0]+1,k[1][0]+1];V=[k[-2][1],k[-1][1]]+[b for _,b in k]+[k[0][1],k[1][1]]
    def f(t):
        t%=1;i=max(j for j in range(len(P)) if P[j]<=t);i=min(max(i,1),len(P)-3);h=P[i+1]-P[i];u=(t-P[i])/h;m0=(V[i+1]-V[i-1])/(P[i+1]-P[i-1])*h;m1=(V[i+2]-V[i])/(P[i+2]-P[i])*h
        return (2*u**3-3*u*u+1)*V[i]+(u**3-2*u*u+u)*m0+(-2*u**3+3*u*u)*V[i+1]+(u**3-u*u)*m1
    return f
# a man's easy walk: heel strike at 0, foot flat .1-.42, push off to .6, swing back to 1 (thigh and foot against the floor, knee bend)
thigh=curve([(0,22),(.12,17),(.3,3),(.5,-14),(.6,-13),(.72,6),(.85,21),(.94,24)])
knee=curve([(0,3),(.12,11),(.3,4),(.48,8),(.6,33),(.71,54),(.84,30),(.95,4)])
foot=curve([(0,16),(.09,1),(.2,0),(.4,0),(.5,-14),(.61,-42),(.72,-34),(.86,4),(.95,17)])
FLAT=-6.7# the shoe in the picture has its toes up this much
def legpose(ph):
    a,b=thigh(ph)-A1,thigh(ph)-knee(ph)-A2
    def F(p):
        k=sm((p-KNEE)@((ANK-KNEE)/np.linalg.norm(ANK-KNEE)),-60,60)[...,None];return rot(p,HIP,a)*(1-k)+(rot(p,KNEE,b)+rot(KNEE,HIP,a)-KNEE)*k
    an=rot(ANK,KNEE,b)+rot(KNEE,HIP,a)-KNEE;G=lambda p:rot(p,ANK,foot(ph)+FLAT)+an-ANK
    sole=G(np.array([[437.,1244.],[470.,1243.],[500.,1236.],[530.,1233.],[570.,1226.],[610.,1210.]]));return F,G,sole
def armF(p,sh,el,a,b,s0=-30,s1=45):
    p=np.asarray(p,np.float64);s=sm((p-sh)@((el-sh)/np.linalg.norm(el-sh)),s0,s1)[...,None];q=rot(p,sh,a)*s+p*(1-s);e=rot(el,sh,a);k=sm((p-el)@((el-sh)/np.linalg.norm(el-sh)),-45,45)[...,None];return q*(1-k)+(rot(p,el,a+b)+e-el)*k
G0=1262.
def low(ph):return max(legpose(ph)[2][:,1].max(),legpose(ph+.5)[2][:,1].max())
def frame(i):
    ph=i/N;dy=G0-np.mean([low(ph+d)*w for d,w in ((-.03,.75),(0,1.5),(.03,.75))]);c=np.cos(2*np.pi*ph)# c = 1: this leg in front, its own arm behind
    mv=lambda F:(lambda p:F(p)+np.array([0,dy]));out=np.zeros((CH,CW,4),np.float32)
    parts=[(far,mv(lambda p:armF(p,FSH,FEL,-24+22*c,-9+9*c,-40,30)),(396,270,640,690))]
    for q,dk in ((ph+.5,.78),(ph,1.)):
        F,G,_=legpose(q);l,s=leg.copy(),shoe.copy();l[...,:3]*=dk;s[...,:3]*=.5+.5*dk;parts+=[(s,mv(G),(410,1100,640,1260)),(l,mv(F),(220,672,560,1210))]
    parts+=[(torso,mv(lambda p:p),(0,0,640,770)),(near,mv(lambda p:armF(p,SH,EL,17-18*c,8-8*c)),(24,250,280,860))]
    for im,F,b in parts:out=over(out,warp(im,F,b,8 if im is not torso else 40))
    return out.clip(0,255).astype(np.uint8)
if __name__=='__main__':
    from multiprocessing import Pool
    # how far the flat foot travels under him = how far he moves
    a,b=legpose(.12)[2][2,0],legpose(.4)[2][2,0];stride=(a-b)/.28/CH
    with Pool() as P:fr=[Image.fromarray(f).resize((432,768),Image.LANCZOS) for f in P.map(frame,range(N))]
    S=Image.new('RGBA',(432*6,768*4));[S.paste(f,(i%6*432,i//6*768)) for i,f in enumerate(fr)]
    S.save(os.path.join(R,'assets/millionaire/host-walk.webp'),lossless=True,quality=100,method=6);print('STRIDE',round(stride,3),'floor',round(1-G0/CH,4))
    if '--gif' in sys.argv:
        g=[];x=0
        for i in range(48):
            b=Image.new('RGB',(900,512),(40,40,110));f=fr[i%N].resize((288,512));b.paste(f,(int(i/N*stride*512)-40,0),f);g.append(b)
        g[0].save(sys.argv[sys.argv.index('--gif')+1],save_all=True,append_images=g[1:],duration=46,loop=0)
