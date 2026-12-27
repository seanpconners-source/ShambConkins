# SKIN MASKS for The Newlywed Game's twelve body sheets (assets/art/newly/body-XN.webp -> body-XN-mask.webp, lossless, red = skin): hands, arms, neck
# and knees get the colour of the face they wear (src/engines/gameshow/heads.js bodyFor). Same way as squabble-masks.py: the places where skin can
# be are given by hand (the eight poses are the same on all sheets), and each pixel there is asked what it is more like: this sheet's own bare
# hands and neck, or its own clothes.   python3 -I tools/gameshow/newly-masks.py [--sheet out.jpg]
# It also prints NECK = the middle and top of the painted neck in every cell, for src/data/newlySets.js.
import sys,os
import numpy as np,cv2
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from multiprocessing import Pool
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));A=os.path.join(R,'assets/art/newly');CW,CH=384,512
# (x0,x1,y0,y1) in a cell: sit, laugh, shock, kiss, argue, cardup, cheer, sulk
ARMS=[[(92,176,250,380),(216,300,250,380)],[(78,310,236,328)],[(62,152,134,290),(246,328,134,290)],[(2,178,222,356),(218,382,250,368)],[(28,148,200,304),(172,312,202,312)],[(56,150,78,238),(240,334,78,238)],[(52,146,80,238),(240,334,80,238)],[(104,284,212,306)]]
THROAT={'m1':222,'m2':187,'m3':187,'m4':248,'m5':196,'m6':185,'f1':198,'f2':184,'f3':190,'f4':199,'f5':228,'f6':184}
BARE={'m5','f1','f5'}  # short sleeves: the arm above the wrist is skin too
KNEES={'f2':(338,498)}
LEAN={'m1':246,'m2':201,'m3':244,'m4':237,'m5':195,'m6':229,'f1':238,'f2':249,'f3':254,'f4':250,'f5':199,'f6':202}  # where the neck is in the leaning pose, roughly
def cells(a): return [a[(i//4)*CH:(i//4)*CH+CH,(i%4)*CW:(i%4)*CW+CW] for i in range(8)]
def neck(al,k):  # the flat cut of the neck: the first row with a run of 18+ px in the middle
    out=[]
    for i,c in enumerate(cells(al)):
        lo,hi=(LEAN[k]-34,LEAN[k]+34) if i==3 else (158,236)
        for y in range(140,190):
            x=np.where(c[y+2,lo:hi]>128)[0]+lo
            if not len(x): continue
            r=[q for q in np.split(x,np.where(np.diff(x)>1)[0]+1) if len(q)>=18]
            if r: q=min(r,key=lambda q:abs(q.mean()-(196 if i!=3 else LEAN[k])));out.append((int(round(q.mean())),y));break
        else: out.append((196 if i!=3 else LEAN[k],170))
    return out
def feats(im):
    lab=cv2.cvtColor(im[...,:3],cv2.COLOR_RGB2LAB).astype(np.float32);b=cv2.GaussianBlur(lab,(0,0),2.);d=cv2.GaussianBlur((lab-b)**2,(0,0),3)**.5
    return np.dstack([lab*[.35,.8,.8],b*[.45,1.1,1.1],d*1.3])
def make(k):
    im=np.array(Image.open(f'{A}/body-{k}.webp').convert('RGBA'));al=im[...,3];im2=im.copy();N=neck(al,k)
    i=nd.distance_transform_edt(al<200,return_distances=False,return_indices=True);im2[...,:3]=im[...,:3][i[0],i[1]]
    F=feats(im2);H,W=al.shape;solid=al>200;may=np.zeros((H,W),bool);skin=np.zeros((H,W),bool)
    def box(m,c,x0,x1,y0,y1,v=None): m[(c//4)*CH+y0:(c//4)*CH+y1,(c%4)*CW+max(0,x0):(c%4)*CW+min(CW,x1)]|=True if v is None else v[(c//4)*CH+y0:(c//4)*CH+y1,(c%4)*CW+max(0,x0):(c%4)*CW+min(CW,x1)]
    for c in range(8):
        for q in ARMS[c]: box(may,c,*q)
        nx,ny=N[c];box(may,c,nx-36,nx+36,ny-6,THROAT[k]+(ny-170));box(skin,c,nx-9,nx+9,ny+3,ny+10,solid)
        if k in KNEES: box(may,c,96,300,*KNEES[k])
    # nothing but skin here: the open palms, the hands on the knees (their middles)
    for c,q in [(2,(82,118,164,196)),(2,(274,300,164,196)),(0,(124,146,338,356) if k[0]=='m' else (134,154,334,352)),(0,(238,262,338,356) if k[0]=='m' else (234,254,334,352)),(6,(94,112,104,124)),(6,(264,280,104,124))]: box(skin,c,*q,solid)
    if k in BARE:
        for q in ((86,112,206,244),(272,292,206,244)): box(skin,2,*q,solid)
    if k in KNEES: box(skin,0,148,176,372,440,solid);box(skin,0,214,240,372,440,solid)
    cloth=solid&~nd.binary_dilation(may,iterations=6)
    for c in range(8):cloth[(c//4)*CH+430:(c//4)*CH+512,(c%4)*CW:(c%4)*CW+CW]=False  # shoes and ankles are behind the desk
    for c in (0,2,5,6): box(cloth,c,150,166,215,300,solid);box(cloth,c,228,240,215,300,solid)
    rng=np.random.default_rng(1);pick=lambda m,n:F[m][rng.permutation(int(m.sum()))[:n]]
    a,b=pick(skin,5000),pick(cloth,14000);q=may&(al>20);Q=F[q];ds=cKDTree(a).query(Q,k=6)[0].mean(1);dc=cKDTree(b).query(Q,k=6)[0].mean(1)
    s=np.zeros((H,W),np.float32);s[q]=np.clip(.5+(dc-ds)/(dc+ds+1e-3)*2.2,0,1);s=cv2.GaussianBlur(s,(0,0),1.5);m=(s>.5)&q
    m=nd.binary_opening(m,iterations=1);lb,n=nd.label(m);sz=nd.sum(m,lb,range(1,n+1));m=np.isin(lb,[i+1 for i,v in enumerate(sz) if v>110])
    hb,n=nd.label(~m&solid);sz=nd.sum(np.ones_like(m),hb,range(1,n+1));m|=np.isin(hb,[i+1 for i,v in enumerate(sz) if v<140])
    m=nd.binary_dilation(m,iterations=1)&(al>8);o=(cv2.GaussianBlur(m.astype(np.float32),(0,0),.9)*255).clip(0,255).astype(np.uint8)
    for c,g in enumerate(cells(o)):  # the middle of the neck = the middle of its skin just under the cut
        nx,ny=N[c];v=(g[ny+3:ny+11,nx-34:nx+34]>128).sum(0);x=np.where(v>5)[0]
        if len(x)>12: N[c]=(int(round((x.min()+x.max())/2))+nx-34,ny)
    Image.fromarray(np.dstack([o,0*o,0*o])).save(f'{A}/body-{k}-mask.webp',lossless=True,quality=100,method=6);return k,N,im,o
if __name__=='__main__':
    ks=[a+str(i) for a in 'mf' for i in range(1,7)]
    with Pool(4) as p:L=p.map(make,ks)
    print('NECK={'+','.join(f"{k}:[{','.join(f'[{x},{y}]' for x,y in N)}]" for k,N,_,_ in L)+'}')
    if '--sheet' in sys.argv:
        S=Image.new('RGB',(3072,692))
        for n,(k,N,im,o) in enumerate(L):
            v=im[...,:3].astype(np.float32)*(im[...,3:]/255.)*.75+20;q=o[...,None]/255.;T=Image.fromarray((v*(1-q*.6)+np.array([0,255,60])*q*.6).clip(0,255).astype(np.uint8));
            S.paste(T.resize((512,341)),((n%6)*512,(n//6)*346))
        S.save(sys.argv[sys.argv.index('--sheet')+1],quality=90)
