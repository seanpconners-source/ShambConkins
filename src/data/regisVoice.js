// REGIS VOICE for Who Wants to Be a Millionaire (Regis era). Two kinds of sound:
//  - REAL clips from the PlayStation game (assets/music/wm-regis-<key>.mp3, list in regisLines.js): used when one fits (REAL).
//  - Generated lines (assets/music/wm-v-<key>-<n>.mp3) made FREE with fish.audio's s2.1-pro-free model by
//    tools/millionaire/regis-voice.mjs: no saved voice, every request sends a few real Regis clips as the sample (MOODS refs).
// MOODS = which real clips are the sample (+ an optional tag put in front of the text, never read out loud). Owner picked
// 'hype' as his normal voice and 'shout' (hype + "(shouting)") for the big moments (Dec 20).
// LINES = [key, mood, text, takes]. Text written for the ear: numbers spelled out. "{name}" lines are said as the name clip
// (wm-v-nm-<slug>) then the rest (the generator makes the rest without the name), like TPIR's Bob.
const MOODS={
 hype:{refs:[['hey-that-was-great-youve-won-1000',"Hey, that was great! You've won one thousand dollars. You're now just ten questions away from the big one million dollar jackpot."],
  ['hey-way-to-go-youre-up-to',"Hey, way to go! You're up to two thousand dollars."],['here-it-comes-for-a-half-million',"Here it comes, for a half million dollars."],
  ['congratulations-youre-a-millionaire',"Congratulations, you're a millionaire!"]]},
 shout:{like:'hype',tag:'(shouting) '},
 serious:{refs:[['and-here-it-is-i-do-hope',"And here it is. I do hope you're prepared for this, your one million dollar question."],
  ['now-for-1-4-of-1-000',"Now, for one quarter of one million dollars. Pay close attention."],['lets-take-a-look-at-your-125',"Let's take a look at your one hundred twenty-five thousand dollar question."],
  ['you-have-no-doubt-the-answer-is',"You have no doubt the answer is D."]]},
 sad:{refs:[['oh-gee-gee-im-sorry-thats-the',"Oh, gee. Gee, I'm sorry. That's the wrong answer."],['no-no-thats-not-it-im-sorry',"No, no, that's not it. I'm sorry."],
  ['oh-it-looks-like-you-were-steered',"Oh, it looks like you were steered in the wrong direction. I'm afraid it's wrong. I'm very sorry."],['im-afraid-youre-incorrect',"I'm afraid you're incorrect."]]},
 chat:{refs:[['ok-great-is-this-the-first-time',"OK, great. Is this the first time for any of you?"],['hi-regis-philbin-here-welcome-to-the',"Hi, Regis Philbin here. Welcome to the show. How many contestants do we have?"],
  ['ok-youre-at-64-000-things-are',"OK, you're at sixty-four thousand dollars. Things are starting to get interesting."],
  ['well-16-grand-congratulations-you-take-that',"Well, sixteen grand. Congratulations. You take that and get yourself something real special. All right. And I'll see you next time on."]]},
 tease:{refs:[['200-level-big-deal',"Two hundred dollar level. Big deal."],['yeah-you-wish',"Yeah, you wish."],['hey-this-isnt-who-wants-to-be',"Hey, this isn't Who Wants to Be Regis."],
  ['ok-done-patting-yourself-on-the-back',"OK, done patting yourself on the back? Good. Now here's your sixty-four thousand dollar question."],['pretty-sure-its-b-huh',"Pretty sure it's B, huh?"]]},
};
const LADDER_WORDS=['one hundred dollars','two hundred dollars','three hundred dollars','five hundred dollars','one thousand dollars','two thousand dollars',
 'four thousand dollars','eight thousand dollars','sixteen thousand dollars','thirty-two thousand dollars','sixty-four thousand dollars',
 'one hundred twenty-five thousand dollars','two hundred fifty thousand dollars','five hundred thousand dollars','one million dollars'];
