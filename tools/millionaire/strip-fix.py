# Repairs on the waist-up strips (family-/ff-/aud-body-*, after strip-cells.py), owner Dec 24: "why are her hands so poorly cropped". GPT's sheets
# came with a hand bitten off where the head had been erased, white scraps between fingers and sleeves cut square at the edge of a cell.
#   SWAP  = a pose with a ruined hand becomes a copy of a whole one;  ERASE = what sticks out beside a raised sleeve (cell px)
#   for every cell: loose specks go, white scraps on the outline go, the hairline between two cells is closed
# python3 -I tools/millionaire/strip-fix.py      then tools/gameshow/body-masks.py. Running it twice changes nothing more.
import os,sys
import numpy as np
from PIL import Image,ImageDraw
import scipy.ndimage as nd
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));A=os.path.join(R,'assets/millionaire')
SWAP={'family-body-1':{4:6},'aud-body-1':{7:1},'aud-body-3':{7:1}}
ERASE={'family-body-2':{3:[[(0,0),(31,0),(31,68),(21,82),(14,100),(11,125),(12,150),(17,180),(28,222),(0,222)]]},
 'family-body-3':{3:[[(0,0),(31,0),(31,70),(21,82),(12,100),(5,125),(1,155),(0,190)],[(320,0),(287,0),(287,84),(289,102),(295,118),(301,138),(303,165),(320,165)]]}}
WHITE={'family-body-1':(1,5)}  # the clap and the wave
def cell(a,slot,c):
    a=a.copy()
    if c in ERASE.get(slot,{}):
        k=4;P=Image.new('L',(a.shape[1]*k,a.shape[0]*k));D=ImageDraw.Draw(P)
        for q in ERASE[slot][c]:D.polygon([(x*k,y*k) for x,y in q],fill=255)
        a[...,3]=np.minimum(a[...,3],255-np.array(P.resize((a.shape[1],a.shape[0]),Image.LANCZOS)))
    for x in (32,288):  # the hairline
        for q in (x-1,x):
            l,r=a[:,q-2],a[:,q+2];m=(a[:,q,3]<250)&(l[:,3]>250)&(r[:,3]>250);a[m,q]=((l[m].astype(int)+r[m])//2).astype(np.uint8)
    if c in WHITE.get(slot,()):
        c3=a[...,:3].astype(int);bright=(c3.min(2)>150)&(c3.max(2)-c3.min(2)<48)&(a[...,3]>0);air=nd.binary_dilation(a[...,3]<40,iterations=3)
        lb,n=nd.label(bright,np.ones((3,3)))
        for i in range(1,n+1):
            m=lb==i
            if m.sum()<420 and (m&air).any() and np.where(m)[0].mean()<400:a[nd.binary_dilation(m,iterations=2)&(c3.min(2)>105)&(c3.max(2)-c3.min(2)<75),3]=0
    lb,n=nd.label(a[...,3]>24,np.ones((3,3)));s=np.bincount(lb.ravel())
    for i in range(1,n+1):
        if s[i]<900:a[lb==i]=0
    a[a[...,3]==0]=0;return a
if __name__=='__main__':
    for f in sorted(os.listdir(A)):
        if not (f.endswith('.webp') and f[:-5] in {f'{g}-body-{n}' for g in ('family','ff','aud') for n in range(1,5)}):continue
        slot=f[:-5];im=np.array(Image.open(os.path.join(A,f)).convert('RGBA'));C=im.shape[1]//8;assert C==320,slot;out=im.copy()
        for c in range(8):
            q=SWAP.get(slot,{}).get(c,c);out[:,c*C:(c+1)*C]=cell(im[:,q*C:(q+1)*C],slot,q)
        n=int((out!=im).any(2).sum());print(slot,n,'px changed')
        if n:Image.fromarray(out).save(os.path.join(A,f),lossless=True,quality=100,method=6)
