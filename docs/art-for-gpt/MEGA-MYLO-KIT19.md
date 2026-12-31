# Mega Mylo: the big moments (kit 19, Dec 31)

Every world of the game now has one big scripted moment, like the best stages of the great 16-bit action games. Five of them run already. Four wait for a picture (the game leaves them out until it is there), and one shows a bell tower only once it is painted. **Six pictures, all new, nothing old is touched.** The game uses each one as you paint it: nothing will be cut, recoloured or patched afterwards. So each has to be finished and right by itself.

`refs/where-*.png` = the place in the game. The flat shape in them is only a PLACEHOLDER for size and place, never for the look. `refs/*-IN-THE-GAME.png` = finished pieces of the game: this is the style. `guides/` = size, cells, floor line, the space to fill.

| order | file | size | moment |
|---|---|---|---|
| 1 | **`wheel`** | 768 x 768, one picture | the giant prize wheel breaks off its axle in the mall and rolls after Mylo |
| 2 | **`bike`** | 512 x 384 (4 cells of 256 x 192, 2 in a row) | Mylo rides a light bike through the computer world |
| 3 | **`foe-hunter`** | 768 x 512 (4 cells of 384 x 256, 2 in a row) | a flying war machine hunts him with a searchlight |
| 4 | **`tanker`** | 640 x 576 (2 cells of 640 x 288, one under the other) | a tank truck crashes through the wall of the steel mill and freezes the molten steel |
| 5 | **`ice`** | 128 x 64 (2 cells of 64 x 64) | the frozen steel he runs over |
| 6 | **`tower`** | 400 x 960, one picture | the bell tower of the western town that falls down behind him |

**`wheel`**: THE GIANT PRIZE WHEEL of an old TV game show, hung up in a shopping mall. Seen exactly from the front. A PERFECT circle, 740 across, its middle exactly in the middle of the picture (the game rolls it over the floor, so an egg or a wheel that sits off centre would wobble). Twelve equal wedges in pink, violet, orange and gold; a thick dark steel rim with golden light bulbs all round, two of them dead; a heavy steel hub with a red star. Forty years old: dents, scratches, dust in the corners. Same colours as the painted wheel in `refs/bg-mall-IN-THE-GAME.png`, but brighter, because it is in FRONT and dangerous. No words, no numbers. The light must come evenly from everywhere (it turns).

**`bike`**: A LIGHT BIKE from inside a computer, from the side, driving to the RIGHT. Long and low: 220 long, 96 high, standing on the floor line (y 180 of the cell). Black glass body with thin glowing cyan lines, two closed wheels of light, a high curved windscreen and shield in front. **No rider: Mylo is drawn BEHIND it by the game** and looks out from the chest up. So the seat in the middle stays free, and a tank and a side plate cover the place where his legs are (see `refs/where-bike.png`). Our own design, not the one from the film. Cells: standing still with dim lines · riding 1 · riding 2 (the light in the wheels has turned, nothing else moves) · thrown into the air: nose up, sparks.

**`foe-hunter`**: THE HUNTER, as big as a bus, facing LEFT. Flat dark steel body like a crab, two round turbines on short wings that glow blue below, two guns under the nose, one round white searchlight in the middle of the belly. Mean, heavy, real machine. Our own design. Cells: hovering 1 · hovering 2 (the turbines tilt a little) · firing both guns, white fire at the muzzles · OVERHEATED: it hangs low, the plates on its back stand open and show the glowing ORANGE engine, steam. That last one must look different at first sight: it is the only moment he can hurt it.

**`tanker`**: A TANK TRUCK full of liquid frost, from the side, nose to the RIGHT, 620 long. Long polished steel tank with blue stripes and white frost on it, dark blue cab. In the style of `refs/truck-IN-THE-GAME.png`. Cells: crashing through a wall, wheels off the ground, headlights on, bricks and dust flying behind it (inside the cell) · after the crash, on its belly, nose crushed, the tank torn open in the middle, white and blue frost pouring out, ice crystals growing over the steel. No words, no signs, no driver.

**`ice`**: MOLTEN STEEL THAT HAS FROZEN SOLID. Two tiles that fill their cell to the last pixel (no transparent spot). `top` = the surface: a white and light blue crust with small frost needles at its upper edge, dark steel below. `deep` = dark blue-grey steel with ice cracks. `top` repeats sideways, `deep` sideways and downward, both WITHOUT a visible seam, and `deep` fits under `top`. Same pixel size as `refs/tiles-mill-IN-THE-GAME.png`.

**`tower`**: THE BELL TOWER of the western town from `refs/bg-saloon-IN-THE-GAME.png`, whole, from the side, standing on the bottom edge. Old grey-brown timber, crossed beams, an open belfry with a big bronze bell, a small pointed shingle roof, a rusty weather vane. Exactly upright and in the middle (the game tips it over from its foot). From the bottom edge to 20 pixels below the top.

## Rules
- PNG of exactly the size given, really transparent background (except `ice`), no guide lines, no words.
- Crisp big square pixels (3 x 3 for one art pixel, 4 x 4 in `ice`), dark outline, light from the upper left (except `wheel`). No blur, no soft edges, no straight cut at the edge of a cell.
- Nothing leaves its cell; what stands on the floor stands on the pink line of the guide.
- File name = the name in bold + .png. Folder: "Mega Mylo: Rise of the Machines — Art" on Drive, with an UPLOADS-GPT note (sizes, SHA256), as always.
- Kit 18 (Loki's armour) comes first: `mylo-looks` waits for Sean's yes. These six can be painted in between, they don't depend on it.
