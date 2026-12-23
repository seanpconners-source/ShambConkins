# Regis's "welcome" picture (host-stand-welcome): GPT let his left hand run off the edge, so on stage it was cut in a straight line
# (owner, Dec 23). His other hand, mirrored, goes on that wrist; the picture grows 64 px on both sides so it stays centred.
# Reads assets/originals/millionaire/host-stand-welcome.png, writes assets/millionaire/host-stand-welcome.webp (lossless).
import os,sys,numpy as np
from PIL import Image,ImageFilter
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
im=Image.open(os.path.join(R,'assets/originals/millionaire/host-stand-welcome.png')).convert('RGBA');assert im.size==(640,1280)
a=np.array(im).astype(int)
def skin(a):return (a[...,3]>30)&(a[...,0]>95)&(a[...,0]-a[...,2]>28)&(a[...,0]>=a[...,1]+14)
yy,xx=np.mgrid[0:1280,0:640]
sk=skin(a)
# the cut-off hand comes off the wrist
gone=sk&(xx>606)&(yy>390)&(yy<500);gone=np.array(Image.fromarray((gone*255).astype('uint8')).filter(ImageFilter.MaxFilter(5)))>0
arm=a.copy();dark=arm[(xx>606)&(xx<622)&(yy>470)&(yy<490)&(a[...,3]>200)&~sk].mean(0) if True else 0
arm[gone&(xx>606)&(yy>390)]=[24,21,27,0]
for y in range(405,492):  # the inside of the cuff behind the wrist
    for x in range(614,640):
        if gone[y,x] and y>432-(x-614)*.2:arm[y,x]=[22,19,25,255]
# the sleeve's lower corner is rounded instead of cut straight
cut=(xx>628)&(yy>498)&((xx-628)**2/12.**2+(yy-498)**2/20.**2>1);arm[cut,3]=0
W=np.zeros((1280,768,4),int);W[:,64:704]=arm;W=Image.fromarray(W.astype('uint8'))
h=a.copy();box=(30,350,118,476);m=Image.fromarray((sk*255).astype('uint8')).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.7));m=np.array(m).astype(int)
m[:458,:97]=255  # out here the picture's own edge is the hand's edge; the cuff side is cut by skin colour
h[...,3]=np.minimum(h[...,3],m);h=Image.fromarray(h.astype('uint8')).crop(box).transpose(Image.FLIP_LEFT_RIGHT).rotate(8,Image.BICUBIC,expand=True)
W.alpha_composite(h,(64+598,376))
W.save(os.path.join(R,'assets/millionaire/host-stand-welcome.webp'),lossless=True,quality=100,method=6);print(W.size)
if len(sys.argv)>1:b=Image.new('RGBA',W.size,(60,90,60,255));b.alpha_composite(W);b.crop((420,280,768,600)).resize((1044,960)).convert('RGB').save(sys.argv[1])
