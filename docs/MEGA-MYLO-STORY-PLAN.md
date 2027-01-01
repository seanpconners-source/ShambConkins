# Mega Mylo: the ending, version four, "Nobody's dog" (Jan 1, 2027, third round): THIS ONE COUNTS

BUILT (Jan 1, 2027, on his "Done. Let's do it... This seems perfect!!"): it is in the game on branch claude/sharp-pascal-6n72hm, released only on his yes. His picks: voice A, Loki's three lines yes, Amber's "You're a good boy." spoken new with
her own fish.audio voice (NOT the real recording: "sounds off with the others"). How it is built: docs/AI_STATE.md, first paragraph. HIS CHANGES ON THE FILM (Jan 1): Bowlzo's "It's cool, little dude... I had a good run" out, Suckulon breaks him at once; "I'm all clogged with resin!"; Loki's bowl out of the talk in the bag ("Your bowl's still in the kitchen", "...It's still there?"); at the bottom Amber says both her lines again, "Oh. What a beautiful dog." "Whose is he?"; Suckulon stands on the floor. His words about version three: "Pretty good! Only thing? I want suckulon to ask 'what are you?' Because he's so powerful and he's like 'omg what are you?'. Maybe amber calls mylo a
good boy early on, add to that I got you line? Also I want mylo to not be white because he doesn't remember but because he's so enraged, so many strong feelings, that his power gets out of control which transforms him into
this white mega mylo... Also mylo shouldn't have a new voice entirely when he transforms, it should be the same voice just more calm and intense like goku ss3... Right now it sounds like a different guy... it's confusing".
He decides on the same page (slug 3debf00f-d6cd-4b83-a424-282cc18e2bb1, db `picks`, docs `rc-film rc-voice (A | B | none) rc-amber (yes | no) rc-loki (yes | no) rc-build (yes | almost) rc-0 .. rc-12`, v:'no' + t = a note).

WHAT STAYS FROM VERSION THREE (below): only Suckulon takes memories, no power in the armour; the promise ("Whatever he takes, kid, you get up"); Bowlzo's glass jams the machine; the last scream is GIVE THEM BACK!; Loki's goodbye.
WHAT IS NEW
1. MYLO NEVER FORGETS, not for a second (KC: "you still remember us. Somebody has to."). Suckulon takes MYLO OUT OF THE OTHERS and swallows that himself: "Everything they ever knew about you. I will swallow it myself. And you will
   watch." Mylo counts who still knows him: "Sean. KC. Amber." / "KC. Amber." / "Please. Not her." (each = its picture, its old recording, the colour runs out; Loki is not in it, he is gone already).
2. ROCK BOTTOM: the photograph with the empty spot (gate-3, it stays where it is now): "There. Now nobody in the world knows you. As if you had never been born." Amber, gray: "Whose is he?" (her line out of bag-2, once more) "Nobody's. He is
   nobody's dog." "They all stood in front of you. And now they are gone. Because you were too afraid."
3. WHITE = RAGE: everybody he loves flashes by, faster and faster, with his heart; he says what he had screamed before, quietly: "Give them back." Stones rise, lightning, white and blue flicker, he can't control it; the suction turns round and pushes the
   machine away: "All that power... Where is it coming from?" last-2 with the narrator: "Everything he ever felt comes up at once. The fear. The love. The rage. And he can't hold it back anymore." gate-4 (no scream, thunder). Quiet.
4. AMBER'S WORDS COME BACK: home-2 "Hey. It's only the closet. I've got you." + "You're a good boy." (her own recording to the dogs, recording-amber.m4a 40.02 - 41.01 s, only with his yes). At the end white Mylo to her: "I've got you." Suckulon, afraid: "What...
   What are you?" "A good boy." (gate-5). The narrator's "And Amber tells him he's a good boy anyway." in home-2 goes, she says it herself (cut the clip, don't record it again).
