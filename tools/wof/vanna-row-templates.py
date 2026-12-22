"""Templates for Vanna touching each board row (wofSprites vanna-row0..3): 640x1700, her feet on the line at y 1670 (the same
scale as her 640x1280 pictures), her standing picture faint as the size guide, the PALM circle where her palm goes, and the
board's tiles round it at the show's real size (pink). python3 -I tools/wof/vanna-row-templates.py <outdir>"""
import sys,os
from PIL import Image,ImageDraw,ImageFont
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
out=sys.argv[1];os.makedirs(out,exist_ok=True)
ROW_H=[1.25,1,.75,.5];U=1220;FEET=1670;PITCH=.25*U;TH=PITCH/1.06;TW=TH*.75;GAP=TW*.08
PINK=(255,43,214,255)
try:font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',26)
except Exception:font=ImageFont.load_default()
stand=Image.open(os.path.join(ROOT,'assets/wof/vanna-stand.webp')).convert('RGBA')
for r,h in enumerate(ROW_H):
  c=Image.new('RGBA',(640,1700),(255,255,255,255));g=Image.new('RGBA',(640,1700),(0,0,0,0))
  a=stand.copy();a.putalpha(a.getchannel('A').point(lambda v:int(v*.28)));g.alpha_composite(a,(0,FEET-1250))
  c.alpha_composite(g);d=ImageDraw.Draw(c)
  py=FEET-h*U
  for rr in range(4):
    cy=FEET-ROW_H[rr]*U
    for k in range(-1,3):
      x0=60-TW/2+k*(TW+GAP);d.rectangle([x0,cy-TH/2,x0+TW,cy+TH/2],outline=PINK if rr==r else (255,160,230,255),width=5 if rr==r else 2)
  d.ellipse([60-34,py-34,60+34,py+34],outline=PINK,width=6);d.text((104,py-14),'PALM',fill=PINK,font=font)
  d.line([0,FEET,640,FEET],fill=PINK,width=4);d.text((420,FEET-40),'FEET (floor)',fill=PINK,font=font)
  d.text((20,1590-20),'',fill=PINK,font=font)
  lab=['ROW 1 (top): on her toes, arm all the way up','ROW 2: arm raised above her head','ROW 3: arm out at shoulder height','ROW 4 (bottom): arm out low'][r]
  d.rectangle([0,1610,640,1700],fill=(255,255,255,255));d.text((12,1625),lab,fill=PINK,font=font)
  c.convert('RGB').save(os.path.join(out,f'vanna-row{r}-template.png'))
print('ok',out)
