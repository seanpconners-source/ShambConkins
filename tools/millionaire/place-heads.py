# Where the head goes on every headless Millionaire body (assets/millionaire con-*, ff-/family-/aud-body-*), placed by eye on
# enlarged pictures (owner, Dec 22: "the heads in millionaire all float and sizes arent right"; the old measured necks took the
# front point of the collar for the neck on every body that is turned to the side). Writes src/data/wmNecks.js:
#   NECKS[slot] = [x, y, w]  (strips: 8 of them, x inside the 256 px cell)
#   (x, y) = where the bottom of the FACE goes (picture px), w = the face cheek to cheek.
#   A fist on the chin or hands over the mouth come from the green part of the <slot>-mask picture (tools/gameshow/body-masks.py).
# python3 -I tools/millionaire/place-heads.py [--sheet out.png]     (the sheet shows every body with real heads on)
import sys,json,os,re
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));A=os.path.join(R,'assets/millionaire')
# (standing: the face .14 of the height, like Price Is Right; seated the same person)
CU,BIG,SIT,STAND=190,246,148,148
CHIN=.1  # every contestant's chin this many face widths lower than the spot below: into the collar
CON={
 'con-a-cu-happy':(524,579,CU),'con-a-cu-nervous':(526,551,CU),'con-a-cu-neutral':(521,554,CU),'con-a-cu-sad':(490,675,BIG),'con-a-cu-shock':(505,665,BIG),
 'con-a-cu-think':(543,546,CU),
 'con-a-sit-cheer':(415,364,SIT),'con-a-sit-final':(416,314,SIT),'con-a-sit-happy':(421,309,SIT),'con-a-sit-lean':(325,374,SIT),'con-a-sit-nervous':(416,311,SIT),'con-a-sit-neutral':(426,308,SIT),
 'con-a-sit-sad':(382,368,SIT),'con-a-sit-shock':(417,369,SIT),'con-a-sit-think':(416,301,SIT),
 'con-a-stand-check':(289,304,STAND),'con-a-stand-jump':(304,333,STAND),'con-a-stand-shake':(294,304,STAND),'con-a-stand-walk1':(333,295,STAND),'con-a-stand-walk2':(338,295,STAND),
 'con-a-stand-walk3':(353,295,STAND),'con-a-stand-walk4':(324,302,STAND),'con-a-stand-wave':(346,293,STAND),
 'con-b-cu-happy':(526,600,CU),'con-b-cu-nervous':(546,587,CU),'con-b-cu-neutral':(513,612,CU),'con-b-cu-sad':(499,610,CU),'con-b-cu-shock':(486,605,CU),'con-b-cu-think':(573,574,CU),
 'con-b-sit-cheer':(419,360,SIT),'con-b-sit-final':(430,323,SIT),'con-b-sit-happy':(455,330,SIT),'con-b-sit-lean':(315,383,SIT),'con-b-sit-nervous':(435,322,SIT),'con-b-sit-neutral':(451,332,SIT),
 'con-b-sit-sad':(409,365,SIT),'con-b-sit-shock':(406,367,SIT),'con-b-sit-think':(437,325,SIT),
 'con-b-stand-check':(270,372,STAND),'con-b-stand-jump':(304,369,STAND),'con-b-stand-shake':(278,360,STAND),'con-b-stand-walk1':(332,284,STAND),'con-b-stand-walk2':(335,279,STAND),
 'con-b-stand-walk3':(336,280,STAND),'con-b-stand-walk4':(330,357,STAND),'con-b-stand-wave':(351,331,STAND)}
# the waist-up strips: neck x and the top of the neck per cell; the chin goes DROP below it, over the cut
STRIP={'ff-body-1':([130,130,130,129,129,132,130,130],161),'ff-body-2':([127,127,129,127,128,131,129,128],160),'ff-body-3':([126,127,127,126,127,126,127,129],160),'ff-body-4':([127,127,127,127,127,131,127,128],160),
 'family-body-1':([130,128,127,127,131,131,128,128],161),'family-body-2':([129,131,128,127,129,133,129,133],160),'family-body-3':([130,131,129,130,129,131,130,130],163),
 'aud-body-1':([129,130,131,130,131,131,132,129],164),'aud-body-2':([127]*8,159),'aud-body-3':([131,133,132,130,135,129,130,130],162),'aud-body-4':([127]*8,159)}
# the Price Is Right rule (src/engines/gameshow/heads.js): the face .49 of what shows of the shoulders wide, the chin .39 of that under the top of the neck
W,DROP=122,47
# THE CHIN SITS ON THE COLLAR (owner, Dec 24: "family heads placed weird... price is right, that game's heads look great, use that as an
# example"): on Price Is Right's bodies the body is one face width wide .11 of a face ABOVE the chin, on every sheet and pose. The spots
# above are only the start: seat() reads each picture and moves the chin until this body does the same (never less than LOW or more
# than HIGH face widths under the painted neck's top, for poses where hands or raised arms hide the shoulders).
OVER,LOW,HIGH=.11,.16,.46
DEEP={'ff-body-1':.1,'ff-body-2':.1,'ff-body-4':.08,'family-body-1':.12,'aud-body-4':0,'aud-body-2':.1}
def top(a,x,y,w):
    import numpy as np
    x=int(round(x));t=max(0,int(y-w*.9));return next((yy for yy in range(t,a.shape[0]) if a[yy,x-3:x+4].max()>128),t)
