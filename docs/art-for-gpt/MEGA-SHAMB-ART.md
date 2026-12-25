# Mega Shamb: Rise of the Machines: art kit

Made by `node tools/art-kit.mjs mega` from `src/data/kits/mega.js`: don't edit by hand. ✅ = already in the game (0 of 59).

## Paste this first

```
You are making the pictures for a game called "Mega Shamb: Rise of the Machines". The look of every picture: A side-view robot action game in crisp, high-resolution pixel-art style (big clean pixels, dark outlines, bright limited colours, two-tone shading), like a modern remake of an 8-bit classic. Our own designs only: never copy Mega Man, his bosses, or any film studio’s exact robot model.

I will give you one line at a time: a file name, an exact size in pixels and what it shows. Make exactly that one picture at exactly that size (or exactly 2x), save it under exactly that file name as PNG, then wait for the next. Follow the attached guide picture for sheets, but never draw its pink or grey marks. No signature, no watermark, no frame, no words unless the line gives the exact words. Transparent means real PNG transparency, not a painted checkerboard. Keep the same style, colours and light in all of them.
```

The game already works without these: every picture that arrives replaces the one the game draws itself, in any order. Upload finished files to `art-inbox/mega/` on GitHub or to the Drive folder "Mega Shamb: Rise of the Machines — Art" and tell Claude **"import the new art"**.

## 1. Logo (1)

Transparent background. Only the words given.

- ⬜ **`logo.png`** · 1600x700  
  The game logo as chunky blue and white pixel-metal lettering, exactly these words: MEGA SHAMB, with the smaller line RISE OF THE MACHINES under it.

## 2. Backdrops, each in three shapes (6)

Full pictures, no transparency. `name` = wide 16:9, `name-tall` = phone upright, `name-fold` = nearly square. Same scene and light, composed anew for each shape (not cropped).

- ⬜ **`title.png`** · 1920x1080  
  Title picture: a neon city of machines at night with giant robot silhouettes on the horizon; calm dark sky in the upper third for the logo (16:9)
- ⬜ **`title-tall.png`** · 1080x1920  
  Title picture: a neon city of machines at night with giant robot silhouettes on the horizon; calm dark sky in the upper third for the logo (phone upright: same scene, composed tall)
- ⬜ **`title-fold.png`** · 1504x1670  
  Title picture: a neon city of machines at night with giant robot silhouettes on the horizon; calm dark sky in the upper third for the logo (nearly square, open Galaxy Fold)
- ⬜ **`select.png`** · 1920x1080  
  Stage select backdrop: a dark control room wall of dim steel panels and small lights, very calm, no pictures or text (16:9)
- ⬜ **`select-tall.png`** · 1080x1920  
  Stage select backdrop: a dark control room wall of dim steel panels and small lights, very calm, no pictures or text (phone upright: same scene, composed tall)
- ⬜ **`select-fold.png`** · 1504x1670  
  Stage select backdrop: a dark control room wall of dim steel panels and small lights, very calm, no pictures or text (nearly square, open Galaxy Fold)

## 3. Figures and animation sheets (34)

Transparent background, everything in ONE picture of exactly this size. Each pose stays inside its own cell, same size and place in every cell, feet on the pink line. Where the guide shows a FACE circle leave the head away completely: neck or collar only. Never draw the pink or grey guide marks.

- ⬜ **`hero-p1.png`** · 1152x576 · 18 cells of 192x192, 6 per row · guide: `mega-templates/hero-p1-guide.png`  
  The hero, seen from the side facing RIGHT, NO HEAD (the game puts a real person’s face inside the helmet ring): blue robot armour, big boots, round arm cannon on the front arm. Same body, size and light in every pose.
- ⬜ **`hero-p2.png`** · 1152x576 · 18 cells of 192x192, 6 per row · guide: `mega-templates/hero-p2-guide.png`  
  The second hero, facing RIGHT, NO HEAD: the same poses in red and gold robot armour, slimmer build.
