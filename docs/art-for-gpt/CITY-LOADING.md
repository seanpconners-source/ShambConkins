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

## The 8 scenes

### 1. Sean, at work: Unlimited Savory Systems

- **Light:** late afternoon: mint and pale yellow sky, lilac shadows, peach ground
- **Look at first:** people/sean*.png, places/work-*.jpg
- **`load-sean-fig.png`** (2048 x 2048, transparent): Sean, seen from mid-thigh up, leaning back against a waist-high stack of plain white seasoning sacks with a clipboard under one arm. White lab coat hanging open over a faded black band T-shirt (made-up band), hairnet pushed up on his forehead, safety glasses hooked in the shirt. One hand mid-gesture as if closing a shady deal over the phone in the other hand. Raised eyebrow, half a smirk.
- **`load-sean-bg.png`** (2560 x 1440): The long low white metal building from the photos with its thin blue stripe, the lawn, the flowering tree, a few parked cars and a truck backed up to the dock. The black monument sign stands on the lawn; keep the real sign from the photo. The person will stand on the left, so the landmark goes on the right.
- **`load-sean-tall.png`** (1440 x 2560): the same place at the same moment, seen upright. The person covers the lower half, so the landmark goes in the upper half.

### 2. Amber, at home

- **Light:** golden hour: orange to pink sky, violet trees
- **Look at first:** people/amber*.png, places/home-front.jpg
- **`load-amber-fig.png`** (2048 x 2048, transparent): Amber sitting on the hood of the silver sedan from the photo (the car seen straight from the front, its whole width inside the picture), one boot on the bumper, elbow on her knee, looking straight at us with total confidence. Short dark hair, big hoop earrings, aviator sunglasses pushed up, open flannel shirt over a tank top, ripped jeans, a set of keys spinning on one finger, an iced coffee beside her.
- **`load-amber-bg.png`** (2560 x 1440): The real house from the photo: two storeys, grey-blue siding, the full front porch with white posts, the small shed, the curved blacktop drive round the island of white gravel with its ring of stones, deep woods behind. The person will stand on the right, so the landmark goes on the left.
- **`load-amber-tall.png`** (1440 x 2560): the same place at the same moment, seen upright. The person covers the lower half, so the landmark goes in the upper half.

### 3. Carlos, at his shop, Slow Ride Vintage

- **Light:** evening: purple sky, shop windows and neon glowing pink and yellow
- **Look at first:** people/carlos*.png, places/slow-ride-*.jpg (the two men in slow-ride-inside are only there by chance: take Carlos from people/ and use that photo for the shop and its clothes)
- **`load-carlos-fig.png`** (2048 x 2048, transparent): Carlos sitting on the black metal bench from the photo of the shopfront, leaning forward, one hand holding up a vintage band T-shirt on a hanger like it is contraband, a small rolling rack of old jackets beside him, all of it inside the picture. Black browline sunglasses, short dark hair, full reddish beard, open bowling shirt over a white tee, tattoos, rings, a tape measure round his neck.
- **`load-carlos-bg.png`** (2560 x 1440): The real shopfront of Slow Ride Vintage from the photos: pale yellow wood front with purple window frames and a purple door set back between the two big display windows, fluted pillars with purple blocks, red brick floors above with rough white stone over the windows, the pink brick neighbour on the left. The round pink and yellow SLOW RIDE VINTAGE logo in the left window (copy it exactly from places/slow-ride-logo), VINTAGE CLOTHING in the right one, the sidewalk sign with the same logo, a rack of T-shirts outside. Leave out the bench (it is in the other picture), all Christmas decorations, the house number, and any people. The person will stand on the left, so the landmark goes on the right.
- **`load-carlos-tall.png`** (1440 x 2560): the same place at the same moment, seen upright. The person covers the lower half, so the landmark goes in the upper half.

### 4. Dad, at Mom & Dad's

- **Light:** bright morning: turquoise to pale yellow light from the windows, lilac inside
- **Look at first:** people/dad.png, places/mom-and-dads-living*.jpg
- **`load-dad-fig.png`** (2048 x 2048, transparent): Dad leaning over a square card table (its whole width inside the picture) with both hands flat on a big road map marked with red circles and arrows, like the boss planning the job. White hair, big mischievous grin, Hawaiian shirt with a fern pattern, reading glasses on a cord, gold watch. On the table: a barbecue spatula stabbed upright into the wood, a stack of foil-wrapped bricks labelled BRISKET, two sweating bottles of root beer.
- **`load-dad-bg.png`** (2560 x 1440): The real open dining and living room from the photos: the fireplace wall of grey weathered planks, the sliding glass doors to the deck with its white railing and the wooded hills outside, the round drum lamp, the little bourbon barrel. The person will stand on the right, so the landmark goes on the left.
- **`load-dad-tall.png`** (1440 x 2560): the same place at the same moment, seen upright. The person covers the lower half, so the landmark goes in the upper half.

