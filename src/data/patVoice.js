// PAT SAJAK's lines for Wheel of Fortune (owner, Dec 21). Two kinds of take per line:
//  - REAL Pat clips from the Wii game (101soundboards board 44276, originals in assets/originals/music/wof-pat-wii/), copied by
//    tools/wof/pat-voice.mjs to assets/music/wof-pat-<slug>.mp3; the game plays one of them most of the time when a line has them.
//  - generated lines, made FREE with fish.audio (s2.1-pro-free) using real Pat clips as the voice sample (PAT_MOODS, like Regis; owner
//    approved the samples) -> assets/music/wof-v-<key>-<n>.mp3. takes 0 = real clips only.
// With no file the game shows the line as a caption for about as long as it would take. [key, text, takes, who, real [[slug,text]..], mood].
const VOICE_REF='94d48502db9d4c50a021fbf2e745e527';// "Pat Sajak Old" on fish.audio: the first stand-in, no longer used for Pat
const ANNOUNCER_REF='c8bacb39cd624721b8638ed8f2ec773e';// 'Sports Broadcast Announcer', the owner's pick; says every name too (tools/gameshow/announcer.mjs) (Charlie's part; Dec 23, owner: not the movie-trailer voice, not the Price Is Right one)
// the real clips each generated line is modelled on: [slug in wof-pat-wii, what he says]
const PAT_MOODS={
 host:[['hello-thank-you-charlie-thank-you-very-much',"Hello. Thank you, Charlie. Thank you very much."],['and-it-s-also-a-prize-puzzle-so-wow-a-lot-going-on-here',"And it's also a prize puzzle, so wow, a lot going on here."],['you-ended-up-in-second-place-but-still-with-a-tidy-sum-there',"You ended up in second place, but still with a tidy sum there."]],
 hype:[['jackpot-this-is-your-chance',"Jackpot! This is your chance."],['congratulations-you-ve-won-some-prizes-and-all-that-cash-as-well',"Congratulations! You've won some prizes, and all that cash as well."],['wow-jackpot',"Wow. Jackpot."]]};