- ⬜ **`pickups.png`** · 768x96 · 8 cells of 96x96 · guide: `mega-templates/pickups-guide.png`  
  Pick-ups, one per cell, centred: big health capsule, small health capsule, big energy capsule, small energy capsule, a small helmet (extra life), an energy can, a golden bolt, a glowing blue shard.
- ⬜ **`boom.png`** · 1152x192 · 6 cells of 192x192 · guide: `mega-templates/boom-guide.png`  
  An explosion in six steps, centred: flash, fireball, ring, smoke, wisps, last sparks.
- ⬜ **`boss-ocp.png`** · 1280x640 · 8 cells of 320x320, 4 per row · guide: `mega-templates/boss-ocp-guide.png`  
  The boss "ED-209", facing LEFT, whole body, standing on the bottom line: a hulking two-legged police war machine: chicken-walker legs, no face, gun pods for arms, dark steel and grey-blue. Our own design, a parody tribute, same machine in every pose: idle, moving 1 and 2, two different attacks, jumping, hurt, dramatic entrance.
- ⬜ **`tiles-ocp.png`** · 1024x128 · 8 cells of 128x128 · guide: `mega-templates/tiles-ocp-guide.png`  
  Tiles for a dark corporate skyscraper, glass, brass and polished black stone, red warning lamps, a ruined Detroit skyline. Eight square tiles side by side that repeat without visible seams: floor top edge, floor inside, wall block, thin platform, ladder piece (transparent round it), spikes (transparent round them), a hazard or moving block that fits the place, dark back wall.
- ⬜ **`boss-mill.png`** · 1280x640 · 8 cells of 320x320, 4 per row · guide: `mega-templates/boss-mill-guide.png`  
  The boss "T-800", facing LEFT, whole body, standing on the bottom line: a chrome skeleton robot with glowing red eyes, half covered in burnt skin and a torn leather jacket. Our own design, a parody tribute, same machine in every pose: idle, moving 1 and 2, two different attacks, jumping, hurt, dramatic entrance.
- ⬜ **`tiles-mill.png`** · 1024x128 · 8 cells of 128x128 · guide: `mega-templates/tiles-mill-guide.png`  
  Tiles for a steel mill at night: catwalks, chains, glowing orange molten steel, sparks. Eight square tiles side by side that repeat without visible seams: floor top edge, floor inside, wall block, thin platform, ladder piece (transparent round it), spikes (transparent round them), a hazard or moving block that fits the place, dark back wall.
- ⬜ **`boss-ship.png`** · 1280x640 · 8 cells of 320x320, 4 per row · guide: `mega-templates/boss-ship-guide.png`  
  The boss "HAL", facing LEFT, whole body, standing on the bottom line: a big round machine core: one glowing red lens eye in a black and silver plate, with four white robot arms. Our own design, a parody tribute, same machine in every pose: idle, moving 1 and 2, two different attacks, jumping, hurt, dramatic entrance.
- ⬜ **`tiles-ship.png`** · 1024x128 · 8 cells of 128x128 · guide: `mega-templates/tiles-ship-guide.png`  
  Tiles for a clean white 1968-style spaceship: rounded corridors, soft light panels, red lens eyes on black plates. Eight square tiles side by side that repeat without visible seams: floor top edge, floor inside, wall block, thin platform, ladder piece (transparent round it), spikes (transparent round them), a hazard or moving block that fits the place, dark back wall.
- ⬜ **`boss-cygnus.png`** · 1280x640 · 8 cells of 320x320, 4 per row · guide: `mega-templates/boss-cygnus-guide.png`  
  The boss "Maximilian", facing LEFT, whole body, standing on the bottom line: a floating dark red armoured robot with a single red visor slit and spinning blades for hands. Our own design, a parody tribute, same machine in every pose: idle, moving 1 and 2, two different attacks, jumping, hurt, dramatic entrance.
- ⬜ **`tiles-cygnus.png`** · 1024x128 · 8 cells of 128x128 · guide: `mega-templates/tiles-cygnus-guide.png`  
  Tiles for a gothic glass and iron ghost ship at the edge of a black hole, deep blue and blood red. Eight square tiles side by side that repeat without visible seams: floor top edge, floor inside, wall block, thin platform, ladder piece (transparent round it), spikes (transparent round them), a hazard or moving block that fits the place, dark back wall.
