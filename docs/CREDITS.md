# Third-party credits

- **Freedoom** (Phase 1 and Phase 2, v0.13.0), © 2001–2024 Contributors to the Freedoom project, BSD-3-Clause.
  Bundled as `assets/doom/freedoom.pack.gz` (made with `tools/doom-pack.mjs`) for the DOOM / DOOM II minigames;
  two of its sounds (assets/originals/music/freedoom) are layers of the blood sounds in Louder Than Hell;
  licence text in `assets/doom/FREEDOOM-COPYING.txt`. https://freedoom.github.io
- **cannon-es** 0.20.0 (Hole.it physics), MIT. `src/vendor/cannon.js`.
- **ENABLE** (Enhanced North American Benchmark Lexicon, public domain; the copy from github.com/dolph/dictionary): the words
  Words n' Shit accepts (`assets/wordsnshit/dict.bin.gz`, built by `tools/wns/build-dict.mjs`, slurs removed, a few modern words added).
- **word-list** 2.0.0 by Sindre Sorhus, MIT: the five-letter words Sqwordle accepts as guesses (`src/data/sqwordleWords.js`).
- **Open Trivia Database** (opentdb.com), CC BY-SA 4.0: 2,278 of the Millionaire questions (`src/data/millionaireOtdb.js`), picked and re-rated by hand from the public dumps kickturn/opentdb-scraper and ElLorans/OpenTriviaDBScraper on GitHub; a few spellings fixed. That file is shared under CC BY-SA 4.0 too.
- **ProtoQA** by Michael Boratko, Xiang Lorraine Li, Tim O'Gorman, Rajarshi Das, Dan Le and Andrew McCallum (2020, https://github.com/iesl/protoqa-data, paper https://arxiv.org/abs/2005.00771), Creative Commons BY 4.0 (https://creativecommons.org/licenses/by/4.0/): the 2,666 Family Squabble survey questions and how many people gave each answer (`src/data/squabbleQuestions.js`). Changed by us: a selection of its scraped (train + scraped dev) questions, with wording, spelling and capitals fixed and identical answers added together. Its authors collected those questions from fan sites of a TV survey show and don't endorse this game.
- **Who Wants To Be A Millionaire Soundboard** by Julien Muggli (liozon), MIT: the show cues `assets/music/wm-*.mp3` (see docs/MILLIONAIRE-SOUNDS.md).
- **Kevin MacLeod** (incompetech.com), Creative Commons BY 4.0 (https://creativecommons.org/licenses/by/4.0/): the game-show trailer music `assets/music/cm-bed-*.mp3`, cut from "Strength of the Titans", "Gothamlicious", "Take a Chance", "Steel and Seething", "Volatile Reaction", "Monkeys Spinning Monkeys", "Frost Waltz (Alternate)", "Gaslamp Funworks", "Dreamy Flashback", "Come Play with Me", "Reign Supreme", "Medusa", "Hush" (tools/gameshow/trailer-beds.py; each trailer names its piece on the end card).
- **wordfreq** by Robyn Speer (Apache-2.0 code, CC BY-SA 4.0 data): used offline only to rank Sqwordle's answer words by
  how common they are; no wordfreq data ships beyond that ranked choice of ordinary English words.
- **Quaternius** (quaternius.com, CC0 1.0): Universal Base Characters, Modular Character Outfits - Fantasy and Universal
  Animation Library 1 + 2 (free Standard editions). Bodies, clothes and animations of the Boulder Run (Temple Run) runners;
  sources in `assets/originals/trun/` (licences there), game files made by `tools/trun/build-chars.py`. The Lost Valley T-Rex is from his Animated Lowpoly Dinosaurs pack (CC0), converted with FBX2glTF.
- **Quaternius** (quaternius.com, CC0 1.0): Stylized Nature MegaKit and Fantasy Props MegaKit (Standard) for the Boulder Run scenery: trees, pines, bushes, ferns, rocks, barrels, crates, vases, torches, banners and the rock/bark textures (tools/trun/build-props.py).
- **Rgsdev** (Raphael Gonçalves; Free Low Poly Vehicles Pack, opengameart.org/content/free-low-poly-vehicles-pack, CC0 1.0): the city game's first cars (sedan, SUV, hatchback, muscle cars, sports car, roadster, pickup, van, police cars, taxi; tools/city/build-cars.py, originals assets/originals/city/cars). Since Dec 27 the game builds its own car models in code (src/engines/mw/carGen.js) and no longer ships this pack; the pack's proportions were the starting point.
- **YuNet** face detector (OpenCV model zoo, MIT): `tools/models/face_detection_yunet_2023mar.onnx`, used offline by
  `tools/head-check.py`.

The Doom engine in `src/engines/doom/` is a JS rebuild modelled closely on the original engine's published source
(id Software, GPL-2.0), so treat that folder as GPL-2.0 if it is ever distributed. DOOM and DOOM II are id Software's; their WADs are never stored in this repo (see `src/engines/doom/README.md`).

## Family Squabble show sounds (assets/music/fam-*, not fam-v-* or fam-qp-*)

From myinstants.com, the search "family feud". Every sound with its link and where it plays: docs/SOUND-SOURCES-FEUD.md.

## Legends of the Hidden Temple show sounds and songs (assets/music/loht-sfx, loht-theme, loht-run)

From tpirepguide.com's page of the show's sounds (collected by Daniel Plewa and David Frangioso); the theme and the Temple Run song are files from the owner. What plays when: docs/SOUND-SOURCES-TEMPLE.md.

## Mega Mylo songs (assets/music/mm-*)

Covers played by the owner. Which plays where: docs/SOUND-SOURCES-MEGA.md.

## The Price Is Right show sounds (assets/music/tpir-*)

From two soundboards: realmofdarkness.net/sb/tpir and 101soundboards.com board 33350. Every sound on both, with links and what the game uses: docs/SOUND-SOURCES-TPIR.md.

## The Price Is Right voices (assets/music/tpir-v-*)

Made with fish.audio text-to-speech (s2.1-pro-free) from two community voice models on fish.audio: "Bob Barker (Himself)" and "Rich Fields (TPIR 2007-2010 voice) (Announcing)". Lines written for this game (src/data/tpirVoice.js).

## Plinko prize photos (assets/prizes)

Real product photos from Wikimedia Commons, resized to 512 px. File name on Commons, author, licence:

- `battleship`: [Hra_námořní_bitva_(1).jpg](https://commons.wikimedia.org/wiki/File:Hra_námořní_bitva_(1).jpg), Commons uploader of the file, CC BY-SA 3.0
- `bic`: [03-BICcristal2008-03-26.jpg](https://commons.wikimedia.org/wiki/File:03-BICcristal2008-03-26.jpg), Trounce, CC BY 3.0
- `big-wheel`: [Boy-on-big-wheel-2008.jpg](https://commons.wikimedia.org/wiki/File:Boy-on-big-wheel-2008.jpg), Joe Shlabotnik, CC BY 2.0
- `billy-bass`: [Billy_Bass_Adoption_Center.jpg](https://commons.wikimedia.org/wiki/File:Billy_Bass_Adoption_Center.jpg), Kevin Burkett, CC BY-SA 2.0
- `boggle`: [Boggle.jpg](https://commons.wikimedia.org/wiki/File:Boggle.jpg), Stilfehler, CC BY-SA 3.0
- `camp-stove`: [Portable_stove.jpg](https://commons.wikimedia.org/wiki/File:Portable_stove.jpg), en.wikipedia.org/wiki/User:Duk, CC BY-SA 3.0
- `casio-f91w`: [Casio_F-91W_5051.jpg](https://commons.wikimedia.org/wiki/File:Casio_F-91W_5051.jpg), Ashley Pomeroy, CC BY-SA 3.0
- `chia-pet`: [Alligator_Chia_Pet.jpg](https://commons.wikimedia.org/wiki/File:Alligator_Chia_Pet.jpg), Jeremy Noble, CC BY 2.0
- `chucks`: [Black_Converse_sneakers.JPG](https://commons.wikimedia.org/wiki/File:Black_Converse_sneakers.JPG), Brooke Fishwick, CC BY-SA 3.0
- `clapper`: [Clapper.png](https://commons.wikimedia.org/wiki/File:Clapper.png), Charles (talk) (Uploads), Public domain
- `connect-four`: [Connect-four.jpg](https://commons.wikimedia.org/wiki/File:Connect-four.jpg), Jonathan Kellenberg from Seattle, WA, CC BY 2.0
- `crock-pot`: [Crock_pot.jpg](https://commons.wikimedia.org/wiki/File:Crock_pot.jpg), Janine from Mililani, Hawaii, United States, CC BY 2.0
- `dustbuster`: [Spill_Buster_Black_and_Decker.JPG](https://commons.wikimedia.org/wiki/File:Spill_Buster_Black_and_Decker.JPG), Canoe1967, CC BY 3.0
- `etch-a-sketch`: [Taj_Mahal_drawing_on_an_Etch-A-Sketch.jpg](https://commons.wikimedia.org/wiki/File:Taj_Mahal_drawing_on_an_Etch-A-Sketch.jpg), Etcha, CC BY-SA 3.0
- `fiesta`: [Fiesta_at_Macys_in_East_Wenatchee.jpg](https://commons.wikimedia.org/wiki/File:Fiesta_at_Macys_in_East_Wenatchee.jpg), Thayne Tuason, CC BY-SA 4.0
- `foreman-grill`: [George_foreman_grill.jpg](https://commons.wikimedia.org/wiki/File:George_foreman_grill.jpg), Popebrak at English Wikipedia, CC BY-SA 3.0
- `frisbee`: [Frisbee_090719.jpg](https://commons.wikimedia.org/wiki/File:Frisbee_090719.jpg), Petey21, Public domain
- `game-of-life`: [The_Game_of_Life_人生ゲーム_DSCF2280.jpg](https://commons.wikimedia.org/wiki/File:The_Game_of_Life_人生ゲーム_DSCF2280.jpg), 松岡明芳, CC BY-SA 3.0
- `heinz`: [Heinz_Tomato_Ketchup,_Canada_(front),_2026-02-19.jpg](https://commons.wikimedia.org/wiki/File:Heinz_Tomato_Ketchup,_Canada_(front),_2026-02-19.jpg), Chris Woodrich, Public domain
- `hippos`: [Hungy_Hippos!.jpg](https://commons.wikimedia.org/wiki/File:Hungy_Hippos!.jpg), Dave Fischer, CC BY-SA 2.0
- `hula-hoop`: [Girl_twirling_Hula_Hoop,_1958.jpg](https://commons.wikimedia.org/wiki/File:Girl_twirling_Hula_Hoop,_1958.jpg), GeorgeLouis, CC BY-SA 3.0
- `instant-pot`: [Instant_Pot_(49907000991).jpg](https://commons.wikimedia.org/wiki/File:Instant_Pot_(49907000991).jpg), Ajay Suresh from New York, NY, USA, CC BY 2.0
- `instax`: [Fuji_instax_Wide_300.jpg](https://commons.wikimedia.org/wiki/File:Fuji_instax_Wide_300.jpg), Petar Milošević, CC BY-SA 4.0
- `kerplunk`: [KerPlunk.jpg](https://commons.wikimedia.org/wiki/File:KerPlunk.jpg), Londonclanger at English Wikipedia, CC0
- `koosh`: [Koosh-Ball-TriColor.jpg](https://commons.wikimedia.org/wiki/File:Koosh-Ball-TriColor.jpg), Evan-Amos, Public domain
- `lava-lamp`: [Lava_lamps_(16136876840).jpg](https://commons.wikimedia.org/wiki/File:Lava_lamps_(16136876840).jpg), Dean Hochman from Overland Park, Kansas, U.S., CC BY 2.0
- `leatherman`: [Leatherman_sidekick-ausgeklappt.jpg](https://commons.wikimedia.org/wiki/File:Leatherman_sidekick-ausgeklappt.jpg), Riquix, CC BY 4.0
- `lite-brite`: [Hello_on_a_Lite-Brite.jpg](https://commons.wikimedia.org/wiki/File:Hello_on_a_Lite-Brite.jpg), thomas ambridge, CC BY-SA 3.0
- `magic-8-ball`: [Magic8ball.jpg](https://commons.wikimedia.org/wiki/File:Magic8ball.jpg), ChristianHeldt, Public domain
- `maglite`: [MagLiteFlashlight.jpg](https://commons.wikimedia.org/wiki/File:MagLiteFlashlight.jpg), KMJ, Nordelch, CC BY-SA 3.0
- `magna-doodle`: [Magna_Doodle.jpg](https://commons.wikimedia.org/wiki/File:Magna_Doodle.jpg), Regregex, CC BY-SA 3.0
- `monopoly`: [Monopoly_board_on_white_bg.jpg](https://commons.wikimedia.org/wiki/File:Monopoly_board_on_white_bg.jpg), fir0002 flagstaffotos [at] gmail.com Canon 20D + Canon 70-200mm f/2.8 L, GFDL 1.2
- `nerf-blaster`: [Nerf_N-Strike_Vulcan.jpeg](https://commons.wikimedia.org/wiki/File:Nerf_N-Strike_Vulcan.jpeg), JKDesigns, CC BY-SA 3.0
- `nintendo-controller`: [Nintendo-Switch-Pro-Controller-FL.jpg](https://commons.wikimedia.org/wiki/File:Nintendo-Switch-Pro-Controller-FL.jpg), Evan-Amos, Public domain
- `pogo-stick`: [Pogo_Stick.jpg](https://commons.wikimedia.org/wiki/File:Pogo_Stick.jpg), Srd2005, CC BY-SA 3.0
- `pyrex`: [Pyrex_1-quart_liquid_measuring_cup_-_DPLA_-_b07e5efc0a37cf693d74b366a3065c72.jpg](https://commons.wikimedia.org/wiki/File:Pyrex_1-quart_liquid_measuring_cup_-_DPLA_-_b07e5efc0a37cf693d74b366a3065c72.jpg), Pyrex, Public domain
- `razor-scooter`: [Razor_old_a.jpg](https://commons.wikimedia.org/wiki/File:Razor_old_a.jpg), 丁, CC BY-SA 3.0
- `rice-a-roni`: [Rice-A-Roni.jpg](https://commons.wikimedia.org/wiki/File:Rice-A-Roni.jpg), Boereck 13:27, 25 September 2006 (UTC), CC BY-SA 3.0
- `rubiks-cube`: [Rubiks_cube_solved.jpg](https://commons.wikimedia.org/wiki/File:Rubiks_cube_solved.jpg), Mike Gonzalez (TheCoffee), CC BY-SA 3.0
- `scrabble`: [Scrabble_game_in_progress.jpg](https://commons.wikimedia.org/wiki/File:Scrabble_game_in_progress.jpg), thebarrowboy, CC BY 2.0
- `shake-weight`: [Shake_Weight.jpg](https://commons.wikimedia.org/wiki/File:Shake_Weight.jpg), Flickr User: Herrea; Artwork: Shake Weight, CC BY 2.0
- `silly-putty`: [Big_dsc05433.jpg](https://commons.wikimedia.org/wiki/File:Big_dsc05433.jpg), plastelina.sk, CC BY-SA 2.0
- `simon`: [Simon_Electronic_Game.jpg](https://commons.wikimedia.org/wiki/File:Simon_Electronic_Game.jpg), Shritwod, CC0
- `slinky`: [2006-02-04_Metal_spiral.jpg](https://commons.wikimedia.org/wiki/File:2006-02-04_Metal_spiral.jpg), Roger McLassus, CC BY-SA 3.0
- `slip-n-slide`: [Slip_n_slide.jpg](https://commons.wikimedia.org/wiki/File:Slip_n_slide.jpg), Imokurnotok (talk), Public domain
- `sodastream`: [SodaStream_Crystal_2.0.jpg](https://commons.wikimedia.org/wiki/File:SodaStream_Crystal_2.0.jpg), Wassersprudler.de, CC BY-SA 4.0
- `sorry`: [Sorry_diamond_edit.jpg](https://commons.wikimedia.org/wiki/File:Sorry_diamond_edit.jpg), myguitarzz on Flickr, CC BY 2.0
- `spam`: [Spam_wall_-_Flickr_-_freezelight.jpg](https://commons.wikimedia.org/wiki/File:Spam_wall_-_Flickr_-_freezelight.jpg), freezelight, CC BY-SA 2.0
- `spirograph`: [Spirograph_plus_(8417026572).jpg](https://commons.wikimedia.org/wiki/File:Spirograph_plus_(8417026572).jpg), James Petts from London, England, CC BY-SA 2.0
- `super-soaker`: [Cps2000front.jpg](https://commons.wikimedia.org/wiki/File:Cps2000front.jpg), ?, CC BY-SA 3.0
- `swiss-army`: [My_swiss_army_knife.JPG](https://commons.wikimedia.org/wiki/File:My_swiss_army_knife.JPG), Biso, Public domain
- `tamagotchi`: [Tamagotchi_0124_ubt.jpeg](https://commons.wikimedia.org/wiki/File:Tamagotchi_0124_ubt.jpeg), Tomasz Sienicki [user: tsca, mail: tomasz.sienicki at gmail.com], CC BY-SA 3.0
- `thermos`: [Thermos.JPG](https://commons.wikimedia.org/wiki/File:Thermos.JPG), Denae Bedard, CC BY-SA 3.0
- `trivial-pursuit`: [Trivial_pursuit_classic_edition_cover.jpg](https://commons.wikimedia.org/wiki/File:Trivial_pursuit_classic_edition_cover.jpg), Unknown, Public domain
- `twinkies`: [Hostess_twinkies.jpg](https://commons.wikimedia.org/wiki/File:Hostess_twinkies.jpg), Larry D. Moore, CC BY 4.0
- `view-master`: [View_Master_-_Model_G_Red.jpg](https://commons.wikimedia.org/wiki/File:View_Master_-_Model_G_Red.jpg), L'Ospite Inatteso, CC BY-SA 4.0
- `waterpik`: [Water_Flosser.jpg](https://commons.wikimedia.org/wiki/File:Water_Flosser.jpg), Waterpikinc, CC0
- `wiffle`: [Wiffle_bat_and_ball.jpg](https://commons.wikimedia.org/wiki/File:Wiffle_bat_and_ball.jpg), see the Commons file page, CC BY 2.5
- `yahtzee`: [Original_Yahtzee_game_set_-_1980s_UK_release.jpg](https://commons.wikimedia.org/wiki/File:Original_Yahtzee_game_set_-_1980s_UK_release.jpg), Nema Evin, CC BY-SA 4.0
- `yo-yo`: [Yo-Yo-Plastic-Toy-Green.jpg](https://commons.wikimedia.org/wiki/File:Yo-Yo-Plastic-Toy-Green.jpg), Evan-Amos, Public domain

## Fonts (Wheel of Fortune lettering)
- Alfa Slab One (assets/fonts/alfaslab-latin.woff2): JM Solé, SIL Open Font License 1.1, from Google Fonts.
- Roboto Condensed Bold (assets/fonts/robotocond-latin.woff2): Christian Robertson / Google, SIL Open Font License 1.1, from Google Fonts.
- The built-in show wordmarks (src/data/wordmarkFonts.js) use letter outlines from the 47 free fonts listed in tools/logos/fonts.txt (Anton, Bebas Neue, Bangers, Playfair Display SC, Righteous, Creepster and others; SIL Open Font License 1.1, a few Apache 2.0), from github.com/google/fonts.
- Montserrat ExtraBold (assets/fonts/montserrat-latin.woff2): Julieta Ulanovsky and others, SIL Open Font License 1.1, from Google Fonts.

## City game radio (assets/music/mwr-*)

Real recordings from the Free Music Archive, each under the Creative Commons licence named below (BY = credit the artist; BY-SA = credit and share alike). Loudness-matched and re-encoded to 128k mp3; otherwise unchanged. Station names are the game's own.

- mwr-rock-1.mp3: "Siesta" by Jahzzar (CC BY-SA 3.0), https://freemusicarchive.org/music/Jahzzar/Travellers_Guide/Siesta/
- mwr-rock-2.mp3: "The last ones" by Jahzzar (CC BY-SA 3.0), https://freemusicarchive.org/music/Jahzzar/Smoke_Factory/The_last_ones/
- mwr-rock-3.mp3: "Forget About It" by Square People (CC BY 3.0), https://freemusicarchive.org/music/Square_People/Mysteries_and_Secrets_Unzipped_Soundtrack/Square_People_-_Mysteries_and_Secrets_Unzipped-_Soundtrack_-_07_Forget_About_It1/
- mwr-rock-4.mp3: "Sonzis FM" by Pipe Choir (CC BY 4.0), https://freemusicarchive.org/music/Pipe_Choir/Pipe_Choir/Sonzis_FM/
- mwr-rock-5.mp3: "Roulette" by Lorenzo's Music (CC BY-SA 3.0), https://freemusicarchive.org/music/Lorenzos_Music/Just_Had_To_Let_You_Know/Lorenzos_Music_-_Just_Had_To_Let_You_Know_-_04_Roulette/
- mwr-rock-6.mp3: "Exotica" by Juanitos (CC BY 2.0), https://freemusicarchive.org/music/Juanitos/Exotica/juanitos_-_06_-_exotica/
- mwr-hiphop-1.mp3: "Fater Lee" by Black Ant (CC BY 3.0), https://freemusicarchive.org/music/Black_Ant/Free_Beats_Sel_3/Fater_Lee/
- mwr-hiphop-2.mp3: "Something Elated" by Broke For Free (CC BY 3.0), https://freemusicarchive.org/music/Broke_For_Free/Something_EP/Broke_For_Free_-_Something_EP_-_05_Something_Elated/
- mwr-hiphop-3.mp3: "Living In Reverse" by Broke For Free (CC BY 3.0), https://freemusicarchive.org/music/Broke_For_Free/Slam_Funk/Broke_For_Free_-_Slam_Funk_-_08_Living_In_Reverse/
- mwr-hiphop-4.mp3: "Dial My Number" by Benedek (CC BY 3.0), https://freemusicarchive.org/music/Benedek/Bonus_Beat_Blast_2011/11_benedek-dial_my_number/
- mwr-hiphop-5.mp3: "Someone Else's Memories" by Revolution Void (CC BY 3.0), https://freemusicarchive.org/music/Revolution_Void/The_Politics_of_Desire/revolution_void_-_03_-_someone_elses_memories/
- mwr-hiphop-6.mp3: "Belview" by C. Scott (CC BY 3.0), https://freemusicarchive.org/music/C_Scott/Stage_Theory_Beats_vol_3/CScott_-_Stage_Theory_Beats_vol_3_-_06_Belview1/
- mwr-country-1.mp3: "RUNNING WATERS" by Jason Shaw (CC BY 3.0), https://freemusicarchive.org/music/Jason_Shaw/Audionautix_Acoustic/RUNNING_WATERS______________2-46/
- mwr-country-2.mp3: "SOLO ACOUSTIC GUITAR" by Jason Shaw (CC BY 3.0), https://freemusicarchive.org/music/Jason_Shaw/Audionautix_Acoustic/SOLO_ACOUSTIC_GUITAR_3-11/
- mwr-country-3.mp3: "Week Seven" by Ben von Wildenhaus (CC BY 3.0), https://freemusicarchive.org/music/BenWildenhaus/Instrumental_Quaalude_vol_1/06_Week_Seven/
- mwr-country-4.mp3: "Once Tomorrow (Instrumental Version)" by Josh Woodward (CC BY 3.0), https://freemusicarchive.org/music/Josh_Woodward/Breadcrumbs/JoshWoodward-Breadcrumbs-NoVox-09-OnceTomorrow/
- mwr-country-5.mp3: "Go to the Picnic" by Loyalty Freak Music (PUBLICDOMAIN ZERO 1.0), https://freemusicarchive.org/music/Loyalty_Freak_Music/POSITIVE_ATTITUDE_/Loyalty_Freak_Music_-_POSITIVE_ATTITUDE__-_01_Go_to_the_Picnic/
- mwr-country-6.mp3: "Crazy Glue (Instrumental Version)" by Josh Woodward (CC BY 3.0), https://freemusicarchive.org/music/Josh_Woodward/The_Wake_1790/JoshWoodward-TheWake-NoVox-04-CrazyGlue/
- mwr-jazz-1.mp3: "Backed Vibes Clean" by Kevin MacLeod (CC BY 3.0), https://freemusicarchive.org/music/Kevin_MacLeod/Jazz_Sampler/Backed_Vibes_Clean_1973/
- mwr-jazz-2.mp3: "AcidJazz" by Kevin MacLeod (CC BY 3.0), https://freemusicarchive.org/music/Kevin_MacLeod/Jazz_Sampler/AcidJazz_1430/
- mwr-jazz-3.mp3: "Orbiting A Distant Planet" by Quantum Jazz (CC BY-SA 3.0), https://freemusicarchive.org/music/Quantum_Jazz/End_of_Line/07_-_Quantum_Jazz_-_Orbiting_A_Distant_Planet/
- mwr-jazz-4.mp3: "Intro" by Quantum Jazz (CC BY-SA 3.0), https://freemusicarchive.org/music/Quantum_Jazz/End_of_Line/01_-_Quantum_Jazz_-_Intro/
- mwr-jazz-5.mp3: "Eclosion" by Salmo (CC BY 4.0), https://freemusicarchive.org/music/Salmo/Salmo/SALMO_-_Salmo_-_01_Eclosion/
- mwr-jazz-6.mp3: "Evidence Song" by The Good Lawdz (CC BY-SA 3.0), https://freemusicarchive.org/music/The_Good_Lawdz/A_Lil_Sumthin_Sumthin/The_Good_Lawdz_-_A_Lil_Sumthin_Sumthin_-_05_Evidence_Song/
- mwr-blues-1.mp3: "Just Had To Let You Know" by Lorenzo's Music (CC BY-SA 3.0), https://freemusicarchive.org/music/Lorenzos_Music/Just_Had_To_Let_You_Know/Lorenzos_Music_-_Just_Had_To_Let_You_Know_-_02_Just_Had_To_Let_You_Know_1869/
- mwr-blues-2.mp3: "Unexpected Hoedown In Bagging Area" by Doctor Turtle (CC BY 4.0), https://freemusicarchive.org/music/Doctor_Turtle/Flush_Your_Rolex_1416/unexpected_hoedown_in_bagging_area/
- mwr-blues-3.mp3: "Bathed in Fine Dust" by Andy G. Cohen (CC BY 4.0), https://freemusicarchive.org/music/Andy_G_Cohen/MUL__DIV_1198/Andy_G_Cohen_-_MULDIV_-_07_-_Bathed_in_Fine_Dust/
- mwr-blues-4.mp3: "Blazing Day" by Cullah (CC BY 4.0), https://freemusicarchive.org/music/MC_Cullah/Cullahnary_School/13_-_Blazing_Day/
- mwr-blues-5.mp3: "Will You Whisper" by Pierce Murphy (CC BY 4.0), https://freemusicarchive.org/music/Pierce_Murphy/This_Isnt_Magic_It_Is_Just_Music/Pierce_Murphy_-_This_Isnt_Magic_It_Is_Just_Music-_A_Demo_-_11_Will_You_Whisper/
- mwr-house-1.mp3: "Enthusiast" by Tours (CC BY 3.0), https://freemusicarchive.org/music/Tours/Enthusiast/Tours_-_Enthusiast/
- mwr-house-2.mp3: "Hachiko (The Faithtful Dog)" by The Kyoto Connection (CC BY-SA 3.0), https://freemusicarchive.org/music/The_Kyoto_Connection/Wake_Up_1957/09_Hachiko_The_Faithtful_Dog/
- mwr-house-3.mp3: "Suck City" by Black Math (CC BY 3.0), https://freemusicarchive.org/music/Black_Math/Counterfeit_Unrealities/08_Suck_City_1307/
- mwr-house-4.mp3: "How Exciting" by Revolution Void (CC BY 3.0), https://freemusicarchive.org/music/Revolution_Void/The_Politics_of_Desire/revolution_void_-_07_-_how_exciting/
- mwr-house-5.mp3: "Searching" by Eric Skiff (CC BY 3.0), https://freemusicarchive.org/music/Eric_Skiff/Resistor_Anthems/eric_skiff_-_06_-_searching/
- mwr-house-6.mp3: "Dub steps" by Dub Terminator (CC BY-SA 3.0), https://freemusicarchive.org/music/Dub_Terminator/Watch_Your_Dubstep_-_EP/Dub_steps/
- mwr-soul-1.mp3: "Manic WarLord Mother" by HoliznaCC0 (PUBLICDOMAIN ZERO 1.0), https://freemusicarchive.org/music/holiznacc0/the-noise-barely-fauna/manic-warlord-mother/
- mwr-soul-2.mp3: "Super Bubbly" by Jesse Spillane (CC BY 4.0), https://freemusicarchive.org/music/Jesse_Spillane/Descent_of_the_Goober_Monster/Jesse_Spillane_-_Descent_of_the_Goober_Monster_-_01_Super_Bubbly/
- mwr-soul-3.mp3: "B001" by Monroeville Music Center (CC BY 3.0), https://freemusicarchive.org/music/Monroeville_Music_Center/Generic_Product/Monroeville_Music_Center_-_Generic_Product_-_05_B001/
- mwr-soul-4.mp3: "A004" by Monroeville Music Center (CC BY 3.0), https://freemusicarchive.org/music/Monroeville_Music_Center/Generic_Product/Monroeville_Music_Center_-_Generic_Product_-_04_A004/
- mwr-soul-5.mp3: "Black Samba" by Juanitos (CC BY-SA 2.0), https://freemusicarchive.org/music/Juanitos/Soul_Africa/03_-_Black_Samba/
- mwr-soul-6.mp3: "Moonlove Funk" by Cullah (CC BY 4.0), https://freemusicarchive.org/music/MC_Cullah/Cullahsus/01%20-%20Moonlove_Funk/
- mwr-classical-1.mp3: "Snowing" by Peter Rudenko (CC BY 3.0), https://freemusicarchive.org/music/Peter_Rudenko/15_Etudes/12_-_Peter_Rudenko_-_Snowing/
- mwr-classical-2.mp3: "Spring Mvt 1 Allegro" by John Harrison with the Wichita State University Chamber Players (CC BY-SA 3.0), https://freemusicarchive.org/music/John_Harrison_with_the_Wichita_State_University_Chamber_Players/The_Four_Seasons_Vivaldi/01_-_Vivaldi_Spring_mvt_1_Allegro_-_John_Harrison_violin/
- mwr-classical-3.mp3: "Mozart - Eine Kleine Nachtmusik allegro" by Advent Chamber Orchestra (CC BY-SA 3.0), https://freemusicarchive.org/music/Advent_Chamber_Orchestra/Selections_from_the_2005-2006_Season/Advent_Chamber_Orchestra_-_04_-_Mozart_-_A_Little_Night_Music_allegro/
- mwr-classical-4.mp3: "Summer Mvt 3 Presto" by John Harrison with the Wichita State University Chamber Players (CC BY-SA 3.0), https://freemusicarchive.org/music/John_Harrison_with_the_Wichita_State_University_Chamber_Players/The_Four_Seasons_Vivaldi/06_-_Vivaldi_Summer_mvt_3_Presto_-_John_Harrison_violin/
- mwr-classical-5.mp3: "Latin Rhythm" by Sunsearcher (CC BY-SA 3.0), https://freemusicarchive.org/music/Sunsearcher/Sunsearcher_Spirit/07_-_Latin_Rhythm/
- mwr-classical-6.mp3: "Andrew Bisset: Cultural Dis-Ease" by Andrew Bisset (CC BY-SA 3.0), https://freemusicarchive.org/music/Andrew_Bisset/Works_by_Andrew_Bissett/Andrew_Bisset_-_Cultural_Dis-Ease_1299/
- mwr-lofi-1.mp3: "Oh Wee" by Immortal Beats (CC BY-SA 3.0), https://freemusicarchive.org/music/Immortal_Beats/FrostWire_Creative_Commons_Mixtape_2_Side_B/Immortal_Beats___Oh_Wee__Sample_Your_Mind_EP__FrostClick_FrostWire_Mixtape_Vol_2/
- mwr-lofi-2.mp3: "Mutations" by Small Colin (CC BY-SA 3.0), https://freemusicarchive.org/music/Small_Colin/Tape_Productions/03_-_Small_Colin_-_Mutations_-_Tape_Productions/
- mwr-lofi-3.mp3: "Gimme' Back My Shoelaces" by HoliznaCC0 (PUBLICDOMAIN ZERO 1.0), https://freemusicarchive.org/music/holiznacc0/washed-up/gimme-back-my-shoelaces/
- mwr-lofi-4.mp3: "07to08" by Sawako (CC BY 3.0), https://freemusicarchive.org/music/Sawako/Summer_Tour_Remix_v1/08_07to08/
- mwr-lofi-5.mp3: "Sluice" by Sawako (CC BY 3.0), https://freemusicarchive.org/music/Sawako/Summer_Tour_Remix_v1/06_Sluice/
- mwr-lofi-6.mp3: "098" by Zimoun (CC BY 3.0), https://freemusicarchive.org/music/Zimoun/Summer_Tour_Remix_v1/11_098/

## City game sound effects (assets/music/mws-*)

From Freesound.org, all CC0 1.0 (public domain); trimmed, loudness-matched and re-encoded to mp3. Credited anyway, with thanks:

- mws-engine-idle-1.mp3: "car_idle_ext_loop.wav" by AndrewAlexander, https://freesound.org/people/AndrewAlexander/sounds/369054/
- mws-engine-idle-2.mp3: "Vehicle_Car_Peugeot_308_Idle_Exterior_Loop_Mono_02.wav" by Nox_Sound, https://freesound.org/people/Nox_Sound/sounds/522225/
- mws-engine-drive-1.mp3: "Bus Motor/Engine Sound Loop" by qubodup, https://freesound.org/people/qubodup/sounds/54909/
- mws-engine-drive-2.mp3: "Auto Interior: Start, Shift & Accelerate" by producerdan, https://freesound.org/people/producerdan/sounds/333320/
- mws-motorbike.mp3: "Motorcycle Startup and Idle" by brucehep, https://freesound.org/people/brucehep/sounds/724080/
- mws-horn-1.mp3: "Car Horn.wav" by DuranBurrus, https://freesound.org/people/DuranBurrus/sounds/547667/
- mws-horn-2.mp3: "Car Horn.wav" by BeatsbyCasper, https://freesound.org/people/BeatsbyCasper/sounds/170243/
- mws-horn-3.mp3: "car horn honking.wav" by 99021905683, https://freesound.org/people/99021905683/sounds/571348/
- mws-siren-1.mp3: "Police Siren" by TitanKaempfer, https://freesound.org/people/TitanKaempfer/sounds/746302/
- mws-siren-2.mp3: "European Police siren 2" by chungus43A, https://freesound.org/people/chungus43A/sounds/819893/
- mws-skid-1.mp3: "Distant car tire screetch" by Sadiquecat, https://freesound.org/people/Sadiquecat/sounds/737192/
- mws-skid-2.mp3: "Tires Squeaking.aif" by RutgerMuller, https://freesound.org/people/RutgerMuller/sounds/104026/
- mws-crash-1.mp3: "car crash short 1" by Logicogonist, https://freesound.org/people/Logicogonist/sounds/807438/
- mws-crash-2.mp3: "Car Crash (with Glass)" by magnuswaker, https://freesound.org/people/magnuswaker/sounds/592388/
- mws-crash-3.mp3: "crash" by Feed_, https://freesound.org/people/Feed_/sounds/545692/
- mws-glass-1.mp3: "Hard Glass Break 3" by ElevatorFan2020, https://freesound.org/people/ElevatorFan2020/sounds/861044/
- mws-glass-2.mp3: "Breaking Glass 3" by Bricklover, https://freesound.org/people/Bricklover/sounds/560768/
- mws-pistol-1.mp3: "Pocket Pistol gunshot 2 (Outside of room)" by mahecic, https://freesound.org/people/mahecic/sounds/803497/
- mws-pistol-2.mp3: "Single Pistol Gunshot 2.wav" by morganpurkis, https://freesound.org/people/morganpurkis/sounds/371440/
- mws-pistol-3.mp3: "Single Pistol Gunshot 4.2.wav" by morganpurkis, https://freesound.org/people/morganpurkis/sounds/391846/
- mws-shotgun-1.mp3: "shotgun-one-shot.wav" by DeltaCode, https://freesound.org/people/DeltaCode/sounds/668353/
- mws-shotgun-2.mp3: "A SPAS 12 Shotgun being shot once // has metallic sort of action // one take" by serøutōnin--deprivəd, https://freesound.org/people/serøutōnin--deprivəd/sounds/882375/
- mws-smg-1.mp3: "FNP90 burst.mp3" by CraftyIndividual, https://freesound.org/people/CraftyIndividual/sounds/418431/
- mws-smg-2.mp3: "BigGun.wav" by Willary1, https://freesound.org/people/Willary1/sounds/342184/
- mws-reload.mp3: "reload-gun.wav" by DeltaCode, https://freesound.org/people/DeltaCode/sounds/686661/
- mws-punch-1.mp3: "Punch Hit 1.wav" by joe_anderson22, https://freesound.org/people/joe_anderson22/sounds/439747/
- mws-punch-2.mp3: "shaking-hit-table-hard.wav" by agglow, https://freesound.org/people/agglow/sounds/706380/
- mws-punch-3.mp3: "hit.wav" by Opticreep, https://freesound.org/people/Opticreep/sounds/255529/
- mws-punch-4.mp3: "Face/Body Being Punched" by elynch0901, https://freesound.org/people/elynch0901/sounds/464492/
- mws-explosion-1.mp3: "Experimental_Explosion_8" by SignatureSoundsOrg, https://freesound.org/people/SignatureSoundsOrg/sounds/869468/
- mws-explosion-2.mp3: "explosion2.wav" by IdkMrGarcia, https://freesound.org/people/IdkMrGarcia/sounds/446624/
- mws-door-1.mp3: "Car_Door_Closing_Dull_04" by BlondPanda, https://freesound.org/people/BlondPanda/sounds/778421/
- mws-door-2.mp3: "Car Door Close 2" by AardsReal, https://freesound.org/people/AardsReal/sounds/842580/
- mws-cash.mp3: "Cash Register (imitation with toaster and bells)" by modusmogulus, https://freesound.org/people/modusmogulus/sounds/794903/
- mws-splash-1.mp3: "Waboba Moon Ball Water Splash 4" by qubodup, https://freesound.org/people/qubodup/sounds/867459/
- mws-crowd.mp3: "Spacious Bar Ambience With Music, Medium Crowd 02" by HECKFRICKER, https://freesound.org/people/HECKFRICKER/sounds/729330/
- mws-city.mp3: "Ciudad de Mexico DF Colonia Roma Busy Street traffic urban city ambience Ed Larez VSNR" by visionear, https://freesound.org/people/visionear/sounds/723607/
- mws-birds.mp3: "Bird Park Ambience " by nick121087, https://freesound.org/people/nick121087/sounds/234315/
- mws-rain.mp3: "Slowly Raining Loop" by unfa, https://freesound.org/people/unfa/sounds/177479/
- mws-thunder-1.mp3: "thunder7.wav" by nednednerb, https://freesound.org/people/nednednerb/sounds/38250/
- mws-thunder-2.mp3: "Thunder Clap2" by roboroo, https://freesound.org/people/roboroo/sounds/436794/
- mws-scream-1.mp3: "JirkaScream" by Kalibrk, https://freesound.org/people/Kalibrk/sounds/339309/
- mws-scream-2.mp3: "Short scream sfx.wav" by NiGo.13, https://freesound.org/people/NiGo.13/sounds/697439/
- mws-scream-3.mp3: "Gurgled Scream" by jacksonacademyashmore, https://freesound.org/people/jacksonacademyashmore/sounds/402861/
- mws-helicopter.mp3: "Powerful helicopter sound Bell 407 OK-ALB" by bzamecnik, https://freesound.org/people/bzamecnik/sounds/348991/
- mws-cheer-1.mp3: "Crowd Cheer 5" by Krizin, https://freesound.org/people/Krizin/sounds/651646/
- mws-cheer-2.mp3: "rodeo audio cheer distant" by jayfrosting, https://freesound.org/people/jayfrosting/sounds/728774/
- mws-coin.mp3: "Coin Pickup Sound V 0.2" by Davidsraba, https://freesound.org/people/Davidsraba/sounds/347174/
- mws-notify.mp3: "Phone Notification" by PearceWilsonKing, https://freesound.org/people/PearceWilsonKing/sounds/413691/
- mws-bell.mp3: "bicycle bell.wav" by marcolo91, https://freesound.org/people/marcolo91/sounds/156064/
- mws-footsteps.mp3: "Footsteps - Stone, Rock, Concrete, Cement" by SecureSubset, https://freesound.org/people/SecureSubset/sounds/813622/
- mws-coaster.mp3: "coaster start up.aiff" by martian, https://freesound.org/people/martian/sounds/19345/
- mws-bark-1.mp3: "Single Dog Bark" by kwahmah_02, https://freesound.org/people/kwahmah_02/sounds/277058/
- mws-bark-2.mp3: "Dog Barking Distance - 2.wav" by SpaceJoe, https://freesound.org/people/SpaceJoe/sounds/485961/
- mws-train.mp3: "Distant Train Horn" by Autobot8299, https://freesound.org/people/Autobot8299/sounds/846266/
- mws-bar.mp3: "Ambience_Bar_No_Music.wav" by Dokuta_Gerovv, https://freesound.org/people/Dokuta_Gerovv/sounds/661686/
- mws-pool.mp3: "Water parc or public swimming pool changing area.wav" by BonnyOrbit, https://freesound.org/people/BonnyOrbit/sounds/645853/
- mws-crowd2.mp3: "Amusement Park "Prater" in Vienna, Austria (4)" by Alcappuccino, https://freesound.org/people/Alcappuccino/sounds/320472/
- mws-horse.mp3: "Horse Gallop - Loopable.mp3" by HebronTheatre, https://freesound.org/people/HebronTheatre/sounds/197212/
- mws-casino.mp3: "quarters from machine.wav" by DisasterServices, https://freesound.org/people/DisasterServices/sounds/320006/

## Les Grossman's Box Office Bomb
- Film grosses and budgets up to 2010: the movies table of [vega-datasets](https://github.com/vega/vega-datasets) (BSD-3-Clause), figures from The Numbers; later films added by hand (`tools/data/box-office.py`).
- Movie Link's films and casts are plain facts, written by hand (`src/data/movieCasts.js`).
- REDRUM uses the same word list as Words n' Shit (ENABLE, public domain).

## Louder Than Hell cutscene music
All 14 pieces by **Kevin MacLeod** (incompetech.com), licensed under Creative Commons: By Attribution 4.0 (https://creativecommons.org/licenses/by/4.0/); cut, faded, level adjusted. Two of them (Hall of the Mountain King, Egmont Overture) are his mixes of public-domain recordings by the Musopen Symphony. Titles, sources and cuts: docs/SOUND-SOURCES-METAL-SCENES.md. The same credit is on the game's About card. A song that is swapped out can leave both lists.

## Louder Than Hell voices
Made with fish.audio (model s3-pro-free) from stock voices of fish.audio's own library; no real person's voice was copied. Our own lines. Cast: src/data/metalVoice.js.

## Louder Than Hell sound effects
From Freesound.org, all CC0 1.0 (public domain); cut, layered, pitched and packed into assets/music/metal-sfx.mp3 by tools/metal/sounds.py. Nothing is taken from the film. Credited anyway, with thanks:

- radio: "End radio transmission" by ReadeOnly, https://freesound.org/people/ReadeOnly/sounds/47646/
- zap, beam-amp: "ELECTRIC_ZAP_001.wav" by JoelAudio, https://freesound.org/people/JoelAudio/sounds/136542/
- beam-note: "Machine Gun Shots Fast" by ShawnyBoy, https://freesound.org/people/ShawnyBoy/sounds/165393/
- beam-note: "Machine Gun 002 - triple shot.ogg" by pgi, https://freesound.org/people/pgi/sounds/212606/
- cry-ufo, amb-chrome: "Sci-fi alien UFO warble" by AlaskaRobotics, https://freesound.org/people/AlaskaRobotics/sounds/221517/
- cry-bat: "pterodactyl.wav" by dinodilopho, https://freesound.org/people/dinodilopho/sounds/263530/
- kill, boom, huge, wreck, fist: "small explosion" by bevibeldesign, https://freesound.org/people/bevibeldesign/sounds/315826/
- clash, beam-chain: "Sword_Clash (7).wav" by JohnBuhr, https://freesound.org/people/JohnBuhr/sounds/326868/
- boom: "Explosion Test" by Apenguin73, https://freesound.org/people/Apenguin73/sounds/335152/
- roar-chrome: "evil laugh2.wav" by Reitanna, https://freesound.org/people/Reitanna/sounds/343987/
- flap, mount: "Wing Flap 2.wav" by _stubb, https://freesound.org/people/_stubb/sounds/389633/
- roar-forge: "thunder boomer_raw.wav" by parabolix, https://freesound.org/people/parabolix/sounds/394959/
- orb: "BubbleBeam.wav" by deleted_user_4128231, https://freesound.org/people/deleted_user_4128231/sounds/406084/
- mount, fall, squeal: "Chicken Scream - Roar" by Henlord, https://freesound.org/people/Henlord/sounds/413826/
- huge: "Thunder big" by s-light, https://freesound.org/people/s-light/sounds/414050/
- cry-beast, roar-skull, roar-forge: "Beast Roar" by TheBuilder15, https://freesound.org/people/TheBuilder15/sounds/418394/
- roar-ice: "Zombie Moan.wav" by mrh4hn, https://freesound.org/people/mrh4hn/sounds/426628/
- clash, beam-chain: "Sword block combo.wav" by ethanchase7744, https://freesound.org/people/ethanchase7744/sounds/440069/
- beam-tongue, spit: "Mud Splat" by Breviceps, https://freesound.org/people/Breviceps/sounds/445109/
- spit: "Step on a slug (Splat!) 1" by Breviceps, https://freesound.org/people/Breviceps/sounds/447929/
- amb-swamp, amb-forge: "Lava Loop 2" by Fission9, https://freesound.org/people/Fission9/sounds/474850/
- amb-void: "Lava Loop 4" by Fission9, https://freesound.org/people/Fission9/sounds/474852/
- hurt, fist, beam-stick, beam-hammer: "Impact: Metal 1" by Sheyvan, https://freesound.org/people/Sheyvan/sounds/475221/
- amb-swamp: "R28-19-Swamp or Jungle Background.wav" by craigsmith, https://freesound.org/people/craigsmith/sounds/479575/
- fall, boom, huge, gong, beam-hammer: "large explosion 1" by V-ktor, https://freesound.org/people/V-ktor/sounds/482993/
- squeal: "Creature Throat Growl 1_3" by Joao_Janz, https://freesound.org/people/Joao_Janz/sounds/483823/
- bomber: "Aeroplane Passing Close.wav" by paulprit, https://freesound.org/people/paulprit/sounds/507446/
- zap, melt: "Electric zap.wav" by michael_grinnell, https://freesound.org/people/michael_grinnell/sounds/512471/
- warn: "Generic Spaceship Alarm 01.wav" by Tim_Verberne, https://freesound.org/people/Tim_Verberne/sounds/514080/
- amb-ice: "Propeller plane" by Breviceps, https://freesound.org/people/Breviceps/sounds/515293/
- ping, beam-hammer: "Blacksmith Hammer" by Kastenfrosch, https://freesound.org/people/Kastenfrosch/sounds/521972/
- radio: "Radio Buzz / Squelch 1" by magnuswaker, https://freesound.org/people/magnuswaker/sounds/522164/
- shot-2: "Retro, Laser Gun Shot.wav" by LilMati, https://freesound.org/people/LilMati/sounds/523205/
- roar-chrome: "Evil Laugh 3.mp3" by nicksta18, https://freesound.org/people/nicksta18/sounds/528692/
- beam-tongue: "Whip Crack.m4a" by SciFiSounds, https://freesound.org/people/SciFiSounds/sounds/529925/
- roar-swamp: "war horn.wav" by adharca, https://freesound.org/people/adharca/sounds/539956/
- melt, orb: "Energy Hit 3" by magnuswaker, https://freesound.org/people/magnuswaker/sounds/540073/
- clash: "Hit Impact Sword 3" by CogFireStudios, https://freesound.org/people/CogFireStudios/sounds/547042/
- kill, wreck: "TráiNổ1" by SieuAmThanh, https://freesound.org/people/SieuAmThanh/sounds/552024/
- squeal: "monster_sound_big_death.wav" by Leadstarson, https://freesound.org/people/Leadstarson/sounds/568000/
- beam-light: "Big Laser Beam" by Rickplayer, https://freesound.org/people/Rickplayer/sounds/575804/
- sword: "Sword draw unsheathe" by SamsterBirdies, https://freesound.org/people/SamsterBirdies/sounds/581594/
- roar-void: "Demonic Voice" by colorsCrimsonTears, https://freesound.org/people/colorsCrimsonTears/sounds/585799/
- parry: "Parry SFX Idea.mp3" by Sam300Productions, https://freesound.org/people/Sam300Productions/sounds/611767/
- cry-beast: "Roar6.wav" by aarontheonly, https://freesound.org/people/aarontheonly/sounds/614012/
- beam-tongue: "whip and crack sound" by JayRom01, https://freesound.org/people/JayRom01/sounds/615761/
- hurt, kill, ping: "clank.wav" by Empiremonkey, https://freesound.org/people/Empiremonkey/sounds/616492/
- cab: "motorcycle drag racer muscle car dune buggy pass by medium speed bumpy ground nice.flac" by kyles, https://freesound.org/people/kyles/sounds/637719/
- gold: "Crystal Twinkle" by LaurenPonder, https://freesound.org/people/LaurenPonder/sounds/639429/
- mount, squeal, cry-bat: "Khủng Long 32" by SieuAmThanh, https://freesound.org/people/SieuAmThanh/sounds/640636/
- amb-skull, amb-forge: "desert_wind.wav" by DarkShroom, https://freesound.org/people/DarkShroom/sounds/645305/
- gunner: "machine_gun.wav" by mikobuntu, https://freesound.org/people/mikobuntu/sounds/648733/
- roar-forge: "Swing grunt.mp3" by DeqstersLab, https://freesound.org/people/DeqstersLab/sounds/661242/
- roar-skull: "Roaring Beast" by rsmck, https://freesound.org/people/rsmck/sounds/687315/
- amb-void: "Planetary 6" by Kronek9, https://freesound.org/people/Kronek9/sounds/702668/
- select: "Unsheathing sword, slow, dramatic.wav" by mht23SD, https://freesound.org/people/mht23SD/sounds/707339/
- roar-swamp: "Booga Booga War Horn Variant 4" by Palaniru, https://freesound.org/people/Palaniru/sounds/720204/
- wreck, cry-wheel, fist: "Door Metal Slam 01" by jemaillard, https://freesound.org/people/jemaillard/sounds/724095/
- hurt, wreck: "Sword Impact" by velcronator, https://freesound.org/people/velcronator/sounds/733887/
- beam-tongue, spit: "Slime Attack 1" by qubodup, https://freesound.org/people/qubodup/sounds/751338/
- radio: "Walkie-talkie end of transmission" by LukaCafuka, https://freesound.org/people/LukaCafuka/sounds/760245/
- parry, cry-wheel: "Metal_Sword_Parry_Impact_Hit_4" by chungkury, https://freesound.org/people/chungkury/sounds/760636/
- fall, boom, huge, beam-stick: "Retro Bit Explosion" by qubodup, https://freesound.org/people/qubodup/sounds/814052/
- amb-chrome: "Atmosphere_SciFi_Bunker_Loop_Stereo" by Nox_Sound, https://freesound.org/people/Nox_Sound/sounds/817225/
- roar-forge: "Closeup Thunder Strike 01" by loganzsound, https://freesound.org/people/loganzsound/sounds/840628/
- zap, melt, hum: "Tesla Tower Zap - Electric Zap Short - Game SFX" by el_boss, https://freesound.org/people/el_boss/sounds/853286/
- shot-0, shot-1: "8-Bit Laser Shot" by Qvantor, https://freesound.org/people/Qvantor/sounds/878328/
- ring: "Cartoon Wink Sparkle" by Qvantor, https://freesound.org/people/Qvantor/sounds/880770/
- beam-light: "Laser Beam Continuous" by Qvantor, https://freesound.org/people/Qvantor/sounds/881254/
- beam-amp: "Tesla Coil Arc" by Qvantor, https://freesound.org/people/Qvantor/sounds/881275/
- zap: "Lightning Gun Shot" by Qvantor, https://freesound.org/people/Qvantor/sounds/881279/
- power: "Force Field Power Up" by Qvantor, https://freesound.org/people/Qvantor/sounds/886823/
- gore, gore-big, gore-bone: "death_blood_splatter.mp3" by minian89, https://freesound.org/people/minian89/sounds/195954/
- gore, gore-big, gore-bone: "Splattt.mp3" by SlykMrByches, https://freesound.org/people/SlykMrByches/sounds/55234/
- gore, gore-big, gore-huge: "Gore Impact - LOT OF HEART" by magnuswaker, https://freesound.org/people/magnuswaker/sounds/641046/
- gore, gore-big: "VERY LOUD Splat.wav" by deleted_user_3277771, https://freesound.org/people/deleted_user_3277771/sounds/176549/
- gore-big, gore-huge: "VERY LOUD Eviscerating.wav" by deleted_user_3277771, https://freesound.org/people/deleted_user_3277771/sounds/176547/
- gore-big, gore-huge: "Splatter - body falling apart.wav" by Aegersum, https://freesound.org/people/Aegersum/sounds/344904/
- gore-big, gore-huge: "goreSplat.wav" by ThefitzyG, https://freesound.org/people/ThefitzyG/sounds/414296/
- gore-bone: "Bone Crunch Fast.wav" by BrassKnucklesFilms, https://freesound.org/people/BrassKnucklesFilms/sounds/192146/
- gore-bone: "Hard Candy / Bone Crunch" by clif_creates, https://freesound.org/people/clif_creates/sounds/392883/
- gore-bone: "Necksnap_build.wav" by danielrutterfilms, https://freesound.org/people/danielrutterfilms/sounds/134025/
- horn, cheer: the city game's own mws-horn-1/-2 and mws-cheer-1/-2 (credited above). gong, orb, hum and the whoosh of a near miss are made from scratch.

<!-- MUSIC (written by tools/music/band.py) -->
## The music (assets/music/jb-*, mc-* and the drop-ins named in docs/SOUND-SOURCES-MUSIC.md)
Real recordings by the artists below, each under the licence named (https://creativecommons.org/licenses/by/4.0/ and its older versions, https://creativecommons.org/licenses/by-sa/4.0/, https://creativecommons.org/publicdomain/zero/1.0/). Cut to length, faded and levelled by us. Every song with its own link: docs/SOUND-SOURCES-MUSIC.md. The same credits are on the game's About card.

- **1000 Handz** (freemusicarchive.org): CC BY 4.0: "Brass Railing", "First Funk", "Fun House", "Incursion", "Kyoto", "Midnight Circuit", "Nightcrawler", "Rearview", "Shogun", "Special Forces", "Superwave", "The Alchemist", "Water Cooler"
- **Advent Chamber Orchestra** (freemusicarchive.org): CC BY-SA 3.0: "Mozart - Eine Kleine Nachtmusik allegro"
- **CleytonKauffman** (opengameart.org): CC0: "Underwater Theme"
- **cynicmusic** (opengameart.org): CC0: "Battle Theme A", "Town Theme RPG"
- **David J. Barrios** (freemusicarchive.org): CC BY 4.0: "Epic Instrumental Melodic Metal - "IGNISERRATA""
- **Echo Fury** (freemusicarchive.org): CC BY-SA 4.0: "Burning In My Heart", "Gear Crush", "Static"
- **Geoff Harvey (Purple Planet Music)** (freemusicarchive.org): CC BY 4.0: "Action Strike", "Battle Plan", "Candy Club", "Carry on Smiling", "Catalyst", "Chainsaw", "Chase Me", "Chill Factor", "Coconut Island", "Cool Struttin'", "Curse of the Manor", "Dance Of Death", "Dark Goddess", "Dreaming in the Stars", "Electro Motion", "Elimination Round", "Epic Day of Reckoning", "Get Happy", "Get Jazz", "Haunted", "Heavy Brigade", "Hubbub", "Illuminati Conspiracy", "Indonesian Epic", "Jump Up", "Just Snooping Around", "Last Minute Rush", "Lazy Days", "Light Em Up", "Light Tribal Dance", "Lounge Lizard", "Lucky Go Lightly", "Make It So", "Making Light Work", "Mass Mania", "Meat Grinder", "Midnight in the Chapel", "Molten Alloy", "Mouse Investigation", "New York Skyline", "Nuclear Fusion", "Off to work we go", "Olympian", "On the Loose", "Playdate", "Playing In The Sun", "Plucky Comedy", "Possessed Doll", "Predator", "Protection Racket", "Reach For The Sky", "Rescue Mission", "Resist the Zombies", "Riddle of the Old Library", "Rise Above", "Shenanigans", "Smile On", "Sneaky Jazz Loop", "Soft Shoe Shuffle", "Soul Food", "Spirit Of Success", "Take Four", "Teaching Monkeys", "Telling the Story", "The Big Score", "The Fun Train", "The Getaway", "The View from the Castle", "Toys On the Run", "Trail Of The Incas", "Victory", "Welcome to the Plaza"
- **HoliznaCC0** (freemusicarchive.org): CC0: "Make Funk"
- **Jahzzar** (freemusicarchive.org): CC BY-SA 3.0: "Siesta"; CC BY-SA 4.0: "Take Me Higher"
- **Jason Shaw (Audionautix)** (audionautix.com): CC BY 4.0: "Pentagram"
- **John Bartmann** (freemusicarchive.org): CC BY 4.0: "Delorean Takes Flight", "FWD BK BK KICK", "Let's Skate The Prom", "Polygon Skies", "Rock And Recess", "Space Age Boogie Machine", "Strike At The Heart", "Superbike XXL", "Under The Gun"; CC0: "Elderberry Flavored Game Disco", "Four Grown Men In A Garage", "Gameshow Brazz", "Groovy Dadness", "Happy African Village", "Hardcore Orchestral Dubstep", "Jazzy Detective", "Safari Time", "Uncle Funkster"
- **Joseph Sacco** (freemusicarchive.org): CC BY 4.0: "Digital Drive"
- **Kevin MacLeod** (incompetech.com): CC BY 4.0: "Accralate", "Adventures in Adventureland", "Aggressor", "Artifact", "Aurea Carmina", "Backbay Lounge", "Beachfront Celebration", "Black Vortex", "Boogie Party", "BossaBossa", "Burn The World Waltz", "Call to Adventure", "Celtic Impulse", "Cheery Monday", "Clash Defiant", "Cool Rock", "Cretaceous Dawn", "Cuban Sandwich", "Danger Storm", "Deadly Roulette", "Dentaneosuchus Hunt", "Desert City", "Disco con Tutti", "Disco Medusae", "Drankin Song", "EDM Detection Mode", "Exhilarate", "Exotic Battle", "Failing Defense", "Five Armies", "Four Beers' Polka", "Funkorama", "Glitter Blast", "Gloom Horizon", "Griphop", "Hall of the Mountain King", "Happy Bee - Surf", "Heroic Reception", "Hidden Wonders", "Highlight Reel", "Hot Pursuit", "Island Meet and Greet", "Jingle Bells", "Killers", "Lobby Time", "Local Forecast - Elevator", "Malicious", "Malt Shop Bop", "Maple Leaf Rag", "Marty Gots a Plan", "Master of the Feast", "Metalmania", "Mystery Bazaar", "Neolith", "Newer Wave", "Night Cave", "Night in Venice", "No Frills Salsa", "Obliteration", "OctoBlues", "On Hold for You", "Paradise Found", "Poppers and Prosecco", "Private Eye", "Raving Energy (faster)", "River Valley Breakdown", "Rollin at 5", "Royal Banana", "Run Amok", "Sauropod Spotting", "Smoking Gun", "Smooth Lovin", "Spy Glass", "Spy Groove", "Stoneworld Battle", "Surf Shimmy", "The Curtain Rises", "Ultralounge", "Unholy Knight", "Up on a Housetop", "Vadodora", "Voltaic", "Wepa", "Whiskey on the Mississippi", "Who Likes to Party", "Winner Winner!", "Zanzibar", "Zazie"
- **Lemon Knife** (freemusicarchive.org): CC BY 4.0: "Diplomat Motel (Instrumental)", "Zen in Motion (Instrumental)"
- **Loyalty Freak Music** (freemusicarchive.org): CC0: "Dance Robot ACTIVATE", "Ghost Surf Rock", "Last Energy For The Day"
- **maxstack** (opengameart.org): CC BY-SA 3.0: "Through Space"
- **Mr Smith** (freemusicarchive.org): CC BY 4.0: "AB-CD", "Action", "Badass", "Badlands", "Barn Party", "Chi Town Funk", "Cool Beans", "Dark n Funky", "Dirty Beat", "Django", "Dog Town Hustle", "Drive 5", "Gearing Up", "Hellafunk", "Jungle Fever", "Jungle Walk", "Kick It", "Neo Soul", "Punk Rock Holiday", "Ranchero", "Rat Rod", "Raw", "Run Hard", "Shanty", "Sidewinder", "Stomp", "The  New West", "The Job", "Two Step Daisy Duke", "Western Drift", "Zoot"
- **Scott Joplin** (freemusicarchive.org): PD: "The Entertainer (1902, piano roll)"
- **Shane Ivers** (freemusicarchive.org): CC BY 4.0: "Al Andalus", "Bossy Boots", "Happy Clappy Ukulele", "It's Not Over 'Til The Bossa Nova"
- **Six Umbrellas** (freemusicarchive.org): CC BY-SA 4.0: "Monument"
- **Sláinte** (freemusicarchive.org): CC BY-SA 3.0: "Denis Murphy's Polka. I'll Tell Me Ma. John Ryan's Polka", "Maid Behind the Bar"
- **Soularflair** (freemusicarchive.org): CC BY 4.0: "SHADENFREUDE OVERDRIVE (rock/metal, instrumental)", "The Department Of Just Us (metal, progressive, instrumental)"
- **Tommaso Motteran** (freemusicarchive.org): CC BY 4.0: "Japanese Progressive Metal Battle Music | Sci-Fi Fantasy"
- **Tri-Tachyon** (freemusicarchive.org): CC BY 4.0: "Digital Mk. 2"
- **U.S. Army Blues** (freemusicarchive.org): PD: "Main Stem"
- **Veslair music** (freemusicarchive.org): CC BY 4.0: "Elves on Roller Skates", "Snowball Skirmish", "Velvet Snowfall"
<!-- /MUSIC -->

## Mega Mylo: sound effects
From Freesound.org, all CC0 1.0 (public domain); cut, layered, pitched and packed into assets/music/mega-sfx.mp3 by tools/mega/sounds.py. Nothing is taken from another game. Credited anyway, with thanks:
- Qvantor: 8-Bit Explosion (878324), 8-Bit Hit (878322), Glitch Whoosh (881743)
- JapanYoshiTheGamer: 8-bit Cymbal + Kick or Impact (361259)
- plasterbrain: Enemy Destroyed (394466)
- SomeGuy22: 8-Bit Cannon Fire (519005), 8-Bit Powerup (431329)
- kutejnikov: Explosion (522209)
- suntemple: Retro Bonus Pickup SFX  (253172), Retro "Accomplished" SFX (253177)
- LilMati: Retro, Coin 03.wav (402767), Retro, Laser Shots.wav (453063), Retro, Laser Shot 03.wav (414885), Retro, Bubble Shot 02.wav (703887), Retro, Laser Shot 04.wav (414888), Retro, Laser Shot 02.wav (414886), Retro, Bomb Explosion (522572), Retro, Explosion 05.wav (441497), Retro, Space Explosion Or Death Sound Effect.wav (515005), Retro, Explosion 02.wav (403298)
- n_audioman: Coin/Pickup01.wav (276347)
- SignatureSoundsOrg: PS1 Pick up SFX 9 (869696)
- CogFireStudios: pickup powerup arcade nes (676818)
- Tissman: simple power up.wav (455857), gun9.wav (456169)
- G.M_Isaac: 8-Bit Game Power Up (866019)
- hotpin7: 8-bit "pli-pli-pli-plim" ARP (818671)
- colorsCrimsonTears: Power Boost (585803), Slash - Rpg (580307)
- mistertoenails: Laser charge and fire (671543)
- Bachsambora: Bullet-scifi (752035)
- KitsuneFaroe: Shooting Star (833971)
- OwlStorm: Retro video game sfx - Whimper (404738), Retro video game sfx - Tiny Explosion (404760)
- jeckkech: projectile.wav (391660)
- Daleonfire: Laser2 (505235)
- Jofae: Game - Style Shot (Noise) (363151), Retro Gun Shot (363698), Retro Explosion (368591)
- SamsterBirdies: Electronic door locking (758567)
- magnuswaker: Metal Scrape (530075)
- Autobot8299: Industrial Lever (835550)
- Joachim_Berger: Panel.ogg (660527)
- rubberduck9999: hydraulic office chair moving effect 03 (678454)
- stumpbutt: retro explosion 4 sfx (630060)
- CAT-FOX_ALEX: Impact-Retro Explosion 1 (859026)
- qubodup: Retro Bit Explosion (814052)
- modusmogulus: Retro Small Bomb Explosion (792520)
- runningmind: explosion_enemy.wav (387862)
- EVRetro: 8-bit damage sound.wav (501104)
- cabled_mess: Lose_C_04 (350988), Hurt_C_09 (350927)
- GameAudio: Spacey Teleport Rip 2 (220165)
- BrickDeveloper171: Charge up 2 (610562)
- Iridiuss: Energy/magic shot (519414)
- StavSounds: laser-charge.wav (701702)
- newagesoup: power-down-01.wav (348249)
- JoMungus: Large dog barking (719810), exe2be: Single bark of a dog (535457), gionui: Slow Heartbeat - Deep Steady Pulse (877805), IanStarGem: ambience 1.wav (478805)

## Mega Mylo: voices
Made with fish.audio text-to-speech in its own library voices (no real person, no known character is imitated).

## MP3 decoder
- **minimp3** by lieff (github.com/lieff/minimp3, CC0 1.0), as WebAssembly: src/mp3.js, tools/mp3.
