# ShambConkins roadmap

The owner's master to-do list (dictated Nov 1 2026) sorted into an order of work.
Goal: a fun, semi-finished game. Fewer bad minigames, a clear New Game menu, a real ending. Not endless polish.

**Where we left off and what's next: `docs/HANDOFF.md`** (kept up to date at the end of each stretch of work).

## How we use this file

- **"continue" / "what's next?"** → Claude reads this file, looks at the current phase, and offers 2-4 options
  (with a recommendation). Nothing starts until the owner picks one.
- **New notes** → paste them and say "add to the roadmap". Claude files them under the right section with a new ID
  (or leaves them in the Inbox if unclear). The owner can also edit this file by hand at any time.
- **Changing the order** → just say so ("move Level IV up"). The phases are a suggestion, not a contract.
- **When something is done** → its tag becomes `[verify]` until the owner has played it, then it moves to the Done log.
- Status tags: `[todo]` not started · `[part]` partly there · `[verify]` built, owner hasn't played it yet ·
  `[idea]` needs a decision first · `[bug]` broken now.
- "Make it like <classic game>" items: we aim for that game's feel (controls, pacing, rules style) with our own
  layouts, art and sounds, not a copy of the original's levels/mazes/music.

## Inbox (unsorted new notes)
### Owner, Dec 30-31 2026: Mega Mylo, the big round (all on the branch, not released)
- **R147** `[verify]` difficulty at NEW GAME. **R148** `[verify]` a big scripted moment in each of the nine worlds, more action, varied layouts. **R149** `[verify]` suit upgrades, hidden and
  missable: rules, pods and powers are in; the LOOK is in too (kit 18, Dec 31); small fixes = kit 20 (barking mouth, noses, second cannon, bent amp), waits for GPT. **R150** `[verify]` bosses fight and talk differently, ladder climbing, weapon colour while sniffing, charge light, boss cards, darker villain music, see-through buttons.
- **R152** `[verify]` (Dec 31, his notes, then his bigger idea the same evening) the new ending: Bowlzo is run over and breaks, Loki holds the machine off and talks to Mylo (paws, "embrace your fear"), only a memory, the scream, the long charge, KC, "Who's KC?", Mylo snaps: all in and spoken, waits for his look at the review page. Open: kit 23 (barking mouth new, angry Mylo, painted pieces of Bowlzo), kit 22 = only the ship's window.
- **R151** `[verify]` "I noticed mylo doesnt have a helmet on but he does in his speaking images": kit 18, sheet 1 = hero-p1 with the blue helmet.
### Owner, Dec 29 2026: Mega Mylo, "nice to haves... just something to think about"
- **R144** `[verify]` (Dec 30, done: everything in Mega Mylo, touch buttons go away while the pad is used) "Any possibility of gamepad support" in Mega Mylo. The stages and the story already read a gamepad (stick, jump, fire, dash, weapon: the act kit's `gp` numbers); missing: title,
  stage select and options, Start = pause, pictures of the pad's buttons in the hints, a test with a real one on phone and PC. Small job; every act-kit game gains from it.
- **R145** `[later]` "Then maybe a standalone version of this game... once we get a bit further i would want an individual standalone as well." Mega Mylo as its own installable app: own icon, name, address and
  save (taking over the progress from ShambConkins), only its own files (pictures, songs and voices together ~70 MB), no board game round it. The build already packs per game (`src/pwa.js` LATER), so: a second
  entry file + `tools/build.mjs --game=mega-shamb`. Do it when the pictures are complete and the script is final.
- **R146** `[later]` (owner, Dec 30: "Standalone version. Gamepad support. I want to play through this with amber on the tv. How doable... dont actually do it yet") What he was told: TV = laptop by HDMI, or the Fold by USB-C to HDMI, with
  Bluetooth pads (casting without a wire is too late for jumps). R144 first (small; stages already read a pad, on a PC the menus already work with the keyboard), then R145 (medium), then TWO AT ONCE: today the story has ONE hero (`w.p`
  in sim/foes/bosses/loki/white + camera), so together = passing the pad now, Mylo + KC on screen at the same time = the big job. KC's armour sheets (hero-p2) exist. Story: KC gives herself up in the middle, Loki's level and white Mylo are for one: ask him what player 2 does there.
  Jan 1, 2027: "i want to play on windows with amber soon!": told him what works today (gamepad, difficulty, passing with two pads plugged in, one stage each for points) and asked whether to build Mylo + KC on the screen together.
### Owner, Dec 27 2026: real music instead of the generated tunes
- **R143** `[verify]` (v0.107.0) "Replace the generated midi music in the game (menus, boardgame, some games) with awesome royalty free actual audio... not what already has music, not the Atari-style games that emulate the real sounds." Done: ~250 recordings (tools/music/songs.json + band.py), listening page for the owner with "Swap it" + a note per song: read its marks (db collection `marks`) and change those songs in songs.json. Left as they are: Atari/arcade/Game Boy/DOOM/Simon/NES sound, everything the owner added.
### Owner, Dec 27 2026: Legends of the Hidden Temple
- **R142** `[verify]` "The entire thing. Formatted exactly like the show with all games and everything... from the intro to the credits... look like a real broadcast": built (id `hidden-temple`, guide CH 52), unreleased. Open: GPT's pictures (233, `docs/art-for-gpt/HIDDEN-TEMPLE-ART.md`); real clips of Olmec or the show's theme only if the owner finds them (drop-in names in `src/engines/temple/sound.js`).
### Owner's notes, Dec 24 2026 (the everything round: "DO ALL OF THIS... dont stop until all of this is completed", then release with all unreleased work)
All built and `[verify]`: released together Dec 24; the owner plays them next.
- **D1 D2 D3 D10** rebuild the bad games: Paint Can, Cone Chaos, Death Proof, South Park Dodgeball (Super Dodge Ball).
- **D7** TowerFall: "it was more or less nothing. make it an actual good game".
- **R61** Bike: "basically broken, make it like all of these real balancing bike games and not nothing like it is now".
- **R25 R1 R28** Clue rework, Uno animations + music, full-length option for board-style games.
- **R22** THE TRAITORS, a real game: "an actual fun board game traitors game, challenges, the house, the cast, alan cumming, lala, the
  roundtable, murder. you are a contestant and you either become a traitor or faithful and you need to play out an entire season. a quicker
  mode for when it gets called from the main board game, the full season when selected from the arcade. set it up for image templates".
- **H26** Crash: "like temple run that we have but running towards you instead, look and play just like the rock chase levels".
- **H25** the fighting game. **R108** HORDE LEVEL 2, 30 min: "lots of fun unique enemies. halo, doom, alien, starship troopers, star wars, star
  trek, half life, others... images for all: new stage, new props, new player characters, new enemies, new weapons, all of it".
- **R90 R89 H15 H16** color sort, aquarium, Matrix pipes (already in: hardline-hack, "just needs a revamp"), Lights Out.
- **R101** PADDY'S PUB CAMPAIGN (1P): new in town, you wander into Paddy's and the gang drags you into their schemes. EVERY Sunny character is an
  opponent, harder as you go, and joins the roster when beaten. Each challenger = an episode with a title card and a plot that continues and
  branches on how you do; go through the seasons (S01E01...; Frank arrives in season 2), following the show's actual story; an early season 1
  boss = the McPoyles in a row (endurance). Pool is the main game, but you walk around the bar and pick darts, beer pong, flip cup, drinks.
- **R100** GOLF: "other than trees, textures look like a large smeary mess": real free textures or generated ones; more realistic and fun, like the
  actual Golden Tee; the trackball's spin angles don't work: "curve the shots and do exactly what the actual golden tee game would do".
- **R116** `[verify]` Flip cup, beer pong and darts makeover ("cups aren't very good 3d... make them super fun and modern"): src/engines/pub/.
- **R119** `[verify]` (v0.100.0) Millionaire: Regis reads the questions and answers; heads, hands, his walk, longer themes. Shambtal Kombat: a real CPU rival, heads that fit.
- **R117** `[verify]` Millionaire heads a little higher; Wheel of Fortune: loud crowd right after the chant, announcer says "Say-jack".
- **R118** `[verify]` Every named Always Sunny character in the pub and the roster (Ben the Soldier, Gail the Snail, Z...). People without a photo have a
  drawn head until a picture `assets/portraits/sunny-<id>.webp` comes in (list: docs/art-for-gpt/PORTRAITS-TODO.md).

### Owner's notes, Dec 9 2026 (owner's answers to the questions in, Dec 9)
ORDER (owner, Dec 9): R84 iPhone fixes → the Price Is Right fixes (R69-R79) → the rest of the pricing games (R68).
**The Price Is Right episode**
- **R69** `[verify]` Family heads at the end float above their bodies. Place them like the contestants' heads (those look good).
- **R70** `[verify]` Bob and the models: floating, coming and going all the time, sometimes behind props. Owner saw the models on his
  mom's iPad but NOT on his phone: find out why (art not loaded / a size rule / Safari vs Chrome). Make the cast flow like the show.
- **R71** `[verify]` Episode flow: the curtain shouldn't run all the time (only where the show uses it); the episode should run on
  like one show, not a string of separate games. More banter between the parts.
- **R72** `[verify]` Contestants stand ON THE STAGE with Bob while they play: one contestant per pricing game; at the Big Wheel
  several on stage, each walking up for their turn.
- **R73** `[verify]` Contestants' Row like the show: the studio crowd behind the podiums, Bob on stage with the prize and the models.
  Keep the COME ON DOWN call-down exactly as it is (owner: "so good as it is").
- **R74** `[verify]` Ending: everything you won is on display on stage behind you and your family.
- **R75** `[verify]` More commercials (more ads, more pictures, more voiced spots).
- **R76** `[verify]` Bob says something like "a new carry?" instead of "A new car!": remake that line.
- **R77** `[verify]` Prices checked again, above all the cars (real Nov 2026 MSRP of the exact trim).
- **R78** `[todo]` (write-ups + prices DONE Dec 9, v0.99.74: airline, hotel, nights, extras; still open: the extra trip pictures) Trips: the write-up names the real airline, hotel and what's included (airfare, nights, tours) so players can
  price them better. Plus more trip pictures, like the show: a few sights in the city, the airline, the hotel.
- **R79** `[verify]` Contestants' Row: every round revealed the price ("The actual retail price is...") BEFORE checking whether
  everyone was over, so the price sat on screen right before the rebid (owner then bid it dead on). Fixed Dec 9: all over = buzzer,
  no reveal (contestantsRow.js playItem). Released in v0.99.74.
  R69-R77 done Dec 9 (v0.99.74): family faces on measured necks; cast placed where it covers nothing and faces the prize; one show
  with host bridges, no curtain between parts; a contestant on stage per game, three walking up at the Big Wheel; crowd behind CR;
  winnings on stage at the end; 8 voiced ads, two per break; announcer's 'A new car!' takes picked by the owner; car prices =
  base trim + destination (2027 where published).

**Arcade, menus and the start of the game**
- **R80** `[idea]` WHOLE MENU REVAMP (owner: "let's go nuts"). Arcade and board game on the SAME screen. ANSWER: the board game is
  NOT the headline for now ("people want to play the small games more"); it stays in the menu, moved aside, until R95 rebuilds it. Shelves in this order: Home = recent games (as far back as needed) → Featured = up to 20 games
  the owner picks, in his order → Favorites → View all. Categories reworked; icons need a major rework. Groups like: Atari games
  (one tile, the Atari-looking games inside), Mobile games (Flappy, Crappy Crush, Angry Heads, Nokia Snake), Paddy's bar games,
  big multi-level games each their own tile. Featured list editable WITHOUT a release: a file the owner changes on GitHub
  (the game reads it from the website at start, falls back to the built-in list). ANSWER: yes; give the owner exact step-by-step
  instructions (from his phone) to change it.
- **R81** `[verify]` (Dec 14: src/data/gameModes.js, 18 games folded into one tile each; modes on the title screen / 2P start card) One Arcade entry per game, EVERYWHERE (universal): no separate tiles per mode/version (Space Invaders versus /
  co-op / timed...). One tile → the game's own in-game menu with the modes as fits (like Paddy's Pool, Sean of a Gun, Simon), so the
  Arcade doesn't look like it has more games than it does.
- **R82** `[verify]` Every game has a title screen in 1P Arcade and stays there after a game (play again / options / Exit game),
  instead of dropping back to the Arcade.
  Dec 20 (owner): NOT for games that already have their own title screen (TPIR, SMB, Simon, Seanic, DOOM, pinball...): they start
  straight on theirs, Exit = back to the Arcade, result = plain card; their mode pick moved onto the Arcade hero. `[verify]`
