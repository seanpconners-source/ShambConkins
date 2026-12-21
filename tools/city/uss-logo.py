#!/usr/bin/env python3
"""Unlimited Savory Systems: the real logo (owner, Dec 21) -> the game's two USS pictures.

  python3 -I tools/city/uss-logo.py

  assets/originals/city/uss-real-logo.png (the company's square logo: two gold drops over 'unlimited SAVORY SYSTEMS' on navy)
  -> assets/city/ussign.webp   the roadside monument sign face: the logo on BLACK like the real sign (2.6 x 1.85 m face)
  -> assets/city/uss-logo.webp the lobby logo wall (slot 4.2 x 1.05 m): the logo on its own navy, centred
     (GPT's batch 5 brushed-metal version stays in assets/originals/city/uss-logo.png)
"""
import os
import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))


def main():
    src = Image.open(os.path.join(ROOT, 'assets/originals/city/uss-real-logo.png')).convert('RGB')
    a = np.asarray(src).astype(np.float32)
    navy = np.median(np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)]), 0)
    # how much of each pixel is logo (gold drops / cream letters) rather than navy: distance from navy, soft edge
    d = np.sqrt(((a - navy) ** 2).sum(2)); al = np.clip((d - 18) / 90, 0, 1)[..., None]
    # the logo's own colour (un-mixed from the navy) so it can sit on black
    fg = np.clip((a - navy * (1 - al)) / np.maximum(al, 1e-3), 0, 255)
    # crop to the logo with a margin
    ys, xs = np.where(al[..., 0] > .3); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    pad = 6; x0, y0 = max(0, x0 - pad), max(0, y0 - pad); x1, y1 = min(a.shape[1], x1 + pad), min(a.shape[0], y1 + pad)
    fg, al = fg[y0:y1, x0:x1], al[y0:y1, x0:x1]
    up = 4  # the source is small: upscale before placing
    def big(arr, ch):
        im = Image.fromarray(np.clip(arr if ch == 3 else arr[..., 0] * 255, 0, 255).astype(np.uint8))
        return np.asarray(im.resize((im.width * up, im.height * up), Image.LANCZOS)).astype(np.float32)
    FG, AL = big(fg, 3), big(al, 1)[..., None] / 255
    lh, lw = FG.shape[:2]

    def place(W, H, bg, k):
        out = np.ones((H, W, 3), np.float32) * np.array(bg, np.float32)
        h = int(H * k); w = int(lw * h / lh)
        f = np.asarray(Image.fromarray(FG.astype(np.uint8)).resize((w, h), Image.LANCZOS)).astype(np.float32)
        m = np.asarray(Image.fromarray((AL[..., 0] * 255).astype(np.uint8)).resize((w, h), Image.LANCZOS)).astype(np.float32)[..., None] / 255
        ox, oy = (W - w) // 2, (H - h) // 2
        out[oy:oy + h, ox:ox + w] = out[oy:oy + h, ox:ox + w] * (1 - m) + f * m
        return Image.fromarray(np.clip(out + .5, 0, 255).astype(np.uint8))

    place(1024, 728, (14, 14, 15), .72).save(os.path.join(ROOT, 'assets/city/ussign.webp'), lossless=True, method=6)
    place(1024, 256, tuple(navy), .86).save(os.path.join(ROOT, 'assets/city/uss-logo.webp'), lossless=True, method=6)
    print('ussign 1024x728 (black sign face), uss-logo 1024x256 (navy lobby wall)')


main()
