// LEGENDS OF THE HIDDEN TEMPLE: everything Olmec (o) and the host (k) say, except the legends and their questions (templeLegends.js). All our own
// words. [key, who, text]; a key ending in -1, -2... = takes, one is picked. tools/temple/voices.mjs makes the clips with stock voices (nobody's
// real voice is copied) and packs them; without a clip the caption alone keeps the time. {x} = filled in on screen only, the voice leaves it out.
const LINES=[
// ---- the opening
['open-1','o','Legends of the Hidden Temple! With your guide, Kirk Fogg! And here he comes now!'],
['open-2','k','Whoa! Thank you! Thank you very much! Welcome to Legends of the Hidden Temple! I\'m your guide, Kirk Fogg.'],
['open-3a','k','The rooms in this temple are full of lost treasures, and they are guarded by temple guards who really, really do not like visitors.'],
['open-3b','k','That temple behind me has been hiding treasure for hundreds of years. It has also been hiding temple guards, and they are not in a good mood.'],
['open-4a','k','And this is Olmec! He is very old, he knows everything, and he is a head. Olmec, whose legend is it tonight?'],
['open-4b','k','Here is the only one of us who knows all of the temple\'s secrets. Olmec! What are we looking for tonight?'],
['tonight','o','Tonight we seek...'],
['open-5a','k','Wow. You heard him! Only one of these six teams will be strong enough, and smart enough, to go in there and get it back.'],
['open-5b','k','That sounds expensive! Six teams are here to find it, but only one of them gets to enter the temple.'],
['teams','k','Say hello to the Red Jaguars! The Blue Barracudas! The Green Monkeys! The Orange Iguanas! The Purple Parrots! And the Silver Snakes!'],
// ---- the moat
['moat-hi-1','k','But first, they have to get across the moat. Olmec, how do they do it?'],['moat-hi-2','k','Nobody gets near the temple with dry feet. Olmec, tell them about the moat!'],
['moat-swing','o','Swing across the moat from rope to rope. If you fall in, you must climb out and try again. When both of you are across, hit the gong. The first four teams move on.'],
['moat-pads','o','Leap across the moat from stone to stone. Do not stand still for too long, because the stones sink. When both of you are across, hit the gong. The first four teams move on.'],
['moat-raft','o','Stand on the raft, and pull yourself along the rope, hand over hand. Left, right, left, right. If you lose your balance, you will get wet. When both of you are across, hit the gong. The first four teams move on.'],
['moat-beam','o','Walk across the moat on this very old, very slippery log. Keep your balance, or you will get wet. When both of you are across, hit the gong. The first four teams move on.'],
['ready','k','Teams, are you ready? On your mark... get set... go!'],
['gong-1','k','There\'s the gong! That\'s one team across!'],['gong-2','k','Two teams are in!'],['gong-3','k','That\'s three! There is only one spot left!'],['gong-4','k','And that\'s it! We have our four teams!'],
['mine-gong-1','k','You made it! Nice work!'],['mine-gong-2','k','You\'re in! You\'re through to the next round!'],
['splash-1','k','Ooh! In the drink!'],['splash-2','k','That looks cold!'],['splash-3','k','Splash! Back you go!'],
['moat-in-1','k','Congratulations! You four are going to the Steps of Knowledge!'],
['moat-out-1','k','Oh no. The moat got you. But we never send anybody home empty-handed!'],
['bye-moat','k','To the two teams who didn\'t make it: thanks for playing, and please don\'t drip on the temple.'],
['take-1','k','Hold on, hold on! The director says that something was wrong with the camera. Take two!'],['take-2','k','Cut! Somebody\'s microphone was in the shot. Let\'s do that again!'],
// ---- the Steps of Knowledge
['steps-hi-1','k','Welcome to the Steps of Knowledge! Olmec is going to tell you the legend, so listen closely. Your future depends on it.'],['steps-hi-2','k','These are the Steps of Knowledge. Now is a good time to stop talking and start listening. Olmec, tell us the legend!'],
['steps-rule','k','If you think you know the answer, stomp on your step! Answer three questions, and you reach the bottom. The first two teams to get there move on.'],
['stomp-ok-1','o','That is correct.'],['stomp-ok-2','o','Correct. You may move down.'],['stomp-ok-3','o','Yes. You were listening.'],['stomp-ok-4','o','You are right.'],
['stomp-no-1','o','No. That is not correct.'],['stomp-no-2','o','Wrong.'],['stomp-no-3','o','I am sorry. No.'],['stomp-no-4','o','That is not what I said.'],
['stomp-time','o','You took too long.'],['nobody','o','Nobody? I told you this only a minute ago.'],
['next-1','o','Next question.'],['next-2','o','Here is another one.'],['next-3','o','Think back.'],
['two-1','k','One more right answer and you\'re there!'],
['bottom-1','k','And that\'s the bottom step! That team is going to the Temple Games!'],['bottom-2','k','That\'s it! That\'s our second team!'],
['steps-in-1','k','You did it! You\'re going to the Temple Games!'],['steps-out-1','k','Ah, so close. The other teams knew the legend better tonight. But you\'re not going home without a present!'],
// ---- a break
['break-1','k','Don\'t go anywhere! The Temple Games are next, right after this!'],['break-2','k','We\'ll be right back with the Temple Run. Do not touch that dial!'],['back-1','k','Welcome back to Legends of the Hidden Temple!'],
// ---- meeting the two teams
['meet-1','k','Let\'s meet the two teams who are still with us!'],['meet-ask-1','k','So, tell us something about yourself!'],['meet-ask-2','k','What do you do when you\'re not falling into a moat?'],['meet-ask-3','k','What would you do with a hidden treasure?'],
['meet-re-1','k','Ha! I love it!'],['meet-re-2','k','Well, that\'s... that\'s great.'],['meet-re-3','k','Okay! Good luck with that!'],
['pend-rule','k','There are three Temple Games. The first two are worth half a pendant of life each, and the last one is worth a full pendant. And believe me, you want those pendants. They protect you from the temple guards.'],
// ---- the Temple Games
['g1','k','Here we go, the first Temple Game! It\'s for half a pendant. Olmec, what do they have to do?'],['g2','k','Time for the second Temple Game! Another half a pendant. Partners, switch places! Olmec?'],['g3','k','And this is the big one! Both players, for a full pendant of life. Olmec, tell them!'],
['win-us-1','k','You win! Here\'s your pendant!'],['win-us-2','k','That game goes to you! Well done!'],['win-them-1','k','And the other team takes it!'],['win-them-2','k','That one goes to the other side!'],
['tie','k','It\'s a tie! So both teams get the prize!'],['time10','k','Ten seconds!'],
['games-win-1','k','You have the most pendants! You two are going to the temple!'],['games-out-1','k','The other team has more pendants, so they are going to the temple. But you played a great game!'],
['tb-1','k','We have a tie! There\'s only one way to settle this. One question. Hands on your gong! Olmec?'],['tb-2','o','Listen closely. The first team to hit the gong may answer.'],
// ---- the Temple Run
['run-hi-1','k','This is it! The Temple Run! You have three minutes to go in, find the artifact, and bring it back out.'],
['run-guards','k','But three temple guards are hiding in there. If one of them catches you, give him a full pendant, and he\'ll let you go. If you don\'t have one, he takes you out, and your partner goes in.'],
['run-half','k','You have half a pendant left over. The other half is hidden in one of the rooms. Find it, and you have a full one!'],
['tour-0','o','Here is one way through my temple. But there are many others.'],
['tour-ledges','o','You could start by climbing the Ledges, and ringing the bell at the top.'],['tour-cave','o','Or you could crawl into the Cave of Sighs, and roll the rocks out of the way.'],
['tour-gargoyles','o','In the Room of the Three Gargoyles, push in a tongue. The right one opens a door. The wrong one is just disgusting.'],['tour-throne','o','Sit down on the Throne of the Pretender. If the temple likes you, a door will open.'],
['tour-pots','o','In the King\'s Storeroom, smash the pots until you find the key.'],['tour-monkey','o','Then comes the Shrine of the Silver Monkey. Put the statue together in the right order: the base, the middle, and the head.'],
['tour-observatory','o','In the Observatory, turn the sundial until it points to the door that you want.'],['tour-kings','o','In the Tomb of the Headless Kings, find the head, and give it to the right king. They get very angry about this.'],
['tour-crypt','o','In the Crypt, look at the sign above the door, and open the coffin with the same sign.'],['tour-pit','o','The Pit of Despair is deep. Wade through it as fast as you can, and pull the lever.'],
['tour-swamp','o','In the Swamp, look under the lily pads. One of them hides the way out.'],['tour-password','o','In the Room of the Secret Password, touch the eye, and remember the signs that it shows you.'],
['tour-medusa','o','In Medusa\'s Lair, her snakes have crawled away. Put all three of them back on her head.'],['tour-forest','o','In the Dark Forest, reach into the trees. Something in there might reach back.'],
['tour-jester','o','In the Jester\'s Court, slap the lights before they go out.'],['tour-wall','o','You could climb the Wall. Watch where the next stone lights up.'],['tour-mine','o','You could take the Mine Shaft. Pull the rope, and pull it hard.'],['tour-heart','o','In the Heart Room, take the heart, and put it back in the statue\'s chest.'],
['tour-end','o','And there you will find it. Take it, and every door in my temple will open. Then race back to the gate. The choices are yours, and yours alone.'],
['who','k','Who\'s going in first?'],['gate','k','Lower the gate, Olmec! Are you ready? On your mark... get set... go!'],
['go-ledges','k','Up the Ledges! Go for the bell!'],['go-cave','k','Into the Cave of Sighs! Move those rocks!'],['go-gargoyles','k','The three gargoyles! Pick a tongue!'],['go-throne','k','The Throne of the Pretender! Sit down, sit down!'],
['go-pots','k','The King\'s Storeroom! Smash the pots!'],['go-monkey','k','The Shrine of the Silver Monkey! Put it together! The base goes first!'],['go-observatory','k','The Observatory! Turn the sundial!'],['go-kings','k','The Headless Kings! Find the head!'],
['go-crypt','k','You\'re in the Crypt! Look at the sign over the door!'],['go-pit','k','The Pit of Despair! Keep moving! Keep moving!'],['go-swamp','k','Into the Swamp! Look under the lily pads!'],['go-password','k','The Secret Password! Touch the eye!'],
['go-medusa','k','Medusa\'s Lair! Put the snakes back!'],['go-forest','k','The Dark Forest! Reach into the trees!'],['go-jester','k','The Jester\'s Court! Hit the lights!'],['go-wall','k','The Wall Climb! Up, up, up!'],['go-mine','k','The Mine Shaft! Pull that rope!'],['go-heart','k','The Heart Room! Get the heart!'],
['door-1','k','The door is open! Go!'],['door-2','k','There it goes! Move!'],['door-3','k','Yes! Next room!'],['locked-1','k','That door\'s locked!'],['locked-2','k','Can\'t go that way!'],['wrong-1','k','No, that\'s not it!'],['wrong-2','k','Not that one! Try again!'],
['mk-back','k','It\'s backwards! Turn it around!'],['mk-mid','k','Now the middle!'],['mk-head','k','Now the head!'],['mk-order','k','No, the base! The base goes first!'],
['guard-1','k','A temple guard!'],['guard-2','k','Oh no! There\'s a guard!'],['guard-give','k','Give him the pendant! Give it to him!'],['guard-free','k','He let go! Keep moving!'],['guard-out-1','k','No pendant! He\'s taking you out!'],['second-1','k','Partner, you\'re up! Go, go, go!'],
['half-got','k','You found the other half! That\'s a full pendant!'],
['relic-near','k','That\'s the room! That\'s the artifact! Grab it!'],['relic-1','k','You\'ve got it! All the doors are open! Now get out of there!'],
['t2','k','Two minutes left!'],['t1','k','One minute!'],['t30','k','Thirty seconds! Hurry!'],['t10','k','Ten seconds!'],
['win-1','k','They did it! They got out with the artifact! Unbelievable!'],['lose-time-1','k','Ohh! Time is up! You were so close!'],['lose-guard-1','k','Ohh, and the guard got them! That\'s the end of the run!'],
// ---- prizes, goodbye
['prize-1','o','For entering my temple, you win...'],['prize-2','o','For reaching the artifact, you also win...'],['prize-3','o','And for bringing it back to me, you win the grand prize...'],['prize-c','o','For your courage, you will not leave with empty hands. You win...'],
['olmec-win','o','You have done well. The legend is complete.'],['olmec-lose','o','The artifact stays with me. I am not sorry. I am a rock.'],
['bye-win','k','What a team! That\'s all the time we have. For Olmec, I\'m Kirk Fogg, and we\'ll see you next time, on Legends of the Hidden Temple!'],['bye-lose','k','What a run, though! Give them a big hand! For Olmec, I\'m Kirk Fogg, and we\'ll see you next time, on Legends of the Hidden Temple!'],
['promo-1','o','Six teams. One temple. Three guards who have not had lunch. Legends of the Hidden Temple. Enter, if you dare.']];
// where the artifact is waiting: said on the steps, after the legend
const WHERE=Object.fromEntries(Object.entries({throne:'It lies next to the Throne of the Pretender.',monkey:'It lies in the Shrine of the Silver Monkey.',observatory:'It lies in the Observatory.',kings:'It lies in the Tomb of the Headless Kings.',medusa:'It lies in Medusa\'s Lair.',jester:'It lies in the Jester\'s Court.',heart:'It lies in the Heart Room.',gargoyles:'It lies in the Room of the Three Gargoyles.',crypt:'It lies in the Crypt.'}).map(([k,t])=>['where-'+k,t]));
for(const k in WHERE)LINES.push([k,'o',WHERE[k]]);
// what a contestant says when Kirk asks (used when the character has no real quote of their own; caption only)
const ANSWERS=['I collect spoons. I have nine.','I\'m here because I lost a bet.','I trained for this in my garage.','I would buy a bigger moat.','I\'m not allowed to talk about that.','I thought this was the line for the bathroom.','I just want to meet Olmec.','I would like to say hi to my mom.','I was told there would be snacks.','Honestly? I\'m mostly here for the helmet.','I once ate forty tacos.','I have never lost at musical chairs.'];
const CREDITS=[['EXECUTIVE PRODUCERS','Sean & Amber'],['CREATED FOR SHAMBCONKINS BY','Sean Conners'],['YOUR GUIDE','Kirk Fogg'],['OLMEC','A Very Large Rock'],['TEMPLE GUARDS','Gary · Gary · Other Gary'],['STUNT ELK','Not Available'],['MOAT WATER','Warm, Allegedly'],['ROPES BY','The Rope Guy'],['MONKEY STATUE ASSEMBLY','Still Going'],['CATERING','Paddy\'s Pub'],['HELMETS','One Size Fits Nobody'],['LILY PADS','Loki & Mylo'],['HISTORICAL ADVISER','A Book'],['NO EMUS','Were Harmed. They Won.'],['BASED ON THE TELEVISION SHOW','Legends of the Hidden Temple']];
Object.assign(exports,{LINES,WHERE,ANSWERS,CREDITS});
