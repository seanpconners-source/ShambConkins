# Seanic: Shamb Vegas Zone: art kit

Made by `node tools/art-kit.mjs vegas` from `src/data/kits/vegas.js`: don't edit by hand. ✅ = already in the game (0 of 42).

## Paste this first

```
You are making the pictures for a game called "Seanic: Shamb Vegas Zone". The look of every picture: A neon casino city at night in the spirit of a 1990s 16-bit platform game, redrawn as crisp modern art: glossy, saturated, thick dark outlines, violet night, hot pink and cyan neon, gold trim, warm marquee bulbs. Everything is our own design: no real casino names, no existing game characters or sprites.

I will give you one line at a time: a file name, an exact size in pixels and what it shows. Make exactly that one picture at exactly that size (or exactly 2x), save it under exactly that file name as PNG, then wait for the next. Follow the attached guide picture for sheets, but never draw its pink or grey marks. No signature, no watermark, no frame, no words unless the line gives the exact words. Transparent means real PNG transparency, not a painted checkerboard. Keep the same style, colours and light in all of them.
```

The `-ref.png` pictures show how the game draws each one now: same layout, same size, same place in the frame. Make them far better, keep where things sit.

The game already works without these: every picture that arrives replaces the one the game draws itself, in any order. Upload finished files to `art-inbox/vegas/` on GitHub or to the Drive folder "Seanic: Shamb Vegas Zone — Art" and tell Claude **"import the new art"**.

## 3. Figures and animation sheets (10)

Transparent background, everything in ONE picture of exactly this size. Each pose stays inside its own cell, same size and place in every cell, feet on the pink line. Where the guide shows a FACE circle leave the head away completely: neck or collar only. Never draw the pink or grey guide marks.

- ⬜ **`city-roller.png`** · 768x480 · 12 cells of 192x160, 4 per row · guide: `vegas-templates/city-roller-guide.png`  
  robot: a poker chip on edge with angry eyes and a drill nose, rolling right. Rows: roll (4), rev (2), charge (4)
- ⬜ **`city-dealer.png`** · 768x576 · 12 cells of 192x192, 4 per row · guide: `vegas-templates/city-dealer-guide.png`  
  robot croupier clinging to a neon pole (pole not drawn), throwing playing cards. Rows: idle (2), climb (4), throw (4)
- ⬜ **`city-cannon.png`** · 576x576 · 9 cells of 192x192, 3 per row · guide: `vegas-templates/city-cannon-guide.png`  
  robot dice cup standing on the ground: lid shut, opening, spitting two dice. Rows: closed (2), open (3), spit (2)
- ⬜ **`city-drone.png`** · 768x320 · 8 cells of 192x160, 4 per row · guide: `vegas-templates/city-drone-guide.png`  
  robot flying roulette ball / cocktail tray with a propeller; dive = nose down. Rows: fly (4), dive (2)
- ⬜ **`city-miniboss.png`** · 2560x1536 · 16 cells of 640x384, 4 per row · guide: `vegas-templates/city-miniboss-guide.png`  
  a flying roulette table with a glass dome for the pilot face and two flame jets underneath. Rows: hover (2), attack (4), hit (1), wreck (3). The round glass dome stays EMPTY where the FACE circle is: a real character’s face goes there
- ⬜ **`city-die.png`** · 256x64 · 4 cells of 64x64 · guide: `vegas-templates/city-die-guide.png`  
  a tumbling red die. Rows: spin (4)
- ⬜ **`city-lamp.png`** · 384x128 · 4 cells of 96x128 · guide: `vegas-templates/city-lamp-guide.png`  
  small marquee lamp on a post, bulbs chasing round. Rows: sway (4)
- ⬜ **`city-bumper.png`** · 448x672 · 6 cells of 224x224, 2 per row · guide: `vegas-templates/city-bumper-guide.png`  
  round pinball bumpers: poker chip, star, dice; second frame = lit up, just hit. Rows: chip (2), star (2), dice (2)
- ⬜ **`city-reels.png`** · 128x1152 · 9 cells of 128x128, 1 per row · guide: `vegas-templates/city-reels-guide.png`  
  slot machine symbols, one per row. Rows: skull (1), ring (1), bell (1), bar (1), star (1), seven (1), dice (1), chips (1), cards (1)
- ⬜ **`city-house.png`** · 1024x1728 · 6 cells of 512x576, 2 per row · guide: `vegas-templates/city-house-guide.png`  
  THE HOUSE: a flying slot machine with arms, a glass dome on top for the pilot face, three reel windows (left empty/black), a coin door that hangs open in the open row. Rows: shut (2), open (2), wreck (2). The round glass dome stays EMPTY where the FACE circle is: a real character’s face goes there

## 4. Single things (28)

Transparent background (real alpha), one thing, filling the picture, no floor and no shadow box round it.

- ⬜ **`city-rail.png`** · 256x128  
  top edge of the ground: gold rail with marquee bulbs standing above the anchor line, velvet band below. The left and right edges must join up (it repeats sideways). Anchor (the point that sits on the game’s ground line): 0, 32 px
- ⬜ **`city-under.png`** · 256x64  
  underside edge of overhangs: gold trim with a pink neon tube. The left and right edges must join up (it repeats sideways). Anchor (the point that sits on the game’s ground line): 0, 0 px
- ⬜ **`city-haze.png`** · 2048x256  
  thin clouds lit pink from below. The left and right edges must join up (it repeats sideways). Anchor (the point that sits on the game’s ground line): 0, 0 px