- ⬜ **`boss-saloon.png`** · 1280x640 · 8 cells of 320x320, 4 per row · guide: `mega-templates/boss-saloon-guide.png`  
  The boss "The Gunslinger", facing LEFT, whole body, standing on the bottom line: a robot cowboy all in black, silver eyes, faceplate half off with circuits inside, two revolvers. Our own design, a parody tribute, same machine in every pose: idle, moving 1 and 2, two different attacks, jumping, hurt, dramatic entrance.
- ⬜ **`tiles-saloon.png`** · 1024x128 · 8 cells of 128x128 · guide: `mega-templates/tiles-saloon-guide.png`  
  Tiles for a robot theme-park western town: saloon fronts, and behind torn walls wires, relays and coolant pipes. Eight square tiles side by side that repeat without visible seams: floor top edge, floor inside, wall block, thin platform, ladder piece (transparent round it), spikes (transparent round them), a hazard or moving block that fits the place, dark back wall.
- ⬜ **`boss-mall.png`** · 1280x640 · 8 cells of 320x320, 4 per row · guide: `mega-templates/boss-mall-guide.png`  
  The boss "The Killbot", facing LEFT, whole body, standing on the bottom line: a small tank-tracked security robot with a red visor, claw arms and a head laser. Our own design, a parody tribute, same machine in every pose: idle, moving 1 and 2, two different attacks, jumping, hurt, dramatic entrance.
- ⬜ **`tiles-mall.png`** · 1024x128 · 8 cells of 128x128 · guide: `mega-templates/tiles-mall-guide.png`  
  Tiles for a closed 1980s shopping mall at night: neon signs, escalators, palms in pots, pink and turquoise. Eight square tiles side by side that repeat without visible seams: floor top edge, floor inside, wall block, thin platform, ladder piece (transparent round it), spikes (transparent round them), a hazard or moving block that fits the place, dark back wall.
- ⬜ **`boss-truckstop.png`** · 2048x768 · 8 cells of 512x384, 4 per row · guide: `mega-templates/boss-truckstop-guide.png`  
  The boss "The Goblin Truck", facing LEFT, whole body, standing on the bottom line: a big black semi truck with a giant evil green grinning goblin face on the grille, seen from the side. Our own design, a parody tribute, same machine in every pose: idle, moving 1 and 2, two different attacks, jumping, hurt, dramatic entrance.
- ⬜ **`tiles-truckstop.png`** · 1024x128 · 8 cells of 128x128 · guide: `mega-templates/tiles-truckstop-guide.png`  
  Tiles for a highway truck stop at dusk: diner, fuel pumps, stacked tyres, toy-company trailers. Eight square tiles side by side that repeat without visible seams: floor top edge, floor inside, wall block, thin platform, ladder piece (transparent round it), spikes (transparent round them), a hazard or moving block that fits the place, dark back wall.
- ⬜ **`boss-grid.png`** · 1280x640 · 8 cells of 320x320, 4 per row · guide: `mega-templates/boss-grid-guide.png`  
  The boss "The Master Program", facing LEFT, whole body, standing on the bottom line: a tall rotating red cylinder with a stern glowing face made of light, ringed by floating discs. Our own design, a parody tribute, same machine in every pose: idle, moving 1 and 2, two different attacks, jumping, hurt, dramatic entrance.
- ⬜ **`tiles-grid.png`** · 1024x128 · 8 cells of 128x128 · guide: `mega-templates/tiles-grid-guide.png`  
  Tiles for a computer world: black glass, glowing cyan and orange circuit lines, floating data blocks. Eight square tiles side by side that repeat without visible seams: floor top edge, floor inside, wall block, thin platform, ladder piece (transparent round it), spikes (transparent round them), a hazard or moving block that fits the place, dark back wall.