5. WHITE MYLO'S VOICE = MYLO'S OWN. Measured with two speaker models against his ordinary lines (they score .71 / .71 among themselves): the white lines in the game now .20 / .31 = another person. New takes .79 / .79 (A, wb-1, 120 Hz, in the film) and
   .85 / .86 (B, wd-0). NO pitch shift, NO throat change, no "deep" in the direction. What worked: all his white lines in ONE take, "[calm, controlled, quiet fury held back, every word certain]" (A) or a first sentence "I'm not shaking anymore." (B), then cut apart; only
   close to the microphone + one soft echo (WHITE in tools/mega/rock-bottom/proc.mjs). tools/mega/white_voice.py and the effect `white` are gone; the lines in CAST.mylo.by have the effect `calm`.
OUT, besides the lines of version three: "Morning. Now nobody remembers. Not even you.", "Move. You don't even know her name.", the narrator's lines about the forgotten promise, gate-3's three lines, "What is that? What are you?" (new take, afraid).
THE PRICE (last-1): "Stop! Everything she ever knew about you is inside me! Destroy me, and it's gone!" "I know." (without the photograph, that one is used up at the bottom).
THE ROUGH CUT (gone now, it is in the history: commit 0fbb98d3): tools/mega/rock-bottom/ (inject.js = the shots rbstep, rb1..rb3, rbbot, rbsnap, rbstand + their look + the order; lines.mjs, rec.mjs, proc.mjs = draft voices; spk.py = how alike two voices are; film.mjs, look.mjs, page.mjs).