- **R83** `[idea]` Starter characters instead of Sean and Amber: the game starts, asks your name, then a Prof. Oak-style scene offers
  3 RANDOM characters from the game; the one you pick is your first character. Photo works like now. Existing saves: not decided
  (Claude's suggestion: keep them exactly as they are; the scene runs only on a new save / New player).
- **R83b** `[idea]` CHARACTER CREATOR: take a few photos (moods) in the game, faces cut out automatically on the phone, shown on
  bodies (board, Warriors, Seanic, Broforce...) to nudge size/place, enter a name (+ quote), saved as a character. Whatever the
  sharing choice, a created character ALWAYS travels with you online: the other phone gets your face for that game ("hey, that
  guy..."). Sharing with everybody: UNDECIDED (opt-in Share button to the lobby, or everyone automatically with owner approval).
- **R84** `[verify]` Apple devices (Dec 9, unreleased; checked in Chromium faking an iPhone + safe-area insets, NOT on a real
  iPhone/iPad yet: ask the owner/friends to look): (a) Sean/Amber's first pictures were built-in data (black-box JPGs, a circle mask
  on the title tiles, an old Sean-only code path) = the likely flicker: now transparent cut-outs in assets/portraits (sean, sean.win,
  amber + angry/sad/silly/win; made from the same photos, black keyed out; the car selfie dropped), head facts re-measured, they
  take the same path as every other portrait. (b) Status bar blur: on Apple devices (viewport.js IOS → html.ios-safe) the whole page
  is laid out below the status bar / notch (body pinned inside the safe area; theme.css end); --sa-t/l/r replace the old
  env(safe-area-inset-*) everywhere (0 on Apple, the real inset elsewhere), --app-h replaces 100dvh; dialogs/popovers keep the real
  insets; appSize() for the Game Boy, level cards, Frank. Android/PC unchanged.

**Games**
- **R85** `[verify]` (Dec 12, unreleased: Arcade = no clock, bonus cannon at 1,500, 1P = one whole game; board keeps 75/90 s) Space Invaders: no time limit (like the arcade); the timer only when it's dealt by the board game.
- **R86** `[verify]` (Dec 12, unreleased: src/engines/pacMan.js + pac/sim.js, arcade tables, 3 own mazes, intermissions, own sounds; play alone / vs CPU / 2P race / board 90 s / online) Pac-Man (pac-maze-duel) like real Pac-Man: real timing, levels (speed-ups, fruit, intermissions), ghost behaviour
  and sounds (own sounds, the arcade's style). Multiplayer stays a race like now, but on the real level progression.
- **R87** `[verify]` (Dec 12, unreleased: guide = physics incl. squirt + throw, break x1.5, cue stays put, chalk tints the tip; (e) was already WPA, now tested) Paddy's Pool: (a) the aim line says a thin cut hits the ball and then it misses: make the guide match the physics
  exactly; (b) the break is too weak to spread the rack: boost only the break (first shot), leave normal shots as they are (owner
  likes how it plays); (c) the cue stick sometimes follows the ball oddly after the shot; (d) chalk stays cosmetic, BUT changing chalk doesn't
  change the tip colour: find out why; (e) owner wants the REAL rules: scratching while shooting at the 8 without potting it = foul,
  ball in hand (WPA); check the game does exactly that (scratch while potting the 8 = loss).
- **R88** `[verify]` Make the laser game actually good: Bond's Laser Vault (bond-laser-vault) becomes the Entrapment game, Catherine
  - Verified quotes (Wikiquote 'Entrapment' + 'Catherine Zeta-Jones', Dec 12) for characterQuotes.js: Mac: "Rule number one: never carry a gun. If you carry a gun you may be tempted to use it." / "It's never big enough." / "I always pay my debts." / "No. Actually, it's called blackmail. Entrapment is what cops do to thieves." Gin: "You know what, Mac? I don't want to hold the record alone." / "I jumped trains mid-station. When the train slowed down I just... It was perfect." / "I said this is called entrapment." Catherine Zeta-Jones: "I believe it's not what I have done for Swansea, but what Swansea has done for me. I truly love Swansea. I fly the flag wherever I go, and will always call Swansea my home."
  - Plan: keep id bond-laser-vault; new src/engines/trap/sim.js (Node-testable side-view laser gallery in metres: beams bar/lift/slide/sweep/blink, a pose continuum stand > crouch > limbo > flat, drag up/down = pose, left/right = creep, tap = leap) + src/engines/entrapment.js (catsuit body with the player's face, rooms: castle rehearsal, tower, Bedford Palace gold mask, Petronas vault; alarm = back to the room start; 60 s for 2P/board/online, alone = 3 alarms + best); CPU planner also checks each room is solvable; characters gin-baker, robert-macdougal, catherine-zeta-jones in legendsPack5 + source Entrapment.
  Zeta-Jones dipping and contorting under the laser grid. New characters: Catherine Zeta-Jones, Gin Baker, Robert "Mac" MacDougal.
- **R89** `[verify]` (Dec 24: THE LIFE AQUATIC INSANE TANK) New game: an Insaniquarium-style aquarium game (feed fish, collect coins, fight aliens). Our own art.
- **R90** `[verify]` (Dec 24: BREAKING BAD COLOR SORT) New game: the colour sort puzzle like the mobile game (pour liquids between bottles until each is one colour).
  (The SUR bartending game is H33, later.)
- **R91** `[verify]` (Dec 25, v0.101.0: Get Weird + nine characters + two warp zones) Workaholics, ALL of it, characters first: (1) the cast (Adam, Blake, Ders, Alice, Montez, Karl, Jillian, Waymond...);
  (2) a minigame (TelAmeriCorp telemarketing / office pranks); (3) a TelAmeriCorp / Rancho Cucamonga warp zone with games, items, boss.
- **R92** `[verify]` (Dec 12: 21 of the 24 back in play, 132 live; ph4-097, ph5-014, ph5-021 stay held: too dark/busy for clean edits) Finish Photo Hunt: the 24 held GPT sources (assets/originals/photohunt/sources) need 5 hand-checked differences
  each; ~8 per session. Hard ones (dark stage shots, close faces) → ask GPT for busier photos.

**Characters**
- **R93** `[verify]` (Dec 12, unreleased: `ernest` + `auntie-nelda` = Jim Varney's old-lady character, legendsPack5.js; Ernest wasn't in before) Ernest P. Worrell + Ernest in his old-lady disguise (dress + visor, as in most of his movies). Check whether
  Ernest is already in the game.
- **R94** `[verify]` (Dec 12, unreleased: Willie, Marcus, Thurman, Sue, Gin, Bob Chipeska; Junior, Ben, Flo, Big Ben, the Bow Tie Killer, Mr. Peabody; real quotes where Wikiquote has them) The whole Bad Santa cast (Willie T. Soke, Thurman Merman, Marcus, Sue, Gin, Bob Chipeska...) and the whole Problem
  Child cast (Junior, Ben, Flo, Big Ben, the Bow Tie Killer, Mr. Peabody...).
- **R94b** `[verify]` (Dec 12, unreleased: michael-douglas (Wall Street), sean-connery (The Untouchables); Connery's quote still to find) New characters, not tied to any game: Michael Douglas and Sean Connery (the man himself; the game's `bond` is
  Connery's James Bond).
- **R95** `[idea]` BOARD GAME REBUILD to today's standard (owner: "our standard is way higher now"): real pictures, far more fun,
  built around all the minigames. Then it can be the menu headline again (R80).

### Owner's order, Dec 24 2026 evening: options 6-25, ALL of them ("professional perfect polished modern game standard... sprites and images for everything... templates for all... when finished with absolutely all of it, release to main")
Answers to the questions asked first: platformer = ARABIAN PALACE (our own, closest to the original feel) · rail shooter = HEAVY METAL
(80s airbrushed album cover) · Mega Man-style = EVIL MOVIE MACHINES as the bosses · golf RPG = WHOLE ROSTER WORLD (every region another
movie or show, golf settles everything) · Newlywed = 70s SET, you two against famous couples, alone with a CPU spouse · Seanic Zone 2 =
NEON CASINO CITY · baseball = fix ALL of batting, pitching, fielding + running, looks + atmosphere · off-road racer = MAD MAX wasteland.
Order of work: art kits first (owner makes pictures meanwhile), then the games. All built (Dec 25, v0.101.0), waiting for the owner to play them on a real phone and for his pictures (kits: docs/art-for-gpt/START-HERE.md):
- **R120** `[verify]` platformer (H27) · **R121** `[verify]` golf RPG (R102) · **R122** `[verify]` Mega Man-style + its warp world (H21) ·
  **R123** `[verify]` Heavy Metal rail shooter (H20; Dec 27, v0.103.0: all 149 pictures and 59 recorded sounds are in; its songs are the owner's to swap on GitHub, assets/music/louder-than-hell; rounds 3 + 4, Dec 27, v0.105.0: story, map with two roads, five endings, winding 3D places, co-op on one phone and online, helmets, wingmates, 100 new picture slots; every line spoken, orchestra music slots for the cutscenes, start slider per song) · **R124** `[verify]` wasteland off-road racer (H7) · **R125** `[verify]` army gate runner (H5) ·
  **R126** `[verify]` Lucy's chocolate factory (H2) · **R127** `[verify]` SUR bartending (H33) · **R128** `[verify]` movie link + box office + Boggle
  (H31, H32, H29) · **R129** `[verify]` Seanic Zone 2 (R96) · **R130** `[verify]` more pricing games (R68) · **R131** `[verify]` Newlywed Game (R109) ·
  **R132** `[verify]` more Sitabout courses (R99) · **R133** `[verify]` more Pro Tour courses + modes (R100) · **R134** `[verify]` Workaholics (R91) ·
  **R135** `[verify]` Pokémon battles online (I9) · **R136** `[later]` outfits (K8-K12; scrapped, to be thought out again) · **R137** `[verify]` pinball feel (G9) ·
  **R138** `[verify]` baseball (R103, R41-R43) · **R139** `[verify]` Pro Mancala intro on PC + chat lock-up (R5, I4b).

### Owner's order, Dec 25 2026: "2. 7-13. 16. 18... finish everything until perfect, then release all" (all built, v0.102.0, waiting for the owner to play)
Shamb Kart (R39, G3; our own racer: own name, courses, items, look; the two Arcade pictures are still the old ones, new ones asked for in ARCADE-NEW-GAMES) · sci-fi warp world The Wrong Side of
Space (H12) · horror warp world Dead End off Level IV (E9) · Big Shoes, Small Bar (H35) · Housewives: Pump It Up (H34; the balloons are lips, hair and cheeks of made-up cartoon women, no chest) ·
GUTS! The Aggro Crag (R54) · REZN pinball (R67) · Road to the Elite Four (I10, I11) · Paper Route in 3D (T4) · clean built-in logos for every show (P8, P13).

### Owner's notes, Dec 20 2026 (big content round; all `[todo]`, plan each before starting)
- **R96** `[verify]` (Dec 25, v0.101.0: Zone 2 = Shamb Vegas, three acts + THE HOUSE; Zone 3 still open) SEANIC: more worlds (Zone 2, 3...) after Zone 1's three acts, each with its own set pieces, badniks, mini-boss
  + boss, music and GPT art kit (same whole-sheet style).
- **R97** `[todo]` HOLE.IT: lots more levels, accurate to the real game (from owner videos/screenshots like Levels 2-6 and 30-34:
  measured layouts, exact goal cards, real props, clocks).
- **R98** `[todo]` BRICKS BREAKER QUEST: lots more stages accurate to the real game (from owner screenshots/videos like 20/75/120/1043/1050).
- **R99** `[verify]` (Dec 25, v0.101.0: three trick courses; more any time) SITABOUT MINI GOLF (putt-putt): lots more courses, FUN first: real courses + better references, cool shots and
  set-piece ideas (loops, jumps, ramps, moving obstacles, trick holes).
- **R100** `[verify]` (Dec 25, v0.101.0: eight-tournament tour, four worlds, skins, closest to the pin, long drive, range) (Dec 24: real ground textures, trackball angles like the cabinet; owner to list courses/modes he wants next) SHOOTER McGAVIN'S PRO TOUR (Golden Tee style): needs lots more (courses, modes, polish, feel; owner to list).
- **R101** `[verify]` (Dec 24: LAST CALL AT PADDY'S, 43 episodes, 80 regulars, pool/darts/beer pong/flip cup) PADDY'S POOL CAMPAIGN MODE: the owner has notes and ideas; get them before planning.
- **R102** `[verify]` (Dec 25, v0.101.0: Shamb Golf Story) NEW GAME: a Golf Story knockoff (top-down golf RPG: walk around, talk, quests, golf battles); our own world,
  characters and art (no copy of Golf Story's world, names or art).
- **R103** `[verify]` (Dec 25, v0.101.0: rebuilt: src/engines/ballgame.js) MAJOR LEAGUE BASEBALL: make it actually good (see R41-R43 for older notes; owner to say what feels worst).
- **R104** `[todo]` LITTLE BUFF BOYS: lots of fixes (owner to list).
- **R105** `[todo]` DOOM ONLINE, REAL-TIME (owner, Dec 20: "see and fight each other like a deathmatch or co-op through the
  campaign, smooth and fun, no sacrifice"). Today = lockstep co-op on one level with 0.1-0.35 s input delay. Plan, each step
  playable on its own: (a) DEATHMATCH (DM starts, frags, item respawn, weapons stay, frag/time limit, altdeath option);
  (b) CAMPAIGN CO-OP (level after level, keep weapons/ammo, either exit ends the level); (c) ROLLBACK instead of waiting
  (your input acts at once, partner's guessed and corrected by rewinding a few tics; needs fast game-state snapshots);
  (d) direct phone-to-phone WebRTC link with the relay as fallback. Also: (e) MODS = add-on PWADs loaded over the base game
  (`assets/doom/mods/`, pick on the DOOM screen); id's DOOM.WAD/DOOM2.WAD (or IWADs built from them) never go in the repo
  or a release: they stay on each phone via Options.
- **R106** `[doing]` OPEN-WORLD MIDWEST CRIME GAME (Dec 26: round 8 on the branch, unreleased = strangers with a ? (24 stories) + live events on the map, GTA-style map blips + KEY with filters, car interiors + the driver's door + carjack struggle + trunks, airport terminals + plane tickets, Greyhound + bus tickets, grocery + dispensary, faces on the 3D head with skin/hair matched, night windows, vigilante pull-overs, MY PHONE radio, steering snap-back [verify]; still asked: fill empty land seen from the air (R106-91), more real businesses with unique signs + working interiors, car models less blocky (R106-89); Dec 25: round 7 in v0.101.1 = airports (CVG, Lunken, IND, Gary) + flyable planes + air traffic, BB Riverboats + towboats on the Ohio [verify]; round 6 in v0.100.5 = right of way + road kit, towns filling the empty land, East End houses, Perfect North skiing, clear-coat + clouds, street scenes; round 5 in v0.100.4 = Indy/I-65/Chicago moved to their real direction + a curved I-74, real terrain, GPS, destruction, film look, coasters, Brew Ha Ha, QoL, texture/car/radio-logo kits; Dec 24: Chicago + Gary + the GTA round in v0.99.109; round 3 in v0.99.114 = OTR/Union Terminal/Soak City/East End + Coney Island/childhood home/hills/real places/stadiums/bars/conventions/gun ranges/Carlos missions/bikes/real radio [verify]; round 4 in v0.99.116 = map fast travel/boats + marinas + boat races/banks + ATMs/pawn/casinos/nightclubs/cabarets/gyms + skills/store outfits + wardrobe/5 houses [verify]; GTA round 2 in v0.99.112 = traffic/people/police/restaurants/hotels/apartments/Kings Island + I-71/weather/phone, all `[verify]`; NEXT = owner plays all three
  cities, then plan the story together (R106e). Dec 21: see docs/HANDOFF.md START HERE for what's built + what's next; hidden as 'Test Game' in dev mode) (owner, Dec 20: "a (simple) GTA clone, as good as Vice City", map =
  Cincinnati + Indianapolis + Chicago condensed, free roam, story missions, houses, garages, NPCs, guns, robberies; player =
  Sean, Amber, Loki, Mylo, KC or your chosen character). Our own game in the genre: own name, own story/missions/art, no
  Rockstar names, logos, characters, music or map. Name ideas: Grand Theft Ope, Flyover Country, Midwest Mayhem, Rust Belt
  Stories, Three Rivers & a Lake. Built on the Boulder Run 3D renderer (trun: skinned characters, face decals, fog) +
  cannon-es (has a raycast vehicle). PLAN (plan each phase with the owner before starting it):
  - **R106a** `[todo]` PRE-PRODUCTION: name; art look (low-poly toon, like Boulder Run; realistic won't run on a phone);
    the owner's list of places (landmarks + personal places; real home addresses are NOT used in a public build: put
    personal places in the right part of town, not at the real address); story outline; controls on a phone.
  - **R106b** `[verify]` (Dec 20: slice 1 built: whole downtown grid + Banks + bridge + Covington strip, see AI_STATE) VERTICAL SLICE: one block of downtown Cincinnati: walk, run, jump, camera, get in/out of a car, drive,
    crash, one gun, one cop, phone controls; framerate measured on the owner's Fold before going further.
  - **R106c** `[todo]` MAP PIPELINE: OpenStreetMap data (free with credit; Google Maps data can't be copied into a game) →
    a tool that keeps major roads, river/lake, rail, building footprints + heights, landmarks, and squashes distance
    (downtowns close to real scale, suburbs and the I-74 / I-65 drives shrunk) → our own map file; streamed in chunks
    with fog. Cincinnati (Ohio River, Roebling Bridge, the ballparks, Fountain Square, Over-the-Rhine, Mt. Adams),
    Indianapolis (Monument Circle, Mass Ave, canal, the Speedway for races), Chicago (the Loop, Sears/Willis Tower, the
    Bean, Navy Pier, Wrigley, the L, Lake Shore Drive). Landmarks hand-built low-poly. Needs the OSM servers allowed in the
    cloud environment.
  - **R106d** `[verify]` (Dec 24, v0.99.109: drivers + carjacking, fights + lock-on, street people who talk/fight back, fists/bat/
    pistol/shotgun/SMG, armor, hospital/police respawn, the big map + waypoints + GPS; still to do: roadblocks, helicopter,
    rifle, thrown weapons) LIFE ON THE STREETS: traffic on the road graph, pedestrians, wanted level + police (cars, roadblocks,
    helicopter), guns (pistol, shotgun, SMG, rifle, melee, thrown), auto-aim, health/armor, hospital/jail respawn.
  - **R106e** `[todo]` STORY: missions per city (drive, chase, heist, escort, races, bosses = roster characters), cutscenes
    in the comm-box/talk style, voiced lines with fish.audio, unlocks into the roster like the rest of the game.
  - **R106f** `[doing]` (Dec 24, v0.99.109: walk-in shops (stores, diners, bars, gun shops, clothes), store robberies, paint shops,
    taxi + vigilante jobs, car radio with 10 stations; still to do: garages, gas stations, bank heist, pizza/ambulance/fire jobs,
    collectibles, rampages, DJ voices) WORLD STUFF: safehouses (save), garages (keep cars), money, shops (guns, clothes/outfits), robberies
    (stores, gas stations, a bank heist), side jobs (taxi, pizza delivery, ambulance, firetruck, vigilante), parody brand
    stores/billboards, collectibles, rampages, our own radio stations (own music + DJ voices; no real songs).
  - **R106g** `[todo]` PLAYABLE CHARACTERS: Sean, Amber, your chosen character (human body + face decal like Boulder
    Run), Loki/Mylo/KC (dog body: bites, runs, still drives); models from CC0 packs (Quaternius / Kenney: people, cars,
    city kits, animals).
  - **R106h** `[todo]` ONLINE: two players free roam + co-op missions (player 1's phone runs traffic/police).
  - **R106j** `[verify]` PERSONAL PLACES (owner, Dec 20: "like the real places, GTA-scaled"; NO street addresses in the game,
    code or docs: the game is public): Bellevue Fairfield Ave strip + Slow Ride Vintage (Carlos & Crystal's shop) walk-in
    interior v1 + riverside townhome row with Mom & Dad's end unit (exterior; interior from the owner's listing photos =
    next) are in. TODO: Slow Ride v2 from more inside photos (west wall, counter, back), Crystal (photo -> character),
    Mom & Dad's interior (mirrored layout: entry + stairs, espresso kitchen + island, navy fireplace wall, glass wall to
    the deck, walkout basement), Coney Island, the childhood neighbourhood ("Home"), Sam's place + dirt-bike land (ask Sam).
    Dec 21: DONE Slow Ride v2 + real logo + 0.9 m door, Mom & Dad's whole inside + deck + garage (Riverpointe), Home (walk-in), USS (office,
    plant, coworkers, real sign), Solana + Lake Clearwater outside; every personal place at true scale from the owner's aerials.
    STILL TODO: Solana/Lake Clearwater apartment interiors (owner's photos), Crystal, Coney Island, Sam's place.
  - **R106k** `[doing]` LOOK UPGRADE: GPT texture kit (facade sheets per building at fixed pixel sizes with window grids,
    seamless ground/road/sidewalk tiles, interior wall/floor sheets, sign art) + templates + import tool, like the
    other games' art kits; then lighting polish (baked ambient occlusion on walls/ground, evening/night light, window glow).
    Dec 20: texture kit DONE (34 slots in src/data/cityTextures.js: Bellevue/Slow Ride/townhome fronts, ground, downtown walls,
    Slow Ride inside; templates + PROMPTS.md in docs/art-for-gpt/city-templates, brief CITY-TEXTURES.md, import tools/city/import.py).
    Waiting for GPT batch 1. Dec 20: LIGHTING done (mw/light.js: day/night cycle, sun shadow map, lit windows from masks of each texture,
    lamps + headlights, contact shade). Still to do in R106k: texture kits for Mom & Dad's inside, cars (UV templates), outfits, props + grass
    (owner: "really good textures for everything"), CC0 props, phone check (fps with shadows). Cars: DONE Dec 20 = real CC0 models
    (rgsdev pack, flat colours; their UVs exist if GPT car sheets are wanted later); ambulance/bus/fire truck/limo/box truck not used yet.
    Dec 21: ALL 83 GPT city textures in (batches 1-7, v0.99.98) + fabric outfits. Left: trees (blobs), car paint sheets, phone fps check.
  - **R106i** `[todo]` 2D ART from GPT: logo, loading screens, map, billboards, radio art, mission cards, Arcade art.
- **R107** `[verify]` (the show is in since v0.99.93) WHO WANTS TO BE A MILLIONAIRE, FINISHED (owner, Dec 20: "this is next!!!!" after the city game slice; talk
  through it first). Today = engine `millionaire` (id trivia-hardcore), DOM over a stage canvas, ladder + lifelines.
  - **R107a** QUESTIONS: lots and lots more, real WWTBAM-style (easy jokey $100-$1,000, real difficulty climb to $1M, four
    believable answers), checked facts; sorted by ladder step.
  - **R107b** HOST = Regis Philbin (owner makes the pictures; we make templates), voiced with fish.audio (owner finds the
    voice model), "Is that your final answer?", the lifeline lines, the check presentation.
  - **R107c** REAL SOUNDS: owner finds the show's cues (let's play, question beds per level, lock-in, right/wrong, lifelines,
    commercial stings); wired like the TPIR soundboard (docs/SOUND-SOURCES).
  - **R107d** THE STUDIO exactly like the show: hot seats in the round, lighting changes per level, the audience (our
    characters, like the TPIR crowd) for Ask the Audience, the contestant's family/companion seated off to the side that
    Regis talks to mid-show, Phone a Friend call (a roster character's face on the phone).
  - **R107e** WALK-ON: the contestant comes onto the stage from the side entrance (Fastest Finger winner walks down), like
    the real show; Fastest Finger First round before it.
  - **R107f** GPT art templates for everything (set, hot seats, host poses, audience, family seats, logo, screens).
- **R109** `[verify]` (Dec 25, v0.101.0: rebuilt as a whole show) THE NEWLYWED GAME, FINISHED (owner, Dec 22: "isnt even finished... lets at least finish it if its going to be here"). Dec 27, v0.104.0: GPT's 40 pictures in, every shot rebuilt on the painted sets.
  Off the TV guide until then (it plays from Party Games, 2 players: src/engines/partyNewlywed.js = plain question cards). To
  finish it like the other shows: the 70s set, the host at his podium, couples side by side, the "wives leave the stage" round and
  the swap, answer cards held up on the match, banter, the bonus question, theme + crowd, GPT art kit, guide card + promo;
  then a SHOWS row in src/engines/tpir/guide.js. Ask the owner first: which era/host, and solo vs a CPU couple.
- **R111** `[verify]` FAMILY SQUABBLE (owner, Dec 24: a Family Feud from the 80s with the kissing host). Released in v0.99.110 as our own show:
  own name, set, questions and host (Lucky Valentine). Told the owner why it isn't a straight copy. Waiting on GPT's 46 pictures
  (`docs/art-for-gpt/FAMILY-SQUABBLE-ART.md`). Not online yet (two phones).
- **R114** `[verify]` SQUABBLE LISTENS + REAL SOUNDS (owner, Dec 26: "pull shades" = "close shades"; no doubles; myinstants Family Feud sounds). v0.102.3.
- **R113** `[verify]` REAL SURVEYS for Family Squabble (owner, Dec 24: not our own survey, use ProtoQA's main part). v0.99.111: 2,666 real
  questions and numbers, all voiced. Not heard by ears.
- **R112** `[waiting]` CHUNKY'S OWN VOICE (owner, Dec 24: "use the sound from the sketch where he talks right before dan gets pissed"): the
  code plays `dv-real-chunky-1/-2` under his captions as soon as they exist; the sketch recording is needed to cut them
  (`tools/gameshow/dan-clips.py <recording> --only=chunky-1,chunky-2`).
- **R110** `[verify]` DEAL OR NO DEAL (owner, Dec 21): the whole show, opened to everyone in v0.99.103 with all 83 of GPT's pictures in. Not online
  yet (two phones). Spoken names are on-screen only.
- **R108** `[verify]` (Dec 24: DROP ZONE SIX, 8 marines, 6 worlds, 30 min) LIVING DEAD HORDE: NEW SPACE MARINE STAGE (owner, Dec 20: "mashup of Starship Troopers, Alien(s), Doom,
  Halo, all the space soldier stuff... super fun, references galore"). A 30-minute level (the current nights are shorter).
  New weapons (pulse rifle with the ammo counter, smart gun, BFG, plasma, flamethrower, Morita, needler/energy sword
  style), new playable characters (space marines from those films/games), new enemies (bugs: warriors, tankers, plasma bugs;
  xenomorphs + facehuggers + the queen; imps/cacodemons; elite/grunt-style aliens), bosses. Mid-level MISSIONS in the
  Among Us style: walk to a spot on the map and do a little task while the horde keeps coming (restore power, reroute the
  reactor, motion-tracker sweep, hold the dropship pad, sentry guns like Aliens' director's cut). GPT templates for every
  picture (characters, enemies, weapons, effects, ground, props, icons).

### Owner's notes, Nov 24 2026 (The Price Is Right)
- **R141** `[verify]` (owner, Dec 25; v0.102.1) iPHONE/iPAD: every game's files on the device before it starts (loading card, first time only), game show
  voices and songs play every time, a tap moves every shot on, no long hangs. Only checked with Safari's rules imitated in Chromium: needs the
  owner's and his mom's iPads.
- **R140** `[waiting]` (owner, Dec 25: "Add it to roadmap") THE PRICE IS RIGHT ANNOUNCER: 125 characters aren't called down by name yet (they get the
  plain "Come on down!" with the name on screen; `node tools/gameshow/tpir-voice.mjs --dry` lists them, keys `dn-*`). The owner wants no substitute
  voice unless he picks it; the two he linked so far are copies of Rich Fields, a living person, so no new lines with them. Waiting for a
  fish.audio link to a voice that isn't a real person: put it in VOICE_MODELS (src/data/tpirVoice.js) for those keys, make them on env USS Suite.
- **R68** `[doing]` (Dec 25, v0.101.0: + Cover Up, Golden Road, Any Number, Dice Game, Money Game = 25 games) THE PRICE IS RIGHT: build EVERY pricing game, one at a time, each played like the show and with GPT sprite templates
  "exactly like the show" (owner). One Arcade entry (price-bid-off = tpirShow.js menu); each game = one PRICING_GAMES row + its own id.
  `[verify]` Plinko, The Big Wheel, Cliff Hangers, The Clock Game (Nov 24; Clock Game prize photos still to add), Range Game, Safe Crackers,
  Race Game, Punch-a-Bunch (Nov 25, v0.99.63; art kit sent), Contestants' Row + Showcase + the whole episode (Nov 26-27).
  `[verify]` Hi-Lo, Three Strikes, Hole in One (or Two), Squeeze Play, Switch?, Bonkers, Lucky Seven, Shell Game, Grocery Game, Ten Chances,
  Pathfinder (Dec 9, branch; drawn stand-ins until GPT's kit-2 art comes back; all in the menu and the episode lineup). Next ideas: more
  games (Cover Up, Golden Road, Money Game, Any Number, Dice Game...), grocery photos (22 of 32 groceries have no photo yet).
  Next (owner, Dec 9: after the TPIR fixes R69-R79): Hi-Lo,
  Hole in One (or Two) (owner: reuse the Sitabout mini golf engine for the putt: minigolf/physics.js + render.js),
  Three Strikes, then Shell Game, Squeeze Play, Lucky Seven,
  Grocery Game, Pathfinder, Ten Chances, Bonkers, Switch?... Use the real products in src/data/showPrizes.js (add cheap
  groceries for Hi-Lo/Grocery Game). The show's sound cues are in assets/music/tpir-* (range-game, race-game, safe-crackers, ...).
  Once they're all in: a whole episode just like the show (Contestants' Row, pricing games, Showcase Showdown wheel, Showcase).
### Owner's notes, Nov 18 2026
- **R60** `[verify]` Crappy Crush (crappy-crush): Candy Crush with our item pictures as the pieces. 1P = stage map (19 worlds x 5 stages, goals, stars) or vs CPU; 2P/online = 90 s race where combos dump crap on the other board. Art brief: docs/art-for-gpt/CRAPPY-CRUSH-ART.md (tile + 19 world backgrounds).
- **R61** `[verify]` (Dec 24: RADICAL BIKE TRIALS, a real balance bike, 24 tracks) (soon) Bike game: "terrible", needs lots of work. ASK: which old apps the owner has in mind.
- **R62** `[verify]` Tetris / Block Battle 1P: Arcade 1P asks CLASSIC (start level 1/5/10/15; a level every 10 lines, guideline gravity, until you top out) or VS CPU (Block Battle as before). Board/online unchanged. tests/tetris.mjs.
- **R67** `[verify]` (later, owner Nov 20) REZN PINBALL TABLE: a band table for REZN (Chicago psych/doom; like Bucketheadland / Black Sabbath / King Gizzard: own playfield, toys, modes, songs if the owner sends them). The REZN band members (rob-mcwilliams, spencer-ouellette, patrick-dunn, phil-cangelosi) were taken out of the character lineup on Nov 20 (contentPolicy RETIRED_CHARACTERS) and come back with the table, with the owner's pictures and quotes. Their ids are kept for that.
- **R66** `[todo]` (soon, owner Nov 19) GIFT LINK for a new player (iPhone): a link like /?gift=<secret code> opens an install screen in Safari (no game in the browser; arrow to Share → Add to Home Screen), the installed icon opens with the code (page + manifest start_url carry it), first open greets on the home screen and adds the gift characters to the roster (once per phone, like the Lydia/Hannah gifts in src/gifts.js). Backup: the install screen shows the code; an installed app with an empty save shows "Got a gift code?". WAITING: who, which characters (+ photos), greeting. Test once on a real iPhone before sending.
- **R65** `[verify]` Crappy Crush: 576 stages (72 worlds x 8; the 19 franchise worlds + 53 new: second worlds for the big franchises and themed mixes of the smaller ones), Candy Land = a ridiculously easy tutorial with a tip per stage, difficulty rises over all 576 (bot-tuned per kind and board shape, tests/crappy-stages.mjs); specials are the dog coins: 4 in a row = Mylo Coin, L/T = KC Coin, 5 = Loki Coin. World background prompts for all 72 in docs/art-for-gpt/CRAPPY-CRUSH-ART.md.
- **R64** `[verify]` Arcade tiles: a tile with a logo keeps the icon picture in the top part and the logo in its own band at the bottom (the logo used to cover the bottom ~45%: dice, cups, balls hidden).
- **R63** `[verify]` Arcade clean-up: one Paddy's Pool tile (8/9-ball picked in the hall), Fruit Ninja / Stacker / Curling out of Taskmaster (Mobile Hits / Arcade Classics / Sports), cut games hidden in dev mode (no duplicate BASEketball).
### Owner's notes, Nov 10 2026 (all `[todo]` unless tagged; "ASK" = waiting for the owner's answer)

**Bugs first**
- **R1** `[verify]` (Dec 24: rebuilt table, animations, music, full game to 500) (Nov 11 night: the same hand came from a session seed that stopped changing, every game now deals fresh; the game ended at an 80-move cap a normal game reached, now 300 with a countdown; animations/music still to do) Uno vs CPU: "It was my turn and CPU won", and the same hand is dealt over and over. Also wanted: more animations, clearer progress (whose turn, cards left), table music.
- **R2** `[verify]` (Nov 11 night: a red light was counted twice, so crossing first could still lose; rework still to do) Drag race: the owner beats the CPU every time but the game says the CPU wins. Game also "sucks, could be fun": rework after the fix.
- **R3** `[part]` (Nov 11 night: Spinner Showdown CPU takes its spins; the board look is still to do) Chutes and Ladders: the CPU doesn't play. Board is lame: make it look awesome.
- **R4** `[verify]` (Nov 11 night) 🎲 Random must pick from ALL games, not from the current category.
- **R5** `[bug]` Tony Hawk's Pro Mancala intro: very low frame rate on PC (installed app from Edge).
- **R6** `[part]` (Nov 11 night: catches before the bounce always count; home runs called at once, fielders stop, quick trot. The CPU-not-fielding home run not found in the code: describe it if it happens again) Baseball: a caught ball doesn't register until it's thrown to first; a ball the CPU didn't field became a home run instead of a single; on a home run the fielder runs to the wall and nothing happens.
- **R7** `[verify]` (Nov 11 night: scenery culled by its whole width) SotN: fence sprites disappear in the intro part, then come back.

**Arcade and menus**
- **R8** `[verify]` (Nov 11: COLLECTIONS in arcadeConsole.js; a group opens as the same Arcade screen, groups nest: Console Classics › Seanic › acts; owner to check the draft lists) Game groups everywhere, not just Home: like games are one tile on every shelf (tic-tac-toes, board games, retro games, trivia game shows...), then picked on their sub-menu.
- **R9** The version sub-menu looks like the main Arcade screen: background on display, logo at the top, version tiles along the bottom; no scrolling, scales to the screen. No "x2 / x3" badges on tiles.
- **R10** `[verify]` (Nov 11 night: stays home; New Game in a room = board game together) Online must not jump to the Arcade: stay on the home screen so New Game, Arcade etc. can be picked.
- **R11** `[verify]` (Nov 11 night: NEW HIGH SCORE! badge on result cards; the Arcade already has the 🏆 board per game) High scores: tell the player clearly when they set a high score; a high-score list on the main (or Arcade) screen.
- **R12** `[idea]` Collection screen "isn't mainly the characters": owner (Nov 10) is gathering thoughts; an audit step for much later.
- **R13** `[verify]` Search bar on character select (it exists on the Characters screen, #cs-search: say if you meant somewhere else).
- **R14** Game logos must not be pulled from online (slow, look bad): revise them all to built-in art.
- **R15** `[verify]` Recent games at the front of the Featured shelf, no separate Recent (done in v0.88.7). (The cut-off View all note: dropped by the owner.)

**Unlocks**
- **R16** Character unlocks are far too frequent. Keep them, but make them mean something: a high score, a game milestone. Sundown: unlock the bosses you beat, not somebody every time.

**Rebrands (these are not Taskmaster)**
- **R17** Fruit Ninja, Stacker, Sumo and Curling leave the Taskmaster brand: each needs its own real reference. Then redo the actual Taskmaster games properly. TABLED (owner, Nov 10): nobody recognises the themes; either lean hard into a theme or go plain. Decide later.
- **R18** Matrix "Nine Realities": cooler name, could be sweet. Hardline Hack: separate entry (don't merge), cooler too, maybe techno. The Matrix games need graphics and music: digital raves, gunfights, kung fu.
- **R19** Kingpin bowling → "Don't F*** with the Jesus" bowling (The Big Lebowski).
- **R20** `[verify]` (Nov 11 night) Strategema and Connect 4 each become their own tile.
- **R21** Who Wants to Be a Millionaire: own logo, background, a Trivia game shows group; real sounds, Regis clips (owner supplies).

**Games to rebuild or make great**
- **R22** `[verify]` (Dec 24: TRAITORS' KEEP, full season in the Arcade, short stay on the board; the old question game stays as its second mode) Traitors: Guess Who sucks. Build a dope Traitors game instead. "Find the traitor" is fun but bad: do better. Same game as "Find the traitor". Owner wants a really fun Traitors game but isn't sure of the design: think it through together first.
- **R23** `[verify]` Deadite Checkers: it's just checkers. Army of Darkness art, animated captures. (Dec 24: castle battlefield, knights against skeletons, you are the king once crowned, every capture is a little fight; BATTLES FULL/QUICK.)
- **R24** `[verify]` Star Trek chess: rename, crazy animated moves (like old animated PC chess). Merge Tri-D mini chess into it as a cooler mode. (Dec 24: KOBAYASHI MARU CHESS, 14 different capture fights, PIECES CREW/CHESS; Tri-D = three floating levels, the second mode on the same tile.)
- **R25** `[verify]` (Dec 24: MURDER AT SHAMB MANOR + EYEWITNESS) Clue games "suck": rework.
- **R26** Mancala: sprites/art. Fisheye looks weird: keep sometimes, improve.
- **R27** Pool: no power control, bad graphics, needs sounds and sprites, and a FULL game (not ~5 turns).
- **R28** `[verify]` (Dec 24: src/data/gameLength.js: quick / full on the board-style games) Board-style games: a full-game option, not only a number of turns.
- **R29** Tetris: music, a new version, pass-and-play "how long can you last".
- **R30** Simon: normal + challenge versions; look and sound exactly like the real toy.
- **R31** Crossy Road: too hard; the screen jump when it scrolls up is jarring.
- **R32** Temple Run for real: look just like it.
- **R33** Tapper: prettier, smoother, sprites.
- **R34** `[verify]` (Nov 11 night: margin round the court, pieces ~15% smaller) Pong: too zoomed in, pull out a bit.
- **R35** Flip cup: 3D looks kind of bad; improve. Real gang chant clip "flip, flip, Flipadelphia" (owner supplies).
- **R36** Beer Pong: Paddy's sounds and gang quotes arguing behind us; rebuttal when the final shot is made; Frank clip "I love this feeling!" on a bonus shot (owner supplies clips).
- **R37** Paddy's bar games are sweet: any more to add?
- **R38** Photo Hunt needs a huge number of pictures (owner supplies).
- **R39** `[verify]` Mario Kart, BIG item for soonish (owner, Nov 10): make it feel like a professional game. Tracks more intricate and varied with multiple paths and levels; better 3D models (find out how to get or make good ones); modern polish throughout. Needs a plan first.
- **R40** Asteroids is great (keep).

**Baseball**
- **R41** `[verify]` (Dec 25, v0.101.0: rebuilt with R103) Batting view: mitt further back, ball travels slightly further back; strike zone bigger and clear, like the original; see the second baseman/fielders while batting; breaking pitches stronger and much clearer; a real animation of bat meeting ball.
- **R42** `[verify]` (Dec 25, v0.101.0: steals, pick-offs, runner control, yells: with R103) Play: stealing, pitcher pick-offs, control of base running; batters turn and yell at the player on a strikeout; throw-to-base buttons look like little bases.
- **R43** `[verify]` (Dec 25, v0.101.0: five 3D parks, crowd, scoreboard: with R103) Look: field with grass/dirt feel, visible moving crowd, a real-looking scoreboard (sprites); it's bare and boring now. Home Run Derby with a higher home-run rate.

**Castlevania: Symphony ("f***ing sweet now")**
- **R44** Death's line is "You shall regret those words. We will meet again." Music should kick in after the Death talk; the intro/title screen needs music from the owner's files; weapon sounds seem unchanged: use the pack's.
- **R45** Hero: sprite too small (make him bigger so the sword comes from his arm, keep the strike position); head too big, not attached, bounces too much; walk too fast/jittery; sword swipe feels tilted too far down.
- **R46** Dracula: on screen when he talks, a real back-and-forth; bigger moves and attacks; the setting changes when he transforms (a hell-like place); a dying animation.
- **R47** Kills: bloodier or burn up like the real game, not just chopped in half. Sounds: wolves need attack/death sounds; Alucard screams too much: refine.
- **R48** All games: check which way each character head faces, then mirror heads to match the walking/looking direction.

**Mario**
- **R49** New sprites and scale to match the real game exactly; then World 2 and onward.
- **R50** `[idea]` Mario 3: think about it.

**Sundown Showdown**
- **R51** Fill the whole screen (like Castlevania/Mario). Less of a straight line. Enemies come in from off screen, not out of nowhere. Easier aiming. Level 2 (train) is bad: enemies below you can't be shot.

**New games**
- **R52** `[idea]` Wordle; maybe the real Wordle of the day (needs online).
- **R53** `[idea]` Baby of the Year contest game (I Think You Should Leave). Tabled: needs a funny design.
- **R54** `[verify]` Aggro Crag / GUTS! game.
- **R55** `[idea]` "Conners 4 real": a silly game, for later (owner will explain).
- **R58** `[idea]` Game shows: a chunky game show like ITYSL; Jeopardy, Wheel of Fortune, Deal or No Deal style games; polish Millionaire and Price Is Right to look like the real shows (Price Is Right also needs to be much more fun).
- **R59** `[part]` Sonic rebuild (owner, Nov 10, NOW; owner then chose SONIC 3, plan docs/sonic3/PLAN.md; engine terrain + physics done, sounds in): Sonic 2 style zones: big acts with many routes, loops, springs, spikes, then a boss; a few acts per zone, more zones later. Then full stage + character sprite kits (bodies that take the players' faces). Owner is gathering sounds and music.
  Status Nov 11: engine, Zone 1 Act 1 (Shamb Island), sprites and Sonic 3 music in (v0.90.0); title screen + 1P character
  select (hedgehog or fox) with their songs, loop feel fixes. Next: R59c mini-boss at the end of Act 1, then Act 2 + boss.
- **R59a** `[idea]` (owner, Nov 11: "later... too much for now") Seanic 1P: a third choice on the character select,
  SEANIC & TAILS: the hedgehog with a CPU fox following him like Sonic 2/3 (copies your moves a moment later, flies back in
  when left behind, can't lose you lives).
- **R59d** `[idea]` (owner, Nov 11: "later tho") More playable runners on the Seanic character select, our own designs in
  the spirit of: a Knuckles-style one (an echidna-ish bruiser: glides on a second jump press, climbs walls, punches through
  rock; secret routes only he can reach), a Shadow-style one (a dark rival hedgehog: air dash / skate boost), maybe others.
  Each = a body sheet + ball sheet (same kit as runner-p1/p2), their moves in physics.js, a name plate on the select.
- **R59e** `[todo]` Seanic art fixes from GPT: `docs/sonic3-sprites/FIXES-2026-11-11.md` (second palm, a whole-canopy
  near jungle strip, Tails' two tired frames with two arms).
- **R59b** `[verify]` Seanic title/select art from GPT: brief `docs/sonic3-sprites/TITLE-SELECT-BRIEF.md` (title-bg,
  title-hero, title-fox, select-bg, select-monitor, select-hog, select-fox); stand-ins drawn until they arrive.
- **R59c** `[part]` (Nov 11 night: mini-boss + Act 2 + both songs built, `[verify]`; the zone boss + capsule still to do) Seanic Act 1 mini-boss (the miniboss sheet is already imported), then Act 2 (the scorched jungle) and the
  zone boss (boss + capsule sheets imported). Music (owner, Nov 11): level 2 = Sonic 2 Emerald Hill Zone,
  level 3 = Sonic 3 Angel Island Act 1 (file already in), boss music picked together later.

**New characters**
- **R56** Connor O'Malley, Bart Harley Jarvis, Taffy Lee Fubbins, Michael Patrick Porkins; Amy the gorilla + the Congo people; Corey Feldman + The Goonies; Randal and Dante; The Mask / Stanley Ipkiss; Surf Nazis, more Troma, Mad Cowboy; Sin City people; Wes Anderson people; M. Night Shyamalan; Captain Dissolution, Drew Gooden, memoria, Danny Gonzalez.

**Pokémon**
- **R57** Evolutions, learning moves at level up, move balance, keeping rosters / saving teams, more than one of the same guy, enemy scaling, a Pokémon town. (See PK2.)

- **I4b** `[bug]` (Nov 6, owner, on PC (Edge?), online Mancala: "I send a message during mancala. Then I can't take a turn anymore.
  It says it's my turn but the game is locked.") NOT reproduced in headless Chromium with two phones on a local Worker: canned line,
  typed + Send, typed + Enter, mouse and touch, 390x780 and 1100x700, sheet open while the other player moves, replying from a
  bubble: the next bowl tap always moved. Ideas still open: Edge only (dialog focus/close), window minimised (pause card), a
  cutaway or combo running when the sheet opened, the move arriving late (net.held). Next time: note browser, whose turn, and
  whether the board still animates; `window.ShambConkins.store.session.debug` (busy/phase/cut/state.turn) from the console helps.
  Chat now drops focus when the sheet closes (no stale focus on the 💬 button).
- **Q5** `[part]` (Nov 6, owner: "don't want any quality loss, but we need to optimize... lots more images and sounds" → install only (same web address), no one-file release from v0.88.0; each game's own pictures download on first play like its songs (install ~100 MB); new pictures lossless and the old ones rebuilt from the originals. Nov 4: (2) done: the one-file build writes the drop-in data: URIs as separate <script> parts (~32 MB each, window.__SC_UP) written to disk part by part, so neither Node's nor the browser's one-string limit (~512 MB) caps the build any more; same bytes. (3) done Nov 4: songs + Doom data (~249 MB) wait for their game (src/pwa.js LATER; sw.js v7 'later' + 'sc-want' + shared grab(); Settings → Download all now; tests/pwa-lazy.mjs): install ~350 -> ~100 MB. (1) re-checked: a page holding raw bytes keeps that text at 2 bytes a character in the browser (bytes 0x80-0x9F decode above U+00FF), so it would use MORE memory than base64; the variant that escapes those too saves only ~40 MB (477 -> ~435). Owner to decide.) (owner, Nov 4) Smaller files and a faster game with NO quality loss. Measured Nov 4 (v0.81.0): one-file build 477 MB =
  ~350 MB of media (songs 231 MB MP3 already ~130 kbps; pictures ~100 MB WebP already q88; Freedoom 15 MB; WAV 2.5 MB) + ~33% base64
  overhead (~115 MB) + ~12 MB code. The installed app (--pwa) stores media as raw files, so phones already skip the base64.
  Lossless options, biggest first: (1) one-file build: embed media as raw bytes instead of base64 (page saved as single-byte text,
  only NUL, CR, `<` and the escape byte escaped, ~1.6% overhead; JS/CSS non-ASCII turned into \u escapes by the build) = 477 -> ~365 MB;
  (2) build writes the file in chunks (tools/build.mjs builds one big Node string: the real ~512 MB ceiling); (3) installed app: songs
  download the first time their game opens instead of at install (install ~350 -> ~120 MB; those games then need one online open
  before they work offline); (4) small: built-in art script in index.html as files (~8 MB), WAV -> FLAC (~1.2 MB), 21 PNGs -> lossless
  WebP (~1.5 MB), MP3 tags/cover art stripped (~1 MB), 15 identical files merged (~0.6 MB). Re-encoding songs or pictures smaller
  would lose quality, so it's out.
- **M21** `[verify]` (owner, Nov 3; v0.80.7) Pictures must appear immediately: Arcade backgrounds when picking a game, faces on the get-ready card. Check on the real phone after updating.
- **M22** `[verify]` (owner, Nov 3; v0.80.7) 🎲 opens a random game's page, not the Ready card. Hangman Unchained = one tile on every shelf with its 3 versions on one page.

- **M23** `[verify]` (v0.80.8; owner, Nov 3: "looks weird on normal phones", Amber's Samsung = 360x780) Arcade backgrounds on screens
  that aren't one of the picker's: `mapLock` (arcadeConsole.js) moves the nearest locked setting by the layout (faces keep
  their gap above the text and their share of the width; with less height the room above them goes first, then they shrink),
  not by the screen's centre. Picker screens `amber-phone` 360x780 + sideways added (to lock). Genre line moved under the
  logo, above the chips, everywhere. Checked by screenshots at 16 phone sizes (iPhone SE to Pro Max, Samsung, Pixel, Fold).
- **U1** `[verify]` (v0.80.8; owner, Nov 3) Updates often don't come through on home Wi-Fi (phone and PC) but do at once on 5G or a
  VPN. Done: Update now downloads the new version first, with a progress bar, and restarts only when it is in (the start
  of the game waits just 2.5 s for the site, then plays the saved copy, so a slow network kept reopening the old one);
  when that saved-for-next-time copy arrives later the app offers Restart; Settings → Check for updates says what failed
  and how long it took; the site streams the page instead of making the first phone wait. If it still fails on Wi-Fi only,
  it's the network: test https://shambconkins.loki-mylo.work/version on Wi-Fi; suspects = the router's security filter /
  DNS blocking the .work domain, or broken HTTP/3 (Cloudflare → Speed → Protocol Optimization → HTTP/3 off, as a test).
- **M25** `[verify]` (Nov 5: next game prepared during the drag, its picture fades in under the finger, old text carries on out and new slides in; no frame over 50 ms at 4x CPU, tests/arcade-swipe-smooth.mjs) (owner, Nov 5, screen recording on Drive 1ditSBy4B4pv0Fq5ZlpDGLbYnHTdnfyVa) The flicker is gone, but swiping between games in the Arcade is now choppy. Make the slide smooth, as intended.
- **M24** `[verify]` (owner, Nov 4; built Nov 4, unreleased, tests/arcade-swipe.mjs) Arcade game page: swipe left/right anywhere on the hero (background, title, Challenge/Play
  button area) to go to the previous/next game on the shelf, like flicking through cards. Background, logo and info slide
  with the finger and snap to the next game; the tile row follows. Taps and vertical scrolling must keep working.
- **N4** `[idea]` (owner, Nov 3-4) Egg game = **"Feed Eggs"** from *I Think You Should Leave* S3E2 ("I Can Do Whatever I
  Want"): Tim Robinson's office worker plays a crude black-and-white computer game, feeding eggs into a Big Egg's mouth, so
  hooked he ignores his two complaining coworkers ("You're a rockstar"). A voice calls out egg counts that make no sense
  (one egg is sometimes 40 eggs); going too fast makes the eggs miss the mouth; the prize at the end is the "nude egg".
  Original art by Alec Robbins. Fan remake: egggame.org (Matthew Barton) with the random egg-count voice. Not checked
  first-hand: egggame.org and the news sites are blocked from the cloud session's network (allow them there, or the owner
  describes / screen-records the fan game). OWNER'S ANSWERS (Nov 4): 2P race on one screen (both feed Big Egg at once, the
  voice calls the counts, too fast = misses, higher egg count wins); keep the nude-egg reveal for the winner; the owner will
  allow egggame.org in the environment's network settings so it can be checked first-hand before building.
- **P10** `[part]` (owner, Nov 4) Characters still without their own quote: 362 of 726 (Nov 4 count); Nov 4 batches 1-2 added 39
  famous lines (only ones Claude is sure the character says), 323 left. The rest need a source: allow en.wikiquote.org in the
  cloud environment's network settings so lines can be checked, or the owner sends lines. Was: Biggest gaps: Mortal
  Kombat 14, South Park 12, Hunter × Hunter 10, Death Stranding 10, Reno 911! 9, King Gizzard 7, Dragon Ball Z 7, Birthday
  Boys 7, the Superman actors 6, Warriors, Little Shop, *NSYNC, Backstreet Boys, WKUK, Idiocracy 5 each; also Dee, Cricket,
  Artemis. Add real lines to `src/data/characterQuotes.js` in small batches (a big block of film quotes got a reply
  blocked). The owner's own people (Home, ShambConkins, Friends, Unlimited Savory Systems) need lines from the owner.
- **G12** `[idea]` (owner, Nov 3, later) Better-looking soldiers in Call of Duty: Modern Stick Dot and the Battleship cut
  scenes instead of stick figures. Maybe the owner generates sprites from instructions: write a sprite sheet spec (poses,
  frames, sizes, transparent PNG, file names) + prompts, like the Arcade Art Kit, and add drop-in slots.
- **N1** `[verify]` (built Nov 4, unreleased: friend code per install, auto-friends from rooms + add by code, presence Free/Playing/On the board, invites that wait until the friend is free; Worker Durable Object `Lobby` + src/friends.js, list in the Play online dialog, tile shows "N friends online"; tests/friends.mjs; live once the Worker is redeployed) (owner, Nov 3) Friends online: see which friends are playing and whether they can be invited; when a
  friend becomes free (not mid-game, not mid-turn) an invite pops up on their screen at a moment that doesn't interrupt.
  Owner loves online as it is now: look into it soon, keep it simple, don't disturb what works. Builds on I2/I3 (invite
  links, status dot). Needs: a presence list in the Worker (who is in which room / idle), a "free to interrupt" signal
  from the game (title screen, between board turns, results card), and a queued invite toast.
- **N2** `[verify]` (Nov 3: 43 added in `src/data/legendsPack3.js`, unreleased; Pee-wee already existed; Mick Foley's personas are 'Mick Foley · <persona>' for the outfit system; photos come from Wikipedia until the owner drops portraits in) (owner, Nov 3) New characters: Pee-wee Herman; Stone Cold Steve Austin; The Undertaker; Mick Foley
  (outfits: Dude Love, Mankind, Cactus Jack); the Whitest Kids U' Know guys; Nick Wiger, Mike Mitchell, Scott Aukerman,
  Paul F. Tompkins, Lauren Lapkus; The Birthday Boys (all of them); the rest of the Reno 911! cast (incl. Terry);
  Idiocracy: Not Sure, Frito, Rita (Maya Rudolph), the general arrested for pimping, Justin Long's doctor, the cabinet,
  President Camacho, all of them; Beavis and Butt-Head; Joe Camel; Mac Tonight (moon head); Sherman Klump, Buddy Love.
  Owner will add more.
- **N3** `[idea]` (owner, Nov 3, tabled) Personal install unlocks: if we know who a copy is for, they unlock their own
  people the first time they open it (e.g. Lydia gets Lydia, Houston, Ezra and Friday the dog: her family, not in the game
  yet).
- **M15** `[verify]` (owner, Nov 3 night) Arcade Featured shelf: what the Arcade opens on. The list is `src/data/featuredGames.js`, one id per line: add a game when it has just been worked on. Starts with Pro Mancala, Hangman, Bucketheadland, Mario World 1, Symphony of the Night, Broforce, DOOM, Mario Kart, Hole.it.
- **T1** `[verify]` (triage note, built Nov 3 night) trivia-hardcore = Who Wants to Be a Shambillionaire (`engines/millionaire.js`): ladder, safe havens, three lifelines, final answer, walk away; pass and play, vs CPU, online. Our own synth tension music, no theme tune: the owner can supply sounds and the show's music. Not on real phones.
- **T2** `[verify]` (triage note, built Nov 3 night) office-dots-boxes = Call of Duty: Modern Stick Dot (`engines/modernStickDot.js`): title, mission card, map, rifle / sniper / AC-130 kill cams, killstreak banners. Sound is synth, not real weapons or music: slots for real sounds not built. Not heard by ears.
- **T3** `[verify]` (triage note, built Nov 3 night) Battleship cut scenes (`engines/battleshipCuts.js`): deck gun on a hit, Abandon Ship on a sink. Torpedo crews and cannon variety could come later.
- **T4** `[verify]` (triage note, Nov 3 night) Paper Route: dogs fixed (give up, leave after a bite, a paper scares them). Better graphics and play still to do.
- **T5** `[verify]` (triage note, Nov 3 night) Asteroids less zoomed in on big screens (at most 5.2 px per unit). Clearer controls still to do.
- **T6** `[verify]` (triage note, Nov 3 night) price-bid-off = a Price Is Right episode (`engines/priceShow.js`): One Bid, Plinko, Cliff Hangers, Big Wheel. Original yodel and fanfares; the Showcase and more pricing games can be added in `PLAN`.
- **T7** `[verify]` (triage note, Nov 3 night) Crossy Chaos split: `frogger-heads` (new, arcade layout) and `crossy-chaos` = voxel Crossy Road, both in `engines/froggerCrossy.js`.
- **T8** `[verify]` (triage note, Nov 3 night) `paddys-darts` rebuilt (`engines/paddysDarts.js`): 301, Rickety Cricket's Cricket, High Score; first of the Paddy's bar games series. Flick throwing and more modes could come later.
- **M16** `[verify]` (owner, Nov 3 night) Arcade tiles show names; a game's logo (`assets/keyart/<game or family>-logo.*`, transparent) replaces the text on the tile, hero and version page. Done: Sean of a Gun, Hangman, Pro Mancala. Owner still making tile icons.
- **BF1** `[verify]` (owner, Nov 3 night) Broforce is renamed **Sean of a Gun** (game ids unchanged) and is ONE game in the Arcade (id `broforce`), with a world select title screen (Jungle, Factory, City, Desert). The old world ids stay for saves and the board, hidden from Arcade menus (`arcadeAs`). Online, player 1's phone picks.
- **BF2** `[part]` (owner, Nov 3 night) Logo and background are in. Owner still making the tile icon; one picture per world is optional: `assets/keyart/broforce-jungle.*`, `-factory`, `-city`, `-desert` (colour cards with an emblem until then).
- **BF3** `[todo]` (owner, Nov 3 night) New levels for each of the 4 worlds, worked on together with the owner after the pictures. New worlds can be added later: a new entry in `THEMES` in engines/broforce.js gets a card by itself.
- **PK1** `[verify]` (built Nov 4, unreleased: src/pkmn/pkmnSignatures.js, ~300 new moves, a pool for every show that had none, personal moves for ~200 characters; every character but a few hand-picks now has two themed moves, 704 of 726) (owner, Nov 3) Pokémon: moves that fit each character (their show/movie, personality), not generic ones.
- **PK2** `[idea]` (owner, Nov 3) Pokémon evolutions, and evolving unlocks new outfits for that character (ties to K8-K12).
- **PK3** `[verify]` (Nov 3 night: a random roll made her GHOST/ICE, so NORMAL and FIGHTING moves did nothing, with HUGE POWER and a never-miss Batarang; she is NORMAL/FIGHTING with SHED SKIN and her own WHIP CRACK now. Other characters can still roll HUGE POWER: 27 do, say if another one feels unfair) (owner, Nov 3) "For some reason Catwoman is unstoppable." Probably her Pokémon battle stats/moves; find
  where (wild/trainer battles, or elsewhere) and balance.
- **PK4** `[verify]` (Nov 3 night: each shake tips the ball side to side on its base) (owner, Nov 3) The Poké Ball rocks back and forth while waiting to see if the catch works, like Gen 1
  (shake count from `gen1Catch`).
- **PK5** `[verify]` (Nov 3 night: with a full team the game asks; the one replaced goes to the PC. With room on the team it joins as before) (owner, Nov 3) After catching a wild Pokémon you can put it straight into your team, replacing a member.
- **C13** `[verify]` (Nov 3 night: a boss or horde played alone pays only the human; the CPU gets no points or win) (owner, Nov 3) 1P vs CPU board: at the level boss the human fights alone (correct), but the CPU still
  got points (CPU 11, owner 10) though it wasn't in the fight and the owner beat the boss. Check boss settle in CPU runs.
- **K25** `[verify]` (Nov 3 night, bot on 6 bosses, phone size: hits taken per minute Easy 9.6, Medium 12.7, Hard 14.1, Extreme 16.8; boss HP drained per minute 150, 127, 109, 93 %. So tiers do get harder. Pickups used to get RARER on higher tiers; flipped, Extreme now drops about every 9 s against 16 s on Easy. Supers do not scale yet; not played by a human) (owner, Nov 3) Check the boss tiers really get harder in play (not just HP): higher tiers = a wild,
  fun bullet storm where the player still feels powerful (power-ups and supers scale up too); varied gameplay and
  power-ups. Measure with tests/bossdiff.mjs DIFF=0..3 and play screenshots.
- **C14** `[part]` (Nov 3: the New Game board list says "Main Board (Mashup)"; the id stays Mashup for old saves) (owner, Nov 3) Rename the "Mashup" board: call it the Main Board (or similar) so it's clear this is
  the real game and the warp worlds are sub-worlds.
- **M8** `[verify]` (Nov 3: New Game, Character Select, Collection and title screen done in the console look (src/menuScreens.js, src/collection.js); Nov 4, unreleased: every menu dialog (Settings with switches, online room, confirms, start and result cards with the game's own logo) and the pause / hand-off card in the console look, end of theme.css; board dialogs keep their level colours) (owner, Nov 3) Revamp ALL menus in the new arcade look once it's settled: New Game, character select,
  online/room menus, home.
- **M11** `[verify]` (owner, Nov 3) Arcade round 2: categories rebuilt (Action, Retro arcade, Head to head, Racing & sports, Board & cards, Puzzle, Party, Trivia & shows, Casino & dice, Pinball, Co-op, Bosses, Pokémon; `CATEGORIES`/`CAT_IDS` in arcadeConsole.js), View all grid of big blocks, small-phone sizing, no Start/Back card for games started from the Arcade (online challenges and board games keep it).
- **M12** `[verify]` (owner, Nov 3) Title tiles animate: Characters = both picks cycling moods, Collection = unlocked characters sliding through, Arcade = game pictures (tile icons once they exist), Online = two phones with the picks and a pulsing signal (owner unsure about Online: offer options, see HANDOFF).
- **M14** `[verify]` (Nov 3 night: built with Featured below; `profile.recent`, `profile.favorites`, star on the hero and version cards) (owner, Nov 3, SOON) Arcade categories **Favorites** and **Recent**: quickly see the games you just played, and star games to save them as favorites. Plan: a ★ on the hero (and version tiles) toggles `profile.favorites` (validated in profile.js); `profile.recent` = last ~20 game ids, newest first, written when a game starts from anywhere; two pills first in the row (Recent, Favorites; families show if any member matches). Part of M2.
- **I13** `[verify]` (built Nov 4, unreleased: Worker Durable Object `Scores` + src/scores.js + 🏆 chip/board on the game page; tests/scoreboard.mjs; the name is the Choose Characters name, so a friend who never changes it posts as Sean/Amber; goes live when the Worker is redeployed with the release) (owner, Nov 3, SOON) Real high-score tables with names: each game's page (Arcade hero / version page) shows the best scores from EVERY player's phone, with the person's name, not just this phone's. Needs: a small scores store in the Cloudflare Worker (e.g. a Durable Object or KV: game id → top N {name, score, character, date, version}), a submit when a solo/arcade run ends (`settleSolo` / soloBest), a read when a game page opens (cache offline, show "local only" when offline), a player name per install (ask once; reuse Character Select's name), basic anti-junk (score caps per game, one entry per name per game, rate limit). Pairs with N1 (friends online).
- **M13** `[todo]` (owner, Nov 3) Game art: a big picture + an icon for every game (186 slots). Art Kit with prompts: https://claude.ai/artifact/Hn2v7kdpz45unnUsT3XNL2 (docs/arcade-art/PROMPTS.md); import with `python3 tools/import-arcade-art.py <folder>`.
- **M10** `[verify]` (owner, Nov 3: "make sure menus are animated and smooth and feel sleek") Nov 3: entrance animations per screen (body[data-enter]), hero cross-fade, hue blend, staggered tiles, version page slide; reduced-motion respected. Keep this standard for M5/M8.
- **M9** `[verify]` (Nov 3: Clean Console navy/white/blue on every menu (`body[data-theme="home"]` in theme.css); Bangers + Nunito built in (assets/fonts)) (owner, Nov 3) New colour scheme for the menus: the owner loves the mockup's look EXCEPT the purple and
  orange. Something awesome and professional. Offer palette options as mockups first.
- **W1** (owner, Nov 3) Daily rhythm from now on: release in the MORNING · owner playtests in the DAY · in the EVENING the
  owner answers Claude's questions (Claude asks all of them first thing when the session starts) · Claude works ALL
  NIGHT · release the next morning · repeat.
- **Q00** `[verify]` (Nov 3: laptop version built: SOAK-TEST.cmd → tools/soak.ps1 → tools/soak.mjs; rolling report soak-reports/LATEST.md + history.jsonl + fails/; GitHub button not built) (owner, Nov 3 evening, BUILD FIRST TONIGHT) A soak test the OWNER can run without Claude (when usage
  credits are out): (1) a manual GitHub Actions workflow "Soak test" (workflow_dispatch only, input: hours, default 2) that
  builds --pwa, serves it, starts `wrangler dev`, loops the soak suite (long solo-board, online-board with drops, every
  minigame via games.mjs, boss fights per tier, levelflow/frank/endings/checkpoint) until time is up, and uploads a short
  report (pass/fail per test, failure logs, screenshots) as an artifact; mind the private-repo Actions minutes. (2) the same
  loop as a one-click `SOAK-TEST.cmd` for the Windows laptop writing the report to a folder. Share one script
  (`tools/soak.mjs`). The next session reads the latest report and fixes what it found.
  OWNER'S PICK (Nov 3): the LAPTOP version (2) first; the laptop can stay on as long as needed. GitHub button optional, later.
  The laptop is Windows (see HANDOFF "Working on the owner's Windows laptop": Node not on PATH, local Playwright in
  node_modules, wrangler via npx needs internet); the .cmd should run until closed and keep a rolling report the next
  session can read (commit-free: e.g. a `soak-reports/` folder the owner can share, or push via GitHub Desktop).
- **Q0** `[todo]` (owner, Nov 3) REMINDER: run prolonged soak testing tonight and whenever Claude isn't actively working on
  the game (see Q2/Q3), so it keeps improving while the owner is away. Remind the owner of this.

---

## Recommended order

| Phase | What | Why now |
|---|---|---|
| **NOW** | Background picker (M20), then the owner's pick from the new notes | Owner asked for it very soon |
| **A. Quick fixes + playtest** | Broken games, boss parry/revive, jittery heads; owner plays the `[verify]` items | Cheap, and broken stuff kills the fun fastest |
| **A+. Boss tiers + outfits** | Picked first (Nov 2): K1-K12 below | Bosses end every level, so they're seen the most |
| **B. Minigame triage** | Owner scores every game Keep / Polish / Rebuild / Cut; cut games leave the board pool | The biggest fun gain for the least work: the board stops dealing bad games |
| **C. Progression + New Game menu** | Unlock rules, new menu, checkpoints, no turn limit | Fixes the structure before more content is piled on |
| **D. Rebuild the keepers** | The worst games that are worth keeping, 1-2 per session | Highest-traffic bad games first |
| **E. Level IV + endings** | Frank's fake-out, hellish Level IV, fake and true endings | The payoff that makes it feel "finished" |
| **F. Board strategy** | Warps on 2 paths, item feedback, stars | Makes the board itself exciting |
| **G. Polish the good games** | Casino tables, kart, Hole.it, penalties, Yahtzee... | Good-to-great, once the bad ones are gone |
| **G+. Menus revamp** | Console-style game select + collection (M1-M7) | Best after the triage (B) decides which games stay and after outfits (K8) exist |
| **H. New content** | Game shows, ITYSL, Lucy, army-gate game, Sci-Fi + Horror warp worlds | Built on reusable engines |
| **I. Online + Pokémon online** | Rooms, invites, chat, PvP Pokémon, co-op Elite Four | Needs real two-phone testing first |
| **Ongoing** | Testing (soak tests, regression tests per fix) | Alongside everything |

The owner's real two-phone online test can happen any time; earlier is better (a lot of online code has only run
in headless browsers).

---

## Phase A — quick fixes and playtest

- **A1** `[verify]` (fixed Nov 2 night: the 1P round runner's speed-up clashed with the chase's own `w.speed`; Breakout 1P had the same bug) Terminator T-800 chase broken in 1P: plays absurdly fast, then says "Terminated" at once (ids to check: `t800-scan-long`, `terminator-scan`).
- **A2** `[verify]` (fixed Nov 2 night: late taps after the card is won say TOO SLOW! with no penalty; before the flip WAIT FOR THE FLIP!) Candy Land Color Card Dash says "Too Early" constantly; fix the rule and explain it on screen (`candyLand.js`).
- **A3** `[verify]` (fixed in K1) Boss fights: parry doesn't work reliably (`bossFight.js`).
- **A4** `[verify]` (fixed in K1) Boss fights: tapping a downed partner doesn't revive them.
- **A5** `[verify]` (Nov 2 night: no rotation, own layer, no overshoot; can't judge desktop feel headless) Character select: heads bounce fast and jittery in desktop browsers (phones look smoother).
- **A6** `[verify]` (Nov 2 night: fits = radius ≤ hole's, was 96%; a too-big prop sunk almost all the way in drops; Level 34's big melons hung at Size 5) Hole.it: watermelons (and others) don't fall into holes that are big enough.
- **A7** `[verify]` (Nov 2 night) Hole.it: remove finished objectives from the HUD.
- **A8** `[verify]` All bosses are too easy (King Kandy most of all): solved by the boss tiers, see "Boss tiers and outfits".
- **A9** `[verify]` Owner playtest of things that may already be done:
  - Pinball online = real multiplayer pinball (balls alternate between phones, both scores shown): built in v0.73.0.
  - Missing visitors at landmarks: fallback visitor added Oct 24 (393 landmarks had none).
  - Online P1/P2 ownership: fixed in v0.69.2 (both phones used to think they were P1).
  - New Game character select cycles facial expressions: built in v0.49 (`installSetupFaceCycle`); check it is on every select screen.

## Phase B — minigame triage (section 2 of the notes)

- **B1** `[verify]` (Nov 2 night: https://claude.ai/artifact/4XLQDBkBkUJcQGvK2ST6w2 — tap Keep/Polish/Rebuild/Cut per game + notes; 349 rows incl. 156 event variants and 37 bosses; roadmap verdicts pre-filled; Claude reads the marks from the page's database) Claude makes a triage sheet: every registered game (incl. event-only and alternate versions) with
  its modes today (1P / 2P one phone / online versus / online co-op) and a blank Keep / Polish / Rebuild / Cut column.
- **B2** `[todo]` Owner plays through and fills it in (a few minutes each; fun is the owner's call, passing tests is not proof).
- **B3** `[part]` (Nov 2 night: mechanism ready, add ids to `src/data/cutGames.js` from the sheet) Cut games: hidden from the board pool and arcade (ids kept so old saves still load).
- **B4** `[todo]` Rebuild/Polish lists feed Phase D and G, ordered by how often the board deals them.
- **B5** `[todo]` Decide per game which modes it should have, and how online players compete (shared world, ghost, scoreboard).
- Already judged by the owner: KEEP as is = Hangman (all modes, "very fun"); KEEP + polish = Pro Mancala (G11).
- **B7** `[todo]` Hangman: western music. Claude prompts the owner to supply western tracks (drop-in songs like
  the pinball/THPS ones), then wires them in.

## Owner-supplied music/art to ask for (Claude: remind the owner when the slot is ready)
- Boss fight music (K22).
- Hangman western music (B7).
- Castlevania music, all versions (NES Vampire Killer / Candle Hunt, Symphony of the Night already has drop-in slots).
- Super Mario Bros. music (World 1, Coin Rush, Castle Dash).
- Sonic music (Green Hill acts, boss, race).
- Boss tier outfit art (K12).
- Back button arrow image (M18).
- **B6** `[todo]` Re-check games rebuilt earlier (Oct audit, v0.58 remakes) instead of assuming they're good.

## Phase C — progression and New Game menu

Unlock rules (section 10)
- **C1** `[todo]` One device = one shared collection of unlocked characters (pass-and-play included).
- **C2** `[todo]` Online players use their own device's collection, not an empty local P2 roster. Today the host's profile decides what the guest can recruit (known limit).
- **C3** `[done]` (owner, Nov 3: Arcade wins DO recruit after all, there are too many characters otherwise; `ARCADE_RECRUITS=true`; some can stay locked behind conditions) Found Nov 2: 1-player Arcade wins can still recruit a random character (`settleSolo` in gameLauncher.js). Boss Select no longer gives characters (K6). Games launched from the game list award no progression unlocks (results card already says "Practice · No unlocks"; check Boss Select and every standalone path).
- **C4** `[todo]` Both players can earn unlocks in real board play.
- **C5** `[todo]` A new unlock goes to the roster for future games; it never swaps the player's current character mid-run.
- **C6** `[todo]` Audit every unlock trigger, owner and save path.

New Game menu (section 5)
- **C7** `[part]` (Nov 3: New Game rebuilt: players summary (Change characters ▸), mode cards with descriptions, START AT level cards, board + seed; no character picking there. Left: "Main game without warps" and standalone warp worlds as modes) Replace the confusing setup and the options that do nothing. Modes:
  Main Game With Warps (default) · Main Game Without Warps · any visited warp world as a short standalone game.
- **C8** `[verify]` (Nov 2 night: START AT on New Game, `checkpointStart` in app.js, `profile.levelReached`) Checkpoints: start at Level 1/2/3/4 once reached; a later start begins with an empty bag.
- **C9** `[verify]` (Nov 2 night: select removed, every run = race to the finish, co-op ends when both finish) Remove the number-of-turns option (`run.maxTurns`); games run to their natural end.
- **C10** `[todo]` Warp worlds stay single-route, no checkpoints.
- **C11** `[verify]` (Nov 3: characters are picked only on Character Select; New Game shows them) Character select before the rest of setup?
- **C12** `[todo]` Clean up the 1P / local 2P / online challenge setup flow.

## Phase D — rebuild the keepers (section 1, the "execution sucks" games)

Order to be set by the triage. Current candidates:
- **D1** `[verify]` (Dec 24: HOME ALONE BATTLE PLAN, waves up the stairs, fling the cans, tap the traps) Home Alone Stairs / Paint Can: good idea, rework into a genuinely fun game.
- **D2** `[verify]` (Dec 24: now CONEHEADS RING TOSS) Cone Chaos: major redesign or replace.
- **D3** `[verify]` (Dec 24: SHIP'S MAST + GOTCHA, two cars side by side) Death Proof: looks cool, play is bad; redesign.
- **D4** `[verify]` (Nov 4, owner's picks: innings 1/3/9 in the Arcade (board = 1), roster + Major League cast lineups with Harry Doyle calling it, Bat & Field = the real game and the Batting Cage = a Home Run Derby in the same look. Built: engines/griffeyBall.js + baseballRules.js + griffeyArt.js; 9 Major League (1989) characters added; vs CPU and online) Major League Baseball: doesn't work properly. Rebuild in the style of Ken Griffey Jr. Presents MLB (SNES); review batting and fielding games.
- **D5** `[verify]` (Nov 2 night: floating stick per half + tap/2nd finger/BOMB button, smooth walking with corner sliding, Bomberman bodies; arena look unchanged) Bomberman: controls too hard; SNES Super Bomberman style with character heads.
- **D6** `[verify]` (Nov 2 night: classic ghost AI + waves + frightened, 75% ghost speed, arcade maze/ghosts/sounds; heads stay as the chompers) Pac-Maze Duel: much closer to classic Pac-Man (maze feel, ghost behavior, power pellets, speeds, sounds).
- **D7** `[verify]` (Dec 24: seven towers, duel / four archers / quest of 15 waves) TowerFall Arrow Arena: confusing, not fun; proper competitive archery game.
- **D8** `[verify]` (v0.99.45: Fight Night = Punch-Out style career, 2P, online) Rocky boxing: two-player Punch-Out!! style.
- **D9** `[verify]` (v0.99.26-31: 3D Temple Run with Indy + Lara, zones, chasers) (soon; Nov 18) Raiders Boulder Run: huge revamp, a lot more like the real Temple Run. Guy body = Indiana Jones, girl body = Lara Croft (Tomb Raider).
- **D10** `[verify]` (Dec 24: three on the court, one behind the line, seven teams, like Super Dodge Ball) South Park Dodgeball: decent; move toward Super Dodge Ball (NES).
- **D11** `[verify]` (Nov 4: reworked rather than removed: real Punto Banco with the squeeze, see G1) Baccarat: rework a lot or remove.

## Phase E — Frank's Level IV and the endings (sections 5 + 6)

Frank's fake-out
- **E1** `[part]` Frank keeps his current frequency (Chance card, 20% once both cleared Body; `events.js`). Flag: maybe revisit.
- **E2** `[verify]` (Nov 2 night: `src/frankFx.js` + `frankFakeout` in app.js; test tests/frank.mjs) Sequence: Frank "starts" Shits and Ladders (laxatives, climb ladders, last to shit wins) → players offered laxatives →
  world melts and fades → "I don't think that was a laxative..." → Frank's face fades in → "LEVEL IV: HORROR".
- **E3** `[verify]` (Nov 2 night) Players jump from mid-Level 3 straight to Level 4, skipping the Level 3 boss and the fake ending.
- **E4** `[verify]` (Nov 2 night: `playFrankReveal({short:true})`) Starting at a Level 4 checkpoint shows a short version of the reveal.

Level IV
- **E5** `[verify]` (Nov 2 night: `horrorDecor` in gridRender.js; more could come: animated fire, a Saw-style trap room) Keep the layout; make it far darker: fire, blood, chains, filthy dungeons, rusty metal, industrial / Saw-style.
- **E6** `[part]` (9 horror landmarks already in Level IV; some horror ones sit in II/III, see handoff Q13) Random horror landmarks like the other levels: Evil Dead cabin, Camp Crystal Lake, Haddonfield, Elm Street, Jigsaw's warehouse...
- **E7** `[todo]` Review its minigame pool; mostly horror games and horror reskins, add new ones where needed.
- **E8** `[part]` (Myers, Jason, Freddy, Leatherface, Chucky, Pinhead, Jigsaw, Ghostface already unlock in Horror) Michael Myers, Jason, Freddy etc. discoverable and unlockable here.
- **E9** `[verify]` A separate unlockable Horror warp world reached from Level IV.

Endings
- **E10** `[verify]` (Nov 2 night: src/endings.js 'fake') Level 3: deliberately strange, a bit unsatisfying fake ending.
- **E11** `[verify]` (Nov 2 night: 'true') Level 4: elaborate, satisfying true ending.
- **E12** `[verify]` (Nov 2 night: `LORE` templates in endings.js; owner may want to write more) Both suddenly invent ridiculous backstory and lore about the actual chosen characters.
- **E13** `[verify]` Both skippable, with an "are you sure?" so nobody skips by accident.

## Phase F — board strategy (sections 4 + 11)

- **F1** `[verify]` (since v0.88.6: pipes on 2 of 3 roads) Warp entrances on two of the three paths (today: one pipe per realm). Keep warp travel as is (both go, catch-up, return to where they were).
- **F2** `[idea]` A special bonus or risk on the path with no warp.
- **F3** `[todo]` More meaningful path choices; items and spaces matter more to strategy.
- **F4** `[idea]` Rare Mario Party-style stars / special rewards.
- **F5** `[verify]` (built Nov 4, unreleased: src/itemFx.js full-screen cut-in replaces the old small card + result box; tests/item-fx.mjs) Item use is unmistakable: big animations, big numbers, clear outcome text.
- **F6** `[part]` (Nov 4: 633 items audited by kind (`node tests/item-audit.mjs [kind]`); 4 new board kinds in src/boardMarks.js: roadblock (opponent stops on it), toll booth (opponent pays on the way through, 3 times), coin rain (stacks anyone grabs), magnet (jump to the opponent ahead); 17 plain points/shield/boost items moved to them (`ITEM_REWORK` in data/balance.js, ids and art kept); tests/board-marks.mjs. Left: the 30 plain points / 39 shield / 26 boost items are still the bulk, 12 "preview" items are weak; more board kinds could take them (owner's call which)) Review every item: is it useful? Add interesting ones that interact with the board.
- **F7** `[todo]` Finish missing item artwork.
- **F8** `[todo]` Pacing, variety, excitement, replay value of the board overall.
- **F9** `[idea]` Later: a more winding, less predictable main board.
- **F10** `[verify]` (Nov 4: every casino table: finish with $1,500+ ("break the bank") and its dealer joins you; dealer-only characters Elvis Presley and Mr. Chow (unlockBy 'dealer'); Vesper and Quark also come this way) Casino dealers unlockable ("the dealer was impressed and joined your party").

## Phase G — polish the good games (section 1)

- **G13** `[in progress]` (round 2 so far: casinoFront.js intro/phase banner/first-time tour/rules sheet/summary on all four tables; ROULETTE rebuilt from scratch (engines/rouletteGame.js); next: owner feedback, then more polish per table) (owner, Nov 5: "consider this not done at all") CASINO, round 2: make all four tables great and professional,
  like the best modern Android casino apps. Owner's problems with round 1: the games just begin; it isn't clear what game it is,
  what the player is supposed to do ("am I supposed to click on the chips or what"), who the people are, or what is happening;
  no guidance, no clear structure. ROULETTE is terrible: "a real thought-out game", not the old roulette on the new table.
  Needed: a title/intro card per game (name, the table, the dealer and the regulars introduced, the goal), a first-time guided
  tutorial with pointing hints, a clear phase banner (PLACE YOUR BETS, DEALING, YOUR TURN, RESULT) with whose turn it is, a
  bottom control bar (chip picker, CLEAR / UNDO / REBET / DOUBLE, a big DEAL / SPIN), balance / bet / win always on show,
  seat labels (YOU, the other player, each regular by name), a ? rules sheet, clear win/lose results, a session summary.
  Roulette rebuilt from scratch as a full game: proper betting board, racetrack, history, hot/cold numbers, a real spin.
- **G14** `[verify]` (Dec 24: Davy Jones' table on the Flying Dutchman) (owner, Nov 5) **Liar's Dice joins the casino revamp.** Fun now, but it should look like the other tables
  (casinoFront: intro card with the people, phase banner saying whose turn it is and what to do, first-time tour, ? rules
  sheet, summary) and state the turns and rules much more clearly.
- **G1** `[verify]` (owner's picks Nov 4: drawn Vegas table, themed dealer + regulars + the F10 unlock. All four tables built on `engines/vegasTable.js` (+ `vegasGame.js` scaffold for the last three): BLACKJACK (owner approved the screenshots), BACCARAT (Casino Royale, squeeze the cards, bead road, 10 coups), FIVE-CARD DRAW ($10 ante, $20/$40 limit, draw, side pots, SHOW for pass and play, 8 hands), ROULETTE (spinning wheel and ball, the real layout, own chip colours, 10 spins); all vs CPU and online) Casino games: real Vegas tables, cards dealt, dealer animations, players around the table, atmosphere.
- **G2** `[verify]` (rebuilt as Penalty Shootout, v0.99.45) Penalty Kicks: fun already; better graphics, animations, sound, presentation. Owner, Nov 5: "kind of fun,
  but overall really bad. I see a fun game here. Make it happen." Treat as a real rebuild of the presentation and feel.
- **G3** `[verify]` Mario Kart: backs of heads with helmets, frequent look-backs, wider courses, more interesting play, more stages and many more tracks.
- **G4** `[part]` Hole.it (owner, Nov 2: good start; the first levels are close, later levels fall apart). Next: study
  many more real levels, early and late, model the gameplay exactly everywhere we can, then make lots of unique
  levels from what we learn. Earlier notes: camera much further out (show more playfield on big screens, don't scale objects up); mechanics closer to the reference (video: https://youtu.be/91ly46-nhwc). Lots already measured from earlier owner videos.
- **G5** `[todo]` Block Breaker (Bricks Breaker Quest): play and feel closer to the reference. Owner (Nov 2): loves it; the
  parts studied so far are right. Next: study as many real levels as possible, early and late, beginning to end, to
  work out how the real levels are built, then generate lots and lots of our own levels from those rules.
- **G6** `[verify]` (Dec 24: real tumbling dice, the cup, the paper score sheet, extra Yahtzees +100 and jokers) Yahtzee: more authentic play and presentation.
- **G7** `[todo]` Horde (Living Dead): better feel, progression, weapons, combat.
- **G8** `[todo]` DOOM: backs of heads; death animations (head shrinks and sits oddly over the corpse); more varied enemy characters and positions.

- **G11** `[todo]` Tony Hawk's Pro Mancala (owner loves it; polish only): skaters' feet look weird during trick
  cutaways; fisheye only some of the time, other times other 90s skate-video angles (more camera angles, shots and
  filters, more variety, cooler and more real); background setting picked at random each game like THPS levels (city
  street, skatepark, vert ramp, bowl...), with ramps and props, keeping the skaters who roll by.
- **G9** `[bug]` Pinball physics feel (all tables): near the flippers and elsewhere the ball drags slowly along
  surfaces and takes too long to come down; doesn't feel real (rolling friction / damping / slope, `pinball/`).
- **G10** `[verify]` (Nov 2 night: Nest guides raised to the pivot tops, cap over the orbit/ramp slot; sim stops 200 → 1) King Gizzard pinball: ball can get stuck in the upper area left of the small top-left flipper.

## Menus revamp (owner, Nov 2: "sleek, modern, professional, not amateur")

Design reference: the PS5 home screen (feel, motion, layout ideas), but its own ShambConkins look, not a copy.
- **M1** `[verify]` (Nov 3: `src/arcadeConsole.js`, owner's look-book pick: Console Home + Clean Console + Neon outline + Comic; hero, pills, tile row, focus tone, arrow keys) Arcade / game select as a console-style home: a big hero area with key art for the focused game,
  a horizontal row of game tiles that scrolls with smooth animation, sound on focus, background that changes per game.
- **M2** `[todo]` Rows/sections: Featured ("old favorites"), Recently played, Recently added, Recently updated,
  Favorites (star a game), by genre; sorting and filters; search stays.
- **M3** `[verify]` (Nov 3: `FAMILIES` in src/arcadeConsole.js, 30 families incl. Boss Select (all bosses, locked ones dark); a family tile opens a version page of TILES (owner's Fold note)) Game families: versions live under one main game, each with its own title screen/page where you pick
  the version. E.g. "Replay Bosses" → a menu of unlocked bosses with a screenshot/portrait each (ties in with the
  tier ladder K5); Pokémon games together; Mario Kart modes (GP, Time Trial, Battle...); likely also Space Invaders,
  Hangman, Broforce, Castlevania, Sonic, SMB, pinball tables, trivia...
- **M4** `[part]` (Nov 3: tiles show a character cut-out per game (41 of 91 on the main list), others their icon. OWNER: these character pictures are PLACEHOLDERS; he wants an individual image AND an icon for every game soon. Slots ready: `assets/keyart/<slot>.webp` (big picture behind the selected game) + `assets/tiles/<slot>.webp` (tile icon); `node tools/arcade-art-slots.mjs` lists all 186 slots in assets/tiles/SLOTS.md (pinball tables already use their backglass). Ask the owner for art, or offer to make an image-prompt kit like docs/pinball-art) Real tile art per game (icon/key art), not plain cards; locked games look locked.
- **M5** `[verify]` (Nov 3: src/collection.js: big blocks, character page with moods, other versions (name prefix "X · Y"), boss medals + stand-in tier outfits, perk/phrase, Play as Sean/Amber; real outfit art comes with K8-K12) Character collection revamp in the same style: tap a character → a detail page with their
  portrait/moods and their unlocked outfits (K8-K12) and how to get the rest.
- **M6** `[idea]` Carry the same look to the other menus (home, New Game, settings) once M1 is liked.
- **M7** `[verify]` (Nov 3: Look Book https://claude.ai/artifact/BTqLZbwnPtUwPKz2tGNTNa = 3 layouts x 6 palettes x 5 picture styles x 5 letterings on Home/Arcade/Game page/Character, owner votes + notes saved in its db: collections `looks` (doc id `<layout|pal|art|type>--<option>`, {vote,note}) and `combos`; read with ArtifactData list. Older 3-direction mockup: https://claude.ai/artifact/4h7fazkSTgh1oQxDQdpctE) Before building: Claude mocks up 2-3 design directions (screenshots) for the owner to pick from.
- **M17** `[verify]` (Nov 3: `reelEdge` in ui.js marks pictures with solid corners `.ts-boxed` → radial fade) (owner, Nov 3) Title screen Arcade tile: when it shows a game's picture (square/rectangular art), show it in a
  soft faded-out circle instead of a hard edge. Transparent cut-outs stay as they are (they look great).
- **M18** `[todo]` (owner, Nov 3) The Back button on menus is weak: make it a cool arrow (owner will generate the image: slot
  `assets/ui/back.*` to be added). Maybe rethink a few other buttons too (offer options when we get there).
  Owner, Nov 5: generate a back-button sprite (art kit slot for GPT) and maybe reposition it. "Come back to this."
- **M26** `[todo]` (owner, Nov 12, later) Each Arcade group gets its OWN themed menu screen (same tiles/hero/swipe, its own
  look): Arcade Classics = Atari game boxes and an Atari-style font; Paddy's Pub = a shitty bar-top machine with a
  flickering neon sign; and so on for every group. First the group icons (docs/art-for-gpt/GROUP-ICONS.md).

## Phase H — new content (sections 3 + 7)

Reuse engines with new skins wherever possible.
- **H33** (owner, Nov 13) SEAN OF THE DEAD: tower defense on Shaun of the Dead, Kingdom Rush style. Make it obvious it's the
  Winchester. Fixed towers from the film (not character towers: picking from hundreds every build is a chore), the two
  players' characters as heroes, zombies wear random roster faces, the last boss is a locked character (kill = cured, recruited).
  v1 released v0.96.7; 2.0 (Nov 13): 6 tower lines with A/B super paths, hero levels/SMASH/weapons, pub upgrades, bus +
  strike powers, 8 zombie types, 15 waves. Next: owner playtest, music, more maps, online versus (send zombies), board version.
- **M19** `[verify]` (v0.80.7: the title tiles' 1.2 s fade was switched off by an older CSS rule, one-frame cuts, fixed; slow pictures in the installed app = the service worker's ignoreSearch lookup, fixed. Nov 3: measured with frame captures: changing screens showed a near-black frame (new screen invisible while pictures decoded) and taps that re-render a screen blanked every picture for 2+ frames. Fixed: ui.js renderInto reuses decoded <img>s, a frozen ghost of the old screen covers the change until the new pictures are ready (≤.4 s), entrance moves keep their motion without the fade (--enter-op)) (owner, Nov 3) The title screen and menus still flicker sometimes: find every cause (re-renders that replace the
  whole view, reels/pictures swapping, entrance animations replaying, fonts/images popping in) and make every screen smooth and polished.
- **M20** `[verify]` (Nov 4: all 34 locked on every screen and in the game (v0.80.5); every new background goes through it from now on; how-to tools/bg-picker/README.md. Nov 3: picker live at https://claude.ai/artifact/N1zQ42EPkUqJf8AzpmdmPT, db collection `bg`, doc id = key-art slot {screens:{<screen>:{z,fx,fy}},verdict,note}; game reads `src/data/keyPlacements.js` KEY_PLACE (fill it from the db), nearest of KEY_SCREENS by shape then size, `lockedPlace` in arcadeConsole.js) (owner, Nov 3, VERY SOON) **Background picker**: an interactive page (like the Look Book
  artifact) that shows every Arcade background as it really looks on the common screens: closed Fold, phone portrait and
  landscape, open Fold portrait and landscape, tablet, desktop. Each shows the real overlay (top bar, pills, strip, text, tiles)
  so you see what gets covered. Per picture and per screen you can DRAG to move it and PINCH or slide to zoom, then LOCK IN.
  You also give each picture a verdict (perfect / small tweak / needs an edit / remake) and a note. Choices are saved on the
  page; Claude reads them and writes them into the game as a placement table per picture and screen (zoom + position).
  The game uses the locked setting of the nearest screen (by shape and size) and falls back to automatic placement for
  anything not locked yet. Remakes and edits become the art to-do list.
- **H1** `[idea]` Game-show set on one engine: Price Is Right Plinko, Jeopardy!, Wheel of Fortune, Who Wants to Be a Millionaire?, Deal or No Deal.
  Owner, Nov 3: **Wheel of Fortune** and **Deal or No Deal** as exact look-alikes (set, music feel, board, host moments), a **Jeopardy!** look-alike trivia game (board of categories × values, Daily Doubles, Final Jeopardy wager) on our trivia bank; triage notes also want Hardcore Trivia → **Who Wants to Be a Millionaire** and Price Bid-Off → a full Price Is Right suite (Plinko, Cliff Hangers yodel guy, Big Wheel).
- **H22** `[idea]` (owner, Nov 3) **Words with Friends** clone (two players, 15x15 tile board, racks, word list built in for offline play) **with a twist**. Ideas to offer: words that name a character or show in the game score double and pop that character's head; special tiles that play a mini-minigame; a "Chardee" square that forces a dare; online play like the other board games.
- **H2** `[verify]` (Dec 25, v0.101.0: lucy-chocolates) I Love Lucy chocolate factory: black-and-white conveyor-belt game.
- **H3** `[idea]` Little Buff Boys (ITYSL): players judge show-accurate contestants; Troll Boy can't win; winning unlocks Troll Boy.
- **H4** `[idea]` Chunky (ITYSL): he puts your own hat on you / throws your laptop; nobody knows what he does.
- **H5** `[verify]` (Dec 25, v0.101.0: gate-army) Army-gate lane game (the mobile-ad kind: lanes of enemies, gates multiply your army). Skins: Starship Troopers, zombies, horror...
- **H6** `[verify]` (Nov 4 v0.83.0: rebuilt from scratch: 4 stages (town/train/canyon/mission), set pieces, 4 bosses, stick+FIRE/JUMP controls, owner sprites in, pixel-art buffer; Nov 4 rework, owner: "make it so good": drop-in sprite sheets for the OWNER'S OWN original art (assets/sundown/, src/data/sundownSprites.js, spec docs/sundown-sprites/README.md + templates via tools/sundown-templates.mjs; not ripped/traced Sunset Riders art, owner told); flick-to-slide, hit-stop, 3 showdowns per stage that hold the screen (GO!), bandits behind crates, horseback riders, crates stop bullets, boss intro strip + lines + rage at half health, CONTINUE? 10 s, stage tally, own title card. v0.81.0 had: SUNDOWN SHOWDOWN, id `sundown-showdown`, src/engines/sundown.js + packs/westernPack.js; 2P at once on one screen, 3 procedural stages (Main Street / Canyon Pass / Mission at Night), WANTED boss = a locked character (beat him to recruit), the owner's Sunset Riders songs/voices; 1P stage after stage; in the random pool; tests/sundown.mjs. Not online yet; balance and feel bot-tested only) Western arcade shooter (Sunset Riders style).
- **H7** `[verify]` (Dec 25, v0.101.0: thunder-rally) Overhead off-road racer (Super Off Road style).
- **H8** `[idea]` Horde variants: aliens, stormtroopers...
- **H9** `[idea]` More movie games, and more games for each existing warp world.
- **H15** `[verify]` (Dec 24: HARDLINE HACK revamped) Matrix hacker pipe game (rotate tiles to connect the flow): hardcore-hacker look, green code rain,
  frequent cutaways to Morpheus / Neo hacking (drawn and animated in the movie's style: real film clips can't be
  shipped in the game). Take turns, online you watch each other's turns; some sections need both players to connect
  them together; maybe a full online co-op mode.
- **H16** `[verify]` (Dec 24: CHRISTMAS VACATION LIGHTS OUT) Lights Out clone with an over-the-top theme like the recent games (Pro Mancala, Hangman).
- **H17** `[idea]` Tower defense: the best ideas of the great TD games, very fun; designed from day one for 1P,
  2P co-op, 2P versus, local and online.
- **H18** `[idea]` Super Mario Bros.: more worlds (2, 3, 4...) toward a full game, then maybe a Mario 3 / World-style
  game. Note: new worlds get our own level designs in the NES style (same physics, enemies, look), not copies of
  Nintendo's maps.
- **H20** `[verify]` (Dec 25, v0.101.0: louder-than-hell) Star Fox 64-style rail shooter with a badass theme (later).
  Dec 27 (owner: "I want to put images in that game. Everything!!"): every thing on screen has a picture slot (149), kit + tally on Drive, waiting for GPT's pictures.
- **H21** `[verify]` (Dec 25, v0.101.0: mega-shamb + The Machine Works) Mega Man warp world + a Mega Man-style game: stage select, robot-master stages, weapons, music and
  sound effects in that style (original tunes and our own stages: no copied melodies or maps).
- **H19** `[idea]` Sonic: more levels and zones, look and feel much closer to the Mega Drive games (the way SMB got
  NES physics and art), with our own level layouts in that style.
- **H10** `[todo]` Warp worlds: visiting one unlocks it in New Game; beating its boss unlocks the boss in Boss Select + the character.
- **H11** `[todo]` Review every existing warp world (play, variety, theme, quality); keep special mechanics (Pokémon, Chutes jumps).
- **H12** `[verify]` Sci-Fi warp world: random Star Wars / Star Trek / Alien / Starship Troopers / MIB places; random boss (Vader, Xenomorph Queen, giant Klendathu bug, Edgar). Edgar unlock TBD.
- **H13** `[todo]` Better Edgar portrait (the real MIB character).
- **H14** `[idea]` More themed warp worlds later.
- **H23** `[verify]` (Dec 24: GOLDFINGER'S RUMMY, one hand or first to 25/50) (owner, Nov 3) **Rummy** (card game: melds, sets/runs, discard pile; pass and play, vs CPU, online like the other card games).
- **H24** `[verify]` (Dec 24: THE GANG PLAYS EGYPTIAN RAT SCREW) (owner, Nov 3) **Egyptian Rat Screw** (slap game: real-time slaps on doubles/sandwiches/etc., penalty burns, face-card
  challenges). Natural fit for two people on one phone: each player slaps their own half of the screen; online = clock-stamped
  slaps like Quick Draw (earliest slap wins). Over-the-top theme to pick (like Pro Mancala / Hangman).
- **H25** `[verify]` (Dec 24: SHAMBTAL KOMBAT, six styles, ladder of eight) (owner, Nov 3, BIG, owner very excited) **Fighting game**: arcade fighter in the Street Fighter feel plus a brutal,
  over-the-top Mortal Kombat-style edge (gore, finishers, announcer). Our heads on full fighter bodies. BODY TYPES: a handful of
  fighter archetypes (e.g. ninja, brawler, grappler, speedster, heavy, magic user), each with its own moves and animations; every
  character is mapped to one type, so the whole roster can fight. Mobile first: move by dragging on the left side, 4 big buttons
  on the right (Punch, Kick, Block, Special); direction + button = special moves, a meter for supers, a finisher at the end.
  Must be actually fun: real combos, hit stop, juggles, chip damage, throws, a CPU that blocks and punishes, a ladder/arcade
  mode with a boss, 2P on one phone (each player owns half the screen), online later. Owner wanted real sprite bodies from the
  real games: we use our own bodies drawn in that style (see P11), owner-made art can drop in. Questions for the owner when we
  start: pixel art vs painted look, how gory, the archetype list, one-phone 2P layout, best-of-3 rounds, names.

- **H26** `[verify]` (Dec 24: DON'T LOOK BACK, six courses) (owner, Nov 5, very excited) **Run-toward-the-screen platformer** in the Crash Bandicoot feel: run into
  the camera down a jungle path, spin attack, crates, boulder chase. Our character heads with their expressions.
- **H27** `[verify]` (Dec 25, v0.101.0: shamb-of-persia) (owner, Nov 5, very excited) **Prince of Persia-style platformer**: the original PC game's feel (rotoscoped
  movement, ledge grabs, careful jumps, traps, sword fights, a clock). Our heads on the hero and the guards.
- **H28** `[part]` (owner, Nov 5) **Wordle-style word game** with a crazy, unexpected theme (Crazy Taxi?). Nov 12: owner picked
  **SQWORDLE**: looks like the real Wordle, the whole game themed on Squirtle; pictures generated after it's built.
- **H29** `[verify]` (Dec 25, v0.101.0: redrum-words) (owner, Nov 5) **Boggle-style word grid**.
- **H30** `[idea]` (owner, Nov 5) **Words With Friends-style crossword board**, also with a crazy theme. Nov 12 (owner, later):
  a Scrabble clone; online multiplayer works exactly like Words With Friends (each phone takes its turn whenever, games
  wait for the other player, several games at once, nudges). Needs async online turns (the rooms today are live only).
- **H31** `[verify]` (Dec 25, v0.101.0: movie-link) (owner, Nov 5) **Cine2Nerdle-style movie link game**: generate real puzzles, and they have to be good
  (link films by shared actors/directors; checked so every puzzle is solvable and fair).
- **H32** `[verify]` (Dec 25, v0.101.0: box-office-bomb) (owner, Nov 5) **Box-office guessing game** in the style of the box office game websites (guess a
  film's gross / rank films by box office).
  Note for H26-H32: we build our own levels, art, words and music in those games' style, not copies of the originals.
- **H33** `[verify]` (Dec 25, v0.101.0: sur-last-call) (owner, Nov 14) **Vanderpump Rules bartending game at SUR**: a bartending/serving game set in SUR (the
  cast as customers and coworkers, Lisa watching, drama interrupting service). Builds on the Tapper rebuild (TAP1).
- **H34** `[verify]` (owner, Nov 14) **Real Housewives balloon game**: pump to inflate a Housewife's boobs and lips; too much
  and they POP (push-your-luck like Balloon Fight / "pump it" games). Quotes from the shows when players win and lose.
- **H35** `[verify]` (owner, Nov 14) **Balance game in the Pee-wee bar dance**: balance on a bar top while dodging bottles,
  the character dressed like Pee-wee Herman in the "Tequila" bar scene (Pee-wee's Big Adventure); "Tequila" playing
  (owner supplies the song file).
- **H36** `[soon]` (owner, Nov 14: "I want to make pool very fun!!!") Pool overhaul: see R27 (power control, graphics,
  sounds, sprites, a full game). Owner wants this soon.
- **H26 note** (owner, Nov 14: "really want to get on that Crash Bandicoot game too!!!!"): H26 is high on the wish list.
- **TAP1** `[part]` (owner, Nov 14) **Tapper (Banana Stand) rebuild**: random characters as customers who sometimes talk,
  live online play (you at one end of the bar, your rival at the other), levels with their own backdrop/floor/bar top in
  the Arrested Development look (white, clean sans, Bluth colours); LATER: narrator clips + show music (owner adds files).

## Phase I — online and Pokémon online (sections 9 + 12)

- **I1** `[part]` Joining, leaving, drops, reconnects (much done in v0.69.0; real phones untried). Leaving a board game should feel natural.
- **I2** `[idea]` Invite links.
- **I3** `[idea]` Simple online status dot (no friends list).
- **I4** `[verify]` Chat between online players (Nov 5): quick lines (fresh hand each time: 2 for the moment, 3 nice, 4 nasty incl. 2 crude unless Settings → Clean chat), 16 emotes, your character's quote, typing; bubbles with the sender's face; in rooms, the online board game, online minigames, dialogs, and to friends via the lobby. Needs the Worker deploy (next release) for friend messages.
- **I5** `[todo]` Room creator sets up the board game and sends challenges; the other player sees, accepts or declines.
- **I6** `[part]` Every suitable game has online versus or co-op (all 95 head-to-head games native online; co-op shared worlds for the owner's picks).
- **I7** `[todo]` Better watch views, visible scores, turn-taking.
- **I8** `[todo]` Real test on two separate phones (owner).
- **I9** `[verify]` (Dec 25, v0.101.0: pokemon-link-battle) Pokémon: online battles vs the other human.
- **I10** `[verify]` Pokémon: online co-op vs trainers.
- **I11** `[verify]` Pokémon: co-op Elite Four challenge.
- **I12** `[todo]` Review the Pokémon warp world, incl. online.

## Boss tiers and outfits (section 8 + outfits from 13; CURRENT WORK, design agreed Nov 2 2026)

Build order: K1 → K2-K4 → K5-K7 → K8-K12 (outfits may get their own session).

Fixes
- **K1** `[verify]` Parry (A3) and revive (A4). Both use one tap test in `bossFight.js` (under 260 ms and under 18 px of
  movement), easy to miss while dragging to fly; parry also needs a pink bullet within 34 px, revive within 62 px of
  the bubble. Fix: forgiving tap test, bigger zones, a clear "TAP!" hint at the partner's bubble.

Difficulty tiers
- **K2** `[verify]` Four tiers: Easy (= today's difficulty), Medium, Hard, Extreme. Higher tiers add new attack patterns
  and an extra phase, not just faster bullets. Each boss keeps its own built-in strength (`boss.tier`, `K` table in
  `bossAttacks.js`) on top. Solo/online balance rules (`SOLO_K` etc.) still apply.
  Built: `BOSS_TIERS` in data/bosses.js; `requestGame({difficulty})`. Bot hits per full fight ≈ 5.5 / 7.3 / 9 / 13.6.
  Online board fights pass the tier (K3); arcade online challenges will once Boss Select has tiers (K5).
- **K3** `[verify]` (built Nov 2: `bossTierFor` in bossGate.js, tier on the boss intro card, online passes it to the
  other phone with the board game message; online untested here) Board tier = the level: Level 1 Easy, 2 Medium, 3 Hard, 4 Extreme (the true ending is a real
  challenge). A warp zone's boss uses the tier of the level it was entered from.
- **K4** `[todo]` No boss difficulty setting anywhere. The 1P CPU difficulty stays as it is (it's about the CPU player).
  Standalone warp worlds (New Game menu, C7) offer a difficulty, limited to the levels reached in the main game
  (reached the Level 3 checkpoint → warp worlds on Hard).

Boss Select ladder
- **K5** `[verify]` Per boss a 4-step ladder: Medium locked until Easy is beaten, Hard until Medium, Extreme until Hard
  (padlock + "Beat Medium to unlock"). A win counts wherever it happens (board or Boss Select); beating a tier also
  clears every tier under it (beating him on Hard in Level 3 clears Easy + Medium + Hard). Saved as the highest tier
  cleared per boss (add to `profile.js` defensively).
- **K6** `[verify]` The boss character itself still unlocks only on the board (first win), as now; that also puts it in
  Boss Select. Tier wins in Boss Select unlock that boss's tier outfits and nothing else (some bosses only ever meet
  you at one tier on the board).
- **K7** `[part]` (medals, gold frame and the "X CLEARED!" line done; the outfit art reveal comes with K8-K11) Polish: 4 medals on each boss card, gold frame on an Extreme clear, win screen "HARD CLEARED — New
  outfit: <name>" with an art reveal.

Outfits (for every character, not only bosses)
SCRAPPED Dec 25 (owner: "Scrap the outfits. This was not what I intended. Let's revisit that one later."). The v0.101.0 version (drawn hats,
costumes and glows over the face, a wardrobe strip, versions of a person folded into one tile, reveal card, art kit) was taken out completely;
its code is only in git (commit 720fccb0). Before building it again: ask the owner what he had in mind and show him ONE finished example
first. Boss medals on the character page stay.
- **K8** `[later]` (scrapped Dec 25: the v0.101.0 version came out again, see the note above) Group real versions under one character: James Bond (6: Connery, Lazenby, Moore, Dalton, Brosnan,
  Craig — `movieBonds.js`), the Batmans, Supermans, etc. Each outfit keeps its existing character id and still unlocks
  on its own, so old saves keep what they have (ids never renamed).
- **K9** `[later]` (scrapped Dec 25: the v0.101.0 version came out again, see the note above) Character select: pick the character, swipe through outfits; locked outfits = silhouette + how to get
  it. Collection shows "3/6 outfits". Roster stops being crowded with duplicates (replaces P5).
- **K10** `[later]` (scrapped Dec 25: the v0.101.0 version came out again, see the note above) Each boss gets 3 tier outfits (Medium / Hard / Extreme), each with a name (e.g. "Turbo Kandy") and a
  drop-in art slot for the owner. Until the art exists the game draws a styled stand-in from the normal portrait
  (recolor / glow / flames by tier).
- **K11** `[later]` (scrapped Dec 25: the v0.101.0 version came out again, see the note above) "NEW OUTFIT!" reveal card when one unlocks.
- **K12** `[later]` (scrapped Dec 25: the v0.101.0 version came out again, see the note above) List of every outfit art slot for the owner to fill.

Make boss fights super badass (owner, Nov 2: "let's make the boss fights so much fun!")
- **K15** `[part]` (Nov 2 night: ships redrawn with shading, stripes, nav lights, flames, power-up pods; done before: phase-break blasts, damage smoke/fire, hotter edge tint and aura per phase, final-phase embers; left: better player ships, more boss art) Graphics: distinct-looking phases, better boss art, better player ships; heads/expressions on the
  boss and the ships react properly (hurt, angry, laughing, dying).
- **K16** `[verify]` (Nov 2 night: engines/bossPowerups.js: SPREAD, TURBO, MISSILES, SHIELD, SMART BOMB, HEART capsules every ~13-19 s + one per phase break) Power-ups to pick up mid-fight (weapons, shields, bombs).
- **K17** `[verify]` (Nov 2: bombs + carpet run; more weapons welcome) Crazy weapons and bombs, for players and bosses.
- **K18** `[verify]` (Nov 2: ambush from the bottom or a side) Bosses come from unexpected places: up from the bottom, in from the side.
- **K19** `[verify]` (Nov 2: AMMO emoji per boss in data/bosses.js) Themed bullets: each boss throws things from its own movie/show/game.
- **K20** `[verify]` (built Nov 2: engines/bossBoom.js) Huge explosions on a kill, bigger per tier; Extreme kills get a crazy huge extreme explosion.
- **K21** `[verify]` (built Nov 2: bossComms.js + data/bossTalk.js) Star Fox-style talk between phases: boss and players trade lines in comm boxes, with funny jokes.
  Special lines when a player character and the boss are related (same show/movie, rivals, family).
- **K22** `[part]` (slots READY Nov 2 night, waiting for the owner's songs: `assets/music/boss-<id>.mp3`, `-p2/-p3/-final`, `boss-any(-n)`, `boss-final`, `boss-win`, `boss-lose`; see assets/music/README.md) Boss music: owner will supply tracks.
- **K24** `[verify]` (Nov 2 night: engines/bossCutscene.js; offline slow motion, online visuals only) Partner-down cutscene: when a co-op partner's plane goes down, a quick slow-mo zoom on the
  surviving player's character with their sad face as the other plane explodes, big "NOOOOOOO!!!!", then back to
  the fight (short, so the revive window still matters).
- **K23** `[todo]` Fit the K15-K22 work with the tiers (K2): higher tiers unlock the nastier attacks and bigger finales.

Other boss items
- **K13** `[part]` Better boss portraits and face placement. Done: faces are cut-out heads (no circle frame), bigger,
  with moods (smug intro, laughs on a hit, hurt under supers, angry later, sad on KO). Left: some photos with busy
  backdrops don't cut out cleanly (e.g. Nurse Ratched) → owner cut-out art would fix them.
- **K14** `[todo]` Audit 1P, local 2P and online co-op boss behavior; unlocks only for legit wins.

## Art and presentation (section 13; ongoing)

- **P1** `[part]` Missing portraits and moods (121 characters had no own art at v0.70.0) and location/visitor art.
- **P2** `[todo]` Audit broken, generic or wrong portraits.
- **P3** `[todo]` Back-of-head art (DOOM, Mario Kart).
- **P4** `[todo]` Expressions/reactions used more consistently.
- **P5** → now K8-K12 (outfits).
- **P8** `[verify]` (owner, Nov 3) Transparent logos everywhere a property is shown (Army of Darkness, Always Sunny, Black Sabbath…): audit `brandHTML`/`logoURL` (assets.js) and the references' logo sources; where the online logo is poor or has a box behind it, download a clean transparent one into the repo (drop-in folder like `assets/logos/<source-key>.webp|svg`, embedded by build.mjs, preferred over the online one), list the ones still missing for the owner.
- **P13** `[verify]` (owner, Nov 5: "South Park - kwiek prawdy?? The fuck?") Fix ALL property logos: South Park shows a
  foreign-language game logo (Polish "Kijek Prawdy" = Stick of Truth). Audit every property's logo (wrong language, wrong
  game, blurry, cut off, unreadable on the dark background) and make each one read cleanly and look as intended (ties to P8).
- **P6** `[todo]` Memorable unlock announcements: proper art and animation.
- **P7** `[todo]` General transitions, animations, sounds, menus.
- **P9** `[part]` (Nov 3: 365 of 725 characters have their real line in `src/data/characterQuotes.js`; the rest keep their old line until a real quote is checked: obscure/personal ones) (owner, Nov 3) Character quotes (`src/characterPhrases.js` PHRASES + `unlockPhrase` in the data packs) are mostly
  placeholders. Give every character their real, famous line: on the nose, what they actually say ("I'll be back.",
  "Groovy."). Doesn't need to be original or cute. Short catchphrases only.
- **P10** `[idea]` (owner, Nov 3) Character evolutions: different actors (ties to K8), old versions, transformations, and
  DE-evolutions (a character turned into a baby, a fetus, a cell...). Could be unlocks, outfits (K8-K12), Pokémon evolutions
  (PK2), board events or items. Ideas to offer the owner first.
- **P11** `[todo]` (owner, Nov 3) Real character sprites in games: replace the stick figures in lots of games with proper bodies
  wearing our heads. Mario and Sonic first ("want it to look real"), then Castlevania and others. We draw them in each game's
  own style (NES / Mega Drive pixel look) ourselves; the owner can edit them or draw their own into drop-in slots. Not ripped
  sprite sheets from the real games (same rule as "Make it like <classic game>" above).
- **P12** `[todo]` (owner, Nov 3) Sound effects and background music to match: Sonic, Mario, Castlevania and the rest. Sound-alike
  effects and music made in the real chips' style (NES pulse/triangle/noise, Mega Drive FM), our own tunes; the owner's
  drop-in music slots stay (see "Owner-supplied music/art").
- **P14** `[todo]` (owner, Nov 11, "roadmap but very soon") HEAD CIRCLES + FACING, one pass over every portrait: (a) find the
  main circle of each head (the face itself, not the hair/ears/fur around it): Loki's head sits low in the body slots
  because his ears and fur count as head; characters with big hair or ears are the same. Save centre + size per
  portrait/mood so every game that puts a face in a slot scales and places it by the real face. (b) Faces that look where they're going: scan the portraits (at least the main ones: Sean,
  Amber, the dogs, the most-used characters) and work out which way each face is looking (left / right / straight on), then
  flip the face in our games so it faces the direction of travel (Sonic, Mario, Broforce, kart, SotN...). Approach: a
  head-pose estimate per portrait (face landmarks: nose tip vs the eye/jaw midline gives the yaw) run once by a tool, saved
  as a small table (`src/data/faceLook.js`: id/mood -> 'l'|'r'|'c' + strength), then `s.sprite` flips a face that looks the
  wrong way; straight-on faces stay as they are. Check a contact sheet by eye before using it.

## Testing and stability (section 14; ongoing)

- **Q1** `[todo]` Full gameplay audit for games that barely do anything (overlaps B).
- **Q2** `[idea]` Overnight soak test: long board runs, repeated minigames, rewards, save/load, restarts.
- **Q3** `[idea]` Soak test online: two players, drops, rejoins, latency.
- **Q4** `[todo]` Every fixed bug gets a test.
- **Q5** `[todo]` Watch for freezes, dead input, memory leaks, crashes, duplicated rewards, corrupted state.
- **Q6** `[todo]` Desktop, Android phone and foldable screen checks.
- Rule: passing tests ≠ fun or working. The owner's play decides.

---

## Done log

_(finished and played by the owner; newest first)_
