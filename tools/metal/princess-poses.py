# The King's daughter's extra poses (GPT's PNGs, assets/originals/metal/princess-<pose>.png) -> assets/art/metal, every pixel as painted, lossless.
# princess-face (4 cells: idle talk smirk angry) also gives the character's moods. python3 -I tools/metal/princess-poses.py
import os
from PIL import Image
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../assets/')
for n in ('stand','sit','shoot','point','face','ride','ride-back','jump'):
    f=R+'originals/metal/princess-%s.png'%n
    if os.path.exists(f):Image.open(f).convert('RGBA').save(R+'art/metal/princess-%s.webp'%n,lossless=True,quality=100,method=6);print(n)
for n in ('page-princess-1','page-princess-2'):Image.open(R+'originals/metal/%s.png'%n).convert('RGB').save(R+'art/metal/%s.webp'%n,lossless=True,quality=100,method=6)
im=Image.open(R+'originals/metal/princess-face.png').convert('RGBA')
for i,m in ((0,''),(1,'.silly'),(2,'.win'),(3,'.angry')):
    im.crop((i*480,0,i*480+480,480)).save(R+'portraits/kings-daughter%s.webp'%m,lossless=True,quality=100)
