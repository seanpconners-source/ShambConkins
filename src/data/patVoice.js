// PAT SAJAK's lines for Wheel of Fortune (owner, Dec 21): made FREE with fish.audio (s2.1-pro-free) from a public Pat Sajak voice
// (VOICE_REF, picked from fish.audio's library by tools/wof/pat-voice.mjs) -> assets/music/wof-v-<key>-<n>.mp3. With no file the
// game shows the line as a caption for about as long as it would take. [key, text, takes]. Text written for the ear.
const VOICE_REF='94d48502db9d4c50a021fbf2e745e527';// "Pat Sajak Old" on fish.audio (alternatives tried: 14cc02b7..., 25b3a7ce...)
const ANNOUNCER_REF='72bab2b1967544c09b4da4de6d51673b';// the deep movie-trailer announcer we use for promos (Charlie's part)
const L=[];const add=(key,text,takes=1,who='pat')=>L.push([key,text,takes,who]);
// the open
add('ann-open',"This is... Wheel... of... Fortune! And now, here are the stars of our show, Pat Sajak and Vanna White!",1,'ann');
add('open-1',"Thank you, Charlie! Hi everybody, and welcome to Wheel of Fortune. Thank you so much. Vanna, you look lovely as always.",2);
add('open-2',"We have three terrific players with us today. Let's get right to it, and start with a toss-up.",2);
add('meet-1',"Let's meet our players.",1);add('meet-2',"So, tell us a little about yourself.",2);
add('react-1',"Well, good for you!",1);add('react-2',"How about that.",1);add('react-3',"Oh, I like that.",1);add('react-4',"Okay! Good luck to you.",1);
// toss-ups
add('toss-1',"Here's a toss-up, worth one thousand dollars. Here's the category.",2);add('toss-2',"Another toss-up, for one thousand dollars.",1);
add('toss-3',"This toss-up is worth two thousand dollars.",1);add('toss-right',"That's it!",2);add('toss-none',"Nobody got that one.",1);
add('toss-wrong',"No, I'm sorry.",2);
// rounds
add('round',"Here's the category. Let's go.",2);add('round-2',"Round two. Here's your puzzle.",1);add('round-3',"Let's play round three.",1);
add('spin',"Go ahead and spin.",3);add('spin-again',"Spin again.",2);add('your-turn',"It's your turn.",2);
add('yes-1',"Yes, there's one.",3);add('yes-2',"There are two!",3);add('yes-3',"Three of them!",2);add('yes-4',"Four!",1);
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
add('pat-spin',"Here we go.",2);add('speed-letter',"Call a letter.",2);add('speed-solve',"Solve it?",2);
// the bonus round
add('bonus-intro',"Let's go to the Bonus Round!",1);add('bonus-wheel',"Give the bonus wheel a spin and pick up an envelope.",1);
add('bonus-rstlne',"As always, you've got R, S, T, L, N and E.",1);add('bonus-pick',"Give me three more consonants and a vowel.",1);
add('bonus-wild',"And with the wild card, one more consonant.",1);add('bonus-go',"Ten seconds. Good luck.",1);
add('bonus-win',"You did it! Congratulations!",1);add('bonus-lose',"Ooh, I'm sorry.",1);add('bonus-open',"Let's see what was in the envelope.",1);
// the end
add('total',"What a game. Our champion today.",1);add('bye',"Thanks for watching, everybody. Good night!",2);
const PAT_LINES=L,patLine=k=>L.find(l=>l[0]===k)||null;
Object.assign(exports,{PAT_LINES,patLine,VOICE_REF,ANNOUNCER_REF});
