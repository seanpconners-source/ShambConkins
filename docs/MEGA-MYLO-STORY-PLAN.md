# Mega Mylo: the ending, version three, "You get up" (plan, Jan 1, 2027, second round)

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
THE ROUGH CUT he sees: tools/mega/rock-bottom/ (inject.js = the shots as extra EL.SHOT entries + their look, film.mjs films them out of a normal build, look.mjs = single pictures, rec.mjs / proc.mjs = the draft voices,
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
