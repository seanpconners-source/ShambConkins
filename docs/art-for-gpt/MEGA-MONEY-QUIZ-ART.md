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

Our characters are the contestants. Their faces go on the Price Is Right contestant bodies the game already has, so **no
contestant pictures are needed here**.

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
