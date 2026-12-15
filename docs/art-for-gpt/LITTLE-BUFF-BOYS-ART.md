# Little Buff Boys: art brief (for ChatGPT)

The game: the kids' bodybuilding show from *I Think You Should Leave*, as a two-player party game. Each player is a
little buff boy in a muscle suit, with the player's own face. The host sings the theme, chugs his giant water jug and
calls the boys brick shithouses; the body judge holds up score cards; at the end the boss has to come up from the
audience. Right now the game draws everything itself (see `ingame-now-phone.png`, `ingame-now-wide.png`). Every picture
below replaces one drawn piece. Make them in any order; each one shows up in the game on its own.

**Look:** photoreal, like a cheap daytime TV competition shot in a strip-mall studio: hot lights, shiny floor, glitter.
The boys are real kids in OBVIOUSLY FAKE padded muscle suits (foam muscles, visible costume seams, tan bodysuit) with
real kid arms and legs sticking out. Make the host and the judge our own made-up people.

## Rules for every figure picture
- Same size as its template, **transparent background** (PNG with alpha).
- **Feet on the pink FEET line.**
- **Leave the FACE circle empty** (boys, geese, boss): draw the neck and the costume around it, but no head. The game
  puts the player's own face there, so the face circle must stay in the same place in every pose.
- Use the faint figure in the template as the guide for the pose and the size; it doesn't have to match it exactly.
- Player 1's boy has **RED** trunks (and a red sash on the goose), player 2's boy **BLUE**. Same kid build, same suit.
- File name = the template's name without `-template` (e.g. `boy-p1-biceps.png`).

## The pictures (51)
| Files | Size | What |
|---|---|---|
| `boy-p1-<pose>`, `boy-p2-<pose>` (11 poses each) | 512x768 | the boy, headless: stand, biceps (double biceps), side-left / side-right (side chest), crab (most muscular), pump (squeezing a pump bulb, straining), popped (the suit has burst: torn foam, stuffing everywhere), win (arms up, tiny trophy), sad, run-1, run-2 |
| `goose-p1-<pose>`, `goose-p2-<pose>` | 512x768 | the boy in a full white goose costume, his face showing through the open neck: step-1, step-2 (waddle), honk (beak on the hood wide open, wings out), trip |
| `host-<pose>` (7) | 640x1024 | THE HOST, full figure with his own face: a sweaty grown man in a too-tight shirt and track pants, soaked. walk-1, walk-2, sing (into a handheld mic, eyes shut), point, chug (tipping a 5-gallon water-cooler jug over his mouth, water down his chest), yell, wipe (wiping sweat) |
| `judge-sit`, `judge-cards` | 640x640 | THE BODY JUDGE behind a desk with a JUDGE placard; in `judge-cards` he holds up two BLANK white cards in the pink windows (the game writes the scores) |
| `boss-<pose>` (4) | 512x896 | THE BOSS, headless (face circle): a grown man in an office polo and lanyard. sit (front row, embarrassed), walk-1, walk-2 (coming up onto the stage), point (pointing at the winner) |
| `stage-wide` 1920x1080, `stage-tall` 1080x1920, `stage-fold` 1504x1670 | | the EMPTY studio stage with the floor on the pink line; a lit-up LITTLE BUFF BOYS sign at the back is welcome; keep the middle of the floor empty (the game puts the people there) |
| `crowd` | 2048x420 | the backs of the front-row audience's heads, repeats side to side, transparent above them |
| `bottle` | 256x512 | the giant clear water jug |
| `scorecard` | 256x320 | one blank white score card on a stick |
| `logo` | 1400x600 | the show logo, transparent |
| `curtain` | 1920x1080 | a cheap gold tinsel curtain filling the frame |

## Handing back
Upload to Drive (Art Tally) or `art-inbox/buffboys/` with the exact file names. Claude imports them lossless into
`assets/buffboys/` (`buff:<name>`).
