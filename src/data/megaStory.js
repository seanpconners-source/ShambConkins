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
 'bark-end3':[['loki','calm','Stay alive in there, little one. I know the way in.'],['loki','cold','And you. Hoover. We are not finished.'],['suck','shocked','BOWLZO. WE ARE LEAVING.'],['bowlzo','giggling','Best day ever, dude.']],
 'loki-a':[['kc','angry','Whatever happens in there, Mylo: I was never scared.'],['mylo','scared','Your tail is between your legs.'],['bowlzo','giggling','So this is the shredder, little dudes. It shreds. That’s, like, its whole thing.'],['mylo','scared','LOKI!!!']],
 'loki-b':[['bowlzo','panicking','Nope. Nope nope nope. Conveyor belt! Take them away! GO!'],['loki','cold','How many machines are in this building?'],['bowlzo','confused','Like... all of them?'],['loki','calm','Good.']],
 'loki-g1':[['loki','calm','You are tall.'],['loki','cold','That is all you are.']],
 'loki-g2':[['kc','worried','LOKI! THAT ONE ATE A BUS!'],['loki','calm','Then it is full.']],
 'loki-g3':[['bowlzo','panicking','Okay okay okay. We have a DRAGON. Dude. It’s leaf blowers. It’s SO loud.'],['loki','proud','Finally.']],
 'loki-end':[['mylo','happy','That was... you just... how did you...'],['kc','cool','I had it under control.'],['loki','calm','The one with the bag still has your humans, little one. He is not mine. He is yours.'],['mylo','scared','Mine? Me? The whole vacuum?'],['loki','calm','Stand up straight.']]};
Object.assign(exports,{TALK});
