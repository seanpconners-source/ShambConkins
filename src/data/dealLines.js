// DEAL OR NO DEAL: what's said. [key, text, takes, who, real, mood]. takes 0 = nothing generated. real = [[asset key, the words]]: the
// host's REAL recordings (the Wii game's, owner's download; tools/gameshow/deal-sounds.py), a random one each time. A line without one
// is a caption that stays up as long as it takes to say. No voice here is a copy of a real person's: nothing is generated from the host,
// names included: "Please say hello to our next player" plays while the name comes up on the screen.
const L=[];const add=(key,text,who='host')=>L.push([key,text,0,who,null]);
// each take = '~<recording>|what he says in it' (no | = the line's own text)
const real=(key,text,takes,who='host')=>L.push([key,text,0,who,takes.map(t=>{const [k,w]=t.split('|');return ['deal-howie-'+k.slice(1),w||text];})]);
// the open
add('ann-open',"Twenty-six cases. One million dollars. Tonight... it's Deal or No Deal!",'ann');L[L.length-1][2]=1;// voiced by the shows' announcer (tools/gameshow/announcer.mjs)
real('welcome',"Hello and welcome to Deal or No Deal! I'm Howie Mandel.",['~show-intro-01a-01']);
real('ready',"Well, I'm ready. Our players are ready.",['~models-intro-01a-01']);
real('gorgeous',"And I know twenty-six gorgeous women who are also ready.",['~models-intro-01a-02']);
real('ladies',"Ladies... please!",['~models-intro-01b-01','~models-intro-01b-03','~models-intro-01b-04']);
real('hi-models',"Hello, ladies.",['~models-intro-02a-01']);
real('hi-howie',"Hi, Howie!",['~hi-howie-02-01'],'models');
real('love-that',"Ooh, I love that.",['~models-intro-03a-01']);
real('rules-1',"We got twenty-six lovely ladies holding twenty-six cases. Each of those cases is holding a random amount of money, placed there by a third party. We don't know what's in what case, but we do know one case is holding...",['~random-cases-01a-01']);
real('rules-2',"One million dollars!",['~random-cases-01a-02']);
real('banker',"There's a man in this room with just one job, and it's a nasty job, and his job is to get you out of here for as little as possible.",['~banker-intro-01a-01']);
real('come-out',"Please say hello to our next player.",['~contestant-intro-01a-01']);
// meeting them
add('meet-1',"How are you feeling?");add('meet-2',"Are you ready to change your life?");add('meet-3',"What would you do with a million dollars?");
add('react-1',"I love that.");add('react-2',"Okay! You came to play.");add('react-3',"The Banker is going to hate you.");
add('supporters',"And who did you bring with you tonight?");
add('fist',"Give me one of these. I don't shake hands.");
real('chance',"I want you to walk out of here with a million dollars.",['~chance-for-mil-01a-01']);
real('ready-to-play',"You ready to play?",['~ready-to-play-01','~show-start-01a-02|You ready?']);
real('pick-own',"One of the cases has a million dollars. We don't know which one it is. Do you have a number in mind? You want to pick the case with one million dollars.",['~case-prompt-2a-01']);
real('pick-own-2',"Pick a number.",['~case-prompt-1a-01','~case-prompt-1a-02|Do you have a number in mind?','~case-prompt-1b-02|Do you have a favorite number?','~case-pick-prompt-01a-01|Pick a case.']);
real('own-1',"That's your case, to keep, to take home, to spend, do whatever you want... unless you should decide to sell it.",['~initial-case-intro-01a-01']);
real('own-2',"Let's find out if you got a million dollars in there. You ready?",['~initial-case-intro-02a-01']);
// opening cases
real('open',"Open the case.",['~open-case-prompt-02a-01','~open-case-prompt-02a-03','~open-case-prompt-02a-04','~open-case-prompt-02a-10','~open-case-prompt-02a-12|Please open the case.','~open-case-prompt-02a-14','~open-case-prompt-02a-15','~open-case-prompt-02a-18','~open-case-prompt-02a-20','~open-case-prompt-02a-23']);
real('low',"This is great.",['~good-job-01a-01','~good-job-01a-02|This is good.','~exclamation-01a-09|Wow!']);
add('mid-1',"All right. Not terrible.");add('mid-2',"You can live with that.");
add('high-1',"Ohhh. That one hurt.");add('high-2',"That is not what you wanted.");add('high-3',"The Banker is smiling right now.");
add('million',"The million dollars... is gone.");
real('still-in',"The million dollars is still in play.",['~keep-mil-in-play-01a-01']);
real('round-0',"Let's start by opening up six cases.",['~game-start-six-case-01a-01','~initial-case-intro-03a-01',"~initial-case-intro-08a-02|Let's start by opening six."]);
real('round-1',"Five cases to open.",['~five-case-to-open-01a-01','~five-case-to-open-01a-02|You have to open up five more cases.']);
real('round-2',"Four more cases.",['~four-case-to-open-01a-01','~four-case-to-open-01a-05|Four cases.']);
real('round-3',"Okay, three cases left to open.",['~three-case-to-open-01a-03']);
real('round-4',"Two cases left to open.",['~two-case-to-open-01a-04']);
real('round-5',"One more case.",['~one-case-to-open-01a-06','~one-case-to-open-01a-12','~one-case-to-open-01a-13','~one-case-to-open-01a-08|One case.','~one-case-to-open-01a-09|One case.','~one-case-to-open-01a-11|One case.']);
real('one-more',"Last case in this round.",['~last-case-in-round-01a-02']);
real('one-more-long',"This is the final case in this round, the last case before we have to talk to the Banker again.",['~last-case-in-round-01a-01']);
// the Banker
real('banker-2',"He's looking at the board, he's looking at you, and he wants to buy that case for as little as possible. He's working it out. That's the Banker right there. He's going to call me and make you an offer right now.",['~banker-intro-01a-02']);
add('ring',"There's the phone.");
real('hello',"Hello?",['~banker-greeting-01a-01','~banker-greeting-01a-03','~banker-greeting-01a-04','~banker-greeting-01a-05','~banker-greeting-01a-06','~banker-greeting-01a-07','~banker-greeting-01a-08','~hello-01a-01','~hello-01a-02','~hello-01a-03','~hello-01a-04','~hello-01a-05']);
real('mm-hm',"Okay.",['~banker-chitchat-01a-01','~banker-chitchat-01b-03','~banker-chitchat-01b-06','~banker-chitchat-01b-07','~banker-chitchat-01b-10|Oh, okay.','~banker-chitchat-01b-14|Really?','~banker-chitchat-01b-15|Right.','~banker-chitchat-01b-01|Right.','~banker-chitchat-01b-16','~banker-chitchat-01b-09']);
add('bank-good',"He's not happy. He says you got lucky.");add('bank-good-2',"He wants you out of here. He wants his money.");
real('bank-spite',"He wants to spite you.",['~banker-taunt-01a-04']);
add('bank-bad',"He says thank you. I'm sorry, that's what he said.");add('bank-bad-2',"He's laughing. I can hear him laughing.");
add('bank-even',"He says he's not worried about you. Yet.");add('bank-even-2',"He says you look nervous.");
add('bank-late',"He wants to buy your case. He really wants to buy your case.");
real('think-happens',"What do you think is going to happen?",['~banker-lets-see-01a-01','~banker-lets-see-01a-02']);
real('offer',"Here comes the offer.",['~banker-lets-see-01a-03']);
real('offer-first',"First offer.",['~first-offer-01a-01']);
real('offer-up',"The offer did go up.",['~offer-up-01a-04','~offer-up-01a-03|It went up.']);
real('offer-down',"The offer went down.",['~offer-down-01a-01']);
real('offer-great',"This is a great offer.",['~lot-of-money-01a-02']);
real('decision',"So you have a decision to make.",['~big-decision-01a-01']);
real('deal-q',"Deal... or no deal?",['~dond-01a-01','~dond-01a-02','~dond-01a-03','~dond-01a-04','~dond-01a-05','~dond-01a-07','~dond-01a-08','~dond-01a-11']);
add('ask-them',"Talk to your people. What do they think?");
add('no-deal',"No deal! Let's keep going.");add('no-deal-2',"All right! No deal!");
add('deal',"We have a deal!");
add('break',"The question is: deal, or no deal? We'll find out right after this.");add('back',"Welcome back. The offer is on the table.");
// after a deal
add('proveout',"Let's see how good a deal you made.");
real('your-case',"Open your case.",['~open-case-prompt-02a-16']);
add('good-deal',"You made a great deal!");add('bad-deal',"You sold it too soon. But you're going home with real money.");
// the end
add('two-left',"Two cases left. Yours, and that one.");
real('swap',"Do you want to switch cases?",['~case-swap-01']);
add('kept',"You're keeping it.");add('swapped',"You're switching!");
add('won-million',"One! Million! Dollars!");
add('won-big',"What a night! Congratulations!");add('won-small',"It wasn't in there. Give them a hand, they played with a lot of heart.");
add('bye',"Thanks for watching Deal or No Deal. Good night, everybody!");
const DEAL_LINES=L;
// the 26 models, case 1 to 26 (made-up first names)
const MODELS=['Tasha','Brooke','Marisol','Dana','Keiko','Lindsey','Simone','Paige','Renata','Jill','Aubrey','Nadia','Carmen','Heather','Imani','Kelsey','Gabriela','Monique','Stacy','Priya','Whitney','Lola','Jasmine','Erica','Vanessa','Dominique'];
// what a contestant shouts
const CON={pick:['Case number {n}!','Let\'s go with {n}!','{name}, number {n}!','I\'m feeling {n}.','Number {n}, be nice to me!'],own:['I want case number {n}!','{n}. It\'s my lucky number.','Case {n}, Howie!'],
 low:['YES!','Come on!','That\'s what I\'m talking about!','Woo!'],high:['No, no, no!','Oh, come on!','Ugh...','I don\'t feel so good.'],
 no:['NO DEAL!','Tell him NO DEAL!','I didn\'t come here for that. NO DEAL!'],yes:['DEAL!','I\'ve got to take it. DEAL!'],want:['Pay off the house!','Quit my job tomorrow.','A boat. A big, stupid boat.','Take everybody here to Vegas!']};
const REAL_KEYS=L.flatMap(l=>l[4]||[]);
Object.assign(exports,{DEAL_LINES,MODELS,CON,REAL_KEYS});
