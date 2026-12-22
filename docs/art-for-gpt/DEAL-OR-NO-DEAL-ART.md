# Deal or No Deal: art for GPT (Dec 21, 2026)

The NBC primetime show, 2005-2009, as one of the shows on the Game Show Channel. The game plays the whole hour with TV cuts: the wide
studio, the 26 models on the steps, the host and the contestant centre stage, the supporters' bench, the Banker's dark booth, the
offer in lights, and the red button under its glass lid. Until a picture is in, the game draws its own stand-in.

## Rules

- Templates: `deal-templates/<slot>-template.png`, each at the exact size. `deal-templates/LIST.md` says what to paint in every slot.
- Make every picture at exactly its template's size and name it `<slot>.png`.
- **Grey template = an opaque picture. Checkerboard = real transparency** (PNG with alpha) round the subject.
- Pink and blue lines are guides. Never paint them.
- **Photoreal**, like a frame of the show: dark glossy studio, deep navy and violet, gold accents, white spotlights through haze.
- **No text or numbers anywhere** except the logo. The game writes the case numbers, the money, the offer and the names.
- **The people are ours.** The host is our own man of that type (shaved head, soul patch, sharp dark suit), not a copy of the real
  host's face. The models are made-up adult women in elegant floor-length gowns. The Banker is only ever a dark silhouette.
- **The contestants are new for this show**: 30 people (`body-1` to `body-30`), headless (our characters' faces go on the circle). Don't reuse the
  Price Is Right, Wheel or Mega Money bodies, clothes or slogans.
- Backdrops come in three shapes: wide 1920x1080, tall 1080x1920 (`-tall`) and fold 1504x1670 (`-fold`). Same set, same light.

## What to make, in order

1. **First:** `set-stairs` and `set-podium` (3 shapes each), `logo`, `case-closed`, `case-open`, `button-open`, `button-closed`,
   `banker`, `host-talk`, `host-arms`, `host-phone`, `model-1` to `model-4`.
2. **Second:** `body-1` to `body-6` (the contestants and supporters), `model-5` to `model-8`, `set-podium-call`, `set-booth`,
   `set-bench` (3 shapes each), `podium`, `offer-frame`, `host-point`, `host-hangup`, `host-wince`, `host-laugh`.
3. **Then:** `set-wide`, `title-bg` (3 shapes each), the other host poses, `board-bar-low`, `board-bar-high`, `board-bar-gone`.

4. **PEOPLE PACK:** `body-7` to `body-30` (see `DEAL-PEOPLE-PACK.md`): the studio crowd and more contestants from the same sheets.

Two pictures outside that folder:

- `guide-promo-deal` (640x480, opaque; template in `guide-promo-templates/`): the TV guide card. Three models on the lit steps, the
  middle one opening her case with gold light on her face. Keep the bottom quarter calm: the guide writes yellow text there.
- `deal-or-no-deal` (1600x900, opaque; template in `deal-templates/`): the picture for the commercial on the other shows. The
  contestant's hand over the red button, the glass lid up, the 26 models on the steps behind.

## Things that go wrong

- **`button-open` and `button-closed`** must be the same box from the same camera: the game cuts between them.
- **`set-podium` and `set-podium-call`** must be the same camera too: only the lights change when the phone rings.
- **`set-stairs`**: the front edge of every step goes on its blue line. The steps are empty.
- **Sheets (`model-N`, `body-N`)**: same person, clothes and size in every cell, feet on the blue line, nothing crossing into the next cell.

## Paste to GPT

> We're making the art for our Deal or No Deal game, in the look of the 2005-2009 primetime show. Open `LIST.md` and do the Tier 1
> slots first, one picture per slot, at exactly the template's size, named `<slot>.png`. Photoreal. Grey template = opaque,
> checkerboard = transparent PNG. Don't paint the guides. No text or numbers except in the logo. Nobody is a real person: the host is
> our own shaved-head, soul-patch, dark-suit host, the models are invented, the Banker is only a silhouette.

## Hand back

Put the PNGs in a Drive folder "Deal or No Deal — Art" and add an `UPLOADS-GPT-<date>.md` note to Art Tally. Claude imports them
losslessly into `assets/deal/` (originals in `assets/originals/deal/`), then measures the bodies:
`python3 -I tools/gameshow/measure-bodies.py assets/deal/body-N.webp 384` → `BODY_FIT` in `src/data/dealSprites.js`.
Templates again: `python3 tools/gameshow/deal-templates.py`.