- ⬜ **`boss-core.png`** · 2048x768 · 8 cells of 512x384, 4 per row · guide: `mega-templates/boss-core-guide.png`  
  The boss "Skynet Core", facing LEFT, whole body, standing on the bottom line: a giant machine brain in a glass and steel dome with a chrome skull face and cable arms. Our own design, a parody tribute, same machine in every pose: idle, moving 1 and 2, two different attacks, jumping, hurt, dramatic entrance.
- ⬜ **`tiles-core.png`** · 1024x128 · 8 cells of 128x128 · guide: `mega-templates/tiles-core-guide.png`  
  Tiles for a machine fortress in a ruined future: black metal, blue plasma tubes, skull-shaped vents. Eight square tiles side by side that repeat without visible seams: floor top edge, floor inside, wall block, thin platform, ladder piece (transparent round it), spikes (transparent round them), a hazard or moving block that fits the place, dark back wall.
- ⬜ **`foe-walker.png`** · 640x160 · 4 cells of 160x160 · guide: `mega-templates/foe-walker-guide.png`  
  A small enemy, facing LEFT, standing on the bottom line (fliers centred): a small two-legged gun walker. Three animation steps and one attack pose.
- ⬜ **`foe-drone.png`** · 640x160 · 4 cells of 160x160 · guide: `mega-templates/foe-drone-guide.png`  
  A small enemy, facing LEFT, standing on the bottom line (fliers centred): a round flying camera drone with a red eye. Three animation steps and one attack pose.
- ⬜ **`foe-hopper.png`** · 640x160 · 4 cells of 160x160 · guide: `mega-templates/foe-hopper-guide.png`  
  A small enemy, facing LEFT, standing on the bottom line (fliers centred): a hopping spring-legged toolbox robot. Three animation steps and one attack pose.
- ⬜ **`foe-shield.png`** · 640x160 · 4 cells of 160x160 · guide: `mega-templates/foe-shield-guide.png`  
  A small enemy, facing LEFT, standing on the bottom line (fliers centred): a rolling robot behind a big riot shield. Three animation steps and one attack pose.
- ⬜ **`foe-turret.png`** · 640x160 · 4 cells of 160x160 · guide: `mega-templates/foe-turret-guide.png`  
  A small enemy, facing LEFT, standing on the bottom line (fliers centred): a wall gun turret with a red eye, open and closed. Three animation steps and one attack pose.
- ⬜ **`foe-crawler.png`** · 640x160 · 4 cells of 160x160 · guide: `mega-templates/foe-crawler-guide.png`  
  A small enemy, facing LEFT, standing on the bottom line (fliers centred): a low crab robot with saw arms. Three animation steps and one attack pose.
- ⬜ **`foe-gunner.png`** · 640x160 · 4 cells of 160x160 · guide: `mega-templates/foe-gunner-guide.png`  
  A small enemy, facing LEFT, standing on the bottom line (fliers centred): a skinny chrome soldier robot with a rifle. Three animation steps and one attack pose.
- ⬜ **`foe-bomber.png`** · 640x160 · 4 cells of 160x160 · guide: `mega-templates/foe-bomber-guide.png`  
  A small enemy, facing LEFT, standing on the bottom line (fliers centred): a flying robot carrying a bomb. Three animation steps and one attack pose.
- ⬜ **`foe-mine.png`** · 640x160 · 4 cells of 160x160 · guide: `mega-templates/foe-mine-guide.png`  
  A small enemy, facing LEFT, standing on the bottom line (fliers centred): a spiky floating mine, dark and lit. Three animation steps and one attack pose.
- ⬜ **`foe-cowbot.png`** · 640x160 · 4 cells of 160x160 · guide: `mega-templates/foe-cowbot-guide.png`  
  A small enemy, facing LEFT, standing on the bottom line (fliers centred): a rusty robot cowboy with one pistol. Three animation steps and one attack pose.
- ⬜ **`foe-tracker.png`** · 640x160 · 4 cells of 160x160 · guide: `mega-templates/foe-tracker-guide.png`  
  A small enemy, facing LEFT, standing on the bottom line (fliers centred): a small tank-tracked mall robot. Three animation steps and one attack pose.
