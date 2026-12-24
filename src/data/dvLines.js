// DAN VEGA'S MEGA MONEY QUIZ (I Think You Should Leave): what is said. [key, text, takes, who, real]
// DAN VEGA only ever says the sketch's REAL lines (keys r-*, the owner's recording, Dec 23): assets/music/dv-real-<slug>.mp3, cut by
// tools/gameshow/dan-clips.py. His voice is not copied for new lines (he is a real actor). Everything else on the show = the ANNOUNCER in the booth
// (who 'ann', this show's own voice DV_ANNOUNCER_REF; made free by tools/gameshow/announcer.mjs -> assets/music/dv-v-<key>-1.mp3),
// who also says every contestant's name (dv-nm-<slug>, showSound name()). The booth's lines are OUR lines in the
// sketch's spirit: a very sincere sports announcer calling whatever Chunky does while Dan loses his mind.
const DV_ANNOUNCER_REF='32cff0c449964e29b640cb6c2b0aaad8';// 'Energetic Game Host' on fish.audio, the owner's generic announcer (Dec 24); this show only
const L=[];const add=(key,text,who='ann')=>L.push([key,text,1,who]);
// real(key, [slug, his words], ...more takes)
const real=(key,...r)=>L.push(['r-'+key,r[0][1],0,'dan',r.map(([k,t])=>['dv-real-'+k,t])]);
L.push(['ann-open',"Live from Hollywood, California, it's Dan Vega's Mega Money Quiz!",0,'ann',[['dv-real-open',"Live from Hollywood, California, it's Dan Vega's Mega Money Quiz!"]]]);
real('hi',['hi',"Hi, I'm Dan Vega! Let's get started!"]);
real('rules',['rules',"Our contestants will flip a square from our Mega Money Board, and it will show a dollar amount."]);
real('warn',['warn',"But remember, watch out for the Chunkys! Chunky eats your points, and he gets very mad."]);
real('first',['first',"You're up first. Pick a square on the board."]);real('up',['up',"You are up."]);
real('control',['control-1',"You have control of the board."],['control-2',"You have control of the board."]);real('again',['again',"You have control of the board again."]);
real('flip',['flip',"Okay, let's flip her over."]);
real('right',['right-1',"That's right!"],['right-2',"That's right!"]);real('good',['good-job',"Good job."]);
real('wrong',['yeesh',"Ah, yeesh."],['frick',"Oh, frick."]);real('yeesh',['yeesh',"Ah, yeesh."]);real('frick',['frick',"Oh, frick."]);
real('react',['okay',"All right."],['good-job',"Good job."]);
// Chunky's on the board
real('found',['its-a',"It's a Chunky!"],['uh-oh',"Uh-oh, it's a Chunky!"],['you-got',"Uh-oh, you got a Chunky!"]);
real('thats-a',['thats-a',"That's a Chunky!"]);real('came-up',['came-up',"I came up with this game! I know what all the little things are!"]);
real('here',['here',"Chunky! Uh-oh, Chunky's here! He's gobbling up your points!"]);real('eating',['eating',"He's eating your points!"]);
// Dan, mad at Chunky
real('plan',['plan',"Okay, what are you going to do with... what's the plan?"]);real('hell',['hell',"What the hell you doing, Chunky?"]);
real('before',['before',"You have to figure out what Chunky does BEFORE you come out here!"]);real('go',['go',"Go!"]);
real('figure',['figure',"Figure out what you do!"]);real('summer',['summer',"You had all summer to think of it!"]);
real('over-by-me',['over-by-me',"Don't come over by me! Stay over there!"]);real('dont-talk',['dont-talk',"Don't talk! You can't talk!"]);
real('fake',['fake',"Don't talk! The mouth on the thing doesn't move! It looks fake!"]);real('omg',['omg',"Oh my God!"]);real('stop',['stop',"Stop! Stop!"]);
real('suck',['suck',"Yeah, I know, this show's gonna suck. We just gotta figure out, like, what Chunky's deal is."]);
real('swear',['swear',"Don't swear!"]);real('swearing',['swearing',"What game show have you ever seen that had swearing in it?"]);
// the sketch's own Chunky segments: the shirt, the backpack, the hat ("his" lines only when a man's body is playing: castLooks)
real('shirt',['shirt',"You can't wreck his shirt!"]);
real('bag',['bag',"What's this, you have a bag?"]);real('green-room',['green-room',"He went in the green room, he got his bag! What are you gonna do with it?"]);
real('with-it',['with-it',"What are you gonna do with it?"]);real('laptop',['laptop',"Chunky! Tell him to stop! Don't break his laptop, that's expensive!"]);
real('expensive',['expensive',"That's expensive!"]);real('no',['no',"No! What did I just say?"]);real('freaking',['freaking',"Don't break his freaking laptop!"]);
real('pay',['pay',"You gotta pay for that! I don't!"]);
real('what-is-it',['what-is-it',"Oh my God. What is it? What are you doing with the bag, Chunky?"]);real('thing',['thing',"What is that thing?"]);
real('hat-on',['hat-on',"What is that thing? You want to put the hat on him?"]);real('see',['see',"Yeah, okay, let's see what that does."]);
real('dump',['dump',"That's... yeah, that's a good idea. Dump it."]);
// ---- the booth
add('steal',"You can steal it!");add('nobody',"Nobody got it!");add('time',"Time's up!");
add('chunky-4',"He had all summer to figure this out.");
add('chunky-6',"Chunky's taking points. That's a Chunky thing now.");
add('chunky-7',"Chunky wants you to switch scores. I don't know. Go with it.");
// CHUNKY TIME, the long scenes (src/engines/megaquiz/chunkyTime.js, owner Dec 23)
add('ck-in-1',"There he is! Everybody loves Chunky! I think. We never asked.");
add('ck-in-2',"You got Chunky! That's... good? That might be good.");
add('ck-in-3',"Him again! There's a lot of him on the board. That was a choice we made.");
add('ck-in-4',"Okay, Chunky, this is your segment. It's a long segment. We gave you a lot of time.");
add('ck-out-2',"I don't know what that was. The board! Let's go back to the board.");
add('ck-out-3',"Dan's gonna talk to him about that after the show.");
add('ck-out-4',"He's doing great. He's still figuring it out. Back to the quiz!");
add('ck-stare-1',"Is he looking at you? He's looking right at you.");
add('ck-stare-2',"Oh! It's a staring contest! I think it's a staring contest.");
add('ck-stare-3',"Okay, don't touch anything. Nobody touch anything. Go!");
add('ck-stare-lose',"You blinked! Chunky wins! He never blinks. His eyes are plastic.");
add('ck-stare-win',"Chunky looked away! He's never looked away before!");
add('ck-eat-1',"What are you pointing at, Chunky? Is that the money?");
add('ck-eat-2',"He's hungry. Did nobody feed Chunky?");
add('ck-eat-3',"No! No, Chunky! Those are points! Those are not food!");
add('ck-eat-4',"They're going down! Pull 'em out! You gotta pull 'em out!");
add('ck-eat-5',"You got a lot of it back! It's wet, but it counts!");
add('ck-eat-6',"He got it all down. That's just gone now.");
add('ck-eat-7',"Where does it go, Chunky? Where do the points go?");
add('ck-eat-8',"Okay. He doesn't know either.");
add('ck-dance-1',"He's got a dance! He worked on something! Hit it!");
add('ck-dance-2',"That's it? Is that the whole dance?");
add('ck-dance-3',"He wants you to do it with him. Everybody up! Follow his feet!");
add('ck-dance-4',"Now that's a dance! You two should open for somebody!");
add('ck-dance-5',"You were on different songs. That's okay. There isn't a song.");
add('ck-dance-6',"And there's a second part? There's a second part!");
add('ck-dance-7',"No. That was the first part again.");
add('ck-hands-1',"Chunky's got a bag of money! Where did you get that, Chunky?");
add('ck-hands-2',"He's hiding it. He's doing a trick! Is this a trick?");
add('ck-hands-3',"Okay, he's done. I looked away. I don't know where it is. Where is it?");
add('ck-hands-4',"Show us, Chunky. Open up. Chunky. Open it up.");
add('ck-hands-win',"There it is! You found it! That's the trick!");
add('ck-hands-lose',"Nope! It was in the other one!");
add('ck-hands-mouth',"It was in his mouth! It was in his mouth the whole time!");
add('ck-hands-5',"That was a real trick, Chunky! With a beginning and an end!");
add('ck-hands-6',"Do another one. No? Just the one. Okay.");
add('ck-deal-1',"Hang on, he wants to say something. What is it, buddy?");
add('ck-deal-2',"Uh huh. Uh huh. He's just breathing.");
add('ck-deal-3',"Okay! He says there's a deal. He's making you a deal!");
add('ck-deal-4',"You can take the money, or you can have what's behind Chunky. I don't know what's behind Chunky.");
add('ck-deal-money',"Smart! Take the money! Always take the money!");
add('ck-deal-money-2',"What was behind you, Chunky? Oh, wow. You don't wanna know.");
add('ck-deal-behind',"Ooh! Move over, Chunky! Let 'em see! Move!");
add('ck-deal-big',"It's more money! He was standing on more money!");
add('ck-deal-sandwich',"It's a sandwich. That's my sandwich!");
add('ck-deal-sandwich-2',"That sandwich is worth ten dollars. Give 'em ten dollars.");
add('ck-deal-wall',"It's the wall. It's just the wall back there.");
add('ck-deal-5',"That's the best deal he's ever made. It's the only one.");
add('ck-point-1',"He's pointing! Chunky's pointing at you!");
add('ck-point-2',"No, wait. Now it's you over there!");
add('ck-point-3',"Back to you! Chunky, you gotta pick one!");
add('ck-point-4',"Somebody's gotta stop him. Yell stop! You're in charge of when he stops!");
add('ck-point-you',"It's you! He picked you! What does that mean? It means money!");
add('ck-point-them',"He picked the other one! You stopped him on the other one!");
add('ck-point-5',"He's still pointing. Put your arm down, Chunky.");
add('ck-point-6',"Put it down. There we go.");
add('ck-chase-1',"Aw, he's holding the money for us. That's nice. That's helpful.");
add('ck-chase-2',"He's running! Why's he running? Chunky!");
add('ck-chase-3',"That's the show's money! Dan signed for that! Grab him! Somebody grab him!");
add('ck-chase-win',"You got him! You got Chunky! Keep it, keep the money!");
add('ck-chase-lose',"He's too fast. How's he that fast? The suit weighs ninety pounds.");
add('ck-chase-4',"Dan's okay. Dan's okay. He's gotta breathe a second.");
add('ck-chase-5',"Is that what you do, Chunky? You run? We could work with that.");
add('ck-meet-1',"Whoa, stop the music. Dan wants to talk to Chunky.");
add('ck-meet-3',"Dan asked him in June. He nodded. He asked him in July. He nodded bigger.");
add('ck-meet-4',"There's people here. There's a sponsor. Trosper Company is watching this.");
add('ck-meet-5',"Fine. You tell him. What should Chunky do?");
add('ck-meet-6',"Did you hear that, Chunky? Can you do that? Take your time.");
add('ck-meet-dance',"Everybody gets money! He danced and everybody gets money! Is that it? Is that what you do?");
add('ck-meet-yes',"He did it! He did the thing you said!");
add('ck-meet-no',"No! That's the opposite! That is the opposite, Chunky!");
add('ck-meet-7',"Write that down. Somebody write down what he just did.");
// the shirt, the backpack, the hat
add('ck-shirt-1',"He's going right for the contestant! That's not on the schedule!");
add('ck-shirt-win',"The shirt's okay! Mostly! That shirt won you money!");
add('ck-shirt-lose',"That's a wrecked shirt! That's coming out of your points!");
add('ck-bag-1',"He left! He just left! Oh, he's back. He's back with something.");
add('ck-bag-win',"You saved it! For a second! That second's worth money!");
add('ck-bag-lose',"That was a whole laptop!");
add('ck-hat-1',"The bag's back! He's still got the bag!");
add('ck-hat-win',"The hat's on! Hat's on! That's worth money, I guess!");
add('ck-hat-lose',"No hat! Nobody's wearing the hat!");
// he gets sent out and comes right back
add('ck-back',"And he's back! He was gone four seconds!");
add('mega',"It's the Mega Money Round! Everything's worth double!");
add('final',"Final question. Mega money. Wager whatever you want.");
add('winner',"We have a winner!");add('bye',"Thanks for watching Dan Vega's Mega Money Quiz! See you next week! Chunky, say bye!");
add('break',"We'll be right back after this!");add('back',"And we're back!");
// Chunky's own mumble from the sketch, under everything he says (captions: quip(-1)); random take. Cut by dan-clips.py (rows chunky-*)
const CHUNKY_VOICE=['real-chunky-1','real-chunky-2'];
const DV_LINES=L;
Object.assign(exports,{CHUNKY_VOICE,DV_LINES,DV_ANNOUNCER_REF});
