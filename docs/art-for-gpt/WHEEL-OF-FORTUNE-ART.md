# Wheel of Fortune: art for GPT (Dec 21, 2026)

The owner wants **the real early 2000s Wheel of Fortune**: Pat Sajak, Vanna White, the big wheel, the puzzle board and the
Bonus Round, looking like the broadcast. Our characters are the contestants. Their faces go on the Price Is Right contestant
bodies the game already has, so **no contestant pictures are needed here**.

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
3. **Tier 3:** the Bonus Round stage `set-bonus`, `bonus-envelope`, `prize-trip`, `bonus-car`, `tossup-sign`.

## Hand back

Put the finished PNGs in the Drive folder **"Wheel of Fortune — Art"** and add an `UPLOADS-GPT-<date>.md` note to Art Tally
listing the files (the usual way). Claude imports them losslessly into `assets/wof/`; the game picks each one up by its slot
name.
