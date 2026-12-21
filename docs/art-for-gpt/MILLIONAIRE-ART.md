# Who Wants to Be a Millionaire: art for GPT (Dec 20, 2026)

The owner is rebuilding the game's Millionaire into **the real US show from the Regis Philbin years (1999-2002)**, cut like the
broadcast. Our characters are the players: their faces go on headless bodies, like The Price Is Right in this game.

The show the game plays, shot by shot:

1. **The open.** The logo, the crane shot sweeping over the dark set, Regis walks out to applause.
2. **Fastest Finger First.** Ten contestants at desks on the curved riser put four things in order. The winner jumps up, waves
   to the family, **walks down to the stage**, and Regis shakes their hand. They sit in the hot seat.
3. **Meeting the family.** Regis asks who came with them, and the camera cuts to the companion in the front row.
4. **The hot seat.** There's a two-shot of Regis and the contestant in the tall chrome chairs, then close-ups of each. The
   lights go to the centre for every question. The question graphic covers the bottom of the screen. Then "Is that your
   final answer?", the long stare and the reveal.
5. **The lifelines.**
   - 50:50.
   - Ask the Audience: our characters in the seats vote on keypads, and the bar chart comes up.
   - Phone a Friend: the 30-second clock, with a character's face in it.
6. **Safe havens** at $1,000 and $32,000, plus commercial breaks.
7. **The giant check.** The contestant walks away, wins or loses, and gets the check. Then it's back to Fastest Finger.

## Rules (same as every kit)

**Templates:** `docs/art-for-gpt/millionaire-templates/`. Each slot has `<slot>-template.png` at the exact size.
`LIST.md` there lists every slot with its tier, size and what to paint. To rebuild the templates, run
`python3 tools/millionaire-templates.py`.

- **Make every picture at exactly its template's size.** Name it `<slot>.png`, e.g. `set-hotseat-tall.png`.
- **Grey template = an opaque photo** (a backdrop).
- **Checkerboard template = real transparency** around the subject. Hand back a PNG with real alpha. Don't paint a
  checkerboard, and don't use a white box.
- **Pink and blue lines are guides only.** Never paint them.
- **HEADLESS bodies:** contestants, the Fastest Finger ten, the family and the audience. Leave the **FACE circle empty**. The
  body ends at the neck, right under the circle, in **every** pose. The game puts one of our characters' faces there, so
  never paint a head, a face, hair or a hat.
- **Regis keeps his own face.** The owner makes the Regis pictures, or GPT makes them in his likeness. He wears the famous
  1999 **monochrome look**: a dark suit with a shirt and tie in the same colour (charcoal, navy or chocolate brown;
  tone-on-tone). He's in his late 60s, with neat dark-brown hair and a warm, quick smile. His poses are big TV-host poses.
- **Photo-real**, like a still from the broadcast. The studio is dark, with a glass floor glowing blue/purple, chrome
  arches, a moving light rig overhead, the audience all around in the dark, and the two tall chrome hot-seat chairs.
- **Backdrops come in three shapes:**
  - `<name>` = wide, 1920x1080
  - `<name>-tall` = phone, 1080x1920
  - `<name>-fold` = open Galaxy Fold, 1504x1670

  Same place and same camera, re-framed for each shape.
- **The question graphic covers the bottom of the screen** during questions. That's the pink band on the backdrop templates:
  keep faces and key things above it.
- **Backdrops have NO people and NO hot-seat chairs** (the game draws those at the marked spots). The set is lit and
  ready, waiting for people. The crane shot (`set-wide`) is the only exception: it shows the two empty chairs, small.
- **Bodies line up with the marks:**
  - Seated bodies sit on the SEAT line, with their feet on the FEET line.
  - Standing bodies stand with their soles on the FEET line.
  - Facing is marked with the arrow: Regis faces RIGHT in the hot seat, the contestant faces LEFT, and walkers walk to the
    RIGHT.
- **Crowd strips** (`ff-body-*`, `family-body-*`, `aud-body-*`) are 8 poses of the SAME person, side by side in 256-px cells.
  They show the waist up, facing the camera, with the neck under each cell's circle. Paint the body down to the bottom
  (the desk or the row in front hides the lower part).
- **On-screen graphics** (question and answer lozenges, money tree, lifeline ovals, phone clock, audience chart, check) are
  in the show's style: dark-blue glassy panels, silver and gold rims, pointed lozenge ends. **Leave the pink window plain**
  (the game writes the text and the numbers there).

## Order: tier 1 first

- **Tier 1 makes the hot seat work.** In order:
  1. The two-shot backdrop (`set-hotseat`, all 3 shapes) and the chair (`hotseat-chair`).
  2. Regis seated (neutral, lean, smile, stare) and in close-up (neutral, final, smile).
  3. Both contestant bodies seated (neutral, think, happy, sad) and in close-up (neutral).
  4. The close-up backdrops.
  5. The logo, the question and answer lozenges, the money tree with its row bar, and the six lifeline ovals.
- **Tier 2: the rest of the show.**
  - The crane shot.
  - Fastest Finger: the riser, the desk and 4 crowd strips.
  - The walk-down: the backdrop, the walk poses and the handshake.
  - The family: the seats and 3 strips.
  - The audience: the rows, the seat-back strip and 4 strips.
  - The phone clock, the audience chart, the check and the welcome pose.
- **Tier 3: more poses and variants**, including the dark big-money two-shot `set-hotseat-hi`, Regis's other poses and the
  title backdrop.

## Two contestant bodies

- `con-a-*` = a man in a smart casual button-down shirt and slacks.
- `con-b-*` = a woman in a smart blouse and trousers.

They are 1999 TV contestants: neat, a bit dressed up. Each body has the same outfit in every pose.

## Prompt to paste (one picture at a time, with its template attached)

> Make the picture for slot `<slot>` of my Who Wants to Be a Millionaire game (the 1999-2002 Regis Philbin US show). Use
> the attached template: same exact size; [grey = opaque photo | checkerboard = real transparent PNG]. Pink/blue lines are
> guides, don't paint them. What to paint: `<the line from LIST.md>`. Photo-real, like a still from the broadcast: dark
> studio, glowing glass floor, chrome, moving lights. [Headless: leave the face circle empty, the neck ends right under it,
> no head/hair/hat.] [Line it up with the SEAT/FEET lines and face the way the arrow points.]

## Hand back

Put the pictures in the owner's Drive, in a folder named **"Who Wants to Be a Millionaire — Art"**, under
ShambConkins Art. Then add an `UPLOADS-GPT-<yyyy-mm-dd-hhmm>.md` note in **Art Tally** listing the files, each with its SHA-256
(the same as other kits). Claude imports them losslessly into `assets/millionaire/<slot>.webp`, keeps the PNG originals in
`assets/originals/millionaire/`, and checks every face circle and floor line in the game.
