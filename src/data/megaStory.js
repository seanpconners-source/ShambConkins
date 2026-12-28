// Mega Mylo: what is said (all our own lines). TALK[id] = the small talks inside a stage: [who, mood, line], who = mylo kc loki suck bowlzo (loki 'ghost' = his old voice in an armour capsule);
// moods = the poses of the kit's talk-<who> sheets (data/kits/mega.js TALK). Shown by engines/mega/talk.js, once per visit; a tap goes on.
// Story + tone: docs/MEGA-MYLO-PLAN.md. Loki = a legend nobody believes in, says little, never shouts. Mylo is scared at the start and less so in every world.
const TALK={
 'bark-1':[['kc','cool','Radio check, roomie. Armour fits. Cannon works. I can hear your knees shaking through the microphone.'],['mylo','scared','I heard a hum, KC. Was that a hum? Is it HIM?'],['kc','cool','Lord Suckulon has Sean and Amber in his dust bag. Straight down the highway, little guy. And breathe.']],
 'bark-2':[['bowlzo','giggling','Heyyy, it’s the little dude. I was supposed to do something here. Oh yeah. This button.'],['mylo','brave','A dogcatcher van. With LEGS. Who builds that?'],['bowlzo','confused','Wait. Was it this button? It was this button.']],
 'air':[['loki','ghost','WHOEVER STANDS HERE: THIS ARMOUR WAS MINE BEFORE YOUR CITY HAD A NAME.'],['mylo','happy','Loki?! THE Loki? From the stories? The one who bit the thunder?'],['loki','ghost','NOW THE BOOTS OBEY YOU IN THE AIR AS WELL. ONE DASH, UNTIL YOU TOUCH THE GROUND. DO NOT EMBARRASS THEM.']],
 'bark-3':[['suck','evil','THERE IS THE LAST CRUMB.'],['mylo','scared','Nope. Nope. Nope nope nope.'],['suck','roaring','UNDER THE COUCH OR IN THE BAG. IT IS ALL THE SAME TO ME.']],
 'bark-end1':[['suck','laughing','YOU HID WHEN I TOOK THEM. YOU SHOOK. YOU ARE STILL SHAKING.'],['mylo','scared','It’s... cold. It’s the wind. It’s YOUR wind.']],
 'bark-end2':[['loki','cold','Let go of the pup.'],['suck','shocked','LOKI?! YOU ARE A FAIRY TALE! THEY TELL YOU TO PUPPIES! BOWLZO, FULL POWER!'],['bowlzo','confused','Sure thing, boss. Which one is full power? This one says... RE... VERSE.'],['mylo','scared','Mister Loki? Sir? What does REVERSE do?']],
 'bark-end3':[['loki','calm','Stay alive in there, little one. I know the way in.'],['loki','cold','And you. Hoover. We are not finished.'],['suck','shocked','BOWLZO. WE ARE LEAVING.'],['bowlzo','giggling','Best day ever, dude.']]};
Object.assign(exports,{TALK});
