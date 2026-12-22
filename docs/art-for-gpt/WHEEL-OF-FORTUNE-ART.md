# Wheel of Fortune: art for GPT (Dec 21, 2026)

The owner wants **the real early 2000s Wheel of Fortune**: Pat Sajak, Vanna White, the big wheel, the puzzle board and the
Bonus Round, looking like the broadcast. Our characters are the contestants: their faces go on the show's own headless
contestant bodies (`body-1` to `body-4`, see "Round 2: the contestants" at the end).

The show the game plays, shot by shot:

1. **The open.** The logo comes up, the announcer says "Wheel... of... Fortune!", and Pat and Vanna walk out to applause.
2. **Meet the players.** Each one is shown at their podium: red on the left, yellow in the middle, blue on the right.
3. **Toss-ups.** Letters pop up one at a time on the board. A contestant buzzes in and solves.
4. **Rounds.**
   - An overhead shot of the wheel spinning.
   - Back to the board, where Vanna walks to each letter and touches it to turn it.
   - The scores along the bottom.
5. **The bell (speed-up).** Pat spins the wheel himself.
6. **The Bonus Round.** The winner stands with Pat at the front of the stage: R S T L N E, three consonants and a vowel,
   ten seconds, then the envelope is opened.

## Rules (same as every kit)

**Templates:** `docs/art-for-gpt/wof-templates/`. Each slot has `<slot>-template.png` at the exact size. `LIST.md` there lists
every slot with its tier, size and what to paint. To rebuild them, run
`python3 tools/gameshow/show-templates.py src/data/wofSprites.js docs/art-for-gpt/wof-templates`.

- **Make every picture at exactly its template's size.** Name it `<slot>.png`, e.g. `set-board-tall.png`.
- **Grey template = an opaque photo** (a backdrop). **Checkerboard template = real transparency** around the subject. Hand
  back a PNG with real alpha: don't paint a checkerboard, and don't use a white box.
- **Pink and blue lines are guides only.** Never paint them.
- **The game draws what changes every round, so leave those empty:**
  - The puzzle board's letter spaces (inside the board frame's window).
  - The wheel's wedges and dollar values (the rim and the hub are pictures; the wedges are not).
  - The scores on the podiums.
  - The category name.
- **Pat and Vanna keep their own faces**, like Regis and Bob. Pat (early 2000s): dark suit and tie, neat brown hair, early
  fifties, dry smile. Vanna: a different sparkling evening gown in each picture is fine, blonde hair.
- **Photo-real**, like a still from the early 2000s broadcast (Sony Pictures Studios, Culver City):
  - The round stage with the giant wheel in the middle and the puzzle board on its own lit wall.
  - Purple, blue and gold lights, and the studio audience in the dark.
