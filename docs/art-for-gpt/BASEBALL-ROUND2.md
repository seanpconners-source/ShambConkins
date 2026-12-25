# Baseball round 2: art kit

Made by `node tools/baseball-round2-kit.mjs`: don't edit by hand. The baseball games now play in five 3D ballparks with your pixel players. Everything below already
has a stand-in in the game, so make them in any order.

## A. Player poses (pixel art, the same style as your first sheets)

```
You are making pixel-art sprite sheets for a baseball video game. Copy the style of the old sheet I attach exactly: chunky 16-bit pixel art, dark outlines, red jersey with white piping, white pants with a red stripe, red socks,
black cleats, big arms. I attach a template: a grid of frames. Fill every light cell with one drawing, keep the size of the grid exactly, leave the dark cells empty. The players have NO HEAD: draw a bare neck that ends where the
blue oval begins (the game puts a photo face there, turned the way the oval is turned). Feet or body rest on the red line. Players face RIGHT. Transparent background, no text, no grid lines in the finished picture.
```

### ⬜ `fielder2-p1.png` (and `fielder2-p2.png`, the same in blue) · 1280 x 1024
Attach `fielder2-p1-template.png` and the matching old sheet (`assets/baseball/fielder-p1.png`) for the style.
- row 1, 3 frames: **dive**: a flat-out dive to the right, both feet off the ground, glove hand stretched out in front: take-off, full stretch, sliding on the belly
- row 2, 3 frames: **jump**: a leap straight up with the glove reaching high: crouch, full stretch, coming down
- row 3, 4 frames: **cheer**: jumping for joy, both arms up (4 frame loop)
- row 4, 2 frames: **tag**: leaning down to tag a runner with the glove at the ground: reach, touch

### ⬜ `runner-p1.png` (and `runner-p2.png`, the same in blue) · 1920 x 1024
Attach `runner-p1-template.png` and the matching old sheet (`assets/baseball/fielder-p1.png`) for the style.
- row 1, 6 frames: **run**: a flat-out sprint to the right, NO GLOVE, bare hands (6 frame loop)
- row 2, 2 frames: **stand**: waiting off the base, knees bent, hands on the thighs, no glove (2 frame loop)
- row 3, 3 frames: **slide**: a feet-first slide to the right, leaning back, one leg out, one hand up: drop, slide, stop
- row 4, 4 frames: **cheer**: jumping for joy, fists up, no glove (4 frame loop)

### ⬜ `batter2-p1.png` (and `batter2-p2.png`, the same in blue) · 1680 x 1032
Attach `batter2-p1-template.png` and the matching old sheet (`assets/baseball/batter-p1.png`) for the style.
- row 1, 2 frames: **bunt**: squared round to bunt: the bat held level in front of the chest, barrel to the RIGHT (2 frame loop)
- row 2, 5 frames: **flip**: just hit a home run: finish the swing, look up, throw the bat away with one hand, point at the sky, start to jog (5 frames)
- row 3, 4 frames: **sad**: just struck out: staring, dropping the bat, head down, walking off (4 frames)

## B. The parks

```
You are painting background pieces for a baseball video game: rich, detailed, modern illustration with a slightly painterly look. No people close up, no players, no real brands or team logos.
```

Attach the two `park-<name>-ref` pictures of that park each time (how the game looks now).

### MUNICIPAL STADIUM (Major League)
- ⬜ `park-municipal-wall.png` · 2048 x 128, a long strip seen straight on: a big green padded outfield wall with bright old-school baseball ads (our own joke brands: HARRY’S, WILD THING, JOBU RUM, DORN HOMES, FIGHT MILK, PIZZA PLANET, BRAWNDO, POLK HIGH), yellow line along the top.
- ⬜ `park-municipal-back.png` · 2048 x 256, a wide strip with a TRANSPARENT sky, everything standing on the bottom edge: a big city skyline at night with lit windows, seen over the stands.

### THE CORNFIELD (Field of Dreams)
- (no wall picture)
- ⬜ `park-corn-back.png` · 2048 x 256, a wide strip with a TRANSPARENT sky, everything standing on the bottom edge: an Iowa farm at dusk: endless corn, a white farmhouse with a porch, a red barn, a silo, dark trees, hills.

### THE SANDLOT (The Sandlot)
- ⬜ `park-sandlot-wall.png` · 2048 x 128, a long strip seen straight on: an old wooden plank fence, patched, sun-bleached, knotholes, a baseball stuck in it, a warning sign about the dog.
- ⬜ `park-sandlot-back.png` · 2048 x 256, a wide strip with a TRANSPARENT sky, everything standing on the bottom edge: a sunny 1960s neighbourhood: small houses, big trees, a treehouse, washing lines, a water tower.

### THE IVY (Rookie of the Year)
- ⬜ `park-ivy-wall.png` · 2048 x 128, a long strip seen straight on: a red brick wall thick with green ivy, a yellow distance number here and there, a thin yellow line along the top.
- ⬜ `park-ivy-back.png` · 2048 x 256, a wide strip with a TRANSPARENT sky, everything standing on the bottom edge: brick apartment houses with fans on rooftop bleachers in the late afternoon, city towers far behind.

### POWER PLANT FIELD (The Simpsons)
- ⬜ `park-plant-wall.png` · 2048 x 128, a long strip seen straight on: a company-softball wall with cartoon ads (our own joke brands: DUFF, KRUSTY BURGER, NUKE’M, BUZZ COLA, KWIK-E-MART, DONUTS, LASER TAG, STEAMED HAMS).
- ⬜ `park-plant-back.png` · 2048 x 256, a wide strip with a TRANSPARENT sky, everything standing on the bottom edge: a small cartoon town in golden light with two huge cooling towers steaming, power lines, a tyre fire far away.

Upload to `art-inbox/baseball/` on GitHub (or attach them in chat). Claude halves the sheets to the frame size (nearest pixel) and puts everything into `assets/baseball/`.
