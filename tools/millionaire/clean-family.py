# family-body-1 (the velvet top) came with a light halo round the whole cut-out (owner, Dec 23: "why is broomhilda body cutout so bad").
# The outer 2 px go, and the edge takes the colour of the picture just inside it. assets/originals -> assets/millionaire (lossless).
import os,numpy as np
from PIL import Image
from scipy import ndimage as nd
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
for n in ('family-body-1',):
    a=np.array(Image.open(os.path.join(R,'assets/originals/millionaire',n+'.png')).convert('RGBA'));al=a[...,3]
    solid=al>128;solid[:, :0]=True;lb,k=nd.label(solid);sz=nd.sum(solid,lb,range(1,k+1));solid=np.isin(lb,[i+1 for i,s in enumerate(sz) if s>4000])
    pad=np.pad(solid,((0,4),(0,0)),mode='edge');inner=nd.binary_erosion(pad,iterations=3)[:solid.shape[0]];core=nd.binary_erosion(pad,iterations=6)[:solid.shape[0]]
    d,(iy,ix)=nd.distance_transform_edt(~core,return_indices=True);rgb=a[...,:3][iy,ix]
    near=(~core)&(d<9);out=a.copy();w=np.clip(1-(d-0)/9,0,1)[...,None]*0+1;out[...,:3]=np.where(near[...,None],rgb,a[...,:3])
    out[...,3]=(nd.gaussian_filter(np.pad(inner.astype(float),((0,4),(0,0)),mode='edge'),.9)[:solid.shape[0]]*255).astype(np.uint8);out[out[...,3]==0]=0
    Image.fromarray(out).save(os.path.join(R,'assets/millionaire',n+'.webp'),lossless=True,quality=100,method=6);print(n,out.shape)