---- version three, "You get up" (the second round; what version four doesn't change is still true) ----

## The ending, version three, "You get up" (plan, Jan 1, 2027, second round)

NOTHING of this is in the game yet. His words: "I like the fixes you've made. The power isn't sitting right with me. So the bag makes everyone forget but also the power makes everyone forget. Can we just
tie it all into something suckulon is doing... Then before he transforms needs to be absolute rock bottom end of the line... help me nail this down". He decides on the same page as before (docs `rb-film rb-1 .. rb-11
rb-loki rb-build` in db `picks` of 3debf00f-d6cd-4b83-a424-282cc18e2bb1; rb-build p = yes | almost, rb-loki p = yes | no, v:'no' + t = a note). He had picked bark B there: done.

ONE RULE: SUCKULON TAKES MEMORIES, NOTHING ELSE DOES. No power in the armour, nobody mentions one. What he takes from people goes into the bag and comes back when it opens. What they remember about MYLO he
swallows himself, out of spite: whoever destroys him destroys that too. That is the price, it is Suckulon's last dirty trick, and Mylo pays it with open eyes, with the player's own finger.
WHY HE TURNS WHITE: taking is the only weapon Suckulon has. He takes his colour, his memories, his name and, because he never misses a spot, his fear. Nothing is left to take and he still stands there. What comes out
of him is the bark he never dared. What is left = what Amber told him every time he hid behind the couch: a good boy.
THE PROMISE (loki-end): "Whatever he takes, kid, you get up. Promise me." Planted long ago: open-3 "Get up, Mylo... Why can't I move?", fall-1 "Get... up. Get up!". He keeps it without remembering it.
ORDER: promise (Loki's level) -> "as if you had never been born" -> Bowlzo (his glass jams the machine, played) -> KC -> rage (played) -> Loki (paws, bowl, embrace it, "It was never the vacuum you were afraid of." / "No. I'm afraid of
losing them.") goes -> nobody is left to stand in front of him, so HE stands in front of Amber, as Loki once did (pup-2) -> he holds, and loses them by name: Sean. KC. Loki. Amber. (each = its picture, its own old recording, the
colour runs out) -> himself -> morning, Suckulon has won -> "But he gets up." -> he stands in front of a woman he doesn't know: "Get behind me." / "Move. You don't even know her name." / "No." / "Then what are you?" / "A good boy."
(her and Sean's faces in his eye: it all comes back) -> white level as it is -> the price (last-1, then the burning photograph gate-3), "I know." -> the bark -> home as it is.
OUT: "That armor has one last power", "But it costs more than I could ever pay", gate-3's first two lines, "NO. They can forget me! But I will NEVER FORGET THEM!".
NEW PICTURES: none. New lines: about 24, three of them Loki's (only with his yes). PLAYED LATER: in "he holds" the player keeps him in place while the screen loses things: weapons, colour, music, the name next to the health bar.
THE ROUGH CUT he saw (history): tools/mega/rock-bottom/ (inject.js = the shots as extra EL.SHOT entries + their look, film.mjs films them out of a normal build, look.mjs = single pictures, rec.mjs / proc.mjs = the draft voices,
free model). If he says yes, the shots move into engines/mega/endLive.js + endLook.js.

---- the first round (older, still true: the world, the voice) ----

# The story made clear (first round, Jan 1, 2027)

Nothing of this is in the game yet. Sean picks and comments on the page "Mega Mylo story plan":
https://claude.ai/artifact/8eVK5AD4dgQTjitGEP9Goi (slug 3debf00f-d6cd-4b83-a424-282cc18e2bb1, db collection `picks`, docs
`world movies sketch way e1..e11 bowlzo voice bark`, each {p = his pick, v:'no' = wants a change, t = his words}).
Made by a script from the scene pictures; the new lines are written out there, word for word.

His question (Jan 1): "The ending still is clunky for me... are they in the bag outside the bag is the bag part of the vacuum who are all the people...
How can we make this more clear and better with the best stakes and payoff. Also mylo transformed should sound deeper and calmer but more intense... Less screaming. More badass."

## The world, in one breath
They are INSIDE Lord Suckulon from the end of level 1 to the end. Mouth (takes people) -> nine machines (grind up what people remember, he lives on it) -> the bag, his last stop
(whoever is empty ends up there, gray: everybody from Mylo's city, taken the same night) -> the bottom of the bag, where he can be anything, because it is his own body.
WHY THE WORLDS ARE MOVIES: it was movie night (the popcorn flies through scene-open-2). Those evenings are what he takes from Sean and Amber first; the dogs know every place from the couch.

## What is wrong with the ending (version two)
1. The price is too cheap: Mylo gives up being remembered, but Amber, Sean and KC have forgotten him already.
2. The same moment three times: somebody steps in front of him, is taken, he screams the name.
3. Mylo decides nothing. 4. The narrator explains the price at the very top.

## The new order ("Say it again"): two are taken, two give him something, then he gives everything. From loud to quiet.
Loki tells the price early (loki-end) -> Amber: "What a beautiful dog. Whose is he?" -> round 1 -> Bowlzo (his glass and resin jam the machine) -> round 2, he can't suck ->
KC -> rage, played, 20 s, not enough -> Loki (paws, bowl, "embrace it", what he is really afraid of: losing them) goes, Mylo does not scream ("Not mine.") ->
Amber's hand, "...Mylo." "Say it again." "Mylo." -> he lets her forget (photo), her words from the beginning come back -> silence -> "They can forget me." "I won't forget them." ->
white level as it is -> home, "...Mylo." = the name he gave away came back by itself.
Amber needs NO new recording (cut from what is there). New picture: one (scene-bag-3 once more in full color). KC gray in scene-gate-1 = the `drain` effect.
Loki gets four new lines: only with Sean's yes.

## White Mylo's voice
Three deeper versions of his four quiet lines (WORLD vocoder from his own calm takes: middle pitch 106 Hz today -> 76, 70, 67). Made by tools/mega/white_voice.py <take> <out.wav> <1 closer | 2 bigger | 3 storm> (needs numpy, scipy, pyworld). Takes used: 1pbea7j-203, 1prwlo7-203, 22whpa-206, 1qwlgrk-205.
The two new lines are spoken already (free model, still $0 on Jan 1, 2027, 4 requests at a time): local-test-reports/mega-voices/white-2027/ (gitignored), used: forget-10, wont-10;
direction that worked: [deep, slow, completely calm, cold certainty].
