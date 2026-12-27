# Family Squabble: art for GPT (Dec 24, 2026)

> **Dec 26: 36 of the 37 pictures without the host are in the game.** The owner chose the look of the real 1970s set over the house below.
> Still wanted: `logo` (1400 x 900, transparent; the game draws a sign until then). The ten `host-*` pictures are on hold: the owner
> keeps the drawn host for now. Anything new must match the pictures that are in `assets/squabble/`.

A family survey game show with the look and feel of American daytime TV from about 1978 to 1983. It's **our own show**: our own
name, set, logo and host. Don't copy a real show's logo, board, set or host, and don't paint a real person.

- **The set:** a storybook house on a stage. Burnt orange, harvest gold, chocolate brown, some avocado and teal. Curved
  supergraphic stripes, round light bulbs, carpeted steps, warm soft studio video.
- **The answer board:** the front of the house. Its window shutters flip open on the answers.
- **The host, LUCKY VALENTINE:** a made-up charmer in his fifties who blows everybody a kiss. Big silver pompadour, thin silver
  moustache, deep tan, chocolate velvet three-piece suit, gold paisley ascot, red rose in the buttonhole, long thin silver
  microphone. He must be the same man in all ten pictures.
- **The families:** ten of our characters, five a side. Their faces go on headless bodies in their 1978 Sunday best.

How it plays: two families are introduced in a gold picture frame. One member from each comes to the table and slaps a button.
Their family answers down the line, three slammed doors is three strikes, and the other family can steal. The winners play the
Quick Five for $10,000.

## Rules (same as every kit)

**Templates:** `docs/art-for-gpt/squabble-templates/`. Each slot has `<slot>-template.png` at the exact size, and `LIST.md` says what
to paint in each one. To rebuild them:
`python3 tools/gameshow/show-templates.py src/data/squabbleSprites.js docs/art-for-gpt/squabble-templates`.

- **Make every picture at exactly its template's size.** Name it `<slot>.png`.
- **Grey template = an opaque picture.** **Checkerboard template = real transparency** around the subject (a PNG with real alpha,
  no white or grey halo).
- **Pink and blue lines are guides only.** Never paint them.
- **No writing** except on `logo`. The game writes the answers, numbers, points and family names, so leave every window empty.
- **The backdrops are empty:** no people, no desks, no board. Those are separate pictures.
- Backdrops come in three shapes: **wide** 1920x1080, **tall** 1080x1920 and **fold** 1504x1670. Compose each one for its shape;
  don't crop one from another.
- **Photoreal**, like a frame of a studio videotape from 1979.

## The family bodies (`body-1` to `body-8`)

One sheet each: 3840 x 768, ten poses side by side in cells of 384 x 768.

- **No head.** The neck ends at the blue tick, and the game puts our character's face on the circle.
- Feet on the green line in every cell, the same person and the same size in all ten poses.
- Nothing crosses into the next cell: keep raised arms inside.
- Keep hands clear of the face circle, except `think` (just under the chin).

## Tiers

1. **Tier 1 (changes the show most):** `set-wide`, `set-family` (3 shapes each), `board`, `shutter`, `window`, `host-talk`,
   `host-card`, `host-kiss`, `host-point`, `desk-left`, `desk-right`, `logo`
2. **Tier 2:** `body-1` to `body-8`, `set-host`, `set-board`, `set-faceoff` (3 shapes each), `table`, `frame`, `strike`,
   `quick-board`
3. **Tier 3:** `title-bg` (3 shapes), `host-laugh`, `host-shock`, `host-cheer`, `host-sorry`, `host-walk1`, `host-walk2`

One more for the TV guide: `guide-promo-squabble`, 640 x 480, opaque (template in `docs/art-for-gpt/guide-promo-templates/`): Lucky
blowing a kiss, both families cheering behind him in front of the house, the bottom quarter calm.

## Hand back

Put the finished PNGs in the Drive folder **Family Squabble — Art** (under ShambConkins Art) and add an
`UPLOADS-GPT-<yyyy-mm-dd-hhmm>.md` note to **Art Tally** with each file's name, size and SHA-256. Zip anything under 90 KB.

## Prompt to paste

> You're making the art for FAMILY SQUABBLE, an original late-1970s American family survey game show in our party game. Read
> FAMILY-SQUABBLE-ART.md and LIST.md first. Work tier by tier. For each slot, open its template and paint at exactly that pixel
> size: photoreal, warm orange, gold and brown studio videotape look, following the LIST.md description. Checkerboard templates
> need real transparency. Never paint the guide lines, never add writing (except on the logo), never copy a real show or a real
> person. Lucky Valentine is the same made-up man in all ten poses. Start with host-talk and set-wide and show me both before you
> do the rest.
