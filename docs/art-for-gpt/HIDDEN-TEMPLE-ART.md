# Legends of the Hidden Temple: art kit

Made by `node tools/art-kit.mjs temple` from `src/data/kits/temple.js`: don't edit by hand. ✅ = already in the game (232 of 233).

## Paste this first

```
You are making the pictures for a game called "Legends of the Hidden Temple". The look of every picture: Photoreal, like a sharp frame of the 1993 to 1995 television broadcast of Legends of the Hidden Temple: the real studio set at Universal Studios Florida, hand-built walls of fake stone and painted plaster, plastic vines, coloured studio lamps, a little fog. Warm torch light against blue and purple light, strong contrast. A set that children climbed around in, not a real ruin and not a cartoon.

I will give you one line at a time: a file name, an exact size in pixels and what it shows. Make exactly that one picture at exactly that size (or exactly 2x), save it under exactly that file name as PNG, then wait for the next. Follow the attached guide picture when there is one, but never draw its pink or grey marks. No signature, no watermark, no border round the picture, no words unless the line gives the exact words. Transparent means real PNG transparency, not a painted checkerboard. Keep the same style, colours and light in all of them.
```

## In which order

- Start with `logo`, `olmec` and `olmec-jaw`, `temple-gate` and `temple-crown-1`: they are in most of the shots and set the look.
- Then the 18 `room-...` pictures and the `thing-...` pictures that stand in them.
- Then the `body-...` sheets, `host` and `guard`, the four backdrops, the artifacts (`relic-...`).
- The `item-...`, `puzzle-...` and `legend-...` pictures last.

The `ingame-...` pictures are screenshots of the game as it is now: look at them first, they show where everything goes and how big it is.


The game already works without these: every picture that arrives replaces the one the game draws itself, in any order. Upload finished files to `art-inbox/temple/` on GitHub or to the Drive folder "Legends of the Hidden Temple — Art" and tell Claude **"import the new art"**.

## 1. Logo (1)

Transparent background. Only the words given.

- ⬜ **`logo.png`** · 1200x1330  
  The name of the show: LEGENDS in big beaten gold letters on a bow, under it OF THE HIDDEN TEMPLE in small white letters on a bow, under that a round gold medal with the face of the stone head Olmec

## 2. Backdrops, each in three shapes (12)

Full pictures, no transparency. `name` = wide 16:9, `name-tall` = phone upright, `name-fold` = nearly square. Same scene and light, composed anew for each shape (not cropped).

- ✅ **`set-studio.png`** · 1920x1080  
  The dark studio behind the temple: black-green jungle leaves and vines, out of focus, blue and purple lamps between them. Nothing else (16:9)
- ✅ **`set-studio-tall.png`** · 1080x1920  
  The dark studio behind the temple: black-green jungle leaves and vines, out of focus, blue and purple lamps between them. Nothing else (phone upright: same scene, composed tall)
- ✅ **`set-studio-fold.png`** · 1504x1670  
  The dark studio behind the temple: black-green jungle leaves and vines, out of focus, blue and purple lamps between them. Nothing else (nearly square, open Galaxy Fold)
- ✅ **`set-steps.png`** · 1920x1080  
  Behind the Steps of Knowledge: the audience on benches in blue light in the upper half, out of focus, black below 45% of the height (the steps are put there) (16:9)
- ✅ **`set-steps-tall.png`** · 1080x1920  
  Behind the Steps of Knowledge: the audience on benches in blue light in the upper half, out of focus, black below 45% of the height (the steps are put there) (phone upright: same scene, composed tall)
- ✅ **`set-steps-fold.png`** · 1504x1670  
  Behind the Steps of Knowledge: the audience on benches in blue light in the upper half, out of focus, black below 45% of the height (the steps are put there) (nearly square, open Galaxy Fold)
- ✅ **`set-moat.png`** · 1920x1080  
  Behind the moat: the audience on benches in blue light, out of focus, down to 35% of the height, then fog and blue-green water (16:9)
- ✅ **`set-moat-tall.png`** · 1080x1920  
  Behind the moat: the audience on benches in blue light, out of focus, down to 35% of the height, then fog and blue-green water (phone upright: same scene, composed tall)
- ✅ **`set-moat-fold.png`** · 1504x1670  
  Behind the moat: the audience on benches in blue light, out of focus, down to 35% of the height, then fog and blue-green water (nearly square, open Galaxy Fold)
- ✅ **`set-paper.png`** · 1920x1080  
  Old brown parchment, empty, darker towards the edges, for telling a legend (16:9)
- ✅ **`set-paper-tall.png`** · 1080x1920  
  Old brown parchment, empty, darker towards the edges, for telling a legend (phone upright: same scene, composed tall)
- ✅ **`set-paper-fold.png`** · 1504x1670  
  Old brown parchment, empty, darker towards the edges, for telling a legend (nearly square, open Galaxy Fold)

## 3. Figures and animation sheets (8)

Transparent background, everything in ONE picture of exactly this size. Each pose stays inside its own cell, same size and place in every cell, feet on the pink line. Where the guide shows a FACE circle leave the head away completely: neck or collar only. Never draw the pink or grey guide marks.

