# SKIN MASKS for Family Squabble's eight body sheets (assets/squabble/body-N.webp -> body-N-mask.webp, lossless, red = skin): the game gives
# hands, neck and legs the colour of the face they wear (src/engines/gameshow/heads.js bodyFor). body-masks.py's colour rule took the tan
# turtleneck, the flowered dress and the striped sweater for skin, so here the places where skin can be are given by hand (the ten poses are
# the same on all eight sheets) and every pixel there is asked what it is more like: this sheet's own bare hands, or its own clothes.
#   python3 -I tools/gameshow/squabble-masks.py [--sheet out.jpg]        (numpy, scipy, opencv, pillow; look at the sheet)
import sys,os
import numpy as np,cv2
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from multiprocessing import Pool
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));A=os.path.join(R,'assets/squabble');C=384
LOW=(436,585)  # hanging hands
HANDS=[[(80,150,*LOW),(236,325,*LOW)],[(35,152,160,274),(236,315,*LOW)],[(160,248,250,350)],[(130,218,226,324),(100,200,330,388)],[(255,352,190,296),(58,138,*LOW)],
 [(92,208,340,404),(240,315,*LOW)],[(58,138,80,198),(245,328,80,198)],[(78,150,*LOW),(236,304,*LOW)],[(38,128,262,340),(250,350,262,340)],[(155,228,254,330)]]
NECK={1:286,2:256,3:276,4:241,5:239,6:288,7:270,8:264};LEGS={2:(560,735),6:(680,735)}
PURE=[(1,(50,140,165,222)),(6,(60,136,85,140)),(6,(250,326,85,140)),(8,(40,92,262,320)),(8,(300,350,262,320))]  # nothing but skin here
MORE={2:[(c,(150,232,582,602)) for c in (0,2,4,7)],4:[(1,(84,118,232,256)),(0,(106,128,462,482)),(0,(268,292,462,482)),(5,(178,212,229,233)),(8,(176,210,229,233))],6:[(c,(150,232,692,704)) for c in (0,4,7)]}  # shadowed knees, wrists, the rim of a neck
def feats(im):
    lab=cv2.cvtColor(im[...,:3],cv2.COLOR_RGB2LAB).astype(np.float32);b=cv2.GaussianBlur(lab,(0,0),2.2);d=cv2.GaussianBlur((lab-b)**2,(0,0),3)**.5
    return np.dstack([lab*[.35,.8,.8],b*[.45,1.1,1.1],d*1.2])
def make(n):
    im=np.array(Image.open(f'{A}/body-{n}.webp').convert('RGBA'));al=im[...,3];im2=im.copy()
    # no black fringe round the figure in the blurs: the nearest solid colour goes on outwards
    i=nd.distance_transform_edt(al<200,return_distances=False,return_indices=True);im2[...,:3]=im[...,:3][i[0],i[1]]
    F=feats(im2);H,W=al.shape;may=np.zeros((H,W),bool);skin=np.zeros((H,W),bool);solid=al>200
    for c in range(10):
        for x0,x1,y0,y1 in HANDS[c]+[(146,240,222,NECK[n])]+([(0,C,*LEGS[n])] if n in LEGS else []):may[y0:y1,c*C+x0:c*C+x1]=True
        skin[231:235 if n in (4,5) else 238,c*C+182:c*C+200]|=solid[231:235 if n in (4,5) else 238,c*C+182:c*C+200] if c!=3 and n!=4 else False
    for c,(x0,x1,y0,y1) in PURE+MORE.get(n,[]):skin[y0:y1,c*C+x0:c*C+x1]|=solid[y0:y1,c*C+x0:c*C+x1]
    cloth=solid&~nd.binary_dilation(may,iterations=6)
    if n in LEGS:cloth|=solid&(np.arange(H)[:,None]>738)
    rng=np.random.default_rng(1);pick=lambda m,k:F[m][rng.permutation(int(m.sum()))[:k]]
    a,b=pick(skin,5000),pick(cloth,14000);q=may&(al>20);Q=F[q];ds=cKDTree(a).query(Q,k=6,workers=1)[0].mean(1);dc=cKDTree(b).query(Q,k=6,workers=1)[0].mean(1)
    s=np.zeros((H,W),np.float32);s[q]=np.clip(.5+(dc-ds)/(dc+ds+1e-3)*2.2,0,1);s=cv2.GaussianBlur(s,(0,0),1.5);m=(s>.5)&q
    m=nd.binary_opening(m,iterations=1);lb,k=nd.label(m);sz=nd.sum(m,lb,range(1,k+1));m=np.isin(lb,[i+1 for i,v in enumerate(sz) if v>90])
    hb,k=nd.label(~m&solid);sz=nd.sum(np.ones_like(m),hb,range(1,k+1));m|=np.isin(hb,[i+1 for i,v in enumerate(sz) if v<120])
    m=nd.binary_dilation(m,iterations=1)&(al>8);o=(cv2.GaussianBlur(m.astype(np.float32),(0,0),.9)*255).clip(0,255).astype(np.uint8)
    Image.fromarray(np.dstack([o,0*o,0*o])).save(f'{A}/body-{n}-mask.webp',lossless=True,quality=100,method=6);return im,o
if __name__=='__main__':
    with Pool(4) as p:L=p.map(make,range(1,9))
    if '--sheet' in sys.argv:
        T=[]
        for im,o in L:
            v=im[...,:3].astype(np.float32)*(im[...,3:]/255.)*.75+20;k=o[...,None]/255.;T.append(Image.fromarray((v*(1-k*.6)+np.array([0,255,60])*k*.6).clip(0,255).astype(np.uint8)).crop((0,80,3840,768)).resize((1920,344)))
        S=Image.new('RGB',(1920,344*8));[S.paste(t,(0,i*344)) for i,t in enumerate(T)];S.save(sys.argv[sys.argv.index('--sheet')+1],quality=88)
