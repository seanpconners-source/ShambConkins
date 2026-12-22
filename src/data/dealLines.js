// DEAL OR NO DEAL: what's said. [key, text, takes, who, real, mood]. These are our own lines in the show's rhythm (the host's
// catchphrases are the few words everybody knows). takes 0 = no recording: the caption stays up for as long as it takes to say.
// real = [[asset key, the words]]: a REAL clip of exactly that line, played when assets/music/<asset key>.mp3 is in the build
// (wish list: docs/DEAL-SOUNDS.md). No voice in this file is a copy of a real person's: nothing is generated from the real host.
const L=[];const add=(key,text,who='host',real=null)=>L.push([key,text,0,who,real?[[`deal-howie-${real}`,text]]:null]);
// the open
add('ann-open',"Twenty-six cases. One million dollars. Tonight... it's Deal or No Deal!",'ann');
add('tease',"No trivia. No stunts. Just one question.",'host','one-question');
add('welcome',"Welcome to Deal or No Deal! I'm Howie Mandel.",'host','welcome');
add('ladies',"Ladies... the cases, please!",'host','ladies');
add('hi-howie',"Hi, Howie!",'models','hi-howie');
add('hi-models',"Hello, ladies.",'host','hello-ladies');
add('rules-1',"Twenty-six sealed cases, and in every one a different amount of money. From one penny... to one million dollars.",'host','rules-1');
add('rules-2',"Nobody up here knows what's in them. Not the models, not me, and not the Banker.",'host','rules-2');
add('come-out',"Let's meet somebody who could leave here a millionaire.",'host','come-out');
add('next-up',"We've still got time, so let's bring out somebody else!");
// meeting them
add('meet-1',"How are you feeling?",'host','how-are-you-feeling');add('meet-2',"Are you ready to change your life?",'host','change-your-life');add('meet-3',"What would you do with a million dollars?",'host','what-would-you-do');
add('react-1',"I love that.");add('react-2',"Okay! You came to play.");add('react-3',"The Banker is going to hate you.");
add('supporters',"And who did you bring with you tonight?",'host','who-did-you-bring');
add('fist',"Give me one of these. I don't shake hands.");
add('pick-own',"Pick the one case you think has the million dollars.",'host','pick-a-case');
add('own-1',"That case is yours. It stays right here until the end.",'host','that-case-is-yours');
// opening cases
add('open',"Open the case.",'host','open-the-case');add('open-2',"Open it up!",'host','open-it-up');add('open-3',"Let's see it.",'host','lets-see-it');
add('low-1',"That's what we want to see!",'host','thats-what-we-want');add('low-2',"Great case!",'host','great-case');add('low-3',"You're good at this!");
add('mid-1',"All right. Not terrible.");add('mid-2',"You can live with that.");
add('high-1',"Ohhh. That one hurt.",'host','that-hurt');add('high-2',"That is not what you wanted.",'host','not-what-you-wanted');add('high-3',"The Banker is smiling right now.");
add('million',"The million dollars... is gone.",'host','million-gone');
add('first',"Let's start opening cases.",'host','start-opening');
add('not-yours',"Remember: whatever is in those cases is not in yours.",'host','not-in-yours');
add('one-more',"One more case, and the Banker calls.",'host','one-more-case');
// the Banker
add('ring',"There's the phone.",'host','theres-the-phone');add('hello',"Hello?",'host','hello');add('hello-2',"Yes, sir.",'host','yes-sir');
add('bank-good',"He's not happy. He says you got lucky.");add('bank-good-2',"He wants you out of here. He wants his money.");
add('bank-bad',"He says thank you. I'm sorry, that's what he said.");add('bank-bad-2',"He's laughing. I can hear him laughing.");
add('bank-even',"He says he's not worried about you. Yet.");add('bank-even-2',"He says you look nervous.");
add('bank-late',"He wants to buy your case. He really wants to buy your case.");
add('offer',"The Banker's offer is...",'host','the-offer-is');
add('deal-q',"Deal... or no deal?",'host','deal-or-no-deal');
add('ask-them',"Talk to your people. What do they think?",'host','what-do-they-think');
add('no-deal',"No deal! Let's keep going.",'host','no-deal');add('no-deal-2',"All right! No deal!",'host','no-deal-2');
add('deal',"We have a deal!",'host','we-have-a-deal');
add('break',"The question is: deal, or no deal? We'll find out right after this.",'host','right-after-this');add('back',"Welcome back. The offer is on the table.",'host','welcome-back');
// after a deal
add('proveout',"Let's see how good a deal you made.",'host','good-deal');
add('would-have',"The next offer would have been...",'host','would-have-been');
add('your-case',"Let's open your case.",'host','open-your-case');
add('good-deal',"You made a great deal!",'host','great-deal');add('bad-deal',"You sold it too soon. But you're going home with real money.");
// the end
add('two-left',"Two cases left. Yours, and that one.",'host','two-cases-left');
add('swap',"You can keep your case, or trade it for the last one up there. What do you want to do?",'host','keep-or-swap');
add('kept',"You're keeping it.");add('swapped',"You're switching!");
add('won-million',"One! Million! Dollars!",'host','one-million-dollars');
add('won-big',"What a night! Congratulations!",'host','congratulations');add('won-small',"It wasn't in there. Give them a hand, they played with a lot of heart.");
add('bye',"Thanks for watching Deal or No Deal. Good night, everybody!",'host','good-night');
const DEAL_LINES=L;
// the 26 models, case 1 to 26 (made-up first names)
const MODELS=['Tasha','Brooke','Marisol','Dana','Keiko','Lindsey','Simone','Paige','Renata','Jill','Aubrey','Nadia','Carmen','Heather','Imani','Kelsey','Gabriela','Monique','Stacy','Priya','Whitney','Lola','Jasmine','Erica','Vanessa','Dominique'];
// what a contestant shouts
const CON={pick:['Case number {n}!','Let\'s go with {n}!','{name}, number {n}!','I\'m feeling {n}.','Number {n}, be nice to me!'],own:['I want case number {n}!','{n}. It\'s my lucky number.','Case {n}, Howie!'],
 low:['YES!','Come on!','That\'s what I\'m talking about!','Woo!'],high:['No, no, no!','Oh, come on!','Ugh...','I don\'t feel so good.'],
 no:['NO DEAL!','Tell him NO DEAL!','I didn\'t come here for that. NO DEAL!'],yes:['DEAL!','I\'ve got to take it. DEAL!'],want:['Pay off the house!','Quit my job tomorrow.','A boat. A big, stupid boat.','Take everybody here to Vegas!']};
const REAL_KEYS=L.flatMap(l=>l[4]||[]);
Object.assign(exports,{DEAL_LINES,MODELS,CON,REAL_KEYS});