const L=[];
const add=(key,mood,text,takes=1)=>L.push([key,mood,text,takes]);
// cold open + meeting the ten
add('open-1','shout',"Hello, everybody, and welcome to Who Wants to Be a Millionaire!",2);
add('open-2','hype',"Tonight, one of these ten people could walk out of here a millionaire. Let's meet them!",2);
add('open-3','hype',"Ten contestants, from all over the country. Only one of them gets into this hot seat first.",1);
// Fastest Finger First
add('ff-intro','hype',"All right, let's play Fastest Finger! Here's your question.",2);
add('ff-go','serious',"Put these in order. Ready? Go!",2);
add('ff-time','hype',"Time's up! Let's see the correct order.",1);
add('ff-reveal','serious',"And the fastest finger belongs to...",2);
add('ff-come','shout',"Come on over!",3);
add('ff-nobody','sad',"Nobody got it right! Well, we'll just have to try that again.",1);
add('ff-again','hype',"All right, contestants, here comes another Fastest Finger question.",1);
// walk-on + personal chat (the contestant answers in a bubble; Regis reacts)
add('walk-1','chat',"Welcome! Have a seat right here. How are you feeling?",2);
add('walk-2','chat',"Nervous? Don't be nervous. It's just a million dollars.",1);
add('who-here','chat',"So, who's here with you tonight?",2);
add('family-wave','chat',"Look at them! Give them a wave.",2);
add('family-nice','chat',"Oh, that's nice. They came all this way to see you.",1);
for(const [k,t] of [['ask-work',"So, what do you do for a living?"],['ask-from',"Now, I understand you came a long way to be here."],
 ['ask-story',"I heard you've got a story for us. Go ahead, tell everybody."],['ask-money',"What would you do with the money if you won?"],
 ['ask-hobby',"What do you like to do when you're not on television?"],['ask-secret',"Tell me something nobody here knows about you."],
 ['ask-watch',"Do you watch the show at home? Ever yell at the television?"],['ask-best',"What's the best thing that ever happened to you?"]])add(k,'chat',t);
for(const [k,t] of [['react-1',"Ha! I love that."],['react-2',"Is that right? Well, how about that."],['react-3',"Oh, you're kidding me!"],
 ['react-4',"Well, I'll tell you, you're my kind of contestant."],['react-5',"Okay! I didn't need to know that, but okay!"],['react-6',"Wonderful. Just wonderful."]])add(k,'chat',t);
