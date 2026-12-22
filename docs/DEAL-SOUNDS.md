# Deal or No Deal: sounds to find

Drop a file with exactly this name into `assets/music/` and the game uses it at the next build. Nothing else to change. Until then
the show has its own synth music and effects, and the lines are captions. Any length is fine; Claude trims and levels them.

## Music and crowd

| File | Where it plays |
|---|---|
| `deal-theme.mp3` | the opening, each contestant's entrance, our commercial on the other shows |
| `deal-stairs.mp3` | the models coming down the steps, picking your case |
| `deal-bed.mp3` / `deal-bed-mid.mp3` / `deal-bed-high.mp3` | opening cases: rounds 1-3 / 4-5 / 6-9 (the show had three pieces from season 3 on) |
| `deal-call.mp3` | the lights go down, the Banker is on the phone |
| `deal-deal.mp3` / `deal-nodeal.mp3` | right after DEAL / NO DEAL |
| `deal-final.mp3` | the last case |
| `deal-win.mp3` / `deal-lose.mp3` | how it ended |
| `deal-applause.mp3`, `deal-cheer.mp3`, `deal-aww.mp3`, `deal-ooh.mp3` | the crowd |

## Effects

`deal-sfx-ring` (the Banker's phone), `-latch` (a case opening), `-good`, `-bad`, `-million` (the million is gone), `-dark` (an
amount going out on the board), `-pick`, `-lights` (the lights going down), `-offer` (the offer coming up), `-lid` (the glass lid
closing), `-button` (DEAL). All `.mp3`.

## The host's real lines

One clip per file, just him saying it. Close wording is fine: tell Claude the exact words so the caption matches.

| File | Line |
|---|---|
| `deal-howie-one-question.mp3` | No trivia. No stunts. Just one question. |
| `deal-howie-welcome.mp3` | Welcome to Deal or No Deal! I'm Howie Mandel. |
| `deal-howie-ladies.mp3` | Ladies... the cases, please! |
| `deal-howie-hi-howie.mp3` | Hi, Howie! |
| `deal-howie-hello-ladies.mp3` | Hello, ladies. |
| `deal-howie-rules-1.mp3` | Twenty-six sealed cases, and in every one a different amount of money. From one penny... to one million dollars. |
| `deal-howie-rules-2.mp3` | Nobody up here knows what's in them. Not the models, not me, and not the Banker. |
| `deal-howie-come-out.mp3` | Let's meet somebody who could leave here a millionaire. |
| `deal-howie-how-are-you-feeling.mp3` | How are you feeling? |
| `deal-howie-change-your-life.mp3` | Are you ready to change your life? |
| `deal-howie-what-would-you-do.mp3` | What would you do with a million dollars? |
| `deal-howie-who-did-you-bring.mp3` | And who did you bring with you tonight? |
| `deal-howie-pick-a-case.mp3` | Pick the one case you think has the million dollars. |
| `deal-howie-that-case-is-yours.mp3` | That case is yours. It stays right here until the end. |
| `deal-howie-open-the-case.mp3` | Open the case. |
| `deal-howie-open-it-up.mp3` | Open it up! |
| `deal-howie-lets-see-it.mp3` | Let's see it. |
| `deal-howie-thats-what-we-want.mp3` | That's what we want to see! |
| `deal-howie-great-case.mp3` | Great case! |
| `deal-howie-that-hurt.mp3` | Ohhh. That one hurt. |
| `deal-howie-not-what-you-wanted.mp3` | That is not what you wanted. |
| `deal-howie-million-gone.mp3` | The million dollars... is gone. |
| `deal-howie-start-opening.mp3` | Let's start opening cases. |
| `deal-howie-not-in-yours.mp3` | Remember: whatever is in those cases is not in yours. |
| `deal-howie-one-more-case.mp3` | One more case, and the Banker calls. |
| `deal-howie-theres-the-phone.mp3` | There's the phone. |
| `deal-howie-hello.mp3` | Hello? |
| `deal-howie-yes-sir.mp3` | Yes, sir. |
| `deal-howie-the-offer-is.mp3` | The Banker's offer is... |
| `deal-howie-deal-or-no-deal.mp3` | Deal... or no deal? |
| `deal-howie-what-do-they-think.mp3` | Talk to your people. What do they think? |
| `deal-howie-no-deal.mp3` | No deal! Let's keep going. |
| `deal-howie-no-deal-2.mp3` | All right! No deal! |
| `deal-howie-we-have-a-deal.mp3` | We have a deal! |
| `deal-howie-right-after-this.mp3` | The question is: deal, or no deal? We'll find out right after this. |
| `deal-howie-welcome-back.mp3` | Welcome back. The offer is on the table. |
| `deal-howie-good-deal.mp3` | Let's see how good a deal you made. |
| `deal-howie-would-have-been.mp3` | The next offer would have been... |
| `deal-howie-open-your-case.mp3` | Let's open your case. |
| `deal-howie-great-deal.mp3` | You made a great deal! |
| `deal-howie-two-cases-left.mp3` | Two cases left. Yours, and that one. |
| `deal-howie-keep-or-swap.mp3` | You can keep your case, or trade it for the last one up there. What do you want to do? |
| `deal-howie-one-million-dollars.mp3` | One! Million! Dollars! |
| `deal-howie-congratulations.mp3` | What a night! Congratulations! |
| `deal-howie-good-night.mp3` | Thanks for watching Deal or No Deal. Good night, everybody! |

## Where the real ones are (owner's links, Dec 22)

All of these ask for a human check before a download, so the owner downloads them and Claude imports them. Use the best-quality copy.

| Source | What it has |
|---|---|
| sounds.spriters-resource.com/wii/dealornodeal | the Wii game's sounds, voices included (contents not seen yet): first choice |
| downloads.khinsider.com, album deal-or-no-deal-arcade-gamerip-2007 | the arcade game's music (track list not seen yet) |
| 101soundboards.com boards 35203 and 28512 | not seen yet |
| soundboard.com/sb/Deal_Or_No_Deal_sounds | 17 tracks, mapped below by title (not heard yet) |

| soundboard.com track | File |
|---|---|
| Theme Song (or its alternate) | `deal-theme` |
| Continue music | `deal-nodeal` |
| Thinking music / alternate / Big money thinking cue | `deal-bed` / `deal-bed-mid` / `deal-bed-high` |
| The banker is calling - phone | `deal-sfx-ring` |
| Bank made a large offer / small offer | `deal-sfx-offer` (large; the small one needs its own slot) |
| Case is being opened | `deal-sfx-latch` |
| Small case opened | `deal-sfx-good` |
| Big amount gone / Thud when big amount is revealed | `deal-sfx-million` / `deal-sfx-bad` |
| Board at first when all money is there | `deal-stairs` or a new board cue, by ear |
| Case picked cue | `deal-sfx-pick` |
| Deal! player takes banks offer / Deal cue | `deal-deal` / `deal-sfx-button` |

The host's voice: only his real recorded clips go in. No generated lines in his voice.
