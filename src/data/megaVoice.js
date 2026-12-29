// Mega Mylo: who speaks with which voice (owner, Dec 28: "I want all the dialog to be spoken. Make them awesome"). Clips: assets/music/mega-vo-<voice>.mp3 +
// data/megaVoiceClips.js, made by tools/metal/voices.mjs --kit=mega (free model, fish.audio's own library voices, nobody's real voice copied). Changed a line or a
// voice? Run it again; tests/mega-voices.mjs says what is missing. The mood of a line (data/megaStory.js) is its acting direction: MOOD, or SPOKEN for a line of its own.
const {keyOf}=require('src/data/metalVoice.js');
const CAST={
 // the three heroes are Claude's guess until the owner has picked (names = the picking page; the cartoon treatment = fx in tools/metal/voices.mjs)
 mylo:{name:'Mylo',ref:'13c8817b96094b229832897ce6432f86',lib:'Nolan',fx:'zip'},kc:{name:'KC',ref:'0c2f0c6fd7a54b5f8e3f3ed571d7c4ac',lib:'Mabel',fx:'roxy'},loki:{name:'LOKI',seed:'assets/originals/music/mega-mylo-voice/loki-outlaw.mp3',said:'Relax. I\'ve been fighting monsters since before you had teeth. Stand behind me, and watch closely. This will only take a moment.',lib:'Outlaw (made up, picked by the owner)',fx:'coolest'},
 suck:{name:'Lord Suckulon',ref:'2d090a8535794b70bc1a237d2d249b98',lib:'Demon',fx:'vacuum'},bowlzo:{name:'Bowlzo',ref:'54df71051ad04f7587c4d4bea94e83a6',lib:'Wayne',fx:'bowl'},tell:{name:'the storyteller',ref:'467b78684f5a4a22911d4d21483e71c5',lib:'Walter'},
 sean:{name:'Sean',ref:'bd45448dd6f84f9ebd06f369f93f4410',lib:'Troy',say:'panicking'},amber:{name:'Amber',ref:'e3cd384158934cc9a01029cd7d278634',lib:'Laura',say:'alarmed'},
 bot:{name:'the big machines',ref:'d436b9f309ab4924a67cddd527daa3d9',lib:'Robotic System Voice',fx:'machine',say:'cold, slow, threatening'}};
const MOOD={mylo:{cold:'emptied, very low, calm, terrifying',calm:'quiet, heavy, sincere, holding back emotion',brave:'low, cold, determined',scared:'desperate, shouting',happy:'relieved, warm'},kc:{calm:'quiet, soft, trying to be brave',cool:'hopeful, warm',angry:'fierce, voice breaking',worried:'urgent, afraid, shouting',laughing:'warm, happy'},
 loki:{calm:'deep, calm, quiet, warm',cold:'cold, low, dangerous',battle:'roaring battle cry',proud:'quiet, certain',ghost:'solemn, ancient, far away'},suck:{evil:'very calm, gentle, slow, terrifying',laughing:'quiet, cruel',roaring:'booming, commanding',shocked:'low, disturbed'},
 bowlzo:{chilled:'tired, weary, slow',giggling:'bitter, sad',confused:'ashamed, hesitating, quiet',panicking:'terrified, out of breath'},sean:{scared:'terrified, shouting',calm:'lost, confused, quiet'},amber:{scared:'overwhelmed, shouting, crying',calm:'gentle, faraway',sleep:'whispering, fast asleep'},tell:{'':'grave, slow, epic narrator, restrained'}};
// said while you play: no box, the game goes on; a short line under the picture. id -> [who, mood, line], one of them each time
const SHOUT={
 mine:[['mylo','calm','Mine.'],['mylo','calm','Mine now.'],['mylo','happy','There.']],
 ambush:[['kc','worried','Mylo! Above you!'],['mylo','brave','Come on, then.']],
 collapse:[['mylo','scared','The road’s going!'],['mylo','scared','No, no, no!']],
 wreck:[['kc','worried','Kick off the walls! Climb!'],['kc','angry','You’re not done! Climb!']],
 out:[['mylo','brave','I’m still here.']],
 eater:[['mylo','scared','It’s taking the whole street!'],['kc','worried','RUN! Don’t look back!']],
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
const SPOKEN={'...Loki. Please.':'[beaten, a small whisper, begging] Loki. Please.','You were warm.':'[quiet, small, close to tears] You were warm.','...Is it?':'[barely a whisper, shaken] Is it?','Go home, Loki. I’ve got them.':'[quiet, steady, certain, gentle] Go home, Loki. [pause] I\'ve got them.','...He means me.':'[quiet, stunned] He means me.','You got big.':'[quiet, warm] You got big.','Every day.':'[quiet, honest, heavy] Every day.','They didn’t know you the first time, either.':'[warm, gentle, smiling a little] They didn\'t know you the first time, either.','No. You are gone. Bowlzo. Full power.':'[shaken] No. [pause] You are gone. [barking] Bowlzo. Full power.','Get up. Get up. Why can’t I get up?':'[terrified whisper, frozen, breathing fast] Get up. Get up. [pause] Why can\'t I get up?','Aaaaaaah!':'[terrified scream, falling] Aaaaaaaah!','AMBER!':'[screaming her name, falling, desperate] Amber!','Agh!':'[in pain, grunting] Agh!','Ngh!':'[in pain, through gritted teeth] Ngh!','HAAAAA!':'[furious battle scream, all his strength] Haaaaaaa!','Give her BACK!':'[screaming with rage] Give her back!','LOKI!!!':'[screaming for help, desperate] Lokiiii!','Hm.':'[low, unimpressed] Hm.','Good.':'[quiet, deadly] Good.','Amber?':'[small, frightened whisper] Amber?','Be still.':'[booming, final] Be still.','Step away from the pup. I won’t ask twice.':'[very calm, cold, low] Step away from the pup. [pause] I won\'t ask twice.','KC!!!':'[screaming her name, voice breaking] KC!','MOVE.':'[roaring] Move!','Is it yours?':'[polite, empty, kind] Is it yours?','That’s a nice ball.':'[polite, empty, kind] That\'s a nice ball.','No one.':'[barely a whisper, empty, terrifying] No one.','...Mylo.':'[whispering, fast asleep] Mylo.','She doesn’t know his name. Her hand does.':'[grave, soft, slow] She doesn\'t know his name. [long pause] Her hand does.','BE STILL':'[booming, commanding] Be still.'};
const direct=(who,mood,t)=>SPOKEN[t]||`[${MOOD[who]?.[mood]||CAST[who].say||'natural'}] ${t}`;
Object.assign(exports,{CAST,MOOD,SHOUT,TAUNT,SPOKEN,direct,keyOf});
