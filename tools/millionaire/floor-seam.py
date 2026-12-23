#!/usr/bin/env python3
"""GPT's tall hot-seat floor (not the -hi one) has a faint straight line where the picture was extended downwards. This lifts it out: the brightness step
across the line (per column, smoothed) is taken off the floor below it, fading out further down. Reads assets/originals, writes assets.
  python3 -I tools/millionaire/floor-seam.py"""
from PIL import Image
import numpy as np
from scipy.ndimage import gaussian_filter1d
for n in ('set-hotseat-tall',):
    a=np.asarray(Image.open(f'assets/originals/millionaire/{n}.png').convert('RGB')).astype(np.float32);h=len(a);lo,hi=int(h*.5),int(h*.95)
    step=lambda x:np.abs(np.diff(x[lo:hi],axis=0)).mean((1,2));y=lo+int(step(a).argmax())+1
    d=gaussian_filter1d(a[y-10:y].mean(0)-a[y:y+10].mean(0),9,axis=0);out=a.copy();H=min(420,h-y)
    fade=((1+np.cos(np.linspace(0,np.pi,H)))/2)[:,None,None];out[y:y+H]+=d[None]*fade
    b=out[y-4:y+4].copy();out[y-3:y+3]=(b[1:7]+b[0:6]+b[2:8])/3
    print(n,'line at row',y,'step',round(float(step(a).max()),2),'->',round(float(step(out)[y-1-lo-3:y-1-lo+4].max()),2));Image.fromarray(out.clip(0,255).round().astype(np.uint8)).save(f'assets/millionaire/{n}.webp',lossless=True,quality=60,method=4)
