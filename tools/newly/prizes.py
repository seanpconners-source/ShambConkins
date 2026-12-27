# The Newlywed Game's prizes without their stage: assets/originals/newly/prize-N.png (16:9, on the prize platform) -> assets/art/newly/
# prize-N-cut.webp (same 1280x720 frame, only the prize and its soft shadow), so they can stand on the phone's and the Fold's platform too.
# Prizes 2-6 were painted on set-prize.png itself: what differs from the empty stage is the prize (GrabCut finds its exact edge inside
# a rough outline).  Also: row.webp = the four couples' places cut from set-stage.png, for the screens that show them two by two.
#   python3 -I tools/newly/prizes.py [--sheet out.jpg]
import sys,numpy as np,cv2
from PIL import Image
from multiprocessing import Pool
O='assets/originals/newly/';A='assets/art/newly/'
OUT={2:[[(352,34),(384,28),(626,30),(626,524),(386,528),(352,494)],[(684,154),(898,154),(924,246),(922,520),(680,520)]],
 3:[[(84,398),(112,318),(180,296),(434,268),(548,170),(646,150),(654,110),(740,54),(850,58),(906,118),(1076,146),(1180,268),(1206,350),(1200,396),(1100,414),(1062,488),(990,492),(960,440),(660,486),(620,552),(520,548),(470,496),(330,520),(216,516),(180,470),(92,440)]],
 4:[[(146,386),(196,336),(444,280),(444,170),(484,168),(480,140),(550,138),(556,170),(984,178),(984,146),(1072,146),(1074,180),(1130,184),(1126,450),(1090,470),(776,598),(168,522),(148,496)]],
 5:[[(272,112),(370,82),(996,94),(996,132),(986,136),(988,512),(922,556),(856,554),(850,532),(364,508),(360,528),(290,528),(284,468),(284,136)]],
 6:[[(116,346),(200,320),(200,300),(270,276),(316,276),(316,164),(452,164),(452,286),(500,280),(490,170),(530,96),(610,66),(612,30),(676,30),(680,64),(770,92),(806,128),(950,98),(978,130),(950,156),(800,176),(796,260),(834,286),(830,190),(962,190),(962,290),(1030,320),(1130,350),(1154,390),(1140,430),(1066,476),(1068,604),(1016,604),(1012,560),(640,584),(250,556),(246,602),(194,602),(192,478),(120,420)]]}
def cut(n):
    im=np.array(Image.open(f'{O}prize-{n}.png').convert('RGB'));s=np.array(Image.open(O+'set-prize.png').convert('RGB').resize((1280,720),Image.LANCZOS));H,W=im.shape[:2]
    may=np.zeros((H,W),np.uint8)
    for p in OUT[n]:cv2.fillPoly(may,[np.array(p,np.int32)],1)
    core=cv2.erode(may,np.ones((23,23),np.uint8));near=cv2.dilate(may,np.ones((9,9),np.uint8))
    d=cv2.GaussianBlur(np.abs(im.astype(int)-s.astype(int)).max(2).astype(np.float32),(0,0),1.6)
    gc=np.full((H,W),cv2.GC_BGD,np.uint8);gc[near>0]=cv2.GC_PR_BGD;gc[(may>0)&(d>26)]=cv2.GC_PR_FGD;gc[core>0]=cv2.GC_FGD if n!=6 else cv2.GC_PR_FGD
    b=np.zeros((1,65));f=np.zeros((1,65));cv2.grabCut(cv2.cvtColor(im,cv2.COLOR_RGB2BGR),gc,None,b,f,6,cv2.GC_INIT_WITH_MASK);m=((gc==1)|(gc==3)).astype(np.uint8)
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8));k,l,st,_=cv2.connectedComponentsWithStats(m);m=np.isin(l,[i for i in range(1,k) if st[i,4]>1500]).astype(np.uint8)
    k,l,st,_=cv2.connectedComponentsWithStats(1-m);big=6000 if n!=6 else 900;m[np.isin(l,[i for i in range(1,k) if st[i,4]<big])]=1
    a=cv2.GaussianBlur(cv2.erode(m,np.ones((2,2),np.uint8)).astype(np.float32),(0,0),.8)
    # its shadow on the platform: where the picture is darker than the empty stage
    L=lambda q:cv2.GaussianBlur(q.astype(np.float32)@np.array([.3,.59,.11],np.float32),(0,0),3);sh=np.clip(1-L(im)/np.maximum(L(s),1)-.1,0,.8)*1.05
    zone=np.zeros((H,W),np.float32);cv2.ellipse(zone,(638,530),(600,108),0,0,360,1,-1);zone=cv2.GaussianBlur(zone,(0,0),12);sh=cv2.GaussianBlur(sh*zone,(0,0),2.5)*(n!=6)
    al=a+(1-a)*sh;rgb=im*(a/np.maximum(al,1e-3))[...,None];o=np.dstack([rgb,al*255]).clip(0,255).astype(np.uint8);o[al<.012]=0
    Image.fromarray(o,'RGBA').save(f'{A}prize-{n}-cut.webp',lossless=True,quality=100,method=5);return o
if __name__=='__main__':
    Image.open(O+'set-stage.png').convert('RGB').crop((0,130,1920,870)).save(A+'row.webp',lossless=True,quality=100,method=5)
    with Pool(4) as p:R=p.map(cut,[2,3,4,5,6])
    if '--sheet' in sys.argv:
        T=Image.open(O+'set-prize-tall.png').convert('RGB');S=Image.new('RGB',(5*440,782));k=1060/1219
        for i,o in enumerate(R):
            t=T.copy();q=Image.fromarray(o,'RGBA');q=q.resize((round(1280*k),round(720*k)),Image.LANCZOS);t.paste(q,(round(10-28*k),round(1341-415*k)),q);S.paste(t.resize((440,782),Image.LANCZOS),(i*440,0))
        S.save(sys.argv[sys.argv.index('--sheet')+1],quality=90)
