"""Legends of the Hidden Temple: GPT's painted originals (assets/originals/temple/<slot>.png, never changed) -> assets/art/temple/<slot>.webp, lossless.
Every picture goes in pixel for pixel; LOOSE = cut-outs with a bit of something else left beside them: only the biggest piece stays.
host: the pointing hand had landed in the next cell, it goes back on its arm.
python3 -I tools/temple/tidy-art.py [slot ...] (needs Pillow, numpy, scipy)"""
import sys,os,glob
import numpy as np
from PIL import Image
from scipy import ndimage as nd
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));SRC=ROOT+'/assets/originals/temple/';OUT=ROOT+'/assets/art/temple/'
LOOSE={'thing-lock','thing-heart'}
for n in sys.argv[1:] or [os.path.basename(f)[:-4] for f in glob.glob(SRC+'*.png')]:
    im=Image.open(SRC+n+'.png')
    if im.mode!='RGB': im=im.convert('RGBA')
    if n in LOOSE:
        a=np.array(im); l,k=nd.label(a[...,3]>0,np.ones((3,3))); s=nd.sum(np.ones(l.shape),l,range(1,k+1)); a[l!=1+int(np.argmax(s))]=0; im=Image.fromarray(a,'RGBA')
    if n=='host':
        a=np.array(im); h=a[80:125,1972:2016].copy(); a[80:125,1972:2016]=0; t=a[80:125,1972-136:2016-136]; t[h[...,3]>0]=h[h[...,3]>0]; im=Image.fromarray(a,'RGBA')
    im.save(OUT+n+'.webp',lossless=True,quality=100,method=4)
