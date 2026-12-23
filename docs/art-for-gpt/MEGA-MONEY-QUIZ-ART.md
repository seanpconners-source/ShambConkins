# Dan Vega's Mega Money Quiz: art for GPT (Dec 21, 2026)

This is the game show sketch from **I Think You Should Leave** (Tim Robinson as the host, Dan Vega). The owner's reference
pictures show what it should look like:

- **The board:** a quiz board with the sponsor name **TROSPER CO.** across the top. It's a 5-wide by 4-high grid of
  light-blue squares with yellow dividers, inside an orange border lined with light bulbs and an outer silver/white bulb
  border.
- **The set:** a black backdrop full of tiny white star lights.
- **The host:** maroon suit, grey shirt, maroon tie. He holds a yellow question card with a zigzag pattern.
- **The CHUNKY sign:** yellow diamond panels with red letters and a bulb-lit zigzag border.
- **Chunky:** a red furry monster costume with huge yellow eyes and big teeth. A cartoon Chunky face on a white card is what
  shows behind a board square.
- **The podiums:** two contestant podiums, teal and yellow, angled toward the host.

Our characters are the contestants: their faces go on the show's own headless contestant bodies (`body-1` to `body-4`, see
"Round 2: the contestants" at the end).

How the game plays:

1. A contestant calls a square.
2. Behind it is either a trivia question or **Chunky**. The joke is that nobody has figured out what Chunky does: he might
   just stand there, give points, take points or switch the scores.
3. Halfway through comes the Mega Money Round (everything is worth double).
4. It ends with a final question and a wager.

## Rules (same as every kit)

**Templates:** `docs/art-for-gpt/megaquiz-templates/`. Each slot has `<slot>-template.png` at the exact size. `LIST.md` there
lists every slot with its tier, size and what to paint. To rebuild them, run
`python3 tools/gameshow/show-templates.py src/data/dvSprites.js docs/art-for-gpt/megaquiz-templates`.

- **Make every picture at exactly its template's size.** Name it `<slot>.png`.
- **Grey template = an opaque photo.** **Checkerboard template = real transparency** around the subject (a PNG with real
  alpha).
- **Pink and blue lines are guides only.** Never paint them.
- **The game draws what changes, so leave those empty:**
  - The dollar amounts on the squares.
  - The question and answers (inside the question card's window).
  - The scores (in the podiums' windows).
  - The 5x4 grid (inside the board frame's window).
- **The host and Chunky keep their own faces.** Dan Vega is our name for the host: paint him after the owner's reference
  pictures.
- **Photo-real**, like a frame of the sketch: a cheap regional TV game show with flat bright lighting.
- The backdrops come in three shapes: **wide** 1920x1080, **tall** 1080x1920 (phone upright) and **fold** 1504x1670 (the
  owner's open Galaxy Fold).

## Tiers

1. **Tier 1:**
   - the board shot `set-board` (3 shapes)
   - `board-frame`, `square`, `square-chunky`, `chunky-sign`
   - Dan `dan-talk`, `dan-card`
   - Chunky `chunky-stand`, `chunky-wave`
   - `logo`
2. **Tier 2:**
   - the host shot `set-host` and the podium shot `set-podiums` (3 shapes each)
   - `podium-teal`, `podium-yellow`, `question-card`, `square-lit`
   - more Dan poses (`dan-point`, `dan-shrug`, `dan-wince`) and Chunky poses (`chunky-dance`, `chunky-point`)
3. **Tier 3:** the rest (`title-bg`, `dan-laugh`, `dan-hype`, `chunky-walk1/2`, `chunky-sad`).

## Hand back

Put the finished PNGs in the Drive folder **"Mega Money Quiz — Art"** and add an `UPLOADS-GPT-<date>.md` note to Art Tally.
Claude imports them losslessly into `assets/megaquiz/`.

## Round 2: the contestants (Dec 21, owner: "new bodies for the contestants... match the aesthetic of the show exactly")

Until now the game borrowed the Price Is Right contestants. Mega Money Quiz needs its own: four contestants who look like the
people at the podiums in the sketch, **headless** (the game puts our characters' faces on the pink circle). Each one is a
single row of 10 poses.

- **Slots:** `body-1` to `body-4`, each **3840x768**, transparent PNG. One pose per 384x768 cell, left to right:
  1. STAND
  2. WAVE
  3. CLAP
  4. THINK
  5. POINT
  6. BUZZ
  7. CHEER
  8. SAD
  9. SHRUG
  10. NERVOUS

  `megaquiz-templates/LIST.md` says what each pose is.
- **The same person, same clothes, same size in all 10 cells.** Feet on the blue line, the neck ends at the pink tick, and the
  face circle stays empty.
- **The sketch's look, exactly:** use the same reference stills you had for Dan and Chunky.
  - A cheap local cable game show: ordinary people in plain, slightly dated clothes, nothing flashy, nothing designer.
  - Photoreal, with the flat bright TV lighting of the set pictures.
  - No floor and no shadow.
- **The four people:**
  - `body-1`: a man in his forties. Tan short-sleeve button-up tucked into brown slacks, a cheap belt.
  - `body-2`: a woman in her thirties. Mauve cardigan over a cream blouse, grey slacks.
  - `body-3`: a man in his twenties. Navy polo tucked into khakis, white sneakers.
  - `body-4`: a woman in her fifties. Pastel teal sweater, pleated tan skirt.
- **What the game leaves out:** the podium button in BUZZ is the game's, not painted.

**Paste to GPT:**

> Make 4 pictures for the Mega Money Quiz kit, `body-1.png` to `body-4.png`. Each is 3840x768 with real transparency, using
> `body-N-template.png`. Each picture is one contestant from the I Think You Should Leave "Dan Vega's Mega Money Quiz" sketch
> WITHOUT A HEAD (empty pink circle; the neck stump ends at the pink tick), in 10 poses left to right: stand, small awkward
> wave, polite clap, think (hand on chin), point (arm out at the quiz board to our left), buzz (hand pressing a podium button,
> button not drawn), cheer (fists up), sad (slumped), shrug (palms up, "what just happened?"), nervous (hands clasped tight,
> shoulders up). Feet on the blue line. Same person, clothes and size in every cell. Plain, slightly dated everyday clothes
> like the reference stills, photoreal, flat bright TV light. The 4 people and their clothes are in LIST.md. No guides, no
> floor, no shadow.

## Round 3 (optional): Dan furious at Chunky

Dan now yells at Chunky every time he comes out. The game has stand-ins (the wince and the arms-up pose, turned red). Two
pictures would make it better, same man, same suit, same light and the same template size as the other `dan-*` pictures:

- `dan-mad`: jabbing a finger at Chunky (who stands to our right), leaning in, jaw tight, brows down.
- `dan-yell`: screaming to our right, mouth wide open, both arms thrown up, tie flying.

Keep the skin its normal colour: the game adds the red and the steam.