add('rules','chat',"Here's how it works. Fifteen questions between you and one million dollars. You've got three lifelines: fifty-fifty, ask the audience, and phone a friend. Use them wisely.",1);
add('lets-play','shout',"Let's play Who Wants to Be a Millionaire!",2);
// questions
LADDER_WORDS.forEach((w,i)=>add('q-'+(i+1),i<9?'hype':'serious',(i===14?"This is it. ":i>=11?"Here it comes. ":"")+"For "+w+".",1));
add('final-1','hype',"Is that your final answer?",3);add('final-2','serious',"Is that your final answer?",3);
add('final-3','serious',"Final answer? You're sure?",1);
add('lock','serious',"Lock it in.",2);
add('think','chat',"Take your time. There's no clock here. Talk it out.",2);
add('think-2','serious',"Lot of money on the line here.",2);
add('tease-low','tease',"Come on, you knew that one. My mother knew that one!",1);
add('tease-2','tease',"Now don't get cocky on me.",1);
add('tease-3','tease',"You had me worried there for a second. Not really.",1);
add('right-1','hype',"That's right!",3);add('right-2','hype',"You got it!",2);add('right-3','hype',"Yes! That's the right answer!",2);
LADDER_WORDS.forEach((w,i)=>add('won-'+(i+1),i>=10?'shout':'hype',i===14?"You just won one million dollars! You're a millionaire!":"You've got "+w+"!",i>=10?2:1));
add('safe-1','hype',"And that's a safe haven. One thousand dollars is yours, no matter what happens.",1);
add('safe-2','shout',"Thirty-two thousand dollars! That money is yours to keep, no matter what!",1);
add('wrong-1','sad',"Oh, I'm sorry. That's the wrong answer.",2);add('wrong-2','sad',"No, I'm so sorry.",2);
add('wrong-big','sad',"Oh, no. I'm so sorry. You played a terrific game.",1);
add('drop-0','sad',"You're going home with nothing. I'm sorry.",1);
add('drop-1','sad',"But you're still going home with one thousand dollars.",1);
add('drop-2','sad',"But you're still going home with thirty-two thousand dollars. That's nothing to sneeze at.",1);
// walk away
add('walk-ask','serious',"You want to walk away? You'll leave with what you've got. Are you sure?",1);
add('walk-ok','chat',"Smart move. Nobody can take that away from you.",1);
add('walk-peek','chat',"Let's see what you would have said.",1);
// lifelines
add('life-ask','chat',"You've still got lifelines. Want to use one?",1);
add('fifty','hype',"Computer, please take away two wrong answers.",2);
add('fifty-left','serious',"Now you've got a fifty-fifty shot.",1);
add('aud-1','hype',"Audience, get your keypads ready. A, B, C, or D. Vote now.",2);
add('aud-2','hype',"All right, let's see what they said.",2);
add('aud-react','chat',"Well, that's pretty clear. Do you agree with them?",1);
add('aud-split','serious',"Hmm. They're all over the place on this one.",1);
add('phone-who','chat',"Who are you going to call?",2);
add('phone-hi','chat',"Hi! This is Regis Philbin, from Who Wants to Be a Millionaire!",2);
add('phone-need','chat',"Your friend is here in the hot seat, and needs your help. The next thirty seconds are yours. Go!",2);
add('phone-bye','chat',"Thank you! Bye-bye!",2);
add('phone-time','hype',"Time's up! Oh, we lost them.",1);
// breaks + ending
add('break','hype',"We'll be right back!",2);add('back','hype',"Welcome back to Who Wants to Be a Millionaire!",2);
add('check','chat',"I'm writing you a check, right here.",1);
add('check-big','shout',"Here's your check! Congratulations!",1);
add('bye-1','chat',"What a game. Thank you so much for playing.",2);
add('signoff','hype',"That's our show. Good night, everybody!",2);
add('next','hype',"All right, contestants, back to your places. Let's play Fastest Finger!",1);
// REAL game clips by moment (key in regisLines.js); the game picks one of these when it fits, else a generated line.
const REAL={
 'lets-play':['lets-play'],right:['you-are-correct','and-youre-right','thats-it-youre-right','nice-work-youre-right','you-got-it','and-you-are-correct','and-youre-absolutely-right','you-are-absolutely-correct','well-done-thats-it','and-you-couldnt-be-more-right'],
 wrong:['im-afraid-youre-incorrect','oh-gee-gee-im-sorry-thats-the','no-no-thats-not-it-im-sorry'],'wrong-aud':['oh-the-audience-was-right-im-sorry','i-think-you-should-have-listened-to'],
 'wrong-phone':['no-im-afraid-that-call-misled-you'],'right-phone':['well-ok-glad-that-phone-call-wasnt'],'right-aud':['so-you-like-what-most-of-the'],
 'q-1':['lets-take-a-look-at-your-first'],'q-3':['take-a-look-now-at-your-300'],'q-4':['and-lets-take-a-look-now-at'],'q-5':['and-now-for-1000-take-a-look'],
 'q-6':['here-comes-your-2000-question','now-for-2000-take-a-look'],'q-7':['now-for-4000'],'q-8':['take-a-look-at-your-next-question','up-next-your-8000-question-here-we'],
 'q-10':['now-here-it-comes-for-32-000'],'q-12':['lets-take-a-look-at-your-125'],'q-13':['now-for-1-4-of-1-000'],'q-14':['here-it-comes-for-a-half-million','all-right-lets-go-on-for-one'],
 'q-15':['and-here-it-is-i-do-hope'],'safe-1':['and-youve-reached-a-safe-haven','you-keep-the-grand-no-matter-what','and-this-1000-is-yours-to-keep'],
 'safe-2':['and-youve-reached-another-safe-haven','no-matter-what-happens-in-the-game','and-no-matter-what-happens-you-get-2'],
 'won-2':['ok-so-you-won-200','200-level-big-deal'],'won-6':['hey-way-to-go-youre-up-to'],'won-11':['ok-youre-at-64-000-things-are'],'won-15':['congratulations-youre-a-millionaire'],
 fifty:['ok-5050','all-right-then-5050'],'aud-2':['ok-lets-see-what-the-people-had'],'aud-pick':['going-with-what-the-people-say','following-the-advice','ok-following-the-advice','all-right-listening-to-the-majority'],
 'phone-pick':['oh-so-youre-going-with-my-friend'],'phone-skip':['not-going-with-my-friends-answer-huh'],torn:['cant-decide-between-the-two-huh','you-seem-torn-how-about-if-i'],
 sure:['pretty-sure-its-b-huh','you-might-be-huh','so-you-agree'],ff:['ok-folks-get-ready-because-here-it'],'ff-both':['excellent-you-both-got-the-right-answer'],
 tease:['yeah-you-wish','hey-this-isnt-who-wants-to-be','i-bet','suit-yourself'],wonderful:['wonderful','great-thanks'],
};
const lineFor=key=>L.find(l=>l[0]===key)||null;
Object.assign(exports,{REGIS_MOODS:MOODS,REGIS_VOICE_LINES:L,REGIS_REAL:REAL,LADDER_WORDS,regisLineFor:lineFor});
