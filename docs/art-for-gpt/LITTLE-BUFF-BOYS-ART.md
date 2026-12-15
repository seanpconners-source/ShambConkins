# Little Buff Boys: art brief (for ChatGPT)

The game: the Little Buff Boys Competition sketch from *I Think You Should Leave* (season 2, episode 1), as a
two-player party game. A company event in a hotel ballroom (George X employees at round banquet tables); a cheesy
traveling act, Mason's Traveling Corporate Competitions, puts on the Little Buff Boys Competition. The sweaty MC sings
the theme, the boys run out in "goose suits" (padded fake-muscle suits; the MC insists "it's an old circus term"),
everybody claps so the boss, Cal, has to come up, and the MC makes him the "one and only body judge". Cal doesn't want
to be there and can't pick; his pick, Troll Boy, can't be it. Each player is one of the little buff boys, with the
player's own face. Right now the game draws everything itself (see `ingame-now-phone.png`, `ingame-now-wide.png`).
Every picture below replaces one drawn piece. Make them in any order; each one shows up in the game on its own.

**Look:** photoreal, like the sketch: a beige-and-burgundy hotel ballroom with chandeliers, a low carpeted riser with a
cheap gold tinsel backdrop, corporate banners. The boys are real kids in OBVIOUSLY FAKE padded muscle suits (foam
muscles, visible costume seams, tan bodysuit) and trunks, with real kid arms and legs sticking out. No geese anywhere:
"goose suit" just means the muscle suit. Make the host, Cal and the other boys our own made-up people (not the actors).

## Rules for every figure picture
- Same size as its template, **transparent background** (PNG with alpha).
- **Feet on the pink FEET line.**
- **The players' boys (`boy-p1-*`, `boy-p2-*`): leave the FACE circle empty.** Draw the neck and the suit around it, but
  no head. The game puts the player's own face there, so the face circle must stay in the same place in every pose.
- Everyone else (host, Cal, Little Goliath, Troll Boy) keeps their own painted face.
- Use the faint figure in the template as the guide for the pose and the size; it doesn't have to match it exactly.
- Player 1's boy has **RED** trunks, player 2's boy **BLUE**. Same kid build, same suit.
- File name = the template's name without `-template` (e.g. `boy-p1-biceps.png`).

## The pictures (50)
| Files | Size | What |
|---|---|---|
| `boy-p1-<pose>`, `boy-p2-<pose>` (11 poses each) | 512x768 | the boy, headless: stand, biceps (double biceps), side-left / side-right (side chest), crab (most muscular), pump (squeezing a rubber pump bulb on a hose into the suit: getting "goosed"), popped (the suit has burst: torn foam, stuffing everywhere), win (arms up, tiny trophy), sad, run-1, run-2 |
| `goliath-stand`, `goliath-flex` | 512x768 | LITTLE GOLIATH: the biggest boy, a head taller, buzz cut, scowling, black trunks, own face |
| `troll-stand`, `troll-cheer`, `troll-sad` | 512x768 | TROLL BOY: scrawny, wild upright tuft of hair like a troll doll, gap-toothed, green trunks, a saggy goose suit, own face. sad = nodding at the floor: he knows why it can't be him |
| `host-<pose>` (8) | 640x1024 | THE HOST (the act's MC), full figure with his own face: a sweaty grown man in a too-tight shirt, soaked. walk-1, walk-2, sing (into a handheld mic, eyes shut), point, chug (tipping a 5-gallon water-cooler jug over his mouth, water down his chest), yell, wipe (wiping sweat), mad (furious, arms chopping down: "STOP THE MUSIC") |
| `cal-<pose>` (7) | 640x1024 | CAL, THE BOSS: a middle-aged company executive in a suit and lanyard, own face, does NOT want to be here. sit (at a round banquet table with a white tablecloth, table in the picture, shaking his head), walk-1, walk-2 (walking up, palms out waving it off), stand (confused), cards (holding up two BLANK white score cards in the pink windows: the game writes the scores), shrug ("this is not a regular Tuesday"), point (pointing to one side, giving up) |
| `stage-wide` 1920x1080, `stage-tall` 1080x1920, `stage-fold` 1504x1670 | | the EMPTY ballroom stage with the floor on the pink line: tinsel backdrop, a "MASON'S TRAVELING CORPORATE COMPETITIONS" banner and a lit-up LITTLE BUFF BOYS sign, a "GEORGE X" company banner; keep the middle of the floor empty (the game puts the people there) |
| `crowd` | 2048x420 | company employees at round banquet tables seen from behind (white tablecloths, water glasses, backs of heads), repeats side to side, transparent above them |
| `bottle` | 256x512 | the host's giant clear water jug |
| `scorecard` | 256x320 | one blank white score card on a stick |
| `logo` | 1400x600 | the LITTLE BUFF BOYS logo, transparent |
| `curtain` | 1920x1080 | a cheap gold tinsel curtain filling the frame |

## Handing back
Upload to Drive (Art Tally) or `art-inbox/buffboys/` with the exact file names. Claude imports them lossless into
`assets/buffboys/` (`buff:<name>`).
