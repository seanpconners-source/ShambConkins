# The King's daughter's pictures (assets/art/metal/princess*, portrait): cut out of the owner's character sheet, nothing repainted. bright.png = the sheet at full brightness.
# python3 -I princess-cut.py, in a folder with bright.png
import numpy as np
from PIL import Image
from scipy import ndimage as nd
im=Image.open('bright.png').convert('RGB');K=2
def cut(box,fix=()):
    a=np.asarray(im.crop(box)).astype(float)
    for (x,y,r) in fix:   # a small mark in a flat colour: take the colour of the ring round it
        X,Y=x-box[0],y-box[1];yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]];d=np.hypot(xx-X,yy-Y);ring=(d>r)&(d<r+3);c=np.median(a[ring],0);k=np.clip(r+1-d,0,1)[...,None];a=a*(1-k)+c*k
    q=Image.fromarray(a.clip(0,255).astype('uint8'));q=q.resize((q.width*K,q.height*K),Image.LANCZOS);A=np.asarray(q).astype(float)
    dist=255-A.min(2);bg=dist<26;l,n=nd.label(bg);edge=set(np.unique(np.r_[l[0],l[-1],l[:,0],l[:,-1]]))-{0}
    size=nd.sum(bg,l,range(n+1));keep=np.isin(l,[i for i in range(1,n+1) if i in edge or size[i]>1500])
    # soft edge: how much ink lies over the white, only next to the outside
    near=nd.binary_dilation(keep,iterations=4);al=np.where(keep,0,1.);lum=A.mean(2);soft=np.clip((250-lum)/150,0,1);al[near]=np.minimum(al[near],soft[near]);al[keep]=0
    rgb=A.copy();m=(al>0)&(al<1);rgb[m]=(24,18,20)  # the outline is ink all the way round
    o=np.dstack([rgb,al*255]).clip(0,255).astype('uint8');l,n=nd.label(o[...,3]>20);s=nd.sum(o[...,3]>20,l,range(1,n+1));o[l!=int(np.argmax(s))+1]=0
    return Image.fromarray(o,'RGBA')
F=cut((55,55,425,1105));S=cut((435,55,745,1105));B=cut((1060,55,1445,1105))
for n,q in (('princess',F),('princess-side',S),('princess-back',B)):q.save(n+'.png')
F.crop((120,0,600,480)).save('princess-face-sheet.png')
o=Image.new('RGB',(2300,2100),(70,60,95));o.paste(F,(0,0),F);o.paste(S,(760,0),S);o.paste(B,(1440,0),B);o.resize((1000,913)).save('look.png');print(F.size,S.size,B.size)
