#!/usr/bin/env python3
"""One dog or one person painted again by GPT, everything else exactly as it was (owner, Dec 30: "make sure all the other images aren't really changed
except for the necessary changes bc I really like how everything is looking").

  python3 -I tools/mega/repaint.py <folder with GPT's new PNGs> [--sheet DIR]   then: python3 -I tools/mega/tidy-art.py <the names it prints>

WHERE = the only places in a picture that may change [x, y, width, height]. GPT always paints the whole picture a little differently: this takes over only
what really changed INSIDE those places, the rest stays our old picture pixel for pixel. It prints how much GPT changed outside (thrown away).
A picture that isn't in WHERE (a sheet, a new painting) is taken whole. --sheet = before / GPT's / result / what was taken, one JPG a picture: LOOK at them.
"""
import sys,os,glob
import numpy as np
from PIL import Image
from scipy import ndimage as ND
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));SRC=ROOT+'/assets/originals/mega/';ART=ROOT+'/assets/art/mega/'
C=320  # a cell of talk-more
WHERE={'scene-pup-2':[(500,365,330,340)],'scene-gate-5':[(560,0,620,770)],'scene-bag-3':[(765,140,145,110)],'scene-lose-3':[(500,130,235,195)],'scene-gate-3':[(530,320,150,90)],
 'scene-core-after':[(835,585,190,115)],'scene-open-1':[(690,470,320,195)],'scene-end-1':[(0,480,255,250),(920,60,560,440)],'hero-p2':[(0,384,576,192),(0,768,192,192)]}  # kit 14 (kit 13's boxes: git log)
# no patching by hand, ever (owner, Dec 30): "we can regenerate anything we need... this game cant have any compromises": something is wrong in a painting = GPT paints it again.
# scene-core keeps the old Sean, the old Amber and their WHITE eyes (owner: "the white eyes were cool")
PRESSED=('scene-ocp','scene-cygnus')  # their first files had been pressed flat: the picture in the game is the right one to start from
def base(n):return Image.open(ART+n+'.webp' if n in PRESSED else SRC+n+'.png')
def take(old,new,boxes,T=30,grow=5):
    """old, new = arrays of one size. Returns the result, the mask of what was taken, the share GPT changed elsewhere."""
    inside=np.zeros(old.shape[:2],bool)
    for x,y,w,h in boxes:inside[y:y+h,x:x+w]=True
    best=(1e9,0,0);o=old[...,:3].astype(int);out=~ND.binary_dilation(inside,iterations=8);out[:16]=out[-16:]=False;out[:,:16]=out[:,-16:]=False
    for dy in range(-8,9):  # GPT likes to move the whole picture by a few dots
        for dx in range(-8,9):
            q=np.roll(new[...,:3],(dy,dx),(0,1)).astype(int);e=np.abs(q-o)[::3,::3].max(-1)[out[::3,::3]].mean()+.01*(abs(dx)+abs(dy))
            if e<best[0]:best=(e,dy,dx)
    n=np.roll(new,best[1:],(0,1));d=np.abs(n.astype(int)-old.astype(int)).max(-1)>T
    m=ND.binary_closing(d&inside,iterations=6)&inside;m=ND.binary_opening(m,iterations=2);L,k=ND.label(m)
    if k:m=np.isin(L,1+np.flatnonzero(ND.sum(m,L,range(1,k+1))>=400))
    m=ND.binary_fill_holes(ND.binary_dilation(m,iterations=grow))&inside
    r=old.copy();r[m]=n[m];return r,m,float((d&out).sum()/out.sum()),best[1:]
def main():
    a=sys.argv[1:];sheet=None
    if '--sheet' in a:k=a.index('--sheet');sheet=a[k+1];del a[k:k+2];os.makedirs(sheet,exist_ok=True)
    done=[]
    for f in sorted(glob.glob(a[0]+'/**/*.png',recursive=True)):
        n=os.path.basename(f)[:-4]
        if not os.path.exists(SRC+n+'.png'):print(f'{n:18} unknown name, left out');continue
        new=Image.open(f)
        if n not in WHERE:new.save(SRC+n+'.png');print(f'{n:18} taken whole');done.append(n);continue
        old=base(n);mode='RGBA' if old.mode=='RGBA' else 'RGB';old=old.convert(mode);new=new.convert(mode)
        if new.size!=old.size:print(f'{n:18} is {new.size}, ours {old.size}: brought to our size');new=new.resize(old.size,0)
        A,B=np.array(old),np.array(new);r,m,o,s=take(A,B,WHERE[n]);Image.fromarray(r,mode).save(SRC+n+'.png');done.append(n)
        print(f'{n:18} taken {100*m.mean():.1f}% of the picture, moved by {s}, GPT changed {100*o:.1f}% elsewhere: not taken')
        if sheet:
            g=(r[...,:3]*.3).astype(np.uint8);g[m]=r[...,:3][m];t=[Image.fromarray(q[...,:3]).resize((800,round(800*q.shape[0]/q.shape[1])),0) for q in (A,B,r,g)];w,h=t[0].size
            q=Image.new('RGB',(2*w,2*h));[q.paste(i,(k%2*w,k//2*h)) for k,i in enumerate(t)];q.save(f'{sheet}/{n}.jpg',quality=90)
    print('now: python3 -I tools/mega/tidy-art.py',*done)
if __name__=='__main__':main()