- ⬜ **`foe-disc.png`** · 640x160 · 4 cells of 160x160 · guide: `mega-templates/foe-disc-guide.png`  
  A small enemy, facing LEFT, standing on the bottom line (fliers centred): a glowing program warrior throwing a disc of light. Three animation steps and one attack pose.

## 5. Icons (9)

Transparent background, one thing in the middle with a thin dark outline, readable at 40 pixels.

- ⬜ **`w-auto.png`** · 256x256  
  Weapon icon: twin rapid-fire gun pods.
- ⬜ **`w-molten.png`** · 256x256  
  Weapon icon: a glowing drop of molten steel.
- ⬜ **`w-pod.png`** · 256x256  
  Weapon icon: a white round-cornered door panel with a red light.
- ⬜ **`w-blades.png`** · 256x256  
  Weapon icon: two crossed spinning steel blades.
- ⬜ **`w-draw.png`** · 256x256  
  Weapon icon: a silver revolver with a muzzle flash.
- ⬜ **`w-eye.png`** · 256x256  
  Weapon icon: a pink zigzag laser beam bouncing off a corner.
- ⬜ **`w-rig.png`** · 256x256  
  Weapon icon: a green grinning truck grille with speed lines.
- ⬜ **`w-ring.png`** · 256x256  
  Weapon icon: a glowing cyan disc of light.
- ⬜ **`w-buster.png`** · 256x256  
  Weapon icon: a blue arm cannon.

## 6. Repeating textures (9)

No transparency. The left edge must continue at the right edge (textures also top to bottom). Even light, no big single feature that would show the repeat.

- ⬜ **`bg-ocp.png`** · 2048x1024  
  Far background for the stage, a dark corporate skyscraper, glass, brass and polished black stone, red warning lamps, a ruined Detroit skyline. Repeats left to right without a seam, darker and softer than the foreground, no floor line, no characters.
- ⬜ **`bg-mill.png`** · 2048x1024  
  Far background for the stage, a steel mill at night: catwalks, chains, glowing orange molten steel, sparks. Repeats left to right without a seam, darker and softer than the foreground, no floor line, no characters.
- ⬜ **`bg-ship.png`** · 2048x1024  
  Far background for the stage, a clean white 1968-style spaceship: rounded corridors, soft light panels, red lens eyes on black plates. Repeats left to right without a seam, darker and softer than the foreground, no floor line, no characters.
- ⬜ **`bg-cygnus.png`** · 2048x1024  
  Far background for the stage, a gothic glass and iron ghost ship at the edge of a black hole, deep blue and blood red. Repeats left to right without a seam, darker and softer than the foreground, no floor line, no characters.
- ⬜ **`bg-saloon.png`** · 2048x1024  
  Far background for the stage, a robot theme-park western town: saloon fronts, and behind torn walls wires, relays and coolant pipes. Repeats left to right without a seam, darker and softer than the foreground, no floor line, no characters.
- ⬜ **`bg-mall.png`** · 2048x1024  
  Far background for the stage, a closed 1980s shopping mall at night: neon signs, escalators, palms in pots, pink and turquoise. Repeats left to right without a seam, darker and softer than the foreground, no floor line, no characters.
- ⬜ **`bg-truckstop.png`** · 2048x1024  
  Far background for the stage, a highway truck stop at dusk: diner, fuel pumps, stacked tyres, toy-company trailers. Repeats left to right without a seam, darker and softer than the foreground, no floor line, no characters.
- ⬜ **`bg-grid.png`** · 2048x1024  
  Far background for the stage, a computer world: black glass, glowing cyan and orange circuit lines, floating data blocks. Repeats left to right without a seam, darker and softer than the foreground, no floor line, no characters.
- ⬜ **`bg-core.png`** · 2048x1024  
  Far background for the stage, a machine fortress in a ruined future: black metal, blue plasma tubes, skull-shaped vents. Repeats left to right without a seam, darker and softer than the foreground, no floor line, no characters.
