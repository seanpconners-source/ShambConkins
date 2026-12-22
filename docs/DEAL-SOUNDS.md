# Deal or No Deal: the sounds

All real since Dec 22 (owner's downloads): the Wii game's sounds (Sounds Resource, 48 kHz: the host, crowd, effects), the arcade
game's music (khinsider) and 17 cues of the TV show (soundboard.com). `python3 -I tools/gameshow/deal-sounds.py <unzipped folder>`
makes every `assets/music/deal-*.mp3`; its tables say which file plays where. Originals: `assets/originals/music/deal/`.
The words were read by two speech-to-text models, not by ear. Unsure: the end of "All the way down to one penny" (cheering over it).

The host's voice: only his real recordings, listed line by line in `src/data/dealLines.js` (`~<file>|the words`). Nothing is
generated in his voice, names included: "Please say hello to our next player" plays while the name comes up on the screen.

## Still captions (a real clip of any of these can go in)

How are you feeling? / Are you ready to change your life? / What would you do with a million dollars? / Who did you bring with you
tonight? / That one hurt. / The million dollars is gone. / There's the phone. / what the Banker says / No deal! / We have a deal! /
the break and the welcome back / Let's see how good a deal you made. / You made a great deal! / Two cases left. / One million
dollars! / Congratulations! / Thanks for watching, good night.

Not used: the minigame and challenge explanations, the Mii voices, the menu clicks, the arcade theme and its Game Over music.
