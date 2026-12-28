"""The title of Louder Than Hell: the HEAVY METAL logo with LOUDER THAN HELL under it in ONE line (owner, Dec 28).
assets/originals/metal/logo.png (GPT's two-line letters) -> three words, same letter height, on one baseline = logo-line.
With assets/originals/metal/heavy-metal-logo.png there: both together -> assets/art/metal/logo.webp (title screen) and
assets/keyart/louder-than-hell-logo.webp (Arcade, 1100 wide). Without it nothing in assets/ changes; --line <png> writes just the line.
    python3 -I tools/metal/logo.py [--line out.png] [--top other-logo.png --out dir]        (numpy, scipy, pillow)"""
import sys,os
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as nd
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));O=R+'/assets/originals/metal/'
arg=lambda k:sys.argv[sys.argv.index(k)+1] if k in sys.argv else None
CUT=[(0,600),(78,560),(140,520),(183,479),(199,459),(222,456),(400,440),(1190,446),(1440,437),(1456,436),(1461,447),(1600,560)]  # under LOUDER (its L and R touch the line below)
def words():
    im=Image.open(O+'logo.png').convert('RGBA');W,H=im.size;m=Image.new('L',im.size,0);ImageDraw.Draw(m).polygon([(0,0)]+CUT+[(W,0)],fill=1);up=np.asarray(m)>0;Y,X=np.mgrid[:H,:W];left=X<862-(Y-440)*72/350;out=[]
    for k,q,top,base in (('LOUDER',up,100,392),('THAN',~up&left,460,690),('HELL',~up&~left,456,712)):
        B=np.array(im);B[~q]=0;l,n=nd.label(B[...,3]>8);z=nd.sum(np.ones(l.shape),l,range(1,n+1));B[~np.isin(l,[i+1 for i in range(n) if z[i]>400])]=0;y,x=np.where(B[...,3]>8);out.append((k,Image.fromarray(B[y.min():y.max()+1,x.min():x.max()+1]),top-y.min(),base-y.min()))
    return out
def line(cap=230,gap=26):
    P=[]
    for k,im,t,b in words():z=cap/(b-t);P.append((im.resize((round(im.width*z),round(im.height*z)),Image.LANCZOS),round(b*z)))
    up=max(b for _,b in P);dn=max(im.height-b for im,b in P);W=sum(im.width for im,_ in P)
    D=Image.new('RGBA',(W+gap*2,up+dn));x=0
    for im,b in P:D.alpha_composite(im,(x,up-b));x+=im.width+gap
    return D.crop(D.getbbox())
def red(im):   # the owner wants the line under it in red: the same painted chrome, only its silver turned into hot red metal (dark ink stays ink)
    a=np.asarray(im).astype(float);l=a[...,:3]@[.3,.59,.11];K=np.array([0,38,90,150,205,255.]);C=np.array([[8,3,6],[52,2,8],[158,8,14],[226,22,16],[255,92,34],[255,226,150.]])
    o=np.dstack([np.interp(l,K,C[:,i]) for i in range(3)]+[a[...,3]]);return Image.fromarray(o.clip(0,255).astype('uint8'),'RGBA')
def both(top,W=1600):   # the red line is WIDER than the steel letters and lies over their bottom edge (owner), lifted off them by a dark edge and a shadow
    T=top.crop(top.getbbox());w=round(W*.86);T=T.resize((w,round(T.height*w/T.width)),Image.LANCZOS);L=red(line());L=L.resize((W-40,round(L.height*(W-40)/L.width)),Image.LANCZOS)
    y=T.height-round(L.height*.3);dx=50;D=Image.new('RGBA',(W+dx,y+L.height+34));D.alpha_composite(T,((W-w)//2+dx,0))  # dx = how far the red line sits to the left of the middle (owner)
    al=Image.new('L',D.size,0);al.paste(L.getchannel('A'),(20,y))
    ink=al.filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(1.6));sh=Image.new('L',D.size,0);sh.paste(ink,(0,12));sh=sh.filter(ImageFilter.GaussianBlur(9))
    for m,c in ((sh.point(lambda v:round(v*.8)),(0,0,0)),(ink,(14,2,6))):q=Image.new('RGBA',D.size,c+(0,));q.putalpha(m);D.alpha_composite(q)
    D.alpha_composite(L,(20,y));D=D.crop(D.getbbox());return D.resize((W,round(D.height*W/D.width)),Image.LANCZOS)
if __name__=='__main__':
    if arg('--line'):line().save(arg('--line'));sys.exit()
    src=arg('--top') or O+'heavy-metal-logo.png'
    if not os.path.exists(src):print('no heavy-metal-logo.png yet: nothing changed');sys.exit()
    D=both(Image.open(src).convert('RGBA'));o=arg('--out')
    D.save((o or R+'/assets/art/metal')+'/logo.webp',lossless=True,quality=100);D.resize((1100,round(D.height*1100/D.width)),Image.LANCZOS).save((o or R+'/assets/keyart')+'/louder-than-hell-logo.webp',lossless=True,quality=100);print('logo',D.size)
