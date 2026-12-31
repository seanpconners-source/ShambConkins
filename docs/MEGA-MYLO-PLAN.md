# MEGA MYLO: the big rebuild (plan + notes)

Released so far: batches 1-4 in v0.108.0 (Dec 28). Next = batch 5.

Read this first when you go on with it ("OK continue" = do the next unticked batch, then stop and report in a few lines).
Owner, Dec 28: small batches (his usage is running low), good notes, commit + push after EVERY batch, release only when he says so.
Game id stays `mega-shamb`. Files: `src/engines/megaShamb.js` (screens, drawing, HUD), `src/engines/mega/` (sim rules, build level pieces,
foes, bosses, art drawn stand-ins), `src/data/megaStages.js` (stages as lists of pieces), `src/data/megaStory.js` (what is said), `src/data/kits/mega.js` (picture slots),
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
- **LOKI** (owner, Dec 28: "a mythical badass guy who is super over powered and shows up to save mylo early in the story. Then later mylo and kc get in
  trouble and you get to be loki ... has a sword and cool ass blaster and just mows down tons of huge enemies to save mylo and kc and end the level ... all in a
  super cool scripted way"). Black and gold armour, golden horns, torn purple cape, sword of light, blaster. A legend nobody believes in, says little, never
  shouts. NOT a professor any more. The armour capsules are his old ones (his voice as a ghost recording = talk mood 'ghost').
- Opening: Sean and Amber get sucked up into the dust bag. Mylo, scared stiff (tail under, hides behind the couch), finds Loki's old armour in the vault
  under the dog house. **KC** is the cool partner on the radio, in red armour (player 2).
- Stage 1 `bark` NEW BARK CITY (done): highway, wrecks, hydrants, Pound-o-Tron, capsule (air dash). Suckulon can't be beaten: he is about to swallow Mylo when
  Loki comes down with the lightning, cuts the hose, blasts him across the arena. Bowlzo hits REVERSE by mistake: the warp takes Mylo into the Arcade.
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
- [x] 3 STAGE 1 New Bark City: pieces, foes, mid-boss, capsule, talks inside the stage; losing fight against Suckulon, Loki's rescue, the warp.
- [x] 3b LOKI UNLEASHED (owner's wish): you play Loki. Stage `works`, the DUST WORKS, a factory where vacuums build bigger vacuums; comes after the
      5th world (until batch 5: a menu item once `bark` is done). Mylo + KC hang in cages over a shredder with a clock running; roof breaks, lightning, title slam
      "LOKI". Controls: FIRE = sword combo of 3 (wide arcs that also cut shots), hold = blaster ray through everything, DASH = through enemies and cuts them,
      double jump, down + FIRE in the air = plunge with shock wave; 3x health, he shrugs off small hits. Crowds of small vacuums that die by the dozen, hit counter
      ("41 CUT"). HUGE enemies = the kit's giant-vac, giant-washer, giant-blower (4x his size): break the legs, then a slow-motion TAP = one cut, the two halves
      slide apart (poses cut-a / cut-b). Scripted: a lift fight, running down a falling giant's arm, the dragon chase, last giant right over the cages, he walks
      away without looking back. Everything needed is started: bosses.js finale() (land, raise, slash, blast, guard), drawHeroLoki, w.slash, w.ray, w.dark.
- [x] 4 STORY ENGINE: cutscene player (pictures or drawn stand-ins, typed bubbles, skip), opening, one scene before + after each world.
- [ ] 5 CAMPAIGN: worlds one by one, map with replay of beaten worlds, save per checkpoint, old saves keep working.
- [ ] 6 SCRIPTED SEQUENCES: chases (the vacuum eats the floor behind you), falling lifts, KC rescues, one per world.
- [ ] 7 X PARTS: Loki's old capsules (boots, helmet, chest, cannon), heart tanks, energy tanks, glitch rooms, % found per world.
- SONGS (Dec 28): the owner's covers are in, docs/SOUND-SOURCES-MEGA.md; the last world's songs are cut with one switch in tools/mega/songs.py.
- [x] 8 FINAL WORLD (Dec 29): stage `bag`, stage `king` (Suckulon), scenes fall + gate, stage `white` (you are what is left of Mylo), scene last, the BARK, scene end, cast, staff. Notes below.
      Story is written (Dec 29): scenes `bag` -> fight Suckulon (you lose) -> `fall` -> `gate` -> fight as what is left of Mylo (sheet hero-last: slow, silent, nothing can stop him) -> `last` (the final blow is a BARK) -> `end`.
- [ ] 9 EASE + POLISH: auto-charge switch, difficulty, button size, weapon wheel, checkpoints before bosses, stage times + ranks.
- [x] 10 (Dec 29, v0.110.0) GPT PICTURES in, looks checked on phone / Fold / desktop, full tests, release (ask first).

## Notes per batch

### Stages rebuilt (Dec 29)
What the real stages of Mega Man X have that ours didn't (read in a full walkthrough): one trick per stage; a big thing in the middle (ride, chase, sub-boss) and a mini-boss; rewards you SEE and can't simply walk to; vertical parts; beating one stage changes another; hardly a screen with nothing to do. Ours had 11-14 screens per world, shared pieces, no secrets. Now 18-23 screens, see the table above STAGES in src/data/megaStages.js. New piece: rule in mega/worlds.js, builder in mega/build.js, picture in megaShamb.js thing(), then mega-sim, mega-fair, mega-worlds.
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

**3 NEW BARK CITY (Dec 28).** Stage `bark` = last entry of data/megaStages.js (`intro:1`), picture-free drawn art in art.js (FO mailbot catcher squeaky roomba,
BO pound suck, ST bowlzo, PR.bark props 1-8, cape/horns for Loki, tile/wall/sky 'bark'). New build pieces: car prop jets lift shaft talk hint capsule mid
(mid = a boss half way: gate, arena, exit gate, own checkpoint; w.mid). They come AFTER the flat they stand on, with a negative dx. New tile 'X' = solid but drawn
by a thing (wrecks), '|' = hydrant pipe. Things: jet (lifts you), talk (id -> data/megaStory.js TALK), hint, capsule (gives w.parts.air; saved as sv.air; without it no
air dash in `bark`). mega/talk.js = the talk box (stage stands still, tap = next, SKIP; `G.st.auto` never talks). bosses.js: `lose:1` = can't be beaten, hero can't die;
`finale(w,b)` = the scripted scene by b.tt (p.st 'script', p.force pose, p.rot, p.k; w.hero = Loki, w.slash, w.ray, w.portal, w.dark). Boss fights zoom out on
upright phones now (zK). START plays `bark` first on a new save (sv.bark), afterwards it's a menu item; the card WHERE AM I? leads to the old stage select until
batch 5. Kit: 135 slots now (hero-loki 35 poses instead of the professor, 3 giants, works, scenes loki-1..3); zip on Drive replaced.
Tests: mega-sim.mjs also does shafts, dash jumps, Pound-o-Tron, Suckulon's fight; looked at every shot in 844x390 and 390x780. Not on a real phone.

**3b LOKI UNLEASHED (Dec 28).** Stage `works` (last entry of megaStages.js, `loki:1`) + `src/engines/mega/loki.js` = everything of his: attack() (3 cuts, spin,
plunge, ray, dash, double jump; `cut()` = one box that hits foes, giants, shots, cages, '%' blocks), giants GI = gvac gwash gblow (hp 0 -> st 'stagger' = "CUT IT!",
then 'cut' = finish(): w.slash, w.halves), things swarm (shuts the room until all are gone, w.arena), chase (the dragon, w.chase), intro / outro (cages w.cg, w.pals),
bot(w) = plays it (tests, autopilot). Drawn in megaShamb.js lokiHero / lokiBack; pictures hero-loki, giant-*, foe-vacling (new slot, kit now 136: the zip on
Drive has 135 until it is made again). Menu: BE LOKI (after New Bark City), and by itself after the fifth machine (sv.loki). Test tests/mega-loki.mjs (test:core).
Three hits of FIRE feel is only bot-tested; health 56, takes a third off every hit.

**8 THE END (Dec 29).** finale() in megaShamb.js runs it, sv.v.fin = how far (1 through the bag, 2 he has fallen, 3 seen). `bag`: `forget` takes weapons away for good (9, 6, 3, 1), huntOn 'quiet'
deletes the floor, `crowd` = the people he took (roster faces, grey), Sean and Amber last. `king`: only the cannon; below 55% dust fists + the palm; an empty bar doesn't help (st 'fake'). Every
try makes his bar 3 shorter, so nobody is kept from the end. `white` = engines/mega/white.js: no health, can't be lost, 5 acts; w.husks = the nine bosses and Loki's three giants made of dust, ONE hit
each (owner: "even more so than Loki... he just obliterated all"); DASH = he is simply there; then the hand he holds with one paw, then the cannon. Looks, sounds, bark, cast, staff =
engines/mega/finale.js (owner: no hair streaming out of his head: white fur, white eyes, aura with white lightning). BE HIM AGAIN: STAGES > WHAT IS LEFT OF MYLO (after the ending, or dev mode). Test: tests/mega-finale.mjs.
**4 STORY ENGINE (Dec 28).** `src/engines/mega/scene.js` makeScenes: CS.play(id) shows SCENES[id] of `src/data/megaStory.js` (shots with a place, people, an effect and lines;
the old talk box, plus `tell` = the narrator, sean, amber). A picture `scene-<p>` from the kit wins over the drawn shot (the "<world>-after" shots have no slot on purpose).
once(id) in megaShamb.js = plays by itself one time (sv.sc); THE STORY in the menu shows all seen ones again. Order: open -> New Bark City -> arcade -> per world `k`, meet, stage, `k+`;
`bowl` after world 3, `trap` + Loki's level after 5, `mid` after 7; core+ ends on Mylo jumping INTO THE BAG = the way into the last world.
The worlds open ONE BY ONE now: ORDER = ocp mall grid cygnus truckstop saloon ship mill core (old saves keep their wins). Loki's sword = a LASER SWORD (owner), in the game and in the kit's words.
Check by hand: s.debug.story('open'), s.debug.sceneTalk.

**REWORK (Dec 28-29, v0.110.0).** Owner played the first level: shots too low, a car blocking the way, enemies too short to hit, blocks you can't see, a chicken that never lets go. New rules, tested by
tests/mega-fair.mjs: a plain shot from the ground hits every ground enemy; nothing waits where you land; flyers give up; vanishing blocks blink before they go and come in a rhythm; parked things leave half the platform free.
Set pieces (sim.js `ambush`, `eater`, `gloom`; pieces in build.js): fight in a closed stretch, floor breaks, wall kicks out, run from the hose. Batch 6 can use the same three for the other worlds.
Buttons: act/kit.js makePad size + chord (a thumb between two buttons presses both). Voices + sounds: see docs/AI_STATE.md. Boss rooms: camera keeps them left of the buttons.

**THE BIG ROUND (Dec 30-31, not released).** What the nine moments ask of you (mega/moments.js, one function each; q.st 0 waiting, 1.. running, q.got = done; a new try starts it again):
plunge = the cable snaps, the lift falls 108 tiles, lasers from one side at a time, stand on the other · wheel = run from the giant wheel, last gap: lie low, it rolls over you · cycle = light bike, JUMP / DOWN,
bars and karts, the bridge is out at the end · breach = the hull tears, gusts pull you back, hide behind blocks · convoy = four trucks, the monster truck rams the one you stand on: next one · duel = wait for the bell, FIRE (too early or
too late costs, never kills), then the bell tower falls · airlock = no weight, no air: the AIR bar, green light = hatch · tanker = a tanker bursts, the molten steel freezes for a while, run · hunter = a war machine's searchlight,
roofs hide you, then a locked room: only hurt it while its engine stands open. Camera helpers: w.lead (look back), w.lookY, w.lookUp (flat screens look up), w.stick (falls with him), w.cine {x,y,k,span,bars,pad:'fire'|'all'}.
A new moment = one function in M, one in momentsLook B, a row in momentEv, SHOUT <id> 1-3, a piece in build.js, a bot in tests/mega-moments.mjs.
