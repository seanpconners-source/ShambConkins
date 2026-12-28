# MEGA MYLO: the big rebuild (plan + notes)

Read this first when you go on with it ("OK continue" = do the next unticked batch, then stop and report in a few lines).
Owner, Dec 28: small batches (his usage is running low), good notes, commit + push after EVERY batch, release only when he says so.
Game id stays `mega-shamb`. Files: `src/engines/megaShamb.js` (screens, drawing, HUD), `src/engines/mega/` (sim rules, build level pieces,
foes, bosses, art drawn stand-ins), `src/data/megaStages.js` (stages as lists of pieces), `src/data/kits/mega.js` (picture slots),
`tests/mega-sim.mjs` (Node: every piece can be crossed, every boss beaten).

## What the owner asked for
1. Level 1 = a typical Mega Man style level. At its end Mylo's enemy warps him into all the other game worlds, one by one.
2. Enemy = a VACUUM CLEANER; his sidekick = a SMOKING BOWL. Mylo is very afraid of both in real life: play that for laughs.
3. Story + cutscenes between stages, scripted sequences inside levels.
4. More like Mega Man X: dash, wall slide, wall jump. Lots of quality of life. "Make it super great", "badass".
5. New pictures for everything from GPT (heroes, enemies, bosses, tiles, backgrounds).

## Story (names are our working names, the owner may change them)
- Villain: **LORD SUCKULON**, a monster upright vacuum cleaner (dust bag cape, hose arm, glowing headlights). Sidekick: **BOWLZO**, a walking
  glass smoking bowl, always in a cloud, slow, giggly, forgets the plan.
- Opening: Sean and Amber get sucked up into the dust bag. Mylo, scared stiff (tail under, hides behind the couch), gets the arm cannon from
  **PROFESSOR LOKI** (hologram in the armour capsules, the Dr. Light part). **KC** is the cool partner who turns up in red armour (player 2 / the Zero part).
- Stage 1 `bark` NEW BARK CITY: highway, wrecked cars, a mid-boss, first capsule (dash). Suckulon can't be beaten here: he sucks Mylo
  into the Arcade ("REVERSE!"). KC saves him from the worst of it.
- Then each world is one of our games that a killer machine has taken over. Order = the weapon ring, each prize beats the next one:
  ocp (ED-209 × The Office cubicles) → mall (Killbot × our game shows, wheel, Plinko, Chunky) → grid (Tron × Pac-Maze, Tetris) → cygnus (Maximilian ×
  Castlevania) → truckstop (Goblin Truck × Shamb Kart) → saloon (Gunslinger × Sundown Showdown) → ship (HAL × Entrapment lasers) → mill (T-800 × Louder
  Than Hell forge) → core (Skynet × every game wired into one giant arcade cabinet) → `bag` INSIDE THE BAG: Bowlzo, then Suckulon in two forms.
- Running thread: Mylo's fear goes down stage by stage; at the end he barks back. Sean and Amber fall out of the bag, covered in dog hair.
- "Glitch rooms": hidden rooms that use a REAL old background of the other game (the style clash is the joke).

## Batches
- [x] 1 MOVES: dash (button, low, long), dash jump, one air dash, wall slide, wall jump; trails, sounds, buttons, tests.
- [x] 2 KIT FOR GPT: full list with the new poses, Mylo/KC/Loki with their own dog heads, villain + sidekick, stage 1 + bag, mash-up looks,
      special foes, cutscene pictures; zip + tally on Drive so GPT can start painting while the code goes on.
- [ ] 3 STAGE 1 New Bark City: pieces, foes, mid-boss, capsule; losing fight against Suckulon + the warp.
- [ ] 4 STORY ENGINE: cutscene player (pictures or drawn stand-ins, typed bubbles, skip), opening, one scene before + after each world.
- [ ] 5 CAMPAIGN: worlds one by one, map with replay of beaten worlds, save per checkpoint, old saves keep working.
- [ ] 6 SCRIPTED SEQUENCES: chases (the vacuum eats the floor behind you), falling lifts, KC rescues, one per world.
- [ ] 7 X PARTS: Loki's capsules (boots, helmet, chest, cannon), heart tanks, energy tanks, glitch rooms, % found per world.
- [ ] 8 FINAL WORLD: Bowlzo, Suckulon 1 + 2, ending, credits.
- [ ] 9 EASE + POLISH: auto-charge switch, difficulty, button size, weapon wheel, checkpoints before bosses, stage times + ranks.
- [ ] 10 GPT PICTURES in, looks checked on phone / Fold / desktop, full tests, release (ask first).

## Notes per batch
**1 MOVES (Dec 28).** `sim.js` stepHero: PH.slide/slideT = dash, adT = air dash, wall/kick/kickT = walls. State: p.sl (dash, 12 units high), p.ads (air
dash, once until ground or wall), p.dj (keeps dash speed in the air), p.wall (side you slide on), p.wc (still may kick), p.kt (stick ignored after a kick).
Inputs: q.slideP = pressed, q.dash = held (let go = stop). `make(L,{parts:{air:1}})`: without `air` no air dash (for the boots capsule, batch 7).
Events airdash / kick / scrape. Poses dash dashs wall walls kick (drawn in art.js HP, in the kit's HERO list; `slide` is gone from the kit).
Above the map walls go on for ever, so nobody climbs over a stage. Buttons FIRE JUMP DASH ⟳ (kit pads now take `spots` and a gamepad number `gp`).
Keys: K jump, J fire, L dash, E weapon. Tests: `tests/mega-moves.mjs` + `tests/mega-sim.mjs` (both in test:core). Seen at 844x390, 390x780, 344x800.
Known: charging while jumping needs two right fingers on a phone → auto-charge switch in batch 9. The old weapon-by-weapon stage select is still there until batch 5.
**Before any release:** full `npm test` (session.js canvas `hd` + act/kit.js are shared by many games; the wide run was stopped on Dec 28).

**2 KIT FOR GPT (Dec 28).** `src/data/kits/mega.js` = 126 slots (`node tools/art-kit.mjs mega` → docs/art-for-gpt/MEGA-MYLO-ART.md + mega-mylo-templates/).
On Drive: `kit-mega-mylo.zip` in "New Kits — 2026-12-26", note `WANTED-CLAUDE-2026-12-28-MEGA-MYLO-WHOLE-GAME.md` in Art Tally (round 1 = hero-p1, suck,
bowlzo, bg-bark, tiles-bark, then Sean looks). GPT's folder: "Mega Mylo: Rise of the Machines — Art". Mylo + KC are painted WITH their heads
(`face.paint`: drawHero then draws the sheet alone). New slots the game doesn't use yet: hero poses fall win scared bark; loki, suck, suck2, bowlzo,
boss-pound, chaser, capsule, parts, cabs, props-<stage>, tiles/bg bark + bag, 15 new foes, talk-<who>, scene-<id>: batches 3-8 wire them, each with a
drawn stand-in. Scene pictures 1600x900: upright phones show the middle 60 %.