- The three backdrop shapes are **wide** 1920x1080 (TV/landscape), **tall** 1080x1920 (phone upright) and **fold** 1504x1670
  (the owner's open Galaxy Fold). Make all three of every backdrop.

## Tiers

1. **Tier 1 (the game looks like the show):**
   - the board wall `set-board` (3 shapes)
   - the overhead wheel shot `set-wheel` (3 shapes)
   - Pat `pat-welcome`, `pat-talk`, `pat-hands`
   - Vanna `vanna-stand`, `vanna-touch`
   - `board-frame`, the three tile pictures, `category`, `logo`
2. **Tier 2:**
   - the podium shot `set-podiums` (3 shapes) and the three `podium-*` fronts
   - `wheel-hub`, `wheel-rim`, `wheel-pointer`
   - the rest of Pat's and Vanna's poses
   - the wide shot `set-wide` and the title backdrop `title-bg` (3 shapes each)
2. **Tier 2 (round 2):** the four contestant sheets `body-1` to `body-4`.
3. **Tier 3:** the Bonus Round stage `set-bonus`, `bonus-envelope`, `prize-trip`, `bonus-car`, `tossup-sign`.

## Hand back

Put the finished PNGs in the Drive folder **"Wheel of Fortune — Art"** and add an `UPLOADS-GPT-<date>.md` note to Art Tally
listing the files (the usual way). Claude imports them losslessly into `assets/wof/`; the game picks each one up by its slot
name.

## Round 2: the contestants (Dec 21, owner: "new bodies for the contestants... match the aesthetic of the show exactly")

Until now the game borrowed the Price Is Right contestants (T-shirts, tracksuits, running poses). Wheel needs its own: four
early 2000s Wheel of Fortune contestants, **headless** (the game puts our characters' faces on the pink circle), each one a
single row of 10 poses.

- **Slots:** `body-1` to `body-4`, each **3840x768**, transparent PNG. One pose per 384x768 cell, left to right:
  1. STAND
  2. WAVE
  3. CLAP
  4. THINK
  5. POINT
  6. BUZZ
  7. SPIN 1
  8. SPIN 2
  9. CHEER
  10. SAD

  `wof-templates/LIST.md` says what each pose is. The templates are `body-N-template.png`.
- **The same person, same clothes, same size in all 10 cells.** Feet on the blue line, on the dot. The neck ends where the pink
  tick is, and the face circle stays empty (no head, no hair, no hat). The neck is a short neck stump with a shirt collar round it.
- **The early 2000s Wheel look, exactly:**
  - Contestants in their "Sunday best": business casual in solid, saturated colours (the show asks for no white on its own,
    no black outfits, no busy patterns, no logos).
  - Men: blazers, dress shirts and ties, or sweaters over collars. Women: blouses, twin-sets, short jackets.
  - Everyday real people, not models.
  - A plain white rectangular **name tag** on the chest, inside the blue TAG box, left **blank** (the game writes the first
    name in marker).
  - Photoreal and lit like the studio: a warm front key light, purple/blue rim light from behind. No floor and no shadow
    under the feet (the game puts them behind the podium).
- **The four people:**
  - `body-1`: a man in his thirties. Navy blazer, light-blue dress shirt, solid red tie, khakis, brown shoes.
  - `body-2`: a woman in her forties. Purple twin-set, black slacks, low black heels, a simple necklace.
  - `body-3`: a man in his fifties. Forest-green crew-neck sweater over a white collared shirt, grey slacks.
  - `body-4`: a woman in her twenties. Royal-blue blouse, a short cropped jacket, knee-length dark skirt, low heels.
- **What the game leaves out:** the wheel, the buzzer and the podium are the game's own. In SPIN 1 the hands grip the wheel
  handle at waist height, and in BUZZ a hand slaps the buzzer, but neither thing is painted.

**Paste to GPT:**

> Make 4 pictures for the Wheel of Fortune kit, `body-1.png` to `body-4.png`. Each is 3840x768 with real transparency, using
> `body-N-template.png`. Each picture is one early 2000s Wheel of Fortune contestant WITHOUT A HEAD (empty pink circle; the
> neck stump ends at the pink tick), in 10 poses left to right, one per cell: stand, wave, clap, think (hand on chin), point
> (arm up at the puzzle board to our left), buzz (hand slapping a buzzer at waist height, buzzer not drawn), spin 1 (leaning
> in, both hands gripping the wheel's handle low at waist height, wheel not drawn), spin 2 (follow-through, arms swept to our
> left), cheer (both fists up), sad (slumped, hand on hip). Feet on the blue line. Same person, clothes and size in every cell.
> Photoreal broadcast look: solid bright "Sunday best" business-casual clothes, a blank white name tag in the blue box, warm
> front light with a purple/blue rim light. The 4 people and their clothes are in LIST.md. No guides, no floor, no shadow.

## Round 3: the photoreal wheel and Vanna at every row (Dec 21)

The owner: **"the wheel needs to be real."** The game now draws the 2010s wheel (Season 33) wedge for wedge, and that drawing is
the stand-in until these photos come. The board stays as it is: the owner likes the board pictures already in.

Templates: `docs/art-for-gpt/wof-wheel-kit/` (the four 2048 px wheel templates are not kept in the repo: they are in the Drive kit zips, or run the tool). Each picture has a `-template.png` (pink guides) and a `-reference.png` (the game's
own drawing: copy its layout exactly, make it look like a photo). To rebuild them: `node tools/wof/wheel-kit.mjs` and
`python3 -I tools/wof/vanna-row-templates.py docs/art-for-gpt/wof-wheel-kit`.

### The four wheel faces: `wheel-r1` to `wheel-r4` (2048 x 2048)

- The whole wheel seen **straight down from above**, like the overhead camera: the 24 wedges, the green centre and the chrome
  rim with three pegs a wedge.
- **Keep every wedge exactly where it is in the reference:** the same colour, value and turn, with wedge 1 at the top.
- Paint everything **outside the chrome rim transparent.**
- **Real show details:**
  - Glossy enamel wedges.
  - Clarendon-style black numbers with white edges, stacked one digit above the next from the rim inward.
  - Real glitter on the top-dollar wedge: gold for $2,500 and $3,500, silver for $5,000.
  - BANKRUPT is black with white letters and a little glitter.
  - LOSE A TURN is white with black letters.
  - FREE PLAY is lit lime-green neon letters.
  - The chrome pegs catch the light.
  - The green centre is glossy.
- **The removable pieces are NOT on these faces** (Wild Card, Gift Tag, trip, ½ Car, Million). The wedges they sit on show their
  dollar value small near the hub, and their outer half is plain colour, like the real wheel.
- **Round 2's** two purple MYSTERY wedges and **Round 3's** red EXPRESS wedge **are part of the face**: paint them in.

| Slot | What it is |
| --- | --- |
| `wheel-r1` | Round 1: top dollar $2,500 |
| `wheel-r2` | Round 2: top dollar $3,500, two MYSTERY wedges |
| `wheel-r3` | Round 3: top dollar $3,500, EXPRESS, and the yellow $600 is now $900 |
| `wheel-r4` | Round 4: top dollar $5,000 in silver, no pieces |

### The pieces: `wedge-*` (420 x 1080, one wedge)

The pieces are seen from above, with **the rim at the TOP and the hub at the BOTTOM**. Make them photo cardboard, thick enough
to cast a slight shadow on the wedge. Everything round the piece is **transparent**.

| Slot | What it is |
| --- | --- |
| `wedge-wild` | The WILD CARD on its own |
| `wedge-gift` | The GIFT TAG ($1,000) |
| `wedge-prize` | The trip card |
| `wedge-halfcar` | The ½ CAR tag |
| `wedge-million` | The WHOLE wedge: BANKRUPT, then the lime-glitter ONE MILLION in the middle third, then BANKRUPT |
| `wedge-mystery-10000` | The WHOLE wedge: a flipped Mystery that won, $10,000 |
| `wedge-mystery-bankrupt` | The WHOLE wedge: a flipped Mystery that lost, BANKRUPT |

### Vanna at every board row: `vanna-row0` to `vanna-row3` (640 x 1700)

- She is the **same Vanna, in the same sparkling navy gown**, as her other pictures. Each picture is at the same scale, with
  her **feet on the FEET line**.
- She touches a letter on the board to her RIGHT, which is OUR left. Her **palm lies flat on the PALM circle.**
- The pink boxes are the board's spaces at the show's real size. **Do NOT paint the board**: everything round her is
  transparent.

| Slot | Pose |
| --- | --- |
| `vanna-row0` | The top row: up on her toes, arm all the way up |
| `vanna-row1` | Row 2: arm raised above her head |
| `vanna-row2` | Row 3: arm out at shoulder height |
| `vanna-row3` | Row 4: arm out low at her waist |

**Once all four are in,** the game sizes the board against her the way the show does: the bottom row is at her waist and the
top row is as high as she can reach.
