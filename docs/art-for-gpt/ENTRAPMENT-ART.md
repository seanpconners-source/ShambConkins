# Entrapment · The Laser Gallery: art brief (paste this to GPT)

**The game:** the 1999 heist film *Entrapment*. A cat burglar in a **tight black leather catsuit** races through laser
galleries against a **Bond-style bomb timer**, seen from the **side**: she sprints, bends, limbos, crawls, dives and rolls
under and over red laser beams. Behind a glass wall there is a whole hall full of moving lasers rushing past (just the
building: they never trip anything). Four jobs, one look each:
**castle** (Mac's castle on a Scottish island), **tower** (the Rembrandt gallery 50 floors up in New York at night),
**palace** (Bedford Palace: red lacquer and gold, the Chinese gold mask), **vault** (the Petronas Towers vault at midnight).
**Look:** slick, dark, cinematic late-90s heist movie. Moody lighting, glossy surfaces, deep shadows, a red/crimson glow.
Our own designs: no film stills, no real actors' likenesses, no logos. Crisp at phone size. Real transparency (alpha) where
asked. **Never paint laser beams into anything** (the game draws and animates all of them).

The templates are in `entrapment-templates/` (one per picture, exact size, pink guides). Hand back each picture as a PNG
named exactly like its slot (e.g. `far-castle.png`, `suit-torso.png`).

## 1. The thief's catsuit (most important): 6 cut-out parts
The game moves a skeleton and lays one picture along each bone, so these few parts cover every pose, flip and roll
(`suit-reference.png` shows all the poses the game makes with them). **The face is the player's own photo**: no head part.

Rules for every part:
- Drawn **upright, seen from the SIDE, facing RIGHT** (front of the body = the right side of the picture).
- The two pink **pins** sit on the centre line: **pin A = the upper joint, pin B = the lower joint**. Put the joints exactly
  there; anything past a pin (shoulder roundness, the glove, the boot) can stick out beyond it.
- Same person, same scale across all parts: slim, athletic woman. **Tight black leather**: glossy highlights along the
  limbs, subtle seams, a front zip on the torso, thin utility belt at the hips, black leather gloves, black heeled ankle boots.
- Transparent background. No shadow. The faint grey shape is our stand-in limb: match its length, make it look amazing.

| Slot | Size | Pin A → pin B |
|---|---|---|
| `suit-torso` | 256 x 576 | base of the neck → hips (shoulder just under A, belt at B) |
| `suit-upper-arm` | 128 x 288 | shoulder → elbow |
| `suit-forearm` | 128 x 320 | elbow → wrist; the gloved hand hangs below B, fingers together |
| `suit-thigh` | 160 x 320 | hip → knee |
| `suit-shin` | 192 x 352 | knee → ankle; the boot below B, **toe pointing right**, sole flat |
| `suit-ponytail` | 96 x 384 | hair band → tip, hanging straight down (dark brown) |

## 2. The backdrops (one set per job: castle, tower, palace, vault)
All three layers **repeat seamlessly side to side** (the left edge must continue the right edge): the game scrolls them fast
behind the runner to make her look quick.

| Slot | Size | What |
|---|---|---|
| `far-<job>` | 2048 x 1024 | the huge dark hall BEHIND the glass, deep and moody, seen side-on. The bottom edge is the far floor. Room for the game's laser field to show up against it (keep it dark). |
| `mid-<job>` | 2048 x 1024 | the GLASS WALL in front of that hall: tall glass panels between slim posts, faint reflections. **Mostly transparent** (the glass is see-through with alpha). Top edge = the gallery ceiling, bottom edge = the floor she runs on. |
| `floor-<job>` | 1024 x 256 | the polished gallery floor seen side-on from just above; top edge = where her feet touch. Glossy, dark. |

## 3. The bomb timer
`timer` **1000 x 400**: the countdown device, Bond-film style: gunmetal/black casing with bolts, a small brick of plastic
explosive, red/blue/yellow wires looping off it. Keep the **display window (pink box) plain black**: the game draws the red
LED digits, the blinking light and the green DISARMED digits itself. Transparent outside the device.
`timer-reference.png` shows our drawn stand-in.

## 4. The prizes (one per job)
512 x 512 each, transparent background: `prize-bell` (antique brass hand bell), `prize-painting` (small old-master portrait
in a heavy gilt frame), `prize-mask` (a Chinese gold mask, our own design), `prize-drive` (a sleek data drive with a glowing
cyan edge and "$8,000,000,000" on a little screen).

## Priority
1. The 6 catsuit parts. 2. The bomb timer. 3. Backdrops for **castle** (room 1) and **tower** (room 2), then palace and vault.
4. Prizes.

## For Claude (import)
Lossless WebP into `assets/entrapment/<slot>.webp` (originals into `assets/originals/entrapment/`), keep the exact template
size (2x is fine: scale down by width). The slots are read by `src/data/trapSprites.js`; nothing else to wire up. Check the
pins: the joints must sit on the pink dots, else the limbs will look broken at the joints.
