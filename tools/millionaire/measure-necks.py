# Measures the neck of every headless Millionaire body (assets/millionaire con-*, ff-/family-/aud-body-* strip cells):
# the top of the neck cut (median of the top body pixel over the columns round the template face x) and the neck's width a
# little below it. Writes src/data/wmNecks.js NECKS[slot] = [x,y,face width] (strips: an array of 8 cells, x within the cell).
# python3 -I tools/millionaire/measure-necks.py [--sheet out.png]
import sys,json,os,re,numpy as np
from PIL import Image,ImageDraw
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
A=os.path.join(R,'assets/millionaire')
FACE={'sit':(400,190,190),'cu':(512,350,320),'stand':(320,175,150)}
POSEF={'sit-lean':(330,250,190),'sit-sad':(385,240,190),'cu-sad':(512,400,320),'stand-jump':(320,150,150)}
def neck(a,cx,cy,d):
    # top of the neck cut: median top body pixel over the columns round the template face x; x = middle of the columns
    # whose top is at that cut (the cut is flat-ish, hands/arms stick up higher and are left out)
    H,W=a.shape;x0,x1=int(max(0,cx-.32*d)),int(min(W,cx+.32*d));y0=int(max(0,cy-.2*d));tops={}
    for x in range(x0,x1):
        col=np.where(a[y0:,x])[0]
        if len(col):tops[x]=col[0]+y0
    if not tops:return None
    y=int(np.median(list(tops.values())));near=[x for x,t in tops.items() if abs(t-y)<=.06*d]
    return [int(np.median(near)) if near else cx,y,0]
# the face width this body wants (picture px), from Regis's own pictures (face = .35 x shoulders; standing = .1 x neck-to-feet;
# seated = mean of .35 x shoulders and .15 x neck-to-feet): close-ups and crowd cells use the shoulders, full bodies the height
def shoulders(a,y,cx,lim):
    best=0
    for yy in range(y+30,min(a.shape[0],y+110),4):
        r=np.where(a[yy])[0];r=r[(r>cx-lim)&(r<cx+lim)]
        if len(r):best=max(best,int(r.max()-r.min()))
    return best
def faceW(a,n,kind):
    x,y,_=n;H=a.shape[0];bottom=int(np.where(a.any(1))[0].max());sw=shoulders(a,y,x,{'cu':480,'sit':200,'stand':160,'strip':128}[kind])
    if kind=='stand':return round(.1*(bottom-y))
    if kind=='sit':return round((.35*sw+.15*(bottom-y))/2)
    return round(.35*sw)
out={};sheet=[]
for f in sorted(os.listdir(A)):
    m=re.match(r'(con-[ab])-(sit|cu|stand)-(\w+)\.webp$',f);s=re.match(r'((ff|family|aud)-body-\d)\.webp$',f)
    if not m and not s:continue
    im=Image.open(os.path.join(A,f)).convert('RGBA');a=np.array(im)[:,:,3]>128
    if m:
        k=m.group(2);pose=m.group(3);cx,cy,d=POSEF.get(k+'-'+pose,FACE[k]);n=neck(a,cx,cy,d);n[2]=faceW(a,n,k);out[f[:-5]]=n;sheet.append((im,[n],[(0,0)]))
    else:
        cells=[];offs=[]
        for c in range(8):
            n=neck(a[:,c*256:(c+1)*256],128,110,92);n[2]=faceW(a[:,c*256:(c+1)*256],n,'strip');cells.append(n);offs.append((c*256,0))
        out[f[:-5]]=cells;sheet.append((im,cells,offs))
# one face size per body and kind (the moods are the same person at the same scale; raised arms widen the shoulders):
# the neutral pose's (standing: walk1), strips: the median of the cells
for key in list(out):
    m=re.match(r'(con-[ab])-(sit|cu|stand)-',key)
    if m:out[key][2]=out[f"{m.group(1)}-{m.group(2)}-{'walk1' if m.group(2)=='stand' else 'neutral'}"][2]
    else:
        med=int(np.median([c[2] for c in out[key]]))
        for c in out[key]:c[2]=med
js='// Millionaire headless bodies: the neck [x,y] and the face width it wants, in picture px, measured by tools/millionaire/measure-necks.py\n// (strips: one per 256 px cell, x inside the cell). The game puts the chin on it.\nconst NECKS='+json.dumps(out,separators=(',',':'))+';\nObject.assign(exports,{NECKS});\n'
open(os.path.join(R,'src/data/wmNecks.js'),'w').write(js);print(len(out),'measured')
if '--sheet' in sys.argv:
    tiles=[]
    for im,ns,offs in sheet:
        bg=Image.new('RGBA',im.size,(60,60,70,255));bg.alpha_composite(im);dr=ImageDraw.Draw(bg)
        for n,(ox,oy) in zip(ns,offs):
            if n:x,y,w=n;x+=ox;dr.ellipse((x-w/2,y-1.3*w,x+w/2,y),fill=(255,0,0,255),width=6);dr.ellipse((x-8,y-8,x+8,y+8),outline=(0,255,0,255),width=4)
        bg.thumbnail((360,360));tiles.append(bg)
    W=360*6;Hh=360*((len(tiles)+5)//6);S=Image.new('RGB',(W,Hh))
    for i,t in enumerate(tiles):S.paste(t,((i%6)*360,(i//6)*360))
    S.save(sys.argv[sys.argv.index('--sheet')+1],quality=80)
