#!/usr/bin/env python3
"""Slow Ride shop front: widen GPT's door to a normal door width (owner Dec 21: "why is the door so thin?").

GPT painted the purple door 72 px = 0.53 m wide (the slot is 7.6 m over 1024 px). This remaps the columns so the door is
~121 px = 0.9 m: only the glass panes stretch (the handle stile and right stile keep their width), the two shop windows
each give up ~25 px, the pilasters move along unchanged; the door stays centred where it was.

  python3 -I tools/city/srfront-door.py            # assets/originals/city/srfront.png -> assets/city/srfront.webp (lossless)
"""
import os
import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
# (source x0, x1) -> (target x0, x1), piecewise linear, measured on GPT's srfront.png (1024 x 624)
SEG = [((0, 58), (0, 58)),          # left edge pilaster
       ((58, 380), (58, 355)),      # left shop window (squeezed a little)
       ((380, 420), (355, 395)),    # left pilaster
       ((420, 436), (395, 411)),    # door frame + handle stile (kept)
       ((436, 490), (411, 514)),    # door glass panes (stretched)
       ((490, 500), (514, 524)),    # right stile + frame (kept)
       ((500, 534), (524, 558)),    # right pilaster
       ((534, 821), (558, 821)),    # right shop window (squeezed a little)
       ((821, 1024), (821, 1024))]  # side entry, kept


def main():
    src = np.asarray(Image.open(os.path.join(ROOT, 'assets/originals/city/srfront.png')).convert('RGB')).astype(np.float32)
    H, W = src.shape[:2]
    sx = np.zeros(W, np.float32)
    for (a0, a1), (b0, b1) in SEG:
        for x in range(b0, b1):
            sx[x] = a0 + (x + .5 - b0) * (a1 - a0) / (b1 - b0) - .5
    x0 = np.clip(np.floor(sx).astype(int), 0, W - 1); x1 = np.clip(x0 + 1, 0, W - 1); f = (sx - np.floor(sx))[None, :, None]
    out = src[:, x0] * (1 - f) + src[:, x1] * f
    Image.fromarray(np.clip(out + .5, 0, 255).astype(np.uint8)).save(os.path.join(ROOT, 'assets/city/srfront.webp'), lossless=True, method=6)
    print('srfront: door 72 px (0.53 m) -> 121 px (0.90 m)')


main()