### 5. Mom, in the kitchen at Mom & Dad's

- **Light:** warm evening: peach and pink light, violet cabinets
- **Look at first:** people/mom.png, places/mom-and-dads-kitchen*.jpg
- **`load-mom-fig.png`** (2048 x 2048, transparent): Mom leaning on the end of the granite island (its whole width inside the picture) counting a thick roll of coupons like banknotes. Long curly blonde hair, huge smile, leopard blouse, gold necklace, big rings, reading glasses on her head. In front of her: a towering lasagna, a wooden spoon, a phone face up and ringing.
- **`load-mom-bg.png`** (2560 x 1440): The real kitchen from the photos: dark wood cabinets, the light granite, the two small glass pendant lamps, the steel fridge and stove, the square column. The person will stand on the left, so the landmark goes on the right.
- **`load-mom-tall.png`** (1440 x 2560): the same place at the same moment, seen upright. The person covers the lower half, so the landmark goes in the upper half.

### 6. Loki, on the Ohio River, downtown Cincinnati

- **Light:** sunset: orange sky, violet towers, pink water
- **Look at first:** people/loki*.png, real photos of the Roebling Suspension Bridge and the Cincinnati skyline
- **`load-loki-fig.png`** (2048 x 2048, transparent): Loki, a lean black-and-white cattle dog mix with tall pointed ears, speckled white muzzle and tan eyebrows, standing with his front paws on the bow of a speedboat like the captain, thick gold chain, ears blown back, eyes on the horizon. Paint the bow with him, seen from the front, chrome cleats and all, its whole width inside the picture.
- **`load-loki-bg.png`** (2560 x 1440): The real John A. Roebling Suspension Bridge with the real Cincinnati skyline behind it: the Great American Tower with its tiara, Carew Tower. The person will stand on the right, so the landmark goes on the left.
- **`load-loki-tall.png`** (1440 x 2560): the same place at the same moment, seen upright. The person covers the lower half, so the landmark goes in the upper half.

### 7. Mylo, Findlay Market

- **Light:** noon: turquoise sky, peach pavement, mint awnings
- **Look at first:** people/mylo*.png, real photos of Findlay Market
- **`load-mylo-fig.png`** (2048 x 2048, transparent): Mylo, a fluffy black dog with a white blaze and muzzle, tan eyebrows and soft floppy ears, sitting on a pile of plain money bags with a long string of sausages hanging out of his mouth, one paw on the pile, caught red-handed and not sorry. Red bandana.
- **`load-mylo-bg.png`** (2560 x 1440): The real Findlay Market house in Over-the-Rhine: the long painted market hall with its tower and awnings, flower stands, old brick buildings round it. The person will stand on the left, so the landmark goes on the right.
- **`load-mylo-tall.png`** (1440 x 2560): the same place at the same moment, seen upright. The person covers the lower half, so the landmark goes in the upper half.

### 8. KC, Union Terminal

- **Light:** dusk: magenta sky, the front of the building glowing amber, blue police light on one side
- **Look at first:** people/kc*.png, real photos of Cincinnati Union Terminal
- **`load-kc-fig.png`** (2048 x 2048, transparent): KC, a sleek dark brown and black dog with a thin white blaze and one ear up, head tilted, sitting behind the wheel of a convertible muscle car with one paw on the door, mirrored sunglasses, tongue out in a huge grin, dollar bills and dog biscuits flying out of the back seat. The car is seen from the front, its whole width inside the picture, and runs off the bottom edge.
- **`load-kc-bg.png`** (2560 x 1440): The real front of Cincinnati Union Terminal: the huge half-round facade with its clock, the wide drive and fountain, and far away two police cars coming. The person will stand on the right, so the landmark goes on the left.
- **`load-kc-tall.png`** (1440 x 2560): the same place at the same moment, seen upright. The person covers the lower half, so the landmark goes in the upper half.
