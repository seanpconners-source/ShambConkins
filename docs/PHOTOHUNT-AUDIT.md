# Photo Hunt picture audit (Dec 1, 2026)

Dec 12 update: 132 pairs live, 56 still held (see overrides.json `force`/`add`/`veto` per pair; hand edits checked on the review sheet).

What the 188 pairs in the game were like, what was fixed, and what still needs pictures. Tool:
`tools/photohunt_fix/phfix.py` (how it works and how to re-run it is at the top of the file); per-pair choices in
`tools/photohunt_fix/overrides.json`.

## What we had (the 188 pairs, measured)

- 940 differences in total. Measured on the pixels that really changed between A and B:
  - **401 good** (a clear change you can spot on a phone)
  - **123 faint** (visible but low contrast)
  - **329 tiny** (fewer than ~450 changed pixels: a 20x20 px speck at full size, about 10x10 on a phone)
  - **87 invisible** (almost nothing changed, or the circle sat on a black bar)
- Only **24 of 188 pairs** had 5 differences a player could reasonably find.
- Kinds were mostly recolours and removals of small bits; little variety (no flips, few big objects).
- **39 pictures were letterboxed**: a 16:9 frame squeezed into the 37:32 window with black bars, so the photo was
  ~40% smaller than it should be on a phone.
- **58 pictures were soft or upscaled** (blurry movie stills, small sources blown up).
- The 20 older hand-made pairs were mostly fine (a few faint ones).

## What I did

- **Every difference re-checked**: tiny/invisible ones dropped; good and faint ones kept exactly as they were.
- **New differences** made on real objects (an object finder + my picks from numbered sheets, ~380 new ones): colour
  swaps that follow the object's outline, removals filled with matching texture from beside the object (seamless
  blend, no smears), mirror flips of lopsided things. Every new edit is checked automatically (must be clearly visible,
  must keep the photo's grain) and was looked at by eye in before/after close-ups; bad ones (painted-looking skin/fur,
  smudges, colour blobs on floors/grass) were rejected. Answer circles are fitted to what really changed.
- **Letterboxed pictures reframed**: black bars cut off, then the biggest 37:32 window around the people/differences
  cut out and scaled to fill the frame (15 of them are now in the game, the rest are held).
- **Quality bar**: a pair stays in the game only with **exactly 5** clean differences (raised from 4 on Dec 1).
- **Second pass (Dec 1)**: the 34 pairs that had 4 got a hand-picked 5th; 28 held pairs got hand-picked edits to reach 5.
  Every new edit was looked at in before/after close-ups. Rejected on sight: colour blobs that look painted on (dark or
  stage-lit scenes, bushes, fur, a colour patch in a black-and-white photo), flips nobody would notice, smeared removals.
  Pairs that couldn't reach 5 good edits went to the held list instead of shipping a weak one.

## What we have now

- **107 pairs in the game, every one with 5 differences.** Each player still gets ~53 before any repeat.
- **75 pairs held back** + 6 retired, in `assets/originals/photohunt/held/` (the untouched delivered pairs).
  A held pair comes back automatically once `phfix.py fix <id>` gets 5 clean differences for it.

## Need new source pictures

Retired (too dark, blurry or nothing in them to change):

- `ph4-051` Blue Windows
- `ph4-093` Profile in Blue
- `ph4-100` Underground Passage
- `ph4-109` Industrial Room
- `ph5-003` Red Stage Guitarist
- `ph5-016` Singer in a Patterned Jumpsuit

Soft or upscaled pictures still in the game (playable, but a sharper copy of the same shot would look better):

`npc-stage`, `ph4-008`, `ph4-039`, `ph4-040`, `ph4-041`, `ph4-050`, `ph4-052`, `ph4-054`, `ph4-062`, `ph4-066`, `ph4-070`, `ph4-072`, `ph4-076`, `ph4-079`, `ph4-080`, `ph4-087`, `ph4-094`, `ph4-096`, `ph4-105`, `ph4-106`, `ph4-108`, `ph4-110`, `ph4-112`, `ph4-118`, `ph5-019`, `ph5-022`, `ph5-023`

## Held pairs

Number = clean differences they have now (5 needed). Most are dark movie stills, blurry or have few separate objects,
so more edits would look painted on. Best fix: a sharp new source picture (see the GPT kit), then Claude makes the 5
differences.

Close (3-4 clean, a sharper copy or 1-2 good spots would do it):

