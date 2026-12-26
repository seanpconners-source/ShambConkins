# Family Squabble: the real show's sounds

Owner, Dec 26 2026: "Sounds and music for feud game... Use these all where appropriate!!" All 46 sounds the search
"family feud" shows on https://www.myinstants.com/en/search/?name=family+feud were fetched, measured and compared; 27 are different
recordings worth using and every one of them is in the game. Untouched copies: assets/originals/music/feud-myinstants/<site name>.mp3.
Cut and levelled by `python3 tools/gameshow/feud-sounds.py` into assets/music/fam-<name>.mp3; where each one plays is in
src/engines/familySquabble.js (`has`, `cue`). A moment without its file falls back to the synth cue it had before.

| On the site | File (…/media/sounds/) | In the game | When it plays |
|---|---|---|---|
| Intro Family Feud | [intro-family-feud](https://www.myinstants.com/media/sounds/intro-family-feud.mp3) | fam-theme | the opening, while the logo and the two families come up (same recording: family-feud-2) |
| FAMILY FEUD INTRO THEME | [family-feud-intro-theme](https://www.myinstants.com/media/sounds/family-feud-intro-theme.mp3) | fam-theme2 | the goodbye and the end of the show |
| Family Feud Intro w/ Announcer | [family-feud-intro-w-announcer](https://www.myinstants.com/media/sounds/family-feud-intro-w-announcer.mp3) | fam-real-feud | "It's time to play Family Feud!" over the logo |
| Face Off | [face-off](https://www.myinstants.com/media/sounds/face-off.mp3) | fam-faceoff | two players walk to the buttons (rounds 1, 3, 5) |
| face off family feud 2 | [face-off-family-feud-2](https://www.myinstants.com/media/sounds/face-off-family-feud-2.mp3) | fam-faceoff-2 | the same, rounds 2 and 4; the start of the Quick Five |
| Family Feud Player mode | [family-feud-buzzer-sound-effect-2](https://www.myinstants.com/media/sounds/family-feud-buzzer-sound-effect-2.mp3) | fam-sfx-buzzer | somebody hits the button (same: family-feud-answer-buzzer, buzzed-in-family-feud-prob-wont-use) |
| Family Feud Survey Says | [family-feud-survey-says](https://www.myinstants.com/media/sounds/family-feud-survey-says.mp3) | fam-real-survey | about half of the times an answer goes to the board (same: ss2) |
| Family Feud Correct Sound Effect | [family-feud-correct-sound-effect](https://www.myinstants.com/media/sounds/family-feud-correct-sound-effect.mp3) | fam-sfx-ding | an answer turns over (same: family-feud-correct-answer, family-feud-correct-answer_uZtKMn5) |
| Family Feud YES Ding | [family-feud-good-answer](https://www.myinstants.com/media/sounds/family-feud-good-answer.mp3) | fam-sfx-top | the number one answer (same: family-feud) |
| family feud buzzer | [family-feud-strike-sfx_kN6Z99k](https://www.myinstants.com/media/sounds/family-feud-strike-sfx_kN6Z99k.mp3) | fam-sfx-buzz | a strike, a miss (same: family-feud-wrong-answer-buzzer, the-family-feud-buzzer-sound-effect, family-feud-wrong-sound-effect, family-feud-no-ding, family-feud-incorrect, wrongff) |
| Family Feud / Fortunes FAIL | [les-dennis-our-survey-said](https://www.myinstants.com/media/sounds/les-dennis-our-survey-said.mp3) | fam-real-oursurvey | three strikes in ten: "Our survey said..." uh-uh, the X lands on its buzzer |
| Estonian Family Feud Buzzer | [estonian-family-feud-buzzer](https://www.myinstants.com/media/sounds/estonian-family-feud-buzzer.mp3) | fam-sfx-nobody | the clock ran out on an answer |
| Family Feud - Intense | [family-feud-intense](https://www.myinstants.com/media/sounds/family-feud-intense.mp3) | fam-huddle | two strikes and the steal; under the Quick Five clock |
| Family Feud_Drum Roll | [family-feud-drum-roll](https://www.myinstants.com/media/sounds/family-feud-drum-roll.mp3) | fam-drumroll | before the steal is shown, and before the last Quick Five answer when it can still win |
| Family Feud_Round Win | [family-feud-round-win](https://www.myinstants.com/media/sounds/family-feud-round-win.mp3) | fam-roundwin | a family wins the round |
| Family feud Win Sound Effect | [family-feud-win-sound-effect](https://www.myinstants.com/media/sounds/family-feud-win-sound-effect.mp3) | fam-gamewin | a family wins the game (same: family-feud-sound-fx) |
| Family Feud Australia Theme | [family-feud-australia-theme](https://www.myinstants.com/media/sounds/family-feud-australia-theme.mp3) | fam-bumper | going to a commercial |
| Family Feud - Returning from Commercial | [family-feud-returning-from-commercial](https://www.myinstants.com/media/sounds/family-feud-returning-from-commercial.mp3) | fam-back | back from the commercial |
| family feud YOU SAID | [family-feud-you-said](https://www.myinstants.com/media/sounds/family-feud-you-said.mp3) | fam-sfx-said | an answer appears on the Quick Five board |
| Family Feud ding | [family-feud-ding](https://www.myinstants.com/media/sounds/family-feud-ding.mp3) | fam-sfx-points | its points |
| Feud Wrong | [feud-wrong](https://www.myinstants.com/media/sounds/feud-wrong.mp3) | fam-sfx-zero | nobody said it: zero |
| Family Feud Duplicate Answer | [family-feud-duplicate-answer](https://www.myinstants.com/media/sounds/family-feud-duplicate-answer.mp3) | fam-sfx-dup | that answer was already given |
| Family Feud NO Buzzer | [neg-portal2buzzer_2DIuFda](https://www.myinstants.com/media/sounds/neg-portal2buzzer_2DIuFda.mp3) | fam-sfx-timeup | the Quick Five clock runs out |
| Family Feud theme - After 1st Fast Money | [family-feud-theme-after-1st-fast-money](https://www.myinstants.com/media/sounds/family-feud-theme-after-1st-fast-money.mp3) | fam-between | between the two Quick Five players, and when it was not enough |
| fast money round win family feud | [fast-money-round-win-family-feud](https://www.myinstants.com/media/sounds/fast-money-round-win-family-feud.mp3) | fam-fastwin | 200 points: ten thousand dollars |
| family feud clap | [family-feud-clap](https://www.myinstants.com/media/sounds/family-feud-clap.mp3) | fam-cheer | one more take of the big cheers |
| naked grandma | [naked-grandma_SOq6RNZ](https://www.myinstants.com/media/sounds/naked-grandma_SOq6RNZ.mp3) | fam-real-grandma | when somebody answers "Naked grandma" (a guest family now does, sometimes) |

## Not used

- `family-feud-ph-correct-answer`, `family-feud-ph-incorrect-answer`: the Philippine show's sounds, recorded so quietly that only noise is left.
- `family-feud-binoy-pinoy-hahaha`: a man yelling, not a show sound.
- `caseoh-family-feud-crashout`: a streamer shouting over a game, fully distorted.
- `yes-sire`: a clip from the Philippine show with a line about suicide.
