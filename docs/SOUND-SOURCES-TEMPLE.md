# Legends of the Hidden Temple: the show's own sounds and songs

Owner, Dec 28 2026: found the page https://tpirepguide.com/qwizx/gssfx/usa/lotht.html (35 sounds, collected there by Daniel Plewa and David Frangioso)
and sent all of the show's music himself. The page's files are 11 kHz, 8 bit: they sound like an old TV, which suits the show; a better recording of any of them can
replace its file. Untouched copies: assets/originals/music/temple-tpirepguide/. `python3 -I tools/temple/sounds.py` cuts, levels and packs them into
assets/music/loht-sfx.mp3 + src/data/templeSounds.js; src/engines/temple/sound.js says when each plays (`R1`: the drawn sound plays while the file isn't there).

| On the page | In the game | When it plays |
|---|---|---|
| lotht-alive | lh-alive | the right king gets his head; the heart goes into the statue |
| lotht-ancworriers | lh-arms | the right tongue in the Three Gargoyles |
| lotht-buzzin1 | lh-buzz | a team stomps on the Steps of Knowledge |
| lotht-buzzin2 | lh-buzz | same, takes turns |
| lotht-clock1 | lh-clock | the clock is set: before every Temple Game and the Temple Run |
| lotht-clock2 | lh-clock | same, takes turns |
| lotht-clock3 | lh-clock | same, takes turns |
| lotht-column | lh-column | the lever in the Pit of Despair |
| lotht-door1 | lh-door | a door opens in the temple, seven takes |
| lotht-door2 | lh-door | a door opens in the temple |
| lotht-door3 | lh-door | a door opens in the temple |
| lotht-door4 | lh-door | a door opens in the temple |
| lotht-door5 | lh-door | a door opens in the temple |
| lotht-door6 | lh-door | a door opens in the temple |
| lotht-door7 | lh-door | a door opens in the temple |
| lotht-doorsopen | lh-open | the artifact is grabbed and all doors fly open |
| lotht-gong1 | lh-gong | the gong: across the moat, "you're up", the start |
| lotht-gong2 | lh-gong | same, takes turns |
| lotht-guard | lh-guard | a Temple Guard grabs you |
| lotht-laff | lh-laugh | the Jester's Court or the Secret Password is solved |
| lotht-liftslab | lh-slab | a rock rolls away in the Cave of Sighs |
| lotht-lowergate | lh-gate | Olmec lowers the temple gate |
| lotht-maducahead | lh-medusa | a snake goes back on Medusa |
| lotht-monkhead | lh-monkey | the Silver Monkey is finished |
| lotht-pots2 | lh-pots | pots break in the King's Storeroom |
| lotht-pots3 | lh-pots | same, takes turns |
| lotht-pullbind | lh-tomb | the coffin opens in the Crypt |
| lotht-releasesnakes | lh-snakes | same, takes turns |
| lotht-snakes | lh-snakes | a snake is picked up |
| lotht-squirt | lh-squirt | a catch is missed in a Temple Game |
| lotht-synthhits | lh-hits | a team reaches the bottom step |
| lotht-throwrocks | lh-rock | a throw hits in a Temple Game |
| lotht-timeup | lh-timeup | time runs out in a Temple Game or the Temple Run |
| lotht-timeup2 | lh-late | no answer in time on the steps |
| lotht-treeguard | lh-treeguard | a guard in the Dark Forest |

## Songs (the owner's files, Dec 28)

Originals: assets/originals/music/loht-all-songs.mp3 (everything in one file; times below), loht-theme-song.mp3 and loht-temple-run-song.m4a. Cut without re-encoding
(only the Temple Run song was turned from AAC into a 192 kbps MP3). Slots, start and loudness: `REAL` in src/engines/hiddenTemple.js.

| In the file | assets/music/loht-….mp3 | Plays |
|---|---|---|
| 0:00 Theme song | theme | the opening and around the breaks |
| 1:17 The moat | moat | crossing the moat |
| 5:32 the steps of knowledge | steps | the legend and the Steps of Knowledge |
| 10:57 12:02 13:06 14:07 15:11 Temple game music #1-#5 | game-1 … game-5 | one per Temple Game, from GO to the horn, never twice in a show |
| 16:13 Olmac guides you through the temple | run (the same recording as the owner's Temple Run song) | Olmec's tour, quietly, and the whole Temple Run |
| 19:22 Victory!! | win | out of the temple with the artifact, and the prizes |
| 19:46 Ending credits | credits | the credits |

Still free recordings (src/data/gameMusic.js): choosing the team (lohtJungle), meeting the teams and a lost goodbye (lohtLounge), losing (lohtSad).
