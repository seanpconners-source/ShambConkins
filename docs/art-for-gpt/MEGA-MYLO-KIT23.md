# Mega Mylo: the last fight's new pictures (kit 23, Dec 31)

The ending has a new, bigger scene (Sean's idea): Bowlzo throws himself in front of Mylo, the vacuum cleaner runs him over and he **breaks into pieces**, calling out to Mylo. KC loses her memory, and Mylo **snaps with rage**. The game already plays it with the pictures we have. These new ones make it perfect. **16 pixels of your picture = 1 big pixel of the game** (I make them small, you never have to).

**Change in kit 22:** `scene-gate-1b` and `scene-gate-2b` are NOT needed any more. From kit 22 only the ship's round window is left.

## 1. FIRST: the barking mouth, a completely new picture
Sean about the four heads of V4: *"These all look terrible. Can we have GPT remake using the actual images as reference."* So: **no more repairs of the small head, no mouth maps.** Throw all older versions and notes about the mouth away. Paint **one whole new picture of Mylo barking**, 1024 x 1024, and look at OUR OWN finished paintings while you do it:

| look at | for |
|---|---|
| `refs/MOUTH-A-from-scene-loki-3.png` | **the mouth**: this is exactly the open mouth Sean loves: long white muzzle, black nose at the very tip, the mouth opens below it like a wedge, pink tongue, dark inside, small white canines in the upper and the lower jaw |
| `refs/MOUTH-B-from-scene-bag-1.png` | the same mouth from another painting, angrier eyes |
| `refs/BODY-bark-now-1024.png` | **the body, the suit, the helmet, the size, the place**: keep all of that. Only the head is wrong here |
| `refs/MYLO-idle-1024.png` | the helmet and his calm face |

- The head of MOUTH-A, turned the same way, wearing the helmet, on the body of BODY. As simple as the rest of the figure, in squares of 16 x 16 pixels.
- The muzzle may be longer than in BODY: up to 6 squares further to the right. The three little shout lines on the right stay, a bit further away.
- He is dead serious. Not cute, no grin, no round hole like a shouting person.
- Make **two** complete pictures: `mylo-bark-A` (mouth and eye like MOUTH-A) and `mylo-bark-B` (like MOUTH-B). **Show both to Sean big, side by side with MOUTH-A.** When he picks one, put this head on the five suits (`refs/BODY-bark-gold-suit-1024.png` = the last one) and into cell 26 of all six sheets.

## 2. `hero-end`: Mylo's last stand, 4 pictures, 1024 x 1024 each
Same dog, suit, size, light and feet on the same line as `refs/MYLO-idle-1024.png`, facing RIGHT.
| name | what |
|---|---|
| `growl1`, `growl2` | He stands in front of KC and **shakes with rage**: body bent forward, fists tight, ears flat back, lip pulled up from his closed teeth, eyes like slits. The second picture is the same pose a tiny bit lower and tighter (the game swaps the two quickly). The faces to look at: `refs/ANGRY-from-scene-truckstop.png` (his own colors, hard and dark) and the frown of `refs/ANGRY-from-scene-gate-4.png`. How it looks in the game now, with a calm face that doesn't fit: `refs/IN-THE-GAME-rage.png` |
| `kneel` | Beaten: on one knee, the cannon arm hangs down to the ground, head low, ears down, eyes open and wet |
| `empty` | He aims the cannon to the right as in `refs/MYLO-shoot-1024.png`, but nothing comes out: a dark round mouth, one thin thread of smoke, NO flash. He has understood |

## 3. `bowlzo-last`: Bowlzo's last moment, 5 pictures, 1280 x 1280 each
The same Bowlzo, size and place as `refs/BOWLZO-hurt-1280.png`, but **without** the orange star on the left and **without** the blue splinters on the ground. Arms spread: he holds up the vacuum cleaner.
| name | what |
|---|---|
| `crack1`, `crack2`, `crack3` | Three jolts, each time more cracks run over his glass from the right side, warm light shines out of them (as in `refs/scene-fall-2.png`). Teeth clenched |
| `cry1`, `cry2` | He has turned his face to the LEFT, to Mylo. For the first time his eyes are **wide open**, his mouth is wide open: he calls "You got this, little dude!" Cracks everywhere, light from inside. The second one: mouth a bit smaller, light a bit stronger. In the game now: `refs/IN-THE-GAME-he-calls.png` (his eyes are squeezed shut and he doesn't look at Mylo, that has to be better) |

## 4. `bowlzo-bits`: Bowlzo in pieces, one picture 2048 x 2048, 4 x 4 cells of 512
`guides/bowlzo-bits-GUIDE-2048.png` shows how the game cuts him up today: which piece goes into which cell, how big, which way round (in the game: `refs/IN-THE-GAME-he-breaks.png`). Paint every piece new as **thick real glass**: a light broken edge at the upper left, a dark one at the lower right, the swirl colours inside. No pink lines, no words.
1 the metal ring with the glowing embers · 2 the glass tube · 3 + 4 his gloves · 5 + 6 his shoes · 7 a shard with his left eye, 8 one with his right eye (half shut, tired, peaceful) · 9 a shard with his mouth, a small tired smile · 10 to 14 five shards of swirl glass. The last two cells stay empty.

## Rules as always
Squares of 16 x 16 pixels, hard edges, no blur. Behind the figure plain green (0, 255, 0) or nothing at all. No words, no frame.

## Deliver
`mylo-bark-A.png`, `mylo-bark-B.png` first, then wait for Sean's pick with these two only. Everything else right after, in one go: `hero-end-growl1.png`, `-growl2`, `-kneel`, `-empty`, `bowlzo-last-crack1.png` ... `-cry2`, `bowlzo-bits.png`. SHA256 in an UPLOADS-GPT note, files into "Mega Mylo: Rise of the Machines — Art".
