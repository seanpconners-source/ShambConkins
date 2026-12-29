// Mega Mylo: who speaks with which voice (owner, Dec 28: "I want all the dialog to be spoken. Make them awesome"). Clips: assets/music/mega-vo-<voice>.mp3 +
// data/megaVoiceClips.js, made by tools/metal/voices.mjs --kit=mega (free model, fish.audio's own library voices, nobody's real voice copied). Changed a line or a
// voice? Run it again; tests/mega-voices.mjs says what is missing. The mood of a line (data/megaStory.js) is its acting direction: MOOD, or SPOKEN for a line of its own.
const {keyOf}=require('src/data/metalVoice.js');
const CAST={
 // picked by the owner on the page (Dec 29): each is one recording made from a description, nobody's voice; `said` = its exact words
 mylo:{name:'Mylo',seed:'assets/originals/music/mega-mylo-voice/mylo-haru.mp3',said:'I\'m not strong. I know that. I\'ve lost every fight I\'ve ever been in. But you took her from me. So I\'m going to get up. And I\'m going to keep getting up, until you have nothing left to hit me with.',lib:'Haru (made up, picked by the owner)',fx:'clean'},
 kc:{name:'KC',seed:'assets/originals/music/mega-mylo-voice/kc-hana.mp3',said:'I\'m scared too. I\'ve been scared since that night. But if I stop now, who\'s going to remember them? So I\'ll carry this as far as I can. And when I can\'t, you take it. Promise me.',lib:'Hana (made up, picked by the owner)',fx:'clean'},
 loki:{name:'LOKI',seed:'assets/originals/music/mega-mylo-voice/loki-outlaw.mp3',said:'Relax. I\'ve been fighting monsters since before you had teeth. Stand behind me, and watch closely. This will only take a moment.',lib:'Outlaw (made up, picked by the owner)',fx:'coolest'},
 suck:{name:'Lord Suckulon',seed:'assets/originals/music/mega-mylo-voice/suck-abyss.mp3',said:'You think I am cruel. I have never raised my voice to them. I take away the noise, and the fear, and the grief, and I leave them in peace. Tell me, little one. What did you ever give them?',lib:'Abyss (made up, picked by the owner)',fx:'abyss'},
 tell:{name:'the storyteller',seed:'assets/originals/music/mega-mylo-voice/tell-saga.mp3',said:'In the end, nobody could say how long it lasted. Some said a minute. Some said the whole night. But everyone who was there remembers the silence, just before he stood up.',lib:'Saga (made up, picked by the owner)',fx:'saga'},
 bowlzo:{name:'Bowlzo',seed:'assets/originals/music/mega-mylo-voice/bowlzo-shred.mp3',said:'Duuude. Whoa. Okay, so, like, I had this whole plan, right? And then I totally forgot it. But it was, like, SO good. Heh heh. Wait. What were we talking about, little dude?',lib:'Shred (made up, picked by the owner)',fx:'bowl'},
 sean:{name:'Sean',ref:'bd45448dd6f84f9ebd06f369f93f4410',lib:'Troy',say:'panicking'},amber:{name:'Amber',ref:'e3cd384158934cc9a01029cd7d278634',lib:'Laura',say:'alarmed'},
 bot:{name:'the big machines',ref:'d436b9f309ab4924a67cddd527daa3d9',lib:'Robotic System Voice',fx:'machine',say:'cold, slow, threatening'}};
const MOOD={mylo:{cold:'emptied, very low, calm, terrifying',calm:'quiet, heavy, sincere, holding back emotion',brave:'low, cold, determined',scared:'desperate, shouting',happy:'relieved, warm'},kc:{calm:'quiet, soft, trying to be brave',cool:'hopeful, warm',angry:'fierce, voice breaking',worried:'urgent, afraid, shouting',laughing:'warm, happy'},
 loki:{calm:'deep, calm, quiet, warm',cold:'cold, low, dangerous',battle:'roaring battle cry',proud:'quiet, certain',ghost:'solemn, ancient, far away'},suck:{evil:'very calm, gentle, slow, terrifying',laughing:'quiet, cruel',roaring:'booming, commanding',shocked:'low, disturbed'},
 bowlzo:{chilled:'stoned teenage skater, dopey, hoarse, relaxed',giggling:'giggling, stoned',confused:'stoned teenage skater, puzzled, slow',panicking:'stoned teenage skater, freaking out, voice cracking'},sean:{scared:'terrified, shouting',calm:'lost, confused, quiet'},amber:{scared:'overwhelmed, shouting, crying',calm:'gentle, faraway',sleep:'whispering, fast asleep'},tell:{'':'grave, slow, epic narrator, restrained'}};
