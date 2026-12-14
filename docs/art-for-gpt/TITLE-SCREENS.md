# Game title screens (every 1-player Arcade game)

Since R82 every game in the Arcade (1 player) opens on its own title screen and comes back to it after a game with the
score, **Play again**, the CPU level and **Back to the arcade**. The screen is built from pictures most games already have:

| File (in `assets/keyart/`) | Size | What it is | Needed? |
|---|---|---|---|
| `<slot>.png` | 1600x900 | the game's background (same picture as its Arcade background) | yes |
| `<slot>-logo.png` | about 1100 wide, transparent | the game's logo, drawn big with a shine sweep | yes |
| `<slot>-tall.png` | 1080x1920 | the same scene redrawn for a phone held upright | optional, nice to have |

`<slot>` = the game's id, or its family's (e.g. `pinball`, `trivia`). The list of what's still missing, by slot:
**`TITLE-SCREENS-TODO.md`** (made by `node tools/title-art-todo.mjs`).

Without a `-tall` picture an upright phone shows the top 62% of the wide picture, centred on the faces (the Arcade's face
boxes), fading into the dark bottom where the logo, score and buttons sit. Without any picture the game's tile icon floats
on a coloured glow, and without a logo the title is written in big letters.

## Templates

`title-templates/wide-template.png` (1600x900) and `title-templates/tall-template.png` (1080x1920). The shaded boxes are
where the screen puts its own things; keep faces and the main action out of them:

- **wide**: the left ~45% gets darkened for the logo, score card and buttons. Put the faces and action on the right half.
  The middle third must still read when a tall phone crops it.
- **tall**: top bar (back button, best score, sound), faces box in the upper half, logo zone around 55-65%, score and
  buttons in the bottom third (it is darkened). Keep the bottom ~40% calm: sky, floor, crowd, blur.

## Rules (same as all Arcade art)

- Our own art: the game's world in its source's spirit, Sean and Amber (and the dogs Mylo, KC, Loki) as the heroes when
  people are shown. No real logos or copied box art; logos say our game title.
- No text in the backgrounds. Logos: transparent background, no drop shadow box.
- File name exactly as the to-do list says. Hand back in `art-inbox/arcade/` (or Drive "Arcade Art"); Claude imports them
  lossless and adds the face box.