- ✅ **`body-red.png`** · 2560x1536 · 32 cells of 320x384, 8 per row · guide: `temple-templates/body-red-guide.png`  
  A contestant without a head: Red Jaguars T-shirt (#d3222a) with a gold jaguar on the chest, khaki shorts, black knee and elbow pads, black gloves, sneakers, facing right. No helmet: the game puts head and helmet on
- ✅ **`body-blue.png`** · 2560x1536 · 32 cells of 320x384, 8 per row · guide: `temple-templates/body-blue-guide.png`  
  A contestant without a head: Blue Barracudas T-shirt (#1b96cf) with a gold fish on the chest, khaki shorts, black knee and elbow pads, black gloves, sneakers, facing right. No helmet: the game puts head and helmet on
- ✅ **`body-green.png`** · 2560x1536 · 32 cells of 320x384, 8 per row · guide: `temple-templates/body-green-guide.png`  
  A contestant without a head: Green Monkeys T-shirt (#119a70) with a gold monkey on the chest, khaki shorts, black knee and elbow pads, black gloves, sneakers, facing right. No helmet: the game puts head and helmet on
- ✅ **`body-orange.png`** · 2560x1536 · 32 cells of 320x384, 8 per row · guide: `temple-templates/body-orange-guide.png`  
  A contestant without a head: Orange Iguanas T-shirt (#e8661a) with a gold iguana on the chest, khaki shorts, black knee and elbow pads, black gloves, sneakers, facing right. No helmet: the game puts head and helmet on
- ✅ **`body-purple.png`** · 2560x1536 · 32 cells of 320x384, 8 per row · guide: `temple-templates/body-purple-guide.png`  
  A contestant without a head: Purple Parrots T-shirt (#5a2690) with a gold parrot on the chest, khaki shorts, black knee and elbow pads, black gloves, sneakers, facing right. No helmet: the game puts head and helmet on
- ✅ **`body-silver.png`** · 2560x1536 · 32 cells of 320x384, 8 per row · guide: `temple-templates/body-silver-guide.png`  
  A contestant without a head: Silver Snakes T-shirt (#b4b6b2) with a gold snake on the chest, khaki shorts, black knee and elbow pads, black gloves, sneakers, facing right. No helmet: the game puts head and helmet on
- ✅ **`host.png`** · 2240x384 · 7 cells of 320x384 · guide: `temple-templates/host-guide.png`  
  The host without a head: denim shirt with rolled-up sleeves, khaki shorts, brown boots, a microphone in his hand, facing right
- ✅ **`guard.png`** · 1536x960 · 8 cells of 384x480, 4 per row · guide: `temple-templates/guard-guide.png`  
  A temple guard: a big man with a golden mask, a crown of long red and blue feathers with white tips, a leopard-spotted vest, gold collar and wristbands, a red and gold skirt, facing right

## 4. Single things (182)

Transparent background (real alpha), one thing, filling the picture, no floor and no shadow box round it.

- ✅ **`olmec.png`** · 900x1040  
  Olmec, the giant Olmec stone head with his helmet of red stone blocks, looking at you, mouth CLOSED, eyes glowing red
- ✅ **`olmec-jaw.png`** · 900x1040  
  The same picture, but only the lower jaw and chin (everything else empty), exactly in the same place: the game moves it down when he talks
- ✅ **`temple-crown-1.png`** · 1470x810  
  The broken roof line over one column of rooms: a broad reddish step tower with a small lit archway in the middle (Olmec's neighbour). Painted plaster, plants. Its bottom edge (at 94% of the height) runs from the left to the right edge, everything above it is transparent
- ✅ **`temple-crown-2.png`** · 1470x810  
  The broken roof line over one column of rooms: a low broken wall with a rope fence on wooden posts. Painted plaster, plants. Its bottom edge (at 94% of the height) runs from the left to the right edge, everything above it is transparent
- ✅ **`temple-crown-3.png`** · 1470x810  
  The broken roof line over one column of rooms: a broken yellow plaster wall with nine small square windows. Painted plaster, plants. Its bottom edge (at 94% of the height) runs from the left to the right edge, everything above it is transparent
- ✅ **`temple-crown-4.png`** · 1470x810  
  The broken roof line over one column of rooms: a big step pyramid in the middle, a round gold disc near its top, a wide red zigzag line, two small stone idols left and right. Painted plaster, plants. Its bottom edge (at 94% of the height) runs from the left to the right edge, everything above it is transparent
- ✅ **`temple-crown-5.png`** · 1470x810  
  The broken roof line over one column of rooms: a low purple wall, a broken red pillar leaning to one side. Painted plaster, plants. Its bottom edge (at 94% of the height) runs from the left to the right edge, everything above it is transparent
- ✅ **`temple-crown-6.png`** · 1470x810  
  The broken roof line over one column of rooms: three short painted pillars, blue-green, yellow, blue-green. Painted plaster, plants. Its bottom edge (at 94% of the height) runs from the left to the right edge, everything above it is transparent
- ✅ **`temple-gate.png`** · 1720x2000  
  The end of the temple with the way in: a sand-coloured tower wall on the left, stairs going up to a dark doorway (left edge), a dark round arch at the foot of the stairs, on the right a dark wall of jungle rock and stone steps, where the big stone head is put by the game (leave him out). Everything exactly where the in-game picture has it: the doorway, the arch, the stairs and the top of the steps are used by the game
- ✅ **`temple-plant-1.png`** · 704x400  
  A bush of jungle ferns growing up from the bottom edge
- ✅ **`temple-plant-2.png`** · 704x400  
  Another one with orange-red flowers
- ✅ **`temple-plant-3.png`** · 704x400  
  Another one with pink flowers
- ✅ **`thing-bell.png`** · 464x480  
  a bronze temple bell
- ✅ **`thing-ledge.png`** · 1056x240  
  a thick stone ledge sticking out of a wall, seen from the front
- ✅ **`thing-plinth.png`** · 736x240  
  a low blue-gray stone plinth, seen from the front, flat top
- ✅ **`thing-rock-1.png`** · 560x528  
  a big round boulder
- ✅ **`thing-rock-2.png`** · 560x528  
  another big round boulder, darker
- ✅ **`thing-rock-3.png`** · 560x528  
  a third big round boulder, mossy
- ✅ **`thing-gargoyle-1.png`** · 600x900  
  a carved stone gargoyle head with two horns, eye holes at 32% and 68% of the width, 37% of the height, its mouth wide open and black inside (no tongue: the game puts one in)
- ✅ **`thing-gargoyle-2.png`** · 600x900  
  a second one with other horns, same places for eyes and mouth
- ✅ **`thing-gargoyle-3.png`** · 600x900  
  a third one, fatter, same places for eyes and mouth
- ✅ **`thing-throne.png`** · 720x960  
  a big carved golden throne with a red cushion, an eye carved into its back, seen straight from the front
- ✅ **`thing-lock.png`** · 368x432  
  a gold plate on the wall with a big keyhole
- ✅ **`thing-key.png`** · 544x288  
  an old gold key lying flat, the bit to the right
- ✅ **`thing-pot-1.png`** · 440x496  
  a round clay pot, orange clay, a painted zigzag line round it
- ✅ **`thing-pot-2.png`** · 440x496  
  a round clay pot, blue glaze, a painted zigzag line round it
- ✅ **`thing-pot-3.png`** · 440x496  
  a round clay pot, yellow, a painted zigzag line round it
- ✅ **`thing-pot-4.png`** · 440x496  
  a round clay pot, green, a painted zigzag line round it
- ✅ **`thing-pot-5.png`** · 440x496  
  a round clay pot, dark red, a painted zigzag line round it
- ✅ **`thing-pot-6.png`** · 440x496  
  a round clay pot, purple, a painted zigzag line round it
- ✅ **`thing-pot-broken.png`** · 416x176  
  the shards of a clay pot on the floor
- ✅ **`thing-monkey-base.png`** · 512x352  
  the bottom third of the silver statue of a sitting monkey: folded legs, a flat top to stack the next piece on
- ✅ **`thing-monkey-body.png`** · 608x352  
  the middle third of the same silver monkey: chest and arms, flat top and bottom
- ✅ **`thing-monkey-head.png`** · 480x352  
  the top third of the same silver monkey: the head, flat bottom
- ✅ **`thing-dial.png`** · 960x960  
  a round golden sundial for a wall, a dark blue starry disc in the middle, eight carved signs in the gold ring, NO pointer
- ✅ **`thing-dial-hand.png`** · 592x256  
  its golden pointer, an arrow pointing to the RIGHT, lying flat; it turns round the point at 24% of the width, 50% of the height
- ✅ **`thing-king.png`** · 600x900  
  a stone statue of an Egyptian-looking king WITHOUT a head: a flat neck at the top in the middle (at 8% of the height), arms on his knees, a blank stone plate on his chest
- ✅ **`thing-skull.png`** · 304x336  
  a stone skull, a blank forehead
- ✅ **`thing-coffin.png`** · 390x840  
  a closed stone coffin standing upright, seen from the front, the upper half of its lid blank
- ✅ **`thing-coffin-open.png`** · 390x840  
  the same coffin, open, black inside
- ✅ **`thing-foam-1.png`** · 200x168  
  a red cube of soft foam
- ✅ **`thing-foam-2.png`** · 200x168  
  a orange cube of soft foam
- ✅ **`thing-foam-3.png`** · 200x168  
  a purple cube of soft foam
- ✅ **`thing-foam-4.png`** · 200x168  
  a green cube of soft foam
- ✅ **`thing-lever.png`** · 736x512  
  a wooden lever in a stone foot, a red ball on top, the stick leaning to the LEFT
- ✅ **`thing-lily-leaf.png`** · 544x192  
  a big round lily pad on the water, seen from the side
- ✅ **`thing-lily-flower.png`** · 208x160  
  a pink water lily
- ✅ **`thing-frog.png`** · 200x184  
  a small green frog, looking at you
- ✅ **`thing-eye-shut.png`** · 736x560  
  a huge stone eye in a wall, CLOSED
- ✅ **`thing-eye-open.png`** · 736x560  
  the same stone eye, OPEN, a green iris
- ✅ **`thing-button.png`** · 480x512  
  a square stone button in a wall, blank
- ✅ **`thing-medusa.png`** · 900x1080  
  a huge carved stone head of Medusa, bald, three round holes along the top of her head (at 29%, 50% and 71% of the width) where snakes go in
- ✅ **`thing-snake-green.png`** · 480x304  
  a green toy snake, curled, its head to the right
- ✅ **`thing-snake-purple.png`** · 480x304  
  a purple toy snake, curled, its head to the right
- ✅ **`thing-snake-orange.png`** · 480x304  
  a orange toy snake, curled, its head to the right
- ✅ **`thing-tree-1.png`** · 540x1260  
  an old hollow tree trunk, roots at the bottom, a dark hole in the middle (at 50% of the height)
- ✅ **`thing-tree-2.png`** · 540x1260  
  another one, same place for the hole
- ✅ **`thing-hold.png`** · 256x160  
  a stone climbing hold sticking out of a wall
- ✅ **`thing-bucket.png`** · 336x320  
  a wooden bucket full of gems
- ✅ **`thing-statue.png`** · 720x990  
  a tall reddish stone statue of a warrior, seen from the front, a round hole in the chest (at 50% of the width, 51% of the height)
- ✅ **`thing-heart.png`** · 400x352  
  a red glass heart, glowing
- ✅ **`thing-door.png`** · 224x832  
  a narrow stone door, closed, two carved signs in it
- ✅ **`thing-hatch.png`** · 544x208  
  a closed wooden trapdoor seen from the front
- ✅ **`thing-ladder.png`** · 320x1920  
  a wooden ladder, straight from the front
- ✅ **`thing-bank.png`** · 2100x600  
  the edge of a moat, three rows of big mossy stones, seen from the side; the left edge continues at the right edge
- ✅ **`thing-pad-stone.png`** · 624x320  
  a round flat stepping stone in the water, seen from the side, a sign carved on top
- ✅ **`thing-raft.png`** · 784x208  
  a small raft of five logs, seen from the side
- ✅ **`thing-log.png`** · 2048x140  
  a long, wet, mossy tree trunk lying straight, seen from the side
- ✅ **`thing-rowboat.png`** · 1096x368  
  a wooden rowing boat, seen from the side, empty
- ✅ **`thing-plank.png`** · 816x168  
  a wooden seesaw plank with a cup at its LEFT end
- ✅ **`thing-barrel.png`** · 1068x440  
  a big wooden barrel lying on its side, iron hoops, seen from the side
- ✅ **`pendant.png`** · 512x600  
  The Pendant of Life: a round gold medallion on a leather cord, the sun carved in it
- ✅ **`post.png`** · 720x960  
  A square stone pedestal, chest high, seen from the front, a black square opening in it (28% to 77% of the width, 31% to 72% of the height) where a lamp shines; the red button on top is put there by the game
- ✅ **`relic-nose.png`** · 600x600  
  The Golden Nose: a golden human nose on a small stand
- ✅ **`relic-hat.png`** · 600x600  
  The Chewed Hat: Napoleon's black two-cornered hat, chewed all over by rabbits
- ✅ **`relic-smock.png`** · 600x600  
  The Lost Smock: an old white painter's smock on a stand
- ✅ **`relic-medal.png`** · 600x600  
  The Feathered Medal: a bronze medal with an emu, a feather stuck in the ribbon
- ✅ **`relic-collar.png`** · 600x600  
  The Jeweled Cat Collar: a cat's collar of gold, blue and red jewels
- ✅ **`relic-bell.png`** · 600x600  
  The Golden Camel Bell: a golden camel bell on a red cord
- ✅ **`relic-hanky.png`** · 600x600  
  The Lace Handkerchief: a white lace handkerchief with a tiny skull stitched on it
- ✅ **`relic-shoes.png`** · 600x600  
  The Red Shoes: a pair of worn-out red dancing shoes
- ✅ **`relic-box.png`** · 600x600  
  The Story Box: a small carved wooden box, golden light coming out of it
- ✅ **`relic-banjo.png`** · 600x600  
  The Frozen Banjo: an old banjo covered in frost
- ✅ **`relic-tail.png`** · 600x600  
  The Wooden Tail: a wooden horse's tail, carved, one wheel nut hanging on it
- ✅ **`relic-leash.png`** · 600x600  
  The Silk Leash: a yellow silk leash with a gold clasp, spotted
- ✅ **`item-star.png`** · 320x320  
  a golden star
- ✅ **`item-beer.png`** · 320x320  
  a mug of foaming beer
- ✅ **`item-carrot.png`** · 320x320  
  a carrot
- ✅ **`item-rabbit.png`** · 320x320  
  a brown rabbit, looking at you
- ✅ **`item-painting.png`** · 320x320  
  a small painting of the Mona Lisa in a gold frame
- ✅ **`item-emu.png`** · 320x320  
  an emu, its head and long neck
- ✅ **`item-wheat.png`** · 320x320  
  a bundle of wheat
- ✅ **`item-truck.png`** · 320x320  
  a green army truck of 1932, seen from the side, facing left
- ✅ **`item-arrow.png`** · 320x320  
  an arrow, pointing up and to the right
- ✅ **`item-cat.png`** · 320x320  
  an Egyptian cat, looking at you
- ✅ **`item-gold.png`** · 320x320  
  a sack of gold coins
- ✅ **`item-flag.png`** · 320x320  
  a pirate flag
- ✅ **`item-gem.png`** · 320x320  
  a blue gem
- ✅ **`item-shoe.png`** · 320x320  
  a red dancing shoe
- ✅ **`item-scroll.png`** · 320x320  
  a rolled-up scroll with a red ribbon
- ✅ **`item-can.png`** · 320x320  
  an old tin can of food, frosty
- ✅ **`item-snowball.png`** · 320x320  
  a giant snowball
- ✅ **`item-boat.png`** · 320x320  
  a wooden lifeboat, seen from the side
- ✅ **`item-shield.png`** · 320x320  
  a round bronze Greek shield
- ✅ **`item-trident.png`** · 320x320  
  a Greek spear, pointing up
- ✅ **`item-horse.png`** · 320x320  
  the Trojan Horse of wood, on wheels, seen from the side, facing left
- ✅ **`item-leaves.png`** · 320x320  
  a bunch of green leaves
- ✅ **`item-vase.png`** · 320x320  
  a blue and white Chinese vase
- ✅ **`item-hat.png`** · 320x320  
  Napoleon's two-cornered hat
- ✅ **`item-farmer.png`** · 320x320  
  a farmer in a straw hat, head and shoulders
- ✅ **`item-idol.png`** · 320x320  
  a small stone idol's head
- ✅ **`item-giraffe.png`** · 320x320  
  the head of a giraffe
- ✅ **`item-monkey.png`** · 320x320  
  the head of a brown monkey
- ✅ **`item-basket.png`** · 320x320  
  a wicker basket, open at the top
- ✅ **`item-redflag.png`** · 320x320  
  a small red flag on a pole
- ✅ **`item-wheel.png`** · 320x320  
  a wooden carriage wheel, straight from the side
- ✅ **`item-camel.png`** · 320x320  
  a sitting camel, facing right
- ✅ **`item-strongman.png`** · 320x320  
  the flexed arm of a strong man
- ✅ **`item-spider.png`** · 320x320  
  a big black spider
- ✅ **`item-sled.png`** · 320x320  
  a wooden dog sled, facing right
- ✅ **`item-boulder.png`** · 320x320  
  a round boulder
- ✅ **`item-drum.png`** · 320x320  
  an old war drum, seen from above
- ✅ **`legend-nose-1.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Golden Nose: "In the year 1566, a young stargazer from Denmark named Tycho Brahe got into an argument at a party. The question was: which of the two men was better at mathematics?"
- ✅ **`legend-nose-2.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Golden Nose: "They settled it the sensible way. With swords. In the dark. Tycho lost the duel, and he also lost a large piece of his nose."
- ✅ **`legend-nose-3.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Golden Nose: "So he had a new nose made out of metal, and stuck it on with paste. He carried a little box of paste everywhere he went, in case his face fell off."
- ✅ **`legend-nose-4.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Golden Nose: "The King of Denmark liked Tycho so much that he gave him his own island. There Tycho built a castle for watching the stars, and he kept a pet elk. One night the elk drank too much beer, fell down the stairs, and that was the end of the elk."
- ✅ **`legend-nose-5.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Golden Nose: "But the finest nose of all, the golden one he wore on special occasions, rolled away and was never seen again. Until it was brought here, to my temple."
- ✅ **`legend-rabbit-1.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Chewed Hat: "In the summer of 1807, Napoleon Bonaparte, the Emperor of France, had just made peace with Russia. To celebrate, he wanted to go on a rabbit hunt."
- ✅ **`legend-rabbit-2.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Chewed Hat: "He gave the job to his chief of staff, a man named Berthier. Berthier wanted plenty of rabbits, so he collected hundreds of them, and set out a grand lunch."
- ✅ **`legend-rabbit-3.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Chewed Hat: "But Berthier had made one mistake. Instead of catching wild rabbits, he had bought tame ones from farmers. When the cages were opened, the rabbits did not run away. They thought the Emperor was bringing them their dinner."
- ✅ **`legend-rabbit-4.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Chewed Hat: "The whole army of rabbits charged straight at Napoleon. They climbed up his legs. They climbed up his jacket. The coachmen cracked their whips, but still the rabbits came."
- ✅ **`legend-rabbit-5.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Chewed Hat: "The conqueror of Europe ran to his carriage and fled, and some of the rabbits jumped in after him. He got away. His hat did not. It was brought here, to my temple."
- ✅ **`legend-mona-1.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Lost Smock: "In August of 1911, the most famous painting in the world hung in the Louvre, a great museum in Paris. It was the Mona Lisa. And on a Monday morning, she disappeared."
- ✅ **`legend-mona-2.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Lost Smock: "The thief was Vincenzo Peruggia, a handyman who used to work at the museum. He took the painting off the wall, hid it under his white smock, and walked out."
- ✅ **`legend-mona-3.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Lost Smock: "Nobody noticed until the next day. The guards thought that she had gone to have her picture taken. Then the police shut the museum, and they even questioned a young painter named Pablo Picasso."
- ✅ **`legend-mona-4.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Lost Smock: "Thousands of people lined up to look at the empty space on the wall. And all that time, the Mona Lisa was in Vincenzo's apartment, hidden in the bottom of a trunk. She stayed there for two years."
- ✅ **`legend-mona-5.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Lost Smock: "Then he tried to sell her to an art dealer in Italy, and he was caught at once. The painting went home to Paris. The smock came here, to my temple."
- ✅ **`legend-emu-1.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Feathered Medal: "In 1932, the farmers of Western Australia had a problem. Their wheat was being eaten, and their fences were being broken, by twenty thousand emus. An emu is a very large bird that can not fly, and does not care."
- ✅ **`legend-emu-2.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Feathered Medal: "The farmers asked for help, and the government sent the army. A man named Major Meredith arrived with soldiers, a truck, and two machine guns."
- ✅ **`legend-emu-3.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Feathered Medal: "But the emus were clever. Whenever the soldiers came near, the birds split up into small groups and ran off in every direction. The soldiers said that every group had its own leader, who kept watch while the others ate."
- ✅ **`legend-emu-4.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Feathered Medal: "So they put a machine gun on the truck and chased the birds. The emus were faster than the truck, and the ride was so bumpy that nobody could aim."
- ✅ **`legend-emu-5.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Feathered Medal: "After about a month, the army gave up and went home. The emus had won the war. One soldier made them a medal, out of tin and feathers, and it was brought here, to my temple."
- ✅ **`legend-cats-1.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Jeweled Cat Collar: "Two and a half thousand years ago, a king of Persia named Cambyses wanted to conquer Egypt. Between him and the pyramids stood one city, called Pelusium."
- ✅ **`legend-cats-2.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Jeweled Cat Collar: "Now, the Egyptians loved their cats. They worshipped a goddess named Bastet, who had the head of a cat. When a cat died, the whole family shaved off their eyebrows."
- ✅ **`legend-cats-3.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Jeweled Cat Collar: "Cambyses knew this. So, the legend says, his soldiers painted cats on their shields. And in front of his army, he sent out hundreds of real cats."
- ✅ **`legend-cats-4.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Jeweled Cat Collar: "The Egyptian archers looked over the wall, and they did not dare to shoot. They might have hit a cat! So they dropped their bows and ran all the way to the city of Memphis."
- ✅ **`legend-cats-5.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Jeweled Cat Collar: "Persia won the battle without a fight. And the cat who walked in front of them all wore a collar of blue jewels. It was brought here, to my temple. The cat went where it wanted."
- ✅ **`legend-musa-1.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Golden Camel Bell: "Seven hundred years ago, the richest man who ever lived was the emperor of Mali, in West Africa. His name was Mansa Musa, and his mines were full of gold."
- ✅ **`legend-musa-2.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Golden Camel Bell: "In the year 1324, he set out on a journey across the Sahara desert to the holy city of Mecca. He did not travel light. He brought sixty thousand people, and a hundred camels, each one loaded with gold."
- ✅ **`legend-musa-3.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Golden Camel Bell: "On the way he stopped in the city of Cairo. He was so generous there, and gave away so much gold to everyone he met, that gold was suddenly worth hardly anything. It took more than ten years for the price to recover."
- ✅ **`legend-musa-4.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Golden Camel Bell: "When he came home, he built schools and a great mosque in the city of Timbuktu. Soon even the mapmakers of Europe had heard of him. They drew him on their map of the world, holding a gold coin."
- ✅ **`legend-musa-5.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Golden Camel Bell: "And the first camel in that long, long line wore a golden bell, so that the others could follow the sound at night. It was brought here, to my temple."
- ✅ **`legend-pirate-1.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Lace Handkerchief: "Long ago in Ireland there was a girl named Grace O'Malley, and she wanted to go to sea with her father. He told her no. Her long hair, he said, would get caught in the ropes. So Grace cut off all her hair."
- ✅ **`legend-pirate-2.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Lace Handkerchief: "She became the captain of her own ships, and then the most feared pirate on the west coast of Ireland. She had three ships and two hundred men."
- ✅ **`legend-pirate-3.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Lace Handkerchief: "When the English took her son prisoner, she did not send a letter. She sailed up the river Thames, right into London, to see the Queen of England herself, Elizabeth the First."
- ✅ **`legend-pirate-4.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Lace Handkerchief: "Grace did not bow, because she was a queen too. The two women talked in Latin, the only language they both knew. When Grace sneezed, a lady gave her a handkerchief made of lace. She blew her nose in it, and threw it in the fire."
- ✅ **`legend-pirate-5.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Lace Handkerchief: "The whole court was shocked, but the Queen liked her, and set her son free. And that handkerchief did not burn. It was brought here, to my temple. We have washed it. Twice."
- ✅ **`legend-dance-1.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Red Shoes: "In July of 1518, in the city of Strasbourg, a woman named Frau Troffea stepped out of her house and began to dance. There was no music. She just danced."
- ✅ **`legend-dance-2.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Red Shoes: "She danced all day. She danced the next day too. She kept on dancing for almost a week. And then other people began to join her."
- ✅ **`legend-dance-3.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Red Shoes: "Within a month there were hundreds of dancers in the streets, and none of them could stop. So the city asked the doctors. The doctors said that their blood was too hot, and that the only cure was more dancing."
- ✅ **`legend-dance-4.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Red Shoes: "So the city built a stage. They hired musicians. They hired strong men to hold the dancers up. And everything got much, much worse."
- ✅ **`legend-dance-5.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Red Shoes: "In the end, the dancers were put on wagons and taken to a shrine in the hills. Each of them was given a pair of red shoes, and one by one, they stopped. One pair was still tapping. They were brought here, to my temple."
- ✅ **`legend-anansi-1.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Story Box: "Long ago, say the people of Ghana, there were no stories in the world. All of them belonged to Nyame, the god of the sky, and he kept them in a wooden box next to his throne."
- ✅ **`legend-anansi-2.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Story Box: "Anansi the spider climbed up to the sky on his own thread, and asked what the stories would cost. Nyame laughed. Bring me the python, the leopard, and the hornets, he said, and the stories are yours."
- ✅ **`legend-anansi-3.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Story Box: "Anansi held a long branch next to the python. You are not as long as this branch, he said. The python was insulted, and stretched out to prove it, and Anansi tied him to the branch. That was one."
- ✅ **`legend-anansi-4.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Story Box: "For the leopard he dug a deep hole, and the leopard fell in. That was two. Then he poured water over the hornets and shouted: it is raining! Come in and hide in my gourd! In they flew, and he put in the cork. That was three."
- ✅ **`legend-anansi-5.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Story Box: "So Nyame gave him the box. Anansi opened it, and the stories flew out, all over the world. This is one of them. The box was empty, but it is a very nice box, and it was brought here, to my temple."
- ✅ **`legend-ice-1.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Frozen Banjo: "In 1914, an explorer named Ernest Shackleton sailed to Antarctica, with twenty-seven men, sixty-nine dogs, and one cat. His ship was called the Endurance."
- ✅ **`legend-ice-2.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Frozen Banjo: "But the sea froze around the ship, and held it fast for ten months. Then the ice crushed it like a walnut, and it sank. Every man could save only two pounds of his own things. But one man had a banjo, and Shackleton said: bring it. We are going to need it."
- ✅ **`legend-ice-3.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Frozen Banjo: "They lived on the drifting ice for months, playing soccer by day, and singing with the banjo by night. When the ice broke up, they rowed to a bare, windy rock called Elephant Island."
- ✅ **`legend-ice-4.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Frozen Banjo: "Nobody would ever look for them there. So Shackleton and five men took a small lifeboat, and sailed eight hundred miles across the wildest ocean in the world. Then they climbed over a range of mountains, with screws in their boots to grip the ice."
- ✅ **`legend-ice-5.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Frozen Banjo: "He came back with a ship, and he counted the men on the shore. Every single one of them was alive. And there was the banjo. It was brought here, to my temple. It is still a little cold."
- ✅ **`legend-troy-1.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Wooden Tail: "For ten long years, the Greeks fought outside the city of Troy, and they could not get in. The walls were too high, and the Trojans were too stubborn."
- ✅ **`legend-troy-2.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Wooden Tail: "Then a clever king named Odysseus had an idea. The Greeks built a gigantic horse out of wood, and it was hollow. Inside it, they hid their best soldiers. Then the rest of them burned their tents and sailed away."
- ✅ **`legend-troy-3.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Wooden Tail: "In the morning the Trojans found the horse on the beach. A priest said: do not trust the Greeks, even when they bring presents. He threw his spear, and it stuck in the side of the horse. But nobody listened to him."
- ✅ **`legend-troy-4.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Wooden Tail: "The Trojans thought that they had won the war. They pulled the horse into the city, and they had a very big party. And late that night, when everyone was asleep, a little door opened in the belly of the horse."
- ✅ **`legend-troy-5.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Wooden Tail: "The soldiers climbed down a rope, and opened the gates for the rest of the army, who had only been hiding behind an island. That was the end of Troy. The tail fell off in the hurry, and was brought here, to my temple."
- ✅ **`legend-giraffe-1.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Silk Leash: "Six hundred years ago, the greatest sailor in the world was a Chinese admiral named Zheng He. He sailed for the emperor with more than two hundred ships, and the biggest of them had nine masts."
- ✅ **`legend-giraffe-2.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Silk Leash: "He sailed to India, to Arabia, and all the way to Africa. He brought silk and porcelain with him, and he brought home spices, jewels, and strange new animals."
- ✅ **`legend-giraffe-3.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Silk Leash: "In the year 1414, a giraffe arrived at the emperor's court, and nobody in China had ever seen one. It had the body of a deer, the tail of an ox, and it made no sound."
- ✅ **`legend-giraffe-4.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Silk Leash: "The court was amazed. They said it had to be a qilin, a magical beast that only appears when the ruler is very wise. The emperor did not argue. He had its portrait painted instead."
- ✅ **`legend-giraffe-5.png`** · 1250x1000  
  A brown ink drawing on NOTHING (transparent, the parchment comes from the game), like a picture out of a very old book, soft edges, no words. It shows this part of the legend of The Silk Leash: "Later the voyages stopped, and the great ships were left to rot. But the leash of that giraffe was made of the finest yellow silk, and it was very, very long. It was brought here, to my temple."

## 6. Repeating textures (1)

No transparency. The left edge must continue at the right edge (textures also top to bottom). Even light, no big single feature that would show the repeat.

- ✅ **`temple-ground.png`** · 1800x520  
  The studio floor in front of the temple, brown painted earth and small stones, seen from the front, dark at the bottom

## 7. Pictures (29)

Full pictures, no transparency, no text, no frame.

- ✅ **`temple-pillar-1.png`** · 300x3040  
  A narrow painted wall seen from its end, reddish plaster with a red pattern
- ✅ **`temple-pillar-2.png`** · 300x3040  
  The same, sand-coloured with a dark red pattern
- ✅ **`temple-pillar-3.png`** · 300x3040  
  The same, gray stone with a red pattern
- ✅ **`temple-pillar-4.png`** · 300x3040  
  The same, yellow plaster with a dark red pattern
- ✅ **`temple-floor-1.png`** · 2820x180  
  The edge of a floor between two storeys, a long thin beam of sand-coloured plaster with a small stepped pattern
- ✅ **`temple-floor-2.png`** · 2820x180  
  The same, gray stone
- ✅ **`temple-floor-3.png`** · 2820x180  
  The same, reddish plaster
- ✅ **`room-ledges.png`** · 1320x900  
  The Ledges, one room of the temple seen straight from the front like a doll's house: a bare wall of big sand-coloured stones. Free: the ledges and the bell. The floor line is at 86% of the height, the doorways at the left and right edge stay plain wall. No people, no doors. The game puts its own things in front of it, see the right half of the in-game picture: do NOT paint those.
- ✅ **`room-cave.png`** · 1320x900  
  The Cave of Sighs, one room of the temple seen straight from the front like a doll's house: a low dark cave, stalactites hanging from the ceiling. Free: three round boulders on the floor. The floor line is at 86% of the height, the doorways at the left and right edge stay plain wall. No people, no doors. The game puts its own things in front of it, see the right half of the in-game picture: do NOT paint those.
- ✅ **`room-gargoyles.png`** · 1320x900  
  The Room of the Three Gargoyles, one room of the temple seen straight from the front like a doll's house: a mossy green stone wall. Free: three big gargoyle heads. The floor line is at 86% of the height, the doorways at the left and right edge stay plain wall. No people, no doors. The game puts its own things in front of it, see the right half of the in-game picture: do NOT paint those.
- ✅ **`room-throne.png`** · 1320x900  
  The Throne of the Pretender, one room of the temple seen straight from the front like a doll's house: a red carpet with gold edges and a golden sun hanging in the middle of the wall. Free: the throne. The floor line is at 86% of the height, the doorways at the left and right edge stay plain wall. No people, no doors. The game puts its own things in front of it, see the right half of the in-game picture: do NOT paint those.
- ✅ **`room-pots.png`** · 1320x900  
  The King's Storeroom, one room of the temple seen straight from the front like a doll's house: the storeroom of a king, plain sand-coloured wall. Free: two rows of pots, the shelves under them and a gold lock on the wall. The floor line is at 86% of the height, the doorways at the left and right edge stay plain wall. No people, no doors. The game puts its own things in front of it, see the right half of the in-game picture: do NOT paint those.
- ✅ **`room-monkey.png`** · 1320x900  
  The Shrine of the Silver Monkey, one room of the temple seen straight from the front like a doll's house: cold blue-gray stone, a soft light from above in the middle. Free: a stone plinth in the middle and three pieces of a silver statue. The floor line is at 86% of the height, the doorways at the left and right edge stay plain wall. No people, no doors. The game puts its own things in front of it, see the right half of the in-game picture: do NOT paint those.
- ✅ **`room-observatory.png`** · 1320x900  
  The Observatory, one room of the temple seen straight from the front like a doll's house: a night-blue painted wall with gold stars and star signs. Free: a big round sundial in the middle. The floor line is at 86% of the height, the doorways at the left and right edge stay plain wall. No people, no doors. The game puts its own things in front of it, see the right half of the in-game picture: do NOT paint those.
- ✅ **`room-kings.png`** · 1320x900  
  The Tomb of the Headless Kings, one room of the temple seen straight from the front like a doll's house: a stone tomb. Free: three headless stone kings. The floor line is at 86% of the height, the doorways at the left and right edge stay plain wall. No people, no doors. The game puts its own things in front of it, see the right half of the in-game picture: do NOT paint those.
- ✅ **`room-crypt.png`** · 1320x900  
  The Crypt, one room of the temple seen straight from the front like a doll's house: dark purple stone, cobwebs in the corners. Free: five coffins. The floor line is at 86% of the height, the doorways at the left and right edge stay plain wall. No people, no doors. The game puts its own things in front of it, see the right half of the in-game picture: do NOT paint those.
- ✅ **`room-pit.png`** · 1320x900  
  The Pit of Despair, one room of the temple seen straight from the front like a doll's house: two stone edges left and right, between them a deep pit in the floor (from 27% to 73% of the width). Free: blocks of foam in the pit, a lever. The floor line is at 86% of the height, the doorways at the left and right edge stay plain wall. No people, no doors. The game puts its own things in front of it, see the right half of the in-game picture: do NOT paint those.
- ✅ **`room-swamp.png`** · 1320x900  
  The Swamp, one room of the temple seen straight from the front like a doll's house: green slimy stone, vines hanging down. Free: water along the floor, lily pads. The floor line is at 86% of the height, the doorways at the left and right edge stay plain wall. No people, no doors. The game puts its own things in front of it, see the right half of the in-game picture: do NOT paint those.
- ✅ **`room-password.png`** · 1320x900  
  The Room of the Secret Password, one room of the temple seen straight from the front like a doll's house: sand-coloured wall with a row of small carved signs along the top. Free: a big carved eye, four square stone buttons. The floor line is at 86% of the height, the doorways at the left and right edge stay plain wall. No people, no doors. The game puts its own things in front of it, see the right half of the in-game picture: do NOT paint those.
- ✅ **`room-medusa.png`** · 1320x900  
  Medusa's Lair, one room of the temple seen straight from the front like a doll's house: green stone with snakes carved into it. Free: a huge stone head of Medusa in the middle. The floor line is at 86% of the height, the doorways at the left and right edge stay plain wall. No people, no doors. The game puts its own things in front of it, see the right half of the in-game picture: do NOT paint those.
- ✅ **`room-forest.png`** · 1320x900  
  The Dark Forest, one room of the temple seen straight from the front like a doll's house: a dark painted forest, leaves hanging from the ceiling. Free: four hollow trees. The floor line is at 86% of the height, the doorways at the left and right edge stay plain wall. No people, no doors. The game puts its own things in front of it, see the right half of the in-game picture: do NOT paint those.
- ✅ **`room-jester.png`** · 1320x900  
  The Jester's Court, one room of the temple seen straight from the front like a doll's house: purple and gold striped wall, a grinning painted jester's face with a three-pointed cap in the middle (50% / 55%). Free: five round lamps around him, five small lamps at the top. The floor line is at 86% of the height, the doorways at the left and right edge stay plain wall. No people, no doors. The game puts its own things in front of it, see the right half of the in-game picture: do NOT paint those.
- ✅ **`room-wall.png`** · 1320x900  
  The Wall Climb, one room of the temple seen straight from the front like a doll's house: a tall wall with many small stone knobs left and right. Free: the climbing holds in the middle, a sign at the top. The floor line is at 86% of the height, the doorways at the left and right edge stay plain wall. No people, no doors. The game puts its own things in front of it, see the right half of the in-game picture: do NOT paint those.
- ✅ **`room-mine.png`** · 1320x900  
  The Mine Shaft, one room of the temple seen straight from the front like a doll's house: a mine shaft: two thick wooden props and cross beams in the middle, black behind them, gems glittering in the rock left and right. Free: a rope and a bucket. The floor line is at 86% of the height, the doorways at the left and right edge stay plain wall. No people, no doors. The game puts its own things in front of it, see the right half of the in-game picture: do NOT paint those.
- ✅ **`room-heart.png`** · 1320x900  
  The Heart Room, one room of the temple seen straight from the front like a doll's house: a dark red wall with a row of carved signs at the top. Free: a tall statue on the right, a step and a heart on the left. The floor line is at 86% of the height, the doorways at the left and right edge stay plain wall. No people, no doors. The game puts its own things in front of it, see the right half of the in-game picture: do NOT paint those.
- ✅ **`puzzle-nose.png`** · 1600x1200  
  The night sky of Tycho Brahe: stars, his castle, his elk, a telescope. A stone relief painted in bright colours, for a puzzle of 4 x 3 tiles: something different in every tile, so nobody can mix them up. A gold frame round it
- ✅ **`puzzle-mona.png`** · 1600x1200  
  The Mona Lisa and the thief who has her under his arm. A stone relief painted in bright colours, for a puzzle of 4 x 3 tiles: something different in every tile, so nobody can mix them up. A gold frame round it
- ✅ **`puzzle-musa.png`** · 1600x1200  
  An old map of the world with a camel caravan and a king holding a gold coin. A stone relief painted in bright colours, for a puzzle of 4 x 3 tiles: something different in every tile, so nobody can mix them up. A gold frame round it
- ✅ **`puzzle-anansi.png`** · 1600x1200  
  Anansi the spider in his web, the leopard, the python and a box of stories. A stone relief painted in bright colours, for a puzzle of 4 x 3 tiles: something different in every tile, so nobody can mix them up. A gold frame round it
