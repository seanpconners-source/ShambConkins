# Handoff: where we left off (read this first in a fresh session)

Last updated Dec 25 2026: v0.102.1 released (sound, taps and downloads on iPhone/iPad: first line of `docs/AI_STATE.md`; waiting for the owner to try it on the iPads). Before it v0.102.0 released (the third everything round, below). Before it v0.101.1 (city round 7: airports, planes, riverboats; see START HERE (the city game)). Before it v0.101.0 (the second everything round, below). Before it v0.100.3 released (Vito, same kind of 24-hour drop as Derrick), v0.100.2 released (Derrick + timed drops; see the top of AI_STATE.md); before it v0.100.1 (online head-to-head matches end) and v0.100.0 released (Millionaire: Regis reads the questions, heads + hands; Shambtal Kombat: a real CPU rival, heads; first
line of `docs/AI_STATE.md`). Before it v0.99.116 (city round 4: map fast travel, boats + marinas + boat races, banks/ATMs, pawn,
casinos, nightclubs, cabarets, gyms + skills, store outfits + wardrobe, 5 houses). Before it v0.99.115 (the everything round,
see ALSO NEW) and v0.99.114 (city round 3: OTR, Union Terminal, Soak City, the East End with Coney Island, the owner's
childhood home, hills, real places, stadiums, bars, conventions, gun ranges, Carlos missions, bikes, real radio; round 5 moved Indy/Chicago to their real direction). Read "START HERE" first. Written for the next
Claude session, which may run on a different account with none of the earlier conversation or memory. Everything needed is
in the repo: this file, `CLAUDE.md`, `docs/ROADMAP.md` (the owner's to-do list, phases, statuses) and `docs/AI_STATE.md`
(technical state, newest at the top; the city game's paragraphs are the first ~12 lines).

## ALSO NEW (Dec 25): the third everything round, v0.102.0

The owner picked "2. 7-13. 16. 18." of the next roadmap list ("finish everything until perfect, then release all"). Built and released from
`claude/laughing-carson-52ljnn`: Shamb Kart (our own kart racer in place of the old one), two warp worlds, five new games, Paper Route in 3D, the REZN
table and clean logos for every show; outfits were taken out (details: first paragraph of `docs/AI_STATE.md`). Waiting for the owner: playing it all on a
real phone; pictures (six new kits in START-HERE, plus a new Arcade background and icon for Shamb Kart: the old ones still show the old game); the song
"Tequila" as `assets/music/tequila-song.mp3` and REZN songs if he has them; photos of Rob McWilliams and Spencer Ouellette of REZN.

## ALSO NEW (Dec 25): the second everything round, v0.101.0

The owner picked options 6-25 of a roadmap list in one go ("absolutely all of them... templates for all"). All of it is built and
released from `claude/laughing-carson-52ljnn`: 13 new games, baseball / Newlywed / pinball made again, Seanic Zone 2, five
pricing games, more golf and minigolf, Workaholics (first paragraph of `docs/AI_STATE.md`; roadmap R120-R139 `[verify]`). Waiting for the
owner: playing them on a real phone, and his pictures (every kit is a row in `docs/art-for-gpt/START-HERE.md`; the shortest way to make the
Arcade look finished is `ARCADE-NEW-GAMES.md`, 25 games x background, icon, logo). When pictures come in: `tools/art-kit.mjs` slots are
plain drop-ins (`assets/<folder of the kit>/<slot>.webp`), Arcade backgrounds go through the Background Picker first.

## ALSO NEW (Dec 24): the everything round, v0.99.115

Table games, the Paddy's Pub campaign, Traitors' Keep, the fighter, the chase, horde level 2 and ten rebuilt games were released together
from branch `claude/laughing-carson-52ljnn` (top paragraph of `docs/AI_STATE.md`; roadmap items tagged `[verify]`). Waiting for the owner:
playing them on a real phone, and pictures (kits in `docs/art-for-gpt/START-HERE.md`; faces for the pub people = `sunny-` rows in
`PORTRAITS-TODO.md`; Arcade backgrounds/icons/logos for the new games, which go through the Background Picker). The fish.audio key is saved
on the cloud environment "USS Suite" only: voice jobs run in a session there, never ask the owner for a new key.

## START HERE (Dec 25): the open-world city game ("Test Game"), v0.101.1

**Where the code is:** `main` = v0.101.1 = branch `claude/quirky-allen-mnaxiu` merged with v0.101.0 (the other session's everything round).

**Round 7 (v0.101.1):** airports at their real spots (`mw/airports.js` data, `mw/airWorld.js` dress): CVG in Hebron, KY (3 parallel
north-south runways + 9/27, terminal, Concourses A/B, DHL hub, Amazon Air, reached by I-71/75 -> I-275), Lunken in the East End,
IND (midfield terminal between 5L/5R, FedEx, solar farm, I-70), Gary/Chicago (UPS); flyable planes (`mw/flight.js`: Cessna 172
rentals at Lunken $150, Gulfstream / 737 / 767 freighter = steal one, flight HUD, landing grades, crashes) + NPC air traffic
(arrivals, departures, Lunken pattern); BB Riverboats at Newport Landing (`mw/riverboats.js`: Belle of Cincinnati + River Queen,
floating terminal, $25 cruise you walk aboard, captain's tour, riders on deck), towboats + barges with telescoping pilot houses,
a cruise paddlewheeler at Public Landing some days. All map distances are condensed like the rest of the map (runways ~1/4
real length). Details: `docs/AI_STATE.md` first line.

**Round 6 (v0.100.5):** right of way (signals / two-way / all-way stops), road signs and street lights everywhere
(`mw/roadKit.js`), crosswalks, the empty land filled with real-looking towns, suburbs, malls and exits (`mw/fill.js`), real
houses on the East End hilltop, Perfect North Slopes with skiing (`mw/skiHill.js` + `mw/ski.js`), car clear-coat + clouds
(`trun/render.js` uGloss/uCloud), street scenes (`mw/streetScenes.js`). Details: `docs/AI_STATE.md` first line.
Open: OSM import (the env allows overpass-api.de but the tunnel closed every connection); the owner calls the Gwendolyn Dr
house "Mom and Dad's" while the game's Mom & Dad's is the Riverpointe townhome: ask which name each should carry.
Start new work on a fresh branch from main. Nothing city-related is uncommitted or waiting on another branch.

**Round 5 (v0.100.4, owner's Dec 24-25 list: hills, roads into grass, GPS, coasters, stairs, steering, "super real", GPT
textures for everything, Brew Ha Ha, the whole map laid out like the real one, curved highways, destruction, more QoL,
radio logos, car textures, templates):** details in `docs/AI_STATE.md` (first line). The big one: **the Indy side, I-65,
Gary and Chicago were moved** to their real direction from Cincinnati (indy.js `SHIFT` = [-3542,+2470]; Indy is now WNW,
like the real one). Every coordinate in those files was shifted (not a runtime offset), so new data for that part of the
map is written in the new coordinates. I-74 is a polyline road (`indy.js makePath`), not a straight N-S street: put new
highways the same way (corners with radii -> `PATHS`). New files: `mw/brewHaHa.js`, `mw/coasterTrack.js`,
`mw/radioLogos.js`, `src/data/cityTerrain.js`; kits in `docs/art-for-gpt/` (`city-templates` batch 8, `city-cars`,
`radio-logos`).

**Terrain (real ground under Cincinnati + Northern Kentucky):** `src/data/cityTerrain.js` is made by
`node tools/city/terrain-grid.mjs <dir> [--png check.png]` from `<dir>/dem.f32` + `<dir>/dem.json`. To make those again:
download the AWS Terrain Tiles (public domain USGS 3DEP/SRTM, Terrarium PNG, zoom 14:
`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/<x>/<y>.png`) covering Cincinnati, Covington/Newport and the
East End to Coney Island; decode each pixel as `h = R*256 + G + B/256 - 32768` metres; mosaic them into one Float32 array
(`dem.f32`, row by row) and write `dem.json` = `{z:14, x0, y0 (first tile), w, h (mosaic px), line:[[px,py]...] (the Ohio's
centre line traced on the water, west to east), hw:[...] (the river's half width in px at each line point)}`. The tool
turns game points into real places (street grid downtown, distance along the river east of Broadway) and keeps the East
End plateau and Riverpointe hand-made (nothing tied to the owner's family homes). South-east Indiana's hills along I-74 are
not from the DEM: `indyWorld.js` HA/hillAt (scenery past the fence).

**Round 4 (v0.99.116, owner: "fast travel (click on poe in map)... Outfits. Stores. Restaurants. Houses. Apartments. Bank and
cash system. Pawn shops. Night clubs. Bars. Strip clubs... base off of real places... Boats!! Jetskis. Pontoon... Racing.
Gambling. Eating. Working out. Night and day. Sleeping"):** details in `docs/AI_STATE.md` (first line). New files:
`mw/boats.js` (water, boat physics, marinas, NPC boats, boat races), `mw/life.js` (every full-screen moment: bank, ATM, pawn,
slots, blackjack, roulette, dance floor, gym, clothes racks, wardrobe), `mw/lifeRooms.js` (bank hall, pawn shop, casino,
nightclub, cabaret, gym, two houses). Cabarets are made-up names and are NOT explicit (dancers in dresses, a private dance =
a fade to black). Test: `tests/midwest-round4.mjs`.

**Round 3 (v0.99.114, owner: "add my childhood home... topography... stadiums... more active npcs... bikes and motorcycles...
Carlos at slow ride vintage should be a mission... good royalty free music and sound effects... bars... convention center...
real places... gun stores and shooting ranges... Coney Island"):** details in `docs/AI_STATE.md` (first line). New files:
`mw/otr.js`, `mw/soakCity.js`, `mw/eastEnd.js` + `eeWorld.js` + `eeGame.js` (East End, Coney Island, Riverbend, Belterra,
Lunken, the childhood home), `mw/terrain.js` (hills), `mw/activities.js` (stunts, races, jobs, discoveries, photo mode),
`mw/radio.js` + `src/data/cityRadio.js` (real songs), `assets/music/mwr-*` (songs) + `mws-*` (effects), both credited in
`docs/CREDITS.md`. PRIVACY: the childhood home is "Childhood Home" on Gwendolyn Dr / Kentucky View Dr: street names are OK
(owner), NEVER a house number, ZIP or address; the owner's screenshots stay out of the repo.

**GTA round 2 (v0.99.112, owner: "flesh this out... gta6 level of fun... realistic traffic and pedestrians, an ai traffic
that can drive, working streetlights and traffic laws, working police, restaurants, hotels, apartments, kings island"):**
details in `docs/AI_STATE.md` (first line). In short:
- traffic `mw/traffic.js` (lanes, one-ways, signals by group, lane changes, blinkers, buses at stops, emergency vehicles,
  pull over for sirens, route-following drivers); people cross on WALK, wait for buses, phone 911 as witnesses;
- police `mw/police.js` (traffic stops + tickets, search circle, roadblocks + spike strips, helicopter, SWAT, hands up,
  ambulances/fire trucks);
- famous restaurants (own menus), hotels (sleep = morning + save), apartments to buy (safehouse + garage) in `mw/places.js`
  POIS + `mw/interiors.js` rooms;
- Kings Island + I-71 in `mw/kingsIsland.js` (day pass, five rideable coasters with a front-seat camera, Eiffel Tower and
  drop tower rides);
- weather (rain/storm/fog, slick roads) and the phone (cab fast travel, mechanic, stats, settings, save) in `midwest.js`.
Tests: `tests/midwest-police.mjs`, `tests/midwest-kings.mjs`. Not tried on a real phone: check fps with the bigger crowds.

**What the owner asked before round 2 (Dec 24):** "once we have all three cities how we like them, we can start to work on the
story and plan how the game progresses." So NEXT = the owner plays the three cities + the GTA round, says what to fix,
then the STORY (R106e): plan with the owner first (missions per city, how you move between them), don't start alone.

**Two sessions, split by area.** A different session owns the GAME SHOWS (Wheel of Fortune, Mega Money Quiz, The Price Is
Right, Millionaire, Buff Boys, the Game Show Channel). The owner's words: "Dont touch wheel at all. Just doing city stuff
here." Ask which area the new session is for before touching either. GPT's Wheel of Fortune body-1..4 sheets
(UPLOADS-GPT-2026-12-21-2036) are for the game-shows session.

**What the city game is:** roadmap R106, game id `midwest`, pack `src/packs/cityPack.js`. Since v0.99.95 it is hidden from
players: shown as "Test Game", `devOnly` + `secret`, listed only with dev mode on. `requestGame({id:'midwest'})` still
opens it (the tests use that). Its name is NOT picked yet ("Flyover Country" was only a placeholder). The CHANGELOG is
public, so it only ever says "an unfinished Test Game".

**What's in it (all released):**
- Condensed downtown Cincinnati, the Roebling Bridge and Covington.
- Newport / Bellevue / Dayton KY:
  - the Fairfield Ave strip with Slow Ride Vintage: walk-in shop, Carlos, buy outfits;
  - Riverpointe with Mom & Dad's: inside, upstairs, basement, deck, garage; Mom and Dad talk.
- The highway to Indianapolis, downtown Indy (Monument Circle).
- Home (the owner's house, walk-in, partner spawns) and USS = Unlimited Savory Systems (office + plant, coworkers
  Zach, Lydia, Hannah, Carson; Steve's photo faces).
- Solana at the Crossings and Lake Clearwater (outside only).
- Every personal place is laid out at TRUE scale from the owner's aerials (AI_STATE "CITY PLACES MATCHED").
- Real cars (CC0), traffic, people with photo faces, police / wanted level, two missions, robberies, pickups.
- Day/night lighting with shadows and lit windows.
- All 83 GPT city textures (batches 1-7) and fabric outfits.
- The owner's real logos: Slow Ride Vintage blade sign; USS monument sign + lobby wall.
- A 0.9 m Slow Ride door (GPT painted 0.53 m).
- CHICAGO (v0.99.109): I-65 north ~6 km of farm country (exits, wind farm, Purdue tower, truck stop), GARY (real grid round
  Broadway, ruins, City Methodist, Union Station, the Jackson 5 house, Gary Works), I-90 + the Skyway hump + the Dan Ryan,
  the Loop's real streets, the river + bascule bridges, the L with trains, Willis/CBOT/Picasso/Chicago Theatre/Union
  Station/Millennium Park/Art Institute/Buckingham/Museum Campus/Soldier Field/Marina City/Wrigley Building/Tribune/Mag
  Mile/Water Tower/Hancock/Lincoln Park/Wrigley Field/Navy Pier/Oak St Beach/Lake Michigan. Data `mw/chicago.js`, look
  `mw/chiWorld.js`; zones 'h' (I-65 north) and 'k' (Gary + Chicago) are their own world meshes.
- THE GTA ROUND (v0.99.109, owner: "make it more like the actual gta in as many ways as we can"):
  - drivers in every traffic car (see-through windows: `glass` range in citycars.bin.gz, `build-cars.py`), carjacking
    (walk to the door, haul them out; they flee / fight / pull a gun; angry ones drag YOU out and drive off);
  - fighting: lock-on, jab-cross-hook combos, lunge, hit stop, knockdowns + getting up, dodge roll; street people fight
    back (fists or guns), block; weapons fists/bat/pistol/shotgun/SMG, body armor (new anim clips hook, getUp, guard, no...);
  - street life: greetings/insults/bump reactions, TALK (local small talk per city, `src/data/cityLines.js`);
  - the big map (tap the radar / M): state tabs OH/KY/IN/IL, areas, landmarks, services, shops, waypoints, nearest
    service buttons, GPS line on the radar + map (`mw/mapView.js`, `mw/route.js` A* with highways cheaper);
  - services per city (`mw/places.js` POIS): hospitals (Wasted wakes you there), police (Busted), gun shops, paint shops
    (drive in: repaired, new colour, stars gone), safehouses; signs + doors hung by world.js on the nearest building face;
  - walk-in shops behind the shop signs (every sign with a room type: `SHOP_LISTS` per area; rooms shop-mart/-diner/-bar/
    -pawn/-clothes in interiors.js, shared, the clerk's face changes per door): buy food/drinks/guns/armor/outfits, rob
    the till by holding AIM on the clerk (the gun shop clerk shoots back);
  - car radio (10 stations on the generative score: `carRadio` in src/audio.js), TAXI and VIGILANTE side jobs (JOB button),
    a cruiser outside every station, taxis downtown, state-line banners, car names, drunk camera.

**Where things live:**

| Path | What |
|---|---|
| `src/engines/midwest.js` | Game flow, input, HUD, rooms, missions, police. `s.debug` = teleport, camAt, hour, goRoom, entrance, enterHome, wanted, spawnCar… |
| `src/engines/mw/city.js` | Cincinnati/KY map data + Riverpointe |
| `src/engines/mw/indy.js` | Indy map data: Home, USS, Solana, Lake Clearwater |
| `src/engines/mw/world.js` | Meshes, textures, signs |
| `src/engines/mw/indyWorld.js` | Indy dressing, `ussKit` |
| `src/engines/mw/interiors.js` | Room data, links, ENTRANCES |
| `roomKit.js`, `houseInterior.js`, `shopInterior.js` (in `mw/`) | Room builders |
| `cars.js`, `traffic.js`, `people.js`, `light.js` (in `mw/`) | Cars, traffic, people, lighting |
| `src/data/cityTextures.js` | 90 texture slots; `assets/city/<slot>.webp` loads as `city:<slot>`. Originals in `assets/originals/city/`. |
| `src/engines/mw/chicago.js`, `chiWorld.js` | I-65 north, Gary, Chicago: map data / dressing |
| `src/engines/mw/places.js` | States, area names, services (POIS), shop names per area, room types |
| `src/engines/mw/route.js`, `mapView.js` | GPS routing, the big map |
| `src/data/cityLines.js` | What street people say |

Tools:
- `python3 -I tools/city/import.py <files> [--crop|--stretch] [--fixseam]`: GPT textures in.
- `node tools/city-templates.mjs [--only re]`: GPT templates.
- `tools/city/srfront-door.py`: the door fix.
- `tools/city/uss-logo.py`: the USS pictures.
- `tools/city/build-cars.py`: car models.
- `tools/trun/build-chars.py --only citym,cityf --no-anims`: fabrics onto outfits.

GPT kit: `docs/art-for-gpt/CITY-TEXTURES.md` + `city-templates/`. Drive folders "City Textures — Kit / Batch N" (all
imported; the Art Tally note TALLY-CLAUDE-2026-12-21-2200-CITY-ALL-IN says the city batch folders can be deleted).

**Tests** (serve a `--pwa` build with `node tools/serve-static.mjs <dir> 8141`, then `SHAMB_URL=http://localhost:8141/`):
- `tests/midwest-sim.mjs` (Node, map/physics/traffic)
- `tests/midwest.mjs`
- `tests/midwest-places.mjs` (Bellevue, Slow Ride, Mom & Dad's, art 83/83 loaded)
- `tests/midwest-rooms.mjs` (every room link/entrance + Indy shots)
- `tests/midwest-light.mjs`
- GTA round spot checks: a throwaway script like the top of midwest-rooms.mjs + debug hooks `openMap`, `fitState('IL')`,
  `setWaypoint(x,z)`, `nearestShop('mart')` + `enterShopDoor(q)`, `buyItem('smg')`, `hostile('fist'|'gun')`, `give('pistol')`,
  `toggleJob()`, `job`, `hurt(n)`, `enterNearest()` (jacks a stopped traffic car).

Screenshots go to `local-test-reports/mw/`. To look at one spot, use `debug.teleport(x,z)` + `debug.camAt(eyeX,eyeY,eyeZ,
lookX,lookY,lookZ)`; a 10-line throwaway copy of the top of midwest-rooms.mjs works.
Example spots:
- Slow Ride blade sign: stand at 520,694, look at 517.5,4.05,690.45.
- USS sign: stand at -2302,-5176, look at -2294,1.1,-5182.

**PRIVACY RULES (the repo is PUBLIC; the owner set these):**
- Real street names are fine.
- NO house numbers, unit numbers or full addresses of the owner's or his parents' homes anywhere (code, docs, pictures,
  commit messages). Use "Home", "Mom & Dad's", "Solana at the Crossings", "Lake Clearwater", "Riverpointe".
- The owner's screenshots, aerials, listing photos and sign photos are reference only: never commit them.
- Strip EXIF/GPS from any photo that is kept.
- Ask before adding Sam's, Carlos's or Crystal's places or likeness.

**Waiting on the owner:**
- Apartment photos / floor plans for Solana and Lake Clearwater, and which floor the Lake Clearwater unit is on.
  Neither has an inside yet.
- Who the man in the beanie is in `assets/originals/portraits/uss-steve.png` (an old file, unused; Steve's real faces are
  the `.dec21` ones).
- Whether the distance shortcuts are OK:
  - Lake Clearwater sits just over an 82nd St bridge (really ~2.5 km NE);
  - Bellevue's blocks are about half their real length;
  - the KY side and the highway to Indy are squashed.
- A name for the game.
- Whether it plays OK on the Fold: two map halves, shadows and lights, fps never measured on a phone.

**Next ideas (offer 2-4 when the owner says "continue"):**
- THE STORY (R106e): the owner's next step; plan it together first.
- Apartment interiors once photos come.
- Downtown Indy / Cincinnati matched to real aerials (not done: no aerials sent; Fountain Square was moved to the north
  side of 5th St from public facts, Indy's landmark blocks checked against the real ones).
- Garages to keep cars (R106f), ambulance/fire side jobs (the models are in citycars.bin.gz, unused), peds crossing at
  the lights, highway on/off ramps.
- Dog bodies for Loki/Mylo/KC (R106g).
- Trees with real models (now vertex-coloured blobs; idea: Quaternius CC0 trees from the trun props).
- GPT car paint sheets.
- A 2D art round (logo, loading screen, map).
- Online free roam (R106h).

## Earlier (Nov 11, late): v0.95.0 = Seanic Zone 1 complete; owner switching accounts

Everything is on `main` (v0.95.0): Seanic Acts 1-3, the Act 2 mini-boss and Act 3 zone boss, new runners (Knux, Shade,
Seanic & Tails with a CPU fox, no repeats on screen), loop/tube/camera fixes, per-device scale + 🔍 zoom, the SotN sword
in hand + still faces, and the HEAD CHECK (tools/head-check.py → src/data/headFacts.js, wired into Seanic only). Details
are at the top of `docs/AI_STATE.md`. Waiting on the owner:
- **Head check:** review the contact sheets (`python -I tools/head-check.py` rebuilds them into
  `local-test-reports/head-check/`, gitignored; the `review-NN.png` pages are the guessed/unsure ones), then wire
  `src/headFacts.js` (faceSpot / looks-left) into SotN, Broforce, Sundown, baseball, DOOM and the bosses. Needs OpenCV 4.x
  (5 dropped the Haar files).
- **Knux / Shade art:** prompts in `docs/sonic3-sprites/GPT-KNUX-SHADE.md` (import steps at its end); until then they
  use the hedgehog sheets recoloured at runtime.
- Seanic next ideas: owner playtest of Act 3 + the new runners on the Fold, online character picks (online is still hog vs
  fox), shoes-speed music, real walk rows (GPT-NIGHT-2026-11-11.md).

## Earlier (Nov 3, night): morning summary for v0.79.0

Owner asked (asleep): fix the soak report, add an Arcade Featured section, make Broforce one game with a world select, work the roadmap and game notes, then release.
- **Final checks on this release**: 158/158 minigames clean; soak 22 runs, 2 failures, both test problems (pinball bot outlasted the time limit, Frank overlay timing under load: tests fixed, both pass). The owner's late art and intro words came after that soak: checked with the Arcade and Pro Mancala tests only.
- **Soak report**: 4 failures of 86. Real bugs: online board froze when the guest reconnected during a minigame (fixed, repro test added); themed trivia came up as pass and play in a 1P board game (fixed). Broforce online failures were only the test's time limit (a mission takes longer; limit raised, passes).
- **Built, please play**: Featured / Recent / Favorites, tile names and logos, Sean of a Gun (was Broforce), Who Wants to Be a Shambillionaire, Call of Duty: Modern Stick Dot, The Price Is Right, Frogger, Crossy Road, Paddy's Darts, Battleship cut scenes, Pokémon PK3/4/5, CPU boss points C13, boss tier pickups K25, Paper Route dogs, Asteroids zoom.
- **Questions for the owner**: (1) Sean of a Gun: tile icon and optional per-world pictures (BF2), then new levels together (BF3). (2) Real sounds/music for Millionaire and Modern Stick Dot? Both use original synth for now. (3) Is the Featured list right (`src/data/featuredGames.js`)? Should the Arcade keep opening on it? (4) Supers don't scale with boss tier yet: want them to?
- **Next from the owner's triage notes**, biggest first: casino overhaul, Matrix hacking cut scenes, more Paddy's bar games, Adrenaline narrative game, Daft Punk tracks.

## Earlier (Nov 3, late): v0.78.0 released (all menus in the console look); next = the roadmap

- Released v0.78.0 to main at the owner's request (owner: "merge to main, then I start a new session so you can continue
  the roadmap"). Menus done this round: Arcade round 2 (categories, View all, small phones, no Start/Back card from the
  Arcade's own Play buttons: `quick` in requestGame), Characters screen + New Game (src/menuScreens.js), Collection with
  character pages (src/collection.js), animated title tiles (ui.js `installHomeReels`), Art Kit
  https://claude.ai/artifact/Hn2v7kdpz45unnUsT3XNL2 (+ tools/import-arcade-art.py, docs/arcade-art/PROMPTS.md).
- Open owner questions: (1) **Online tile**: built = two phones with the picks and a pulsing signal. Alternatives offered:
  live room status ("Amber is in Pizza Night" when presence exists, N1), a slideshow of the online-playable games, or the
  last opponent's face. (2) Game art: the owner will generate pictures with the Art Kit; import them, then check the tiles.
- The owner may run `SOAK-TEST.cmd` on the laptop overnight instead; if soak-reports/ is shared, read LATEST.md first.
- Owner's SOON list (Nov 3): **M14** Arcade Favorites + Recent, **I13** real online high-score tables with names. Also new:
  H1 game shows (Wheel of Fortune, Deal or No Deal, Jeopardy! look-alikes), H22 Words with Friends with a twist, P8 transparent logos.
- Then the roadmap ("continue" = offer 2-4 options from ROADMAP.md, wait for a pick). Old open decisions are below.

## The daily rhythm (owner, Nov 3; roadmap W1)

The owner works in a daily cycle: **release in the morning → owner playtests during the day → evening: Claude asks ALL
its questions first thing, the owner answers → Claude works through the night → release in the morning.**
Triage sheet: ArtifactData `list` on https://claude.ai/artifact/4XLQDBkBkUJcQGvK2ST6w2, collection `verdicts` (Nov 3:
~56 filled, no Cuts; long notes on casino, Price Is Right, Millionaire trivia, Call of Duty dots, Battleship cutaways).

## How the owner works with you

- The owner (Sean) says **"continue"** (or "what's next?"). Then: read `docs/ROADMAP.md` and the "Next up" list below,
  offer **2-4 options with a recommendation**, and **wait for a pick**. Never start work unasked. Ask with real choices
  (buttons) when the app offers them.
- Mid-task the owner often sends more ideas: file them in `docs/ROADMAP.md` (right section, new ID, or the Inbox), say
  so in one line, and carry on with the current task.
- Keep reports short and plain (no jargon walls). Say what was tested and what was not.
- Music and art come from the owner: when a drop-in slot is ready, ask for it (list "Owner-supplied music/art to ask
  for" in the roadmap: boss music, Hangman western music, Castlevania, Mario, Sonic, boss outfit art).
- "Merge to TESTver" = the owner wants to playtest (they build with `BUILD-RELEASE.cmd` on TESTver).
  "Release to main" / "merge to main" = a release: bump the version, CHANGELOG + `docs/releases/vX.md`, merge to main;
  after the push, check the GitHub Actions release run is green and the site serves the new `/version`.
- "Make it like <classic game>": the feel and style of that game with our own levels/art/sounds, never copies of the
  original's maps, music or footage.

## Next up (offer these when the owner says "continue")

Nov 2 night: the owner went to bed and asked Claude to work through the roadmap on its own and leave the decisions for
the morning. Everything below is on branch `claude/v0.75.0-release-roadmap-so2z5g`, fast-forwarded into TESTver
(not main, no release). First ask how the night's `[verify]` items play, then the decisions below.

### Decisions waiting for the owner (ask these first)
1. **Triage sheet** (B1/B2): https://claude.ai/artifact/4XLQDBkBkUJcQGvK2ST6w2 — tap Keep/Polish/Rebuild/Cut per game
   (+ notes). Roadmap verdicts are pre-filled ("From roadmap"). Claude reads it with ArtifactData `list` on collection
   `verdicts` (doc id = game id; bosses `boss--<id>`). Cut games then leave the pool (B3).
2. **Menu direction** (M7): https://claude.ai/artifact/4h7fazkSTgh1oQxDQdpctE — A Console Home, B Marquee Shelves,
   C Card Deck (or a mix). Build M1-M6 in the picked style.
3. **Arcade unlocks** (C3): ANSWERED Nov 3: the owner wants Arcade wins to unlock characters (switched back on in v0.76.0).
4. **No run length** (C9, built): every run is a race to the finish; co-op now ends when both reach the end (it used
   to lap forever with "no turn limit"). OK?
5. **Boss music** (K22): the slots are ready; ask for songs: `boss-<boss id>.mp3` per boss, optional `-p2/-p3/-final`,
   a shared pool `boss-any-1.mp3`…, `boss-final.mp3`, `boss-win.mp3`, `boss-lose.mp3` (assets/music/README.md).
6. **Outfits** (K8-K12): built in v0.101.0 and SCRAPPED right after (owner, Dec 25: "This was not what I intended. Let's revisit that one
   later."). Ask what he had in mind and show one finished example before building anything (old code: commit 720fccb0).
7. **Bomber look** (D5): controls are rebuilt; the arena still looks like before. Want the full SNES Super Bomberman
   look (stage themes, bomb-kick/punch power-ups, Louie mounts) or just the controls?
8. **TowerFall** (D7, not started): what was confusing: the controls (drag run / flick jump / tap shoot), not knowing
   what is going on (tiny archers, arrows), or the rules? Claude's guess: on-screen JUMP/SHOOT pads + aim arrow, bigger
   archers, a 3-second "how to play" at round one, and treasure chests with power arrows like the real game.
9. **Pac-Maze** (D6, built): ghosts are now arcade-smart and as fast as the arcade's (75% of yours, was 50%). Too hard?
   The chompers are still your heads (no yellow Pac-Man); say if you want a Pac body under the head.
10. **Frank** (E2/E3, built): the card odds are unchanged (20% per Chance card in Level III once both cleared Body).
   A run without Frank still ends at the Level III boss, now with the deliberately cheap fake ending.
11. **Endings** (E10-E13, built in `src/endings.js`): the fake ending (NES "CONGRATULATION. THIS STORY IS HAPPY END.",
   a credits roll that gives up, Frank's empty chair) and the true one (dawn, lore, credits from your run, THE END).
   The made-up lore is 12 template lines (`LORE`): want to write your own lines, or have them per character/show?
12. **Checkpoints** (C8/E4, built): New Game shows START AT once you've reached Level II+; later starts begin with an
   empty bag. (The checkpoint counts from now on; to try it at once, reach a level in a normal run.) OK as a plain select
   until the New Game menu (C7) is redesigned?
13. **Level IV content** (E6/E8): already there: 9 horror landmarks in Level IV (Camp Crystal Lake, Elm Street,
   Haddonfield, the Jigsaw warehouse…) and Michael Myers, Jason, Freddy, Leatherface, Chucky, Pinhead, Jigsaw,
   Ghostface unlock there. Some horror landmarks (Evil Dead cabin, Cabin in the Woods) sit in Levels II/III: move them?

**Owner, Nov 3 (released v0.76.0 to play that night):** new roadmap notes N1 (friends online / invite when free), N2
(new characters list), N3 (personal install unlocks, tabled), Q0: REMIND the owner about running soak tests whenever
Claude isn't actively working on the game (and run them).

### Then, in the recommended order
1. Rebuilds from the triage (D), highest-dealt first; D6 Pac-Man and D7 TowerFall are next in the old list.
2. Menus revamp in the picked direction (M1-M6).
3. Outfits once 6 is answered (K8-K12).
4. G9 pinball physics feel (owner: ball drags slowly along surfaces): needs the owner's ears/eyes on a phone.
Bigger items waiting: Level IV + Frank + endings (E), New Game menu + checkpoints (C7/C8), new games (H), Hole.it /
Bricks Quest level studies (G4/G5), online (I).

## What was done in the Nov 2 night stretch (all `[verify]`)

K24 partner-down cutscene (slow motion, push-in, crying head, NOOOOOO!!!!) · K16 power-ups (spread, turbo, missiles,
shield, smart bomb, heart) · K15 new player ships · K22 boss music slots · A1 T-800 chase (and Breakout) 1P speed bug ·
A2 Color Card Dash "Too Early" · A5 smoother character-select heads · A6 Hole.it props that fit really drop · A7 finished
goals leave the Hole.it HUD · C3 arcade practice · C9 no run length · G10 King Gizzard stuck balls · D5 Bomber controls ·
B1 triage sheet · M7 menu mockups · D6 Pac-Maze classic ghosts/maze/sounds · E2/E3 Frank's fake-out into Level IV
(`src/frankFx.js`) · B3 cut-games list (`src/data/cutGames.js`, empty until the sheet is filled) · E10-E13 endings (`src/endings.js`, tests/endings.mjs) · C8/E4 checkpoints (tests/checkpoint.mjs) · E5 darker Level IV board (rust, blood, chains, hooks, fire). Full suite after it all: test:core EXIT 0, 156/156
games ran clean; board/setup tests re-run green on the final build · regression tests
(tests/holeit-fit.mjs in test:core, King Gizzard park check in pinball-sim, tests/frank.mjs). Online checked with a local `wrangler dev` (it works in the cloud box via npx):
bomber-duel and a boss fight pass with and without LAG=80-150; power-ups appear the same on both phones.

## What was done in the Nov 1-2 stretch

Roadmap created; boss fights overhauled (all in v0.75.0, details in `docs/AI_STATE.md`):
K1 parry/revive on touch-down · K2 difficulty tiers Easy/Medium/Hard/Extreme (`BOSS_TIERS` in `src/data/bosses.js`) ·
K3 board level sets the tier, warps use the level entered from, online passes it · cut-out boss heads with moods ·
K5-K7 Boss Select ladder (`profile.bossTiers`, tier picker, medals, gold frame) · K20 tiered KO explosions + phase looks
(`src/engines/bossBoom.js`) · K21 Star Fox comm talk (`src/engines/bossComms.js`, lines in `src/data/bossTalk.js`) ·
K17-K19 ambushes, bombs, carpet runs, themed ammo.

## Working on the owner's Windows laptop

- Node 24: `C:\Program Files\nodejs` (not on PATH: `$env:Path="C:\Program Files\nodejs;$env:Path"`).
- Git: GitHub Desktop's bundled git, e.g. `C:\Users\Laptop\AppData\Local\GitHubDesktop\app-<ver>\resources\app\git\cmd\git.exe`.
  It can fetch but **cannot push** (no credentials): commit locally, then ask the owner to push in GitHub Desktop
  (every branch you changed: the work branch, TESTver, main).
- PowerShell 5.1: no `&&`; `Remove-Item` on variable paths may be blocked (write to new folders instead).
- Browser tests: `node tools/build.mjs` (→ dist\pwa) and run the test; it serves dist\pwa itself (tests/lib.mjs
  `appURL`). For a private build: `node tools/build.mjs --pwa <scratch>\pwa`, `node tools/serve-static.mjs <dir> 8123`,
  `SHAMB_URL=http://localhost:8123/`. Since Nov 6 there is no one-file build any more (install only).
- Test helpers: `page.evaluate(() => { window.ShambConkins.requestGame({...}); })` — keep the braces: requestGame's
  promise only settles when the game ends, so returning it hangs the test.
- Boss tests: `tests/boss.mjs`, `tests/bossdiff.mjs` (DIFF=0,1,2,3), `tests/boss-parry.mjs`, `tests/boss-ladder.mjs`,
  `tests/boss-comms.mjs`, `tests/boss-attacks.mjs` (all take SHAMB_URL; screenshots go to local-test-reports/).
- Online tests need `wrangler dev` (not installed on this laptop); online changes there are untested.