- `christmas-tree-dog` Christmas Tree Dog: 4 (soft)
- `fairground-puppy` Fairground puppy: 4
- `golfer-on-the-green` Golfer on the Green: 4
- `ph4-001` Newsstand: 4
- `ph4-002` Military Outpost: 4
- `ph4-004` City Street from Above: 4
- `ph4-005` Red Hallway: 3 (soft)
- `ph4-032` Ghost at the Door: 4 (soft)
- `ph4-034` Red Stage: 3 (soft)
- `ph4-035` Orange Sunset: 3 (soft)
- `ph4-045` Rocky Cliff: 4 (soft)
- `ph4-055` Poolside Camera: 3
- `ph4-056` Stage Spotlight: 3 (soft)
- `ph4-068` Green Stairwell: 3 (soft)
- `ph4-073` Red Doorway: 3 (soft)
- `ph4-074` Blue Body Paint: 3 (soft)
- `ph4-081` By the Car: 4
- `ph4-083` Desert Portrait: 3 (soft)
- `ph4-086` Winter Street: 4
- `ph4-088` Night Portrait: 4 (soft)
- `ph4-091` City Balcony: 3 (soft)
- `ph4-097` Woodland Tunnel: 4
- `ph4-098` Antler Portrait: 3 (soft)
- `ph4-107` Group in a Hall: 4 (soft)
- `ph5-004` Concert with the Red Amplifiers: 4
- `ph5-007` Backlit Guitarist: 3
- `ph5-014` Duo at the Illuminated Cross: 3
- `ph5-017` Performance Behind the Drum Kit: 3 (soft)
- `ph5-020` Guitarist against Blue Lights: 3 (soft)
- `ph5-021` Singer in a Pale Suit: 4
- `ph5-025` Singer at the Stadium: 4
- `red-rocker-turtle` The Red Rocker’s turtle: 3
- `stacked-sandwich` Stacked Sandwich: 4
- `team-photo` Team Photo: 3

Far (0-2 clean: needs a new picture):

- `dog-at-the-counter` Dog at the Counter: 2 (soft)
- `groomsmen-by-the-water` Groomsmen by the Water: 2
- `group-on-a-ride` Group on a Ride: 2
- `lion-mane-dog` Lion Mane Dog: 2 (soft)
- `moped-ride` Moped Ride: 1
- `museum-costume` Museum Costume: 2
- `oil-change-dog` Oil change dog: 1
- `ph4-003` Dance Floor: 2
- `ph4-011` Baseball Game: 2 (soft)
- `ph4-012` Snowbound Road: 2 (soft)
- `ph4-017` Concrete Channel: 2
- `ph4-019` Desert Road: 2
- `ph4-020` Station Platform: 2
- `ph4-021` Neighborhood Street: 2
- `ph4-031` Red Washroom: 2 (soft)
- `ph4-042` Glass Walkway: 1 (soft)
- `ph4-044` Snowy Alley: 2
- `ph4-047` Lightning Storm: 1 (soft)
- `ph4-059` Rail Tracks: 1 (soft)
- `ph4-060` Night Skyline: 2
- `ph4-064` Sandlot at Night: 2
- `ph4-071` Diner Booth: 2
- `ph4-075` Office Portrait: 0 (soft)
- `ph4-084` Two Detectives: 2
- `ph4-085` Black-and-White Interior: 0
- `ph4-090` Warehouse Interior: 2 (soft)
- `ph4-095` Forest at Night: ?
- `ph4-099` Tucker’s Dance Floor: 2
- `ph4-103` Classic Horror Close-up: 1
- `ph4-104` Two Men Indoors: 2
- `ph4-114` Spaceship Crew: 2
- `ph4-115` Friends by the Fence: 2
- `ph5-002` Up Close at the Club: 1
- `ph5-005` Four at the Stone Arch: 2
- `ph5-011` Singer at the Front Row: 2
- `ph5-012` Skeleton Costume and Bass: 1
- `ph5-013` Geometric Light Show: 2
- `ph5-018` Singers at a Shared Microphone: 1
- `pink-cardigan` Pink Cardigan: 2
- `sean-road-trip` Sean's road trip: 0
- `wedding-guests` Wedding Guests: 2

## Tips for new pictures (for GPT or anyone making them)

- Photo at least **1480x1280** (2x the game's 740x640), sharp, well lit, **no black bars**, no watermark.
- Busy, colourful scenes with lots of separate objects (shelves, rooms, parties, street scenes) make the best rounds.
- Differences should be **objects**, about the size of a fingertip or bigger on a phone: an item removed, a colour
  swap on a whole object, an item added/moved, something mirrored, a sign's text changed. Not tiny specks, not
  half-tone shifts, and spread over the whole picture (not all in one corner).
- Hand over the plain photo too: Claude can make the differences with the tool.
