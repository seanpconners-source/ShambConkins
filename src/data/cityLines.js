"use strict";
// City game: what people on the street say (Dec 24, owner: "people on the street interact with you... ai npcs that fight
// back"). Short lines shown in speech bubbles over heads. Local talk per area (Cincinnati, Kentucky, Indy, Gary, Chicago);
// pop-culture nods everywhere. Mild language only.
const L={
 greet:['Hey.','Morning!','How ya doin\'?','Nice day, huh?','Looking good.','Sup.','Hey there.','Oh, hi!','Evening.','Yo.','Cute shoes.','Have a good one!'],
 insult:['What are you looking at?','Get a job.','Nice outfit... not.','Keep walking, pal.','Ugh. Tourists.','Move it!','Smells like trouble.','You lost or something?','Weirdo.','Don\'t even think about it.'],
 bump:['Watch it!','Hey! Eyes up!','Excuse YOU.','Rude!','Do you mind?!','Whoa, buddy!','Personal space!','Seriously?'],
 shoved:['Did you just push me?','Oh, it\'s ON.','Big mistake.','You want some?','Hands off!'],
 jackFlee:['My car! MY CAR!','Take it, just don\'t hurt me!','Somebody call the cops!','I just had it detailed!','Help! Carjacker!','It\'s a lease!'],
 jackFight:['Oh, you\'re DEAD.','Get outta my car!','Bad day to pick my car.','I\'m gonna wreck you!','Not today, punk!','That\'s MY ride!'],
 jackGun:['Big mistake, buddy.','Say goodbye.','You picked the wrong car.'],
 fight:['Come on then!','Is that all you got?','Hit me, I dare you.','I\'ll mess you up!','Let\'s go!','You\'re gonna regret that.','Bring it!','Square up!'],
 hurt:['Ow!','Oof!','Ugh!','Hey!','Argh!','My face!','Not the face!'],
 down:['I give, I give!','Okay, okay!','Stay down... me, I mean.','Mommy...'],
 flee:['Aaah!','Run!','He\'s crazy!','Call 911!','Get away from me!','Not today!','Somebody help!'],
 gunSeen:['He\'s got a gun!','GUN!','Everybody down!','Oh no no no...'],
 carNear:['Watch where you\'re driving!','Get off the sidewalk!','Learn to drive!','Are you insane?!'],
 honked:['Alright, alright!','Honk at your mother!','Relax!'],
 cop:['Freeze!','Hands where I can see them!','Stop right there!','You\'re under arrest!','Get on the ground!','Suspect on foot!','Backup requested!'],
 clerk:['What can I get ya?','Store\'s open, browse all you like.','No loitering.','Cash only today, card machine\'s busted.','Need anything else?'],
 robbed:['Take it! Take it all!','Don\'t shoot! Here, here!','Please, I have a family!','The safe\'s in back, I swear!'],
 bartender:['What\'ll it be?','First round\'s on... you.','Pool table\'s open.','Last call\'s at two.','You look like you need a drink.'],
 waiter:['Sit anywhere, hon.','Coffee?','Specials are on the board.','Kitchen\'s hot, food\'s fast.'],
 gunclerk:['Looking to protect yourself?','Pistols on the wall, armor by the register.','Cash up front.','Read the sign: no refunds.'],
 tailor:['Let\'s find you something sharp.','Everything\'s one of a kind.','That color is SO you.'],
};
// local small talk when you stop and talk to someone (TALK)
const TALK={
 cincy:['Skyline or Gold Star? Choose wisely.','Reds are rebuilding. Again.','Who Dey!','Goetta for breakfast, every day.','Ever been to Findlay Market on a Saturday?','The Roebling was the model for the Brooklyn Bridge, you know.',
  'Fountain Square at Christmas is something else.','Bengals in the Super Bowl one more time, that\'s all I ask.','They call it Porkopolis. Look it up.','As God is my witness, I thought turkeys could fly.','WKRP played that, I swear.'],
 ky:['Covington\'s got the best bars on this side of the river.','Bourbon? Bourbon.','Watch the barges go by, it\'s relaxing.','Bellevue beach in the summer, that\'s the life.','Newport on the Levee, then the aquarium.','My granny makes a mean beer cheese.'],
 indy:['Go Colts!','You going to the 500 this year?','Pacers in six, calling it now.','Monument Circle lights up for the holidays.','St. Elmo shrimp cocktail. It burns. It\'s worth it.','There\'s a library in Pawnee with a giant mural... I hear.',
  'Treat yo self!','Have you seen anything weird in Hawkins? Lights flickering?','This is Indy. Everything closes at nine.','Ron Swanson would hate this traffic.'],
 highway:['Long way to Chicago from here.','Corn. Then soybeans. Then corn.','Try the Fair Oaks cheese, trust me.','Truck stop coffee is the best coffee.','Purdue! Boiler up!'],
 gary:['Gary, Indiana, Gary, Indiana... yeah I know the song.','The mill used to employ everybody.','Michael Jackson grew up around the corner.','Don\'t leave anything in your car.','City\'s got history. A lot of it.','The Methodist church? Beautiful, even like this.'],
 chicago:['Da Bears!','Deep dish is a casserole. Fight me.','Cubs or Sox? Careful now.','Take the L, parking is a nightmare.','Italian beef, dipped, hot. Yes chef.','Don\'t even THINK about ketchup on a hot dog.',
  'Bueller? Bueller?','We\'re on a mission from God.','The wind off the lake will cut right through you.','Ever been up the Willis? It\'s still the Sears Tower to me.','Wrigley in July. Nothing better.','Malört. Just once. Then never again.'],
};
const pick=(arr,r=Math.random)=>arr[Math.floor(r()*arr.length)];
// which talk list a place uses
function talkAt(x,z){if(z<-7830)return x>-6942?TALK.gary:TALK.chicago;if(x<-4942&&z<-3010)return TALK.highway;if(x<-2900&&z<-1680)return TALK.indy;if(z<-400)return TALK.highway;if(z>352&&x>-330)return TALK.ky;return TALK.cincy;}
Object.assign(exports,{LINES:L,TALK,pick,talkAt});
