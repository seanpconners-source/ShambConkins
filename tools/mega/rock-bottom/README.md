# The rock bottom scene of Mega Mylo, a try (Jan 1, 2027, second cut)
Not part of the game: it waits for Sean's yes (docs/MEGA-MYLO-STORY-PLAN.md, first part = version four). The files are copies of the scripts as they were used, paths and all (S = the scratch folder with the python environment;
SHAMB_URL = a served build). inject.js = the scene: extra shots for engines/mega/endLive.js (rbstep, rb1..rb3, rbbot, rbsnap, rbstand), how they look, and the order SCENES.rb; it is run in the page before the game
starts. lines.mjs = the new lines, rec.mjs = their draft takes (fish.audio, free model, from the project root), proc.mjs = finished like the game's own clips -> voices.json (PICK = which take, from, to), spk.py = pitch and how alike a
voice is to Mylo's ordinary lines (ref.json = the average of them), film.mjs WxH out.webm secs = filmed with sound out of a build, look.mjs = single pictures of a shot, page.mjs = the page he decides on.
The takes: local-test-reports/mega-voices/rock-bottom-2/ (gitignored). If it is a yes: shots -> endLive.js, looks -> endLook.js, lines -> data/megaStory.js + the usual voice steps, and `rb1..rb3` becomes something you PLAY.