- ⬜ **`city-skyline.png`** · 2048x384  
  far skyline, tiny lit windows. The left and right edges must join up (it repeats sideways). Anchor (the point that sits on the game’s ground line): 0, 384 px
- ⬜ **`city-far.png`** · 2048x512  
  casino hotels with neon trim (no real names). The left and right edges must join up (it repeats sideways). Anchor (the point that sits on the game’s ground line): 0, 512 px
- ⬜ **`city-near.png`** · 2048x640  
  near rooftops, water tanks, palms, dark with neon edges. The left and right edges must join up (it repeats sideways). Anchor (the point that sits on the game’s ground line): 0, 640 px
- ⬜ **`city-palm.png`** · 384x640  
  palm with a spiral of string lights. Anchor (the point that sits on the game’s ground line): 192, 640 px
- ⬜ **`city-palm-2.png`** · 448x704  
  neon-tube palm sign. Anchor (the point that sits on the game’s ground line): 192, 704 px
- ⬜ **`city-planter.png`** · 192x128  
  velvet rope between two gold posts. Anchor (the point that sits on the game’s ground line): 96, 128 px
- ⬜ **`city-bollard.png`** · 128x256  
  gold lion or fountain statue on a pedestal. Anchor (the point that sits on the game’s ground line): 64, 256 px
- ⬜ **`city-platform.png`** · 256x128  
  floating platform, flat gold top at the anchor line, neon underneath. Anchor (the point that sits on the game’s ground line): 128, 32 px
- ⬜ **`city-card.png`** · 384x80  
  a playing card lying flat, seen from the front edge: the platform that turns over. Anchor (the point that sits on the game’s ground line): 192, 8 px
- ⬜ **`city-cork-band.png`** · 256x96  
  corkscrew track strip, bulbs along the top edge. The left and right edges must join up (it repeats sideways). Anchor (the point that sits on the game’s ground line): 0, 48 px
- ⬜ **`city-cork-post.png`** · 64x960  
  chrome and neon post holding a corkscrew end. Anchor (the point that sits on the game’s ground line): 32, 0 px
- ⬜ **`city-pole.png`** · 128x256  
  the neon pole the dealer robot climbs, repeats downwards. It repeats in both directions. Anchor (the point that sits on the game’s ground line): 64, 0 px
- ⬜ **`city-card-shot.png`** · 64x64  
  a thrown playing card. Anchor (the point that sits on the game’s ground line): 32, 32 px
- ⬜ **`city-flipper.png`** · 384x112  
  pinball flipper pointing right, pivot at the anchor. Anchor (the point that sits on the game’s ground line): 48, 56 px
- ⬜ **`city-plunger.png`** · 192x128  
  spring-loaded launch pad, red top at the anchor line. Anchor (the point that sits on the game’s ground line): 96, 24 px
- ⬜ **`city-wheel.png`** · 640x640  
  roulette wheel seen face on, 156 px across. Anchor (the point that sits on the game’s ground line): 320, 320 px
- ⬜ **`city-slots.png`** · 384x416  
  big slot machine cage: three black reel windows in a row at the top (x 14-34, 38-58, 62-82, y 14-38), an open round glass chamber below for the runner. Anchor (the point that sits on the game’s ground line): 192, 208 px
- ⬜ **`city-chip-shot.png`** · 96x96  
  rolling casino chip. Anchor (the point that sits on the game’s ground line): 48, 48 px
- ⬜ **`city-dice-shot.png`** · 112x112  
  big falling die. Anchor (the point that sits on the game’s ground line): 56, 56 px
- ⬜ **`city-sign-1.png`** · 320x800  
  tall neon street sign on a post, 1 of 6 (words SHAMB VEGAS). Anchor (the point that sits on the game’s ground line): 160, 800 px
- ⬜ **`city-sign-2.png`** · 320x800  
  tall neon sign (LOKI'S LOUNGE). Anchor (the point that sits on the game’s ground line): 160, 800 px
- ⬜ **`city-sign-3.png`** · 320x800  
  tall neon sign (MYLO'S PALACE). Anchor (the point that sits on the game’s ground line): 160, 800 px
- ⬜ **`city-sign-4.png`** · 320x800  
  tall neon sign (KC ROYALE). Anchor (the point that sits on the game’s ground line): 160, 800 px
- ⬜ **`city-sign-5.png`** · 320x800  
  tall neon sign (JACKPOT). Anchor (the point that sits on the game’s ground line): 160, 800 px
- ⬜ **`city-sign-6.png`** · 320x800  
  tall neon sign (24 HR CHAPEL). Anchor (the point that sits on the game’s ground line): 160, 800 px

## 6. Repeating textures (4)

No transparency. The left edge must continue at the right edge (textures also top to bottom). Even light, no big single feature that would show the repeat.

- ⬜ **`city-panel.png`** · 256x256  
  inside of the ground: deep purple casino wall panels with thin gold inlay. It repeats in both directions
- ⬜ **`city-wall.png`** · 256x256  
  breakable wall: stacked casino chips / glass bricks. It repeats in both directions
- ⬜ **`city-sky.png`** · 2048x896  
  night sky, violet to hot pink at the horizon, stars, one big moon. The left and right edges must join up (it repeats sideways)
- ⬜ **`city-bay.png`** · 2048x192  
  dark water with neon reflections. The left and right edges must join up (it repeats sideways)