const HYPE=new Set(['mystery-win','car-win','car-both','express-go','million-take','free-play','trip-win','toss-right','right','right-2','yes-3','yes-4','free-spin','top','bonus-intro','bonus-win','round-won','total','prize']);
const L=[];const add=(key,text,takes=1,who='pat')=>L.push([key,text,takes,who,[],HYPE.has(key)?'hype':'host']);
// the open
add('ann-open',"This is... Wheel... of... Fortune! And now, here are the stars of our show, Pat Sajak and Vanna White!",1,'ann');
add('hello',"Thank you, Charlie. Hi folks. Thank you very much.",0);add('welcome',"Welcome, everybody, to Wheel of Fortune.",0);
add('open-1',"Thank you so much. Vanna, you look lovely as always.",2);
add('open-2',"We have three terrific players with us today. Let's get right to it, and start with a toss-up.",2);
add('meet-1',"Let's meet our players.",1);add('meet-2',"So, tell us a little about yourself.",2);
add('react-1',"Well, good for you!",1);add('react-2',"How about that.",1);add('react-3',"Oh, I like that.",1);add('react-4',"Okay! Good luck to you.",1);
// toss-ups
add('toss-1',"Here's a toss-up, worth one thousand dollars. Here's the category.",2);add('toss-2',"Another toss-up, for one thousand dollars.",1);
add('toss-3',"This toss-up is worth two thousand dollars.",1);add('toss-right',"That's it!",2);add('toss-none',"Nobody got that one.",1);
add('toss-wrong',"No, I'm sorry.",2);
// rounds
add('vanna-trip',"Okay, Vanna, have a safe trip to the puzzle board.",0);add('cat-ba',"Before and after.",0);
add('round',"Here's the category. Let's go.",2);add('round-2',"Round two. Here's your puzzle.",1);add('round-3',"Let's play round three.",1);
add('spin',"Go ahead and spin.",3);add('spin-again',"Spin again.",2);add('your-turn',"It's your turn.",2);
add('yes-1',"Yes, there's one.",3);add('yes-2',"There are two!",3);add('yes-3',"Three of them!",2);add('yes-4',"Four!",1);add('keep',"Keep it going.",0);
add('no',"No, I'm sorry.",3);add('no-2',"Sorry, it's not up there.",2);add('called',"That letter's already been called.",1);
add('bankrupt',"Oh, bankrupt. I'm sorry.",3);add('lose',"Lose a turn. Too bad.",2);add('free-spin',"Free spin! Hang on to that.",1);
add('wild',"You picked up the wild card.",1);add('prize',"There's a trip on there. Call a letter.",1);add('top',"Oh, the top dollar! Call a letter.",2);
add('vowel',"You'd like to buy a vowel? Go ahead.",2);add('no-vowels',"There are no more vowels.",1);add('no-money',"You don't have enough to buy a vowel.",1);
add('solve',"Go ahead and solve the puzzle.",2);add('right',"That's right!",3);add('right-2',"You've got it!",2);add('wrong',"No, I'm sorry, that's not it.",2);
add('round-won',"Nice job!",2);add('house-min',"And we'll make that a thousand dollars, the house minimum.",1);
// breaks
add('break',"We'll be right back.",2);add('back',"Welcome back to Wheel of Fortune.",2);
// the speed-up
add('bell',"That's the bell, which means time is running short. I'll give the wheel a final spin. Vowels are worth nothing, consonants are worth what we land on plus a thousand dollars. Once the letters are up, you have three seconds to solve.",1);
add('pat-spin',"Here we go.",2);add('speed-vowel',"Vowels are worth nothing, but you still have the seconds.",0);add('speed-letter',"Call a letter.",2);add('speed-solve',"Solve it?",2);
// the bonus round
add('bonus-intro',"Let's go to the Bonus Round!",1);add('bonus-wheel',"Give the bonus wheel a spin and pick up an envelope.",1);
add('bonus-rstlne',"As always, you've got R, S, T, L, N and E.",1);add('bonus-pick',"Give me three more consonants and a vowel.",1);
add('bonus-wild',"And with the wild card, one more consonant.",1);add('bonus-go',"Ten seconds. Good luck.",1);
add('bonus-win',"You did it! Congratulations!",1);add('bonus-lose',"Ooh, I'm sorry.",1);add('bonus-open',"Let's see what was in the envelope.",1);
// the end
add('total',"What a game. Our champion today.",1);add('total-prizes',"Congratulations! You've won some prizes, and all that cash as well.",0);
add('second',"You ended up in second place, but still with a tidy sum there.",0);add('thanks',"Thanks for playing.",0);add('bye',"Thanks for watching, everybody. Good night!",2);
// the real show's running order (Dec 21, docs/WOF-REAL-SHOW.md): announcer intros, interviews, the $3,000 toss-up, the Mystery Round,
// the Prize Puzzle, the Express, and Pat's lines for every wedge on the 2010s wheel
add('ann-intro',"It's America's Game! Wheel of Fortune! Let's meet today's contestants.",1,'ann');
add('ann-c1',"Our first player...",1,'ann');add('ann-c2',"Our next player...",1,'ann');add('ann-c3',"And our third player...",1,'ann');// then the name
add('ann-stars',"And now, here are the stars of our show, Pat Sajak and Vanna White!",1,'ann');
add('chat-1',"Let's get to know our players a little bit.",1);
add('chat-q1',"So, what do you do for a living?",1);add('chat-q2',"Who's here cheering for you today?",1);
add('chat-q3',"What would you do if you won big today?",1);add('chat-q4',"Tell us something about yourself.",1);
add('chat-end',"All right. Let's play another toss-up.",1);
add('toss-4',"This toss-up is worth three thousand dollars, and the winner starts round four.",1);
add('toss-tie',"We have a tie! We'll break it with a toss-up.",1);
add('mystery-round',"This is the Mystery Round. There are two Mystery Wedges on the wheel. One is worth ten thousand dollars, and the other one is a Bankrupt.",1);
add('prize-puzzle',"This is our Prize Puzzle. Solve it, and you win a trip.",1);
add('express-round',"And the Express is on the wheel. Land on it, call a right letter, and you can hop aboard.",1);
add('round-4',"Round four. Here's the category.",1);
add('vanna-bumper',"Vanna and I will be right back.",1);
add('wild-land',"There's the Wild Card. Call a letter and it's yours.",1);add('gift-land',"The Gift Tag! Call a letter.",1);
add('car-land',"Half a car! Call a letter.",1);add('million-land',"Ooh, the Million Dollar Wedge. Call a letter.",1);
add('mystery-land',"The Mystery Wedge. A thousand dollars a letter.",1);add('express-land',"The Express! A thousand dollars a letter.",1);
add('free-play',"Free Play! Call a consonant for five hundred dollars, a vowel for free, or solve. No penalty.",1);
add('free-miss',"No, but it's Free Play, so keep going.",1);
add('gift-take',"You've got the Gift Tag. That's a thousand dollars toward a gift.",1);
add('car-half',"That's half a car. Pick up the other half!",1);add('car-both',"You've got both halves! Solve a puzzle and the car is yours.",1);
add('million-take',"You've got the Million Dollar Wedge. Hang on to it, and take it into the Bonus Round.",1);
add('mystery-ask',"Do you want to flip it over? Ten thousand dollars, or Bankrupt.",1);
add('mystery-win',"Ten thousand dollars!",1);add('mystery-safe',"Okay, play it safe. A thousand a letter.",1);
add('express-ask',"Would you like to hop aboard the Express? One miss, and it's Bankrupt.",1);
add('express-go',"All aboard the Express! Keep calling letters.",1);add('express-off',"Oh no, the Express goes off the rails.",1);
add('trip-win',"And you've won the trip!",1);add('car-win',"And with both halves, you've won the car!",1);
add('bonus-million',"And you still have the Million Dollar Wedge, so the hundred thousand dollar envelope becomes one million dollars.",1);
add('million-lost',"That Bankrupt means you'll lose the Million Dollar Wedge. Sorry.",0);add('bonus-spin',"Give it a good spin.",1);
// real Pat clips per line (slug in wof-pat-wii, his words as the caption)
const REAL={
 'prize-puzzle':[['and-it-s-a-prize-puzzle-on-top-of-that',"And it's a prize puzzle on top of that."]],
 'wild-land':[['choose-a-letter-in-the-puzzle-to-pick-up-that-wild-card',"Choose a letter in the puzzle to pick up that Wild Card."]],
 'mystery-safe':[['taking-the-safe-route-with-1000-per-letter',"Taking the safe route with a thousand per letter."]],
 'bonus-wild':[['remember-that-you-have-the-wild-card',"Remember that you have the Wild Card."]],
 'million-lost':[['that-bankrupt-means-you-ll-lose-the-1-000-000-wedge-sorry',"That Bankrupt means you'll lose the Million Dollar Wedge. Sorry."]],
 'express-go':[['you-can-stop-anytime',"You can stop anytime."]],
 hello:[['hello-thank-you-charlie-thank-you-very-much',"Hello. Thank you, Charlie. Thank you very much."],['thank-you-charlie-hi-folks-thank-you-very-much',"Thank you, Charlie. Hi, folks. Thank you very much."]],
 welcome:[['welcome-everybody-to-wheel-of-fortune',"Welcome, everybody, to Wheel of Fortune."]],
 'vanna-trip':[['ok-vanna-have-a-safe-trip-to-the-puzzle-board',"Okay, Vanna, have a safe trip to the puzzle board."]],
 'cat-ba':[['before-and-after',"Before and after."]],
 spin:[['spin',"Spin."]],
 keep:[['keep-it-going',"Keep it going."]],
 no:[['no-sorry',"No, sorry."],['nope-sorry',"Nope, sorry."]],
 'toss-wrong':[['nope-sorry',"Nope, sorry."],['somebody-else-want-to-give-it-a-try',"Somebody else want to give it a try?"]],
 'toss-none':[['no-one-won-the-right-to-go-first-so-you-will',"No one won the right to go first, so you will."]],
 wrong:[['no-sorry',"No, sorry."]],
 bankrupt:[['ah-not-the-wedge-we-were-looking-for',"Ah, not the wedge we were looking for."]],
 lose:[['ah-not-the-wedge-we-were-looking-for',"Ah, not the wedge we were looking for."]],
 solve:[['ok-you-re-going-to-try-to-solve-the-puzzle',"Okay, you're going to try to solve the puzzle."],['we-ve-got-a-solution-attempt-here-let-s-see-how-it-goes',"We've got a solution attempt here. Let's see how it goes."]],
 'speed-vowel':[['vowels-are-worth-nothing-but-you-still-have-the-seconds',"Vowels are worth nothing, but you still have the seconds."]],
 break:[['i-gotta-go-talk-to-these-folks-see-you-in-a-minute',"I gotta go talk to these folks. See you in a minute."]],
 back:[['welcome-back',"Welcome back."]],
 'bonus-lose':[['maybe-next-time',"Maybe next time."]],
 'total-prizes':[['congratulations-you-ve-won-some-prizes-and-all-that-cash-as-well',"Congratulations! You've won some prizes, and all that cash as well."]],
 second:[['you-ended-up-in-second-place-but-still-with-a-tidy-sum-there',"You ended up in second place, but still with a tidy sum there."]],
 thanks:[['thanks-for-playing',"Thanks for playing."]],
 bye:[['good-night-everybody',"Good night, everybody."],['great-game-good-night-everyone',"Great game. Good night, everyone."]]};
for(const l of L)if(REAL[l[0]])l[4]=REAL[l[0]].map(([slug,text])=>['wof-pat-'+slug,text,slug]);
const PAT_LINES=L,patLine=k=>L.find(l=>l[0]===k)||null;
Object.assign(exports,{PAT_LINES,patLine,VOICE_REF,ANNOUNCER_REF,PAT_MOODS});
