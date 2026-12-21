# Who Wants to Be a Millionaire: sounds and Regis's voice

## Show music and stings (`assets/music/wm-*.mp3`, 20 files)

These come from the Who Wants to Be a Millionaire soundboard by Julien Muggli (github.com/liozon/WhoWantsToBeAMillionaire-Soundboard,
MIT licence). They're byte copies of its `sounds/` folder (the board already matched their loudness, at about -10 LUFS
integrated). The game turns them down at play time, so the files themselves are never re-encoded.

| file | the show's cue |
|---|---|
| wm-theme | main theme (the open) |
| wm-lets-play | "Let's play" sting |
| wm-walk-on | contestant arriving (the walk-down) |
| wm-fastest | Fastest Finger First question bed |
| wm-new-question | lights to the centre: a new question |
| wm-question-select | question selection bed (2008 era, spare) |
| wm-bed-100 | question bed, $100 to $1,000 |
| wm-bed-2000 | question bed, $2,000 to $32,000 |
| wm-bed-64000 | question bed, $64,000 |
| wm-bed-125000 | question bed, $125,000 to $250,000 |
| wm-bed-500000 | question bed, $500,000 |
| wm-bed-1000000 | question bed, $1,000,000 |
| wm-final | final answer (the lock-in tension) |
| wm-correct | correct answer |
| wm-wrong | wrong answer |
| wm-fifty | 50:50 |
| wm-audience | Ask the Audience |
| wm-phone | Phone a Friend (with the clock) |
| wm-ask-host | Ask the Host (2010s lifeline, spare) |
| wm-commercial | into the commercial break |

## Regis's real lines (`assets/music/wm-regis-<key>.mp3`, 196 clips, about 17 minutes)

These are from the PlayStation game "Who Wants to Be a Millionaire: 2nd Edition", from 101soundboards.com board 47841. They're
byte copies, clean and dry studio voice with no music under them. The list with what each one says is in
`src/data/regisLines.js`.

## Regis's AI voice (fish.audio)

For anything he never recorded (character names, the questions, amounts), we train a **private** fish.audio voice on the
clips above, using the account's API key saved as a network secret for api.fish.audio. See `docs/FISH-AUDIO-VOICES.md` for the
key setup. Steps:

1. Pick the cleanest, longest clips.
2. Upload them with their transcripts to `POST https://api.fish.audio/model` (type tts, private).
3. Keep the returned model id in `VOICE_MODELS` (the Millionaire voice line list).
4. Make the lines with the free `s2.1-pro-free` model.

STATUS, Dec 20: the clips are in, but the key saved on the "USS Suite" cloud environment is refused (401 Invalid Token).
The owner needs to save a working key again in that environment's settings (Network secrets, host api.fish.audio).