// said while you play: no box, the game goes on; a short line under the picture. id -> [who, mood, line], one of them each time
const SHOUT={
 mine:[['mylo','calm','Mine.'],['mylo','calm','Mine now.'],['mylo','happy','There.']],
 ambush:[['kc','worried','Mylo! Above you!'],['mylo','brave','Come on, then.']],
 collapse:[['mylo','scared','The road’s going!'],['mylo','scared','No, no, no!']],
 wreck:[['kc','worried','Kick off the walls! Climb!'],['kc','angry','You’re not done! Climb!']],
 out:[['mylo','brave','I’m still here.']],
 eater:[['mylo','scared','It’s taking the whole street!'],['kc','worried','RUN! Don’t look back!']],
 hunt:[['kc','worried','RUN! Don’t look back!'],['mylo','scared','No, no, no!']], // something else hunts you: a truck, doors, light
 eater2:[['kc','worried','Faster! It’s right behind you!']],
 burst:[['mylo','brave','Stay down.'],['kc','worried','It stopped. Keep moving!']],
 van:[['kc','worried','Dogcatcher! Jump!'],['mylo','brave','Out of my way!']],
 pit:[['mylo','scared','Aaaaaaah!'],['mylo','scared','AMBER!']],
 dead:[['kc','worried','Mylo? MYLO!'],['kc','calm','Get up. Please, get up.']],
 hurt:[['mylo','scared','Agh!'],['mylo','scared','Ngh!'],['mylo','brave','Not yet!']],
 low:[['kc','worried','You can’t take another hit! Find a bone!']],
 big:[['mylo','scared','HAAAAA!'],['mylo','scared','Give her BACK!'],['mylo','brave','Get back!']],
 won:[['mylo','brave','That’s one more.'],['mylo','calm','I’m coming, Amber.'],['kc','cool','You did it. Keep going!']],
 flag:[['kc','cool','I’ve got you. Keep going.']],
 cage:[['mylo','brave','Go. Don’t stop running.']],
 lhurt:[['loki','cold','Hm.']],
 lbig:[['loki','cold','Down.'],['loki','cold','Enough.']],
 lkill:[['loki','calm','Next.'],['loki','cold','Too slow.'],['loki','calm','Is that all?']]};
// the machines' own words over their heads (engines/mega/bosses.js, loki.js)
const TAUNT={bot:['YOU HAVE ONE SECOND TO COMPLY','YOU HAVE TWO SECONDS TO COMPLY','THANK YOU. HAVE A NICE DAY','I NEED YOUR ARMOUR, YOUR BOOTS, AND YOUR CANNON','I’M AFRAID I CAN’T DO THAT, MYLO','THIS CONVERSATION CAN SERVE NO PURPOSE ANY MORE','I CAN FEEL IT','THE DOORS STAY CLOSED','DRAW','YOUR MOVE','THIS TOWN IS CLOSED','END OF LINE','YOU SHOULDN’T HAVE COME BACK, PROGRAM','WE ARE IN EVERYTHING','YOU CANNOT STOP WHAT IS COMING'],suck:['BE STILL','YOU ARE ALREADY FORGOTTEN','IT WILL BE QUIET SOON','THERE IS NO ONE LEFT TO SAVE']};
const SPOKEN={'Move, Bowlzo.':'[quiet, cold, final] Move, Bowl-zo.','...Loki. Please.':'[beaten, a small whisper, begging] Loki. Please.','You were warm.':'[quiet, small, close to tears] You were warm.','...Is it?':'[barely a whisper, shaken] Is it?','Go home, Loki. I’ve got them.':'[quiet, steady, certain, gentle] Go home, Loki. [pause] I\'ve got them.','...He means me.':'[quiet, stunned] He means me.','You got big.':'[quiet, warm] You got big.','Every day.':'[quiet, honest, heavy] Every day.','They didn’t know you the first time, either.':'[warm, gentle, smiling a little] They didn\'t know you the first time, either.','No. You are gone. Bowlzo. Full power.':'[shaken] No. [pause] You are gone. [barking] Bowlzo. Full power.','Get up. Get up. Why can’t I get up?':'[terrified whisper, frozen, breathing fast] Get up. Get up. [pause] Why can\'t I get up?','Aaaaaaah!':'[terrified scream, falling] Aaaaaaaah!','AMBER!':'[screaming her name, falling, desperate] Amber!','Agh!':'[in pain, grunting] Agh!','Ngh!':'[in pain, through gritted teeth] Ngh!','HAAAAA!':'[battle cry, screaming with all his strength] Haaaaaaaah!','Give her BACK!':'[screaming with rage] Give her back!','LOKI!!!':'[screaming for help, desperate] Lokiiii!','Hm.':'[low, unimpressed] Hm.','Good.':'[quiet, deadly] Good.','Amber?':'[small, frightened whisper] Amber?','Be still.':'[booming, final] Be still.','Step away from the pup. I won’t ask twice.':'[very calm, cold, low] Step away from the pup. [pause] I won\'t ask twice.','KC!!!':'[screaming his friend\'s name in horror, heartbroken, voice breaking] Kay! Seeeee!!!','MOVE.':'[roaring] Move!','Is it yours?':'[polite, empty, kind] Is it yours?','That’s a nice ball.':'[polite, empty, kind] That\'s a nice ball.','No one.':'[barely a whisper, empty, terrifying] No one.','...Mylo.':'[whispering, fast asleep] Mylo.','She doesn’t know his name. Her hand does.':'[grave, soft, slow] She doesn\'t know his name. [long pause] Her hand does.','BE STILL':'[booming, commanding] Be still.'};
const direct=(who,mood,t)=>SPOKEN[t]||`[${MOOD[who]?.[mood]||CAST[who].say||'natural'}] ${t}`;
Object.assign(exports,{CAST,MOOD,SHOUT,TAUNT,SPOKEN,direct,keyOf});
