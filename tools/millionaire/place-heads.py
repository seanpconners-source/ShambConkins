# Where the head goes on every headless Millionaire body (assets/millionaire con-*, ff-/family-/aud-body-*), placed by eye on
# enlarged pictures (owner, Dec 22: "the heads in millionaire all float and sizes arent right"; the old measured necks took the
# front point of the collar for the neck on every body that is turned to the side). Writes src/data/wmNecks.js:
#   NECKS[slot] = [x, y, w, front]  (strips: 8 of them, x inside the 256 px cell)
#   (x, y) = where the bottom of the FACE goes (picture px), w = the face cheek to cheek, front = [x0,y0,x1,y1] or null: a part of
#   the body drawn again over the head (a fist on the chin, hands over the mouth).
# python3 -I tools/millionaire/place-heads.py [--sheet out.png]     (the sheet shows every body with real heads on)
import sys,json,os,re
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));A=os.path.join(R,'assets/millionaire')
CU,BIG,SIT,STAND=182,238,118,122
CON={
 'con-a-cu-happy':(524,579,CU),'con-a-cu-nervous':(526,551,CU,(200,470,480,760)),'con-a-cu-neutral':(521,554,CU),'con-a-cu-sad':(510,675,BIG),'con-a-cu-shock':(505,665,BIG),
 'con-a-cu-think':(543,546,CU,(200,470,502,760)),
 'con-a-sit-cheer':(415,364,SIT),'con-a-sit-final':(416,314,SIT),'con-a-sit-happy':(421,309,SIT),'con-a-sit-lean':(325,374,SIT),'con-a-sit-nervous':(416,311,SIT),'con-a-sit-neutral':(426,308,SIT),
 'con-a-sit-sad':(382,368,SIT),'con-a-sit-shock':(417,369,SIT),'con-a-sit-think':(416,301,SIT,(300,270,390,420)),
 'con-a-stand-check':(289,304,STAND),'con-a-stand-jump':(304,333,STAND),'con-a-stand-shake':(294,304,STAND),'con-a-stand-walk1':(333,295,STAND),'con-a-stand-walk2':(338,295,STAND),
 'con-a-stand-walk3':(353,295,STAND),'con-a-stand-walk4':(324,302,STAND),'con-a-stand-wave':(346,293,STAND),
 'con-b-cu-happy':(526,600,CU),'con-b-cu-nervous':(557,578,CU),'con-b-cu-neutral':(521,610,CU),'con-b-cu-sad':(499,610,CU,(330,592,625,800)),'con-b-cu-shock':(486,605,CU),'con-b-cu-think':(590,565,CU),
 'con-b-sit-cheer':(419,360,SIT),'con-b-sit-final':(430,323,SIT),'con-b-sit-happy':(455,330,SIT),'con-b-sit-lean':(315,383,SIT),'con-b-sit-nervous':(435,322,SIT),'con-b-sit-neutral':(451,332,SIT),
 'con-b-sit-sad':(409,365,SIT),'con-b-sit-shock':(406,367,SIT),'con-b-sit-think':(437,325,SIT,(330,270,402,420)),
 'con-b-stand-check':(270,372,STAND),'con-b-stand-jump':(304,369,STAND),'con-b-stand-shake':(278,360,STAND),'con-b-stand-walk1':(332,284,STAND),'con-b-stand-walk2':(335,279,STAND),
 'con-b-stand-walk3':(336,280,STAND),'con-b-stand-walk4':(330,357,STAND),'con-b-stand-wave':(351,331,STAND)}
# the waist-up strips: neck x and the top of the neck per cell; the chin goes DROP below it, over the cut
STRIP={'ff-body-1':([130,130,130,129,129,132,130,130],161),'ff-body-2':([127,127,129,127,128,131,129,128],160),'ff-body-3':([126,127,127,126,127,126,127,129],160),'ff-body-4':([127,127,127,127,127,131,127,128],160),
 'family-body-1':([130,128,127,127,131,131,128,128],161),'family-body-2':([129,131,128,127,129,133,129,133],160),'family-body-3':([130,131,129,130,129,131,130,130],163),
 'aud-body-1':([129,130,131,130,131,131,132,129],164),'aud-body-2':([127]*8,159),'aud-body-3':([131,133,132,130,135,129,130,130],162),'aud-body-4':([127]*8,159)}
W,DROP=100,17
BEHIND={('ff',7):(60,150,196,300),('family',2):(60,150,196,300)}  # hands over the mouth
out={}
for k,v in CON.items():out[k]=[v[0],v[1],v[2],list(v[3]) if len(v)>3 else None]
for k,(xs,y) in STRIP.items():out[k]=[[x,y+DROP,W,list(BEHIND[(k.split('-')[0],i)]) if (k.split('-')[0],i) in BEHIND else None] for i,x in enumerate(xs)]
js='// Millionaire headless bodies: where the bottom of the face goes [x, y], the face width, and the part of the body drawn again\n// over the head (a fist on the chin) or null, in picture px. Placed by eye: tools/millionaire/place-heads.py\n// (strips: one per 256 px cell, x inside the cell).\nconst NECKS='+json.dumps(out,separators=(',',':'))+';\nObject.assign(exports,{NECKS});\n'
open(os.path.join(R,'src/data/wmNecks.js'),'w').write(js);print(len(out),'placed')
if '--sheet' in sys.argv:
    txt=open(os.path.join(R,'src/data/headFacts.js')).read()
    def facts(k):return json.loads('['+re.sub(r'(?<![\d])\.',r'0.',re.search(re.escape('"%s":['%k)+r'([^\]]*)\]',txt).group(1))+']')
    H=[(Image.open(os.path.join(R,'assets/portraits/%s.webp'%n)).convert('RGBA'),facts('photo:char:'+n if '.' not in n else 'char:'+n.replace('.',':'))) for n in ('sean','amber','picard','amber.win','sean.win')]
    def wear(im,p,h):
        x,y,w,front=p;pic,f=H[h%len(H)];k=w/(f[2]*pic.width);q=pic.resize((round(pic.width*k),round(pic.height*k)),Image.LANCZOS)
        bg=Image.new('RGBA',im.size,(70,40,120,255));bg.alpha_composite(im);lay=Image.new('RGBA',im.size,(0,0,0,0));lay.paste(q,(round(x-(f[0]+f[2]/2)*q.width),round(y-(f[1]+f[3])*q.height)));bg.alpha_composite(lay)
        if front:bg.alpha_composite(im.crop(front),tuple(front[:2]))
        return bg
    T=[];s=230
    for i,(k,p) in enumerate(out.items()):
        im=Image.open(os.path.join(A,k+'.webp')).convert('RGBA')
        if k in CON:x,y,w,_=p;r=int(w*1.75);T.append(wear(im,p,(0 if '-a-' in k else 1)+2*(i%2)).crop((x-r,y-int(r*1.15),x+r,y+int(r*.85))).resize((s,s),Image.LANCZOS))
        else:
            for c in range(8):T.append(wear(im.crop((c*256,0,c*256+256,512)),p[c],c+i).crop((0,20,256,276)).resize((s,s),Image.LANCZOS))
    n=len(CON);T=T[:n]+[Image.new('RGB',(s,s))]*((-n)%8)+T[n:]
    S=Image.new('RGB',(s*8,s*((len(T)+7)//8)))
    for i,t in enumerate(T):S.paste(t.convert('RGB'),(i%8*s,i//8*s))
    S.save(sys.argv[sys.argv.index('--sheet')+1],quality=88)
