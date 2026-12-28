# City game: loading screen pictures (24 pictures, 8 scenes)

**What it is:** while the city game loads, full-screen pictures drift slowly across the screen and change every few seconds, with music, like the
loading screens of the big open-world crime games. The stars are Sean's own people and dogs, at their real places.

**Do scene 1 first (all three pictures), show Sean, and wait for his OK.** It sets the look for the other seven.

## The look: match `style/style-1.jpg` ... `style-6.jpg`

Those six pictures are Sean's style references. Match how they are PAINTED. Never copy their people, clothes, places, signs or labels.

- **People and dogs:** hand-painted, realistic digital illustration with real anatomy and likeness. Thin dark ink outline of uneven width. Light
  and shadow in hard-edged flat shapes, 4 to 6 tones per material, almost no soft blending. Real detail: skin texture, stubble, hair strands, fabric
  folds, stitching, jewellery, tattoos.
- **Light on them:** one strong warm pale-yellow light from one side, burning out to near white on the edge, and a pink-lilac light on the other
  side. Deep, slightly purple shadows.
- **The place behind:** the same drawing, but simplified and pale: big flat colour shapes, thin outlines or none, only 4 to 6 pastel colours for the
  whole picture (lilac, periwinkle, mint, peach, pale yellow, pink). It must look clearly paler and flatter than the person, so the person jumps out.
- **Attitude:** cool, cocky, a little criminal, and funny because these are normal people. Confident pose, never a stiff portrait.
- NOT: photo, photo filter, cartoon, anime, 3D render, airbrush, soft gradients on the person, plastic skin.

## Real people, real places

- **Likeness first.** Paint every person and dog from the photos in `people/`. Same face shape, hair, beard, markings and ears. Sean must recognise
  them at a glance. The photos are cut-out heads: you paint the whole body.
- **Paint the real places** from the photos in `places/`: same building, same colours of trim, same trees and signs, then turn it into the pastel
  look. Nothing generic. For the Cincinnati landmarks (scenes 6 to 8) work from real photographs of the real landmark.
- Do not use screenshots of the game as a reference: the game is much rougher than the real places.
- **Privacy:** no house numbers, no street names, no licence plates you can read. Fill the smeared spots in the photos with plain wall or lawn.
- No game logos, no title, no words except the real signs named below. No guns, no drugs.

## Three pictures per scene

The game moves the person slightly against the place, so they are separate files.

| File | Size | What |
|---|---|---|
| `load-<name>-fig.png` | 2048 x 2048, transparent | The person or dog with whatever they sit in or lean on, cut out cleanly |
| `load-<name>-bg.png` | 2560 x 1440 | The place, wide. Nobody in front |
| `load-<name>-tall.png` | 1440 x 2560 | The same place for an upright phone. Repaint it, don't just crop |

Layouts: `templates/load-<name>-...-template.png`. **Pink marks and grey grids are instructions, never paint them.**

- **fig:** hair or ears reach the top dashed line. The figure (or the car, boat, table) runs off the bottom edge. Nothing is cut off at the left or
  right. True transparency with clean edges: no halo, no white rim, no ground, no shadow on the ground.
- **bg and tall:** paint it complete, also behind the pink person shape. The lowest tenth stays calm (the game writes there).
- The light comes from the same side in all three pictures of a scene.

## Hand back

PNG at exactly these sizes (or exactly 2x), under 10 MB each, file names exactly as above, in the Drive folder **City Loading Screen — Art** under
ShambConkins Art. Then add a new `UPLOADS-GPT-<date>-CITY-LOADING.md` in Art Tally with file names, bytes and SHA-256.
