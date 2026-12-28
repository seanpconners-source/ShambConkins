# Mega Mylo: the owner's songs

Owner, Dec 28 2026: "Here's my own cover of megaman music for megamylo", one file with 34 songs and a list of times. The untouched file:
assets/originals/music/megamylo/megamylo-all-songs.mp3. `python3 -I tools/mega/songs.py` cuts them (start, end and loop of every song in its ROWS) into
assets/music/mm-<name>.mp3 + src/data/megaSongs.js. Every song goes round without a gap (act/songTune.js `loop`); jingles play once.
Which plays where: `OWN`, `moment` and `SCENE` in src/engines/megaShamb.js.

| # | Song | File | In Mega Mylo |
|---|---|---|---|
| 2 | Title | title | title screen and menu |
| 3 | Password | password | the story scene with Bowlzo |
| 4 | Opening Stage | opening | New Bark City |
| 5 | Vile 1 | vile1 | Lord Suckulon turns up; the scene with the trap |
| 6 | Vile 2 | vile2 | the fight against him that can't be won |
| 7 | Zero | zero | Loki comes down with the lightning |
| 8 | Demo | demo | the story scenes |
| 9 | Stage Select | select | choosing a world |
| 10 | Stage Start | start | the machine's name comes up before a world |
| 11 | Launch Octopus | octopus | Discovery Deck (HAL) |
| 12 | Chill Penguin | penguin | The Dixie Boy (the Goblin Truck) |
| 13 | Flame Mammoth | mammoth | The Steel Mill (T-800) |
| 14 | Boomer Kuwanger | kuwanger | The Ghost Ship Cygnus (Maximilian) |
| 15 | Sting Chameleon | chameleon | Park Plaza Mall (the Killbot) |
| 16 | Spark Mandrill | mandrill | The Game Grid (the Master Program) |
| 17 | Storm Eagle | eagle | Detroit, Floor 100 (ED-209) |
| 18 | Armored Armadillo | armadillo | Delos Gulch (the Gunslinger) |
| 19 | Boss 1 | boss1 | a boss comes in |
| 20 | Boss 2 | boss2 | boss fights |
| 21 | Stage Clear | clear | a level is won |
| 22 | Get a Weapon | weapon | the new weapon |
| 23 | Stage Select 2 | select2 | choosing a world when only the core is left |
| 24 | Sigma Stage 1 | sigma1 | The Dust Works (you are Loki) |
| 25 | Sigma Stage 2 | sigma2 | Cyberdyne Core (Skynet) |
| 31 | Dr. Light | light | Loki's old capsule |

Kept for the last world (batch 8 of docs/MEGA-MYLO-PLAN.md; set `used` to 1 in the tool): 26 Sigma Stage 3, 27 Sigma Stage 4 (inside the bag), 28 Sigma 1
(Suckulon's first form), 29 Sigma Rebirth (he comes back), 30 Sigma 2 (second form), 32 Ending, 33 Cast Roll, 34 Staff Roll.
Song 1, the logo jingle (`logo`), plays under the SEANCON logo before the title (src/engines/mega/seancon.js: it fades in over the notes and shimmers on the last chime).
