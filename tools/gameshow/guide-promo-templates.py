# Templates for the TV guide promo stills (The Game Show Channel, src/engines/tpir/guide.js; slots in src/data/showSprites.js):
# 640x480 opaque, the bottom quarter marked (the guide writes yellow text over it). Writes docs/art-for-gpt/guide-promo-templates/.
#   python3 tools/gameshow/guide-promo-templates.py [slot ...]
import sys,os
from PIL import Image,ImageDraw,ImageFont
SLOTS=sys.argv[1:] or ['guide-promo-millionaire','guide-promo-buffboys','guide-promo-wheel','guide-promo-newlywed','guide-promo-roast','guide-promo-pictionary']
OUT='docs/art-for-gpt/guide-promo-templates';os.makedirs(OUT,exist_ok=True)
def font(px):
    for f in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf','DejaVuSans-Bold.ttf']:
        try:return ImageFont.truetype(f,px)
        except OSError:pass
    return ImageFont.load_default()
for slot in SLOTS:
    im=Image.new('RGB',(640,480),(118,118,124));d=ImageDraw.Draw(im)
    for x in range(0,640,40):d.line([(x,0),(x,480)],fill=(128,128,134))
    for y in range(0,480,40):d.line([(0,y),(640,y)],fill=(128,128,134))
    d.rectangle([0,360,639,479],fill=(70,70,80))
    for x in range(-480,640,24):d.line([(x,479),(x+120,360)],fill=(84,84,96),width=3)
    d.text((320,412),'KEEP CALM: the guide writes yellow text here',font=font(16),fill=(255,240,120),anchor='mm')
    d.text((320,180),slot,font=font(26),fill=(255,255,255),anchor='mm')
    d.text((320,220),'640 x 480 · opaque · 4:3 TV still',font=font(16),fill=(230,230,236),anchor='mm')
    d.rectangle([0,0,639,479],outline=(255,255,255),width=3)
    im.save(f'{OUT}/{slot}-template.png');print('wrote',slot)