def seat(a,x,y,w):
    import numpy as np
    H,WW=a.shape;x=int(min(WW-1,max(0,round(x))));top=max(0,int(y-w*.9))
    def run(yy):
        r=a[yy]>128;c=[x+d for d in sorted(range(-8,9),key=abs) if 0<=x+d<WW and r[x+d]]
        if not c:return 0
        l=q=c[0]
        while l>0 and r[l-1]:l-=1
        while q<WW-1 and r[q+1]:q+=1
        return q-l+1
    cut=next((yy for yy in range(top,H) if a[yy,max(0,x-3):x+4].max()>128),None)
    if cut is None:return y
    wide=next((yy for yy in range(cut,H) if run(yy)>=w),cut)
    return round(min(cut+HIGH*w,max(cut+LOW*w,wide+OVER*w)))
def alpha(k):
    import numpy as np
    return np.array(Image.open(os.path.join(A,k+'.webp')).convert('RGBA'))[:,:,3]
out={}
for k,v in CON.items():out[k]=[v[0],round(v[1]+CHIN*v[2]),v[2]]
for k,(xs,y) in STRIP.items():out[k]=[[x,y+DROP,W] for x in xs]
for k,v in out.items():
    a=alpha(k)
    if isinstance(v[0],list):
        # hands and raised arms make a body look wide too early: no pose's chin higher on its neck than the strip's middle one; hands painted
        # over the mouth hide the neck: that chin as deep as the middle one too. DEEP = open collars and scoop necks (no bare neck on show)
        C=a.shape[1]//8;o=(C-256)//2;cut=v[0][1]-DROP;d=[(seat(a[:,c*C:c*C+C],q[0]+o,q[1],q[2])-top(a[:,c*C:c*C+C],q[0]+o,q[1],q[2]))/W for c,q in enumerate(v)];m=sorted(d)[3];face=7 if k[:2]=='ff' else 2 if k[:2]=='fa' else -1
        for c,q in enumerate(v):
            e=m if c==face else max(d[c],m);q[1]=round(top(a[:,c*C:c*C+C],q[0]+o,q[1],q[2])+(e+DEEP.get(k,0))*W)
    else:v[1]=round(seat(a,*v)+DEEP.get(k.split('-')[1]+'-'+k.split('-')[2],0)*v[2])
js='// Millionaire headless bodies: where the bottom of the face goes [x, y] and the face width, in picture px. Placed by eye:\n// tools/millionaire/place-heads.py (strips: one per 256 px cell, x inside the cell). Drawn by src/engines/gameshow/heads.js.\nconst NECKS='+json.dumps(out,separators=(',',':'))+';\nObject.assign(exports,{NECKS});\n'
open(os.path.join(R,'src/data/wmNecks.js'),'w').write(js);print(len(out),'placed')
if '--sheet' in sys.argv:
    txt=open(os.path.join(R,'src/data/headFacts.js')).read()
    def facts(k):return json.loads('['+re.sub(r'(?<![\d])\.',r'0.',re.search(re.escape('"%s":['%k)+r'([^\]]*)\]',txt).group(1))+']')
    H=[(Image.open(os.path.join(R,'assets/portraits/%s.webp'%n)).convert('RGBA'),facts('photo:char:'+n if '.' not in n else 'char:'+n.replace('.',':'))) for n in ('sean','amber','picard','amber.win','sean.win')]
    def wear(im,p,h):
        x,y,w=p;pic,f=H[h%len(H)];k=w/(f[2]*pic.width);q=pic.resize((round(pic.width*k),round(pic.height*k)),Image.LANCZOS)
        bg=Image.new('RGBA',im.size,(70,40,120,255));bg.alpha_composite(im);lay=Image.new('RGBA',im.size,(0,0,0,0));lay.paste(q,(round(x-(f[0]+f[2]/2)*q.width),round(y-(f[1]+f[3])*q.height)));bg.alpha_composite(lay)
        return bg
    T=[];s=230
    for i,(k,p) in enumerate(out.items()):
        im=Image.open(os.path.join(A,k+'.webp')).convert('RGBA')
        if k in CON:x,y,w=p;r=int(w*1.75);T.append(wear(im,p,(0 if '-a-' in k else 1)+2*(i%2)).crop((x-r,y-int(r*1.15),x+r,y+int(r*.85))).resize((s,s),Image.LANCZOS))
        else:
            for c in range(8):T.append(wear(im.crop((c*im.width//8+(im.width//8-256)//2,0,c*im.width//8+(im.width//8+256)//2,512)),p[c],c+i).crop((0,20,256,276)).resize((s,s),Image.LANCZOS))
    n=len(CON);T=T[:n]+[Image.new('RGB',(s,s))]*((-n)%8)+T[n:]
    S=Image.new('RGB',(s*8,s*((len(T)+7)//8)))
    for i,t in enumerate(T):S.paste(t.convert('RGB'),(i%8*s,i//8*s))
    S.save(sys.argv[sys.argv.index('--sheet')+1],quality=88)
