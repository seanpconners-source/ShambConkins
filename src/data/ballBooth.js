// The booth at the ballpark (src/engines/ballgame.js): what the announcer says, our own words. Key -> lines; the voice is a public stock voice (ANNOUNCER_REF in
// patVoice.js), made by tools/gameshow/booth-voice.mjs -> assets/music/bb-v-<key>-<n>.mp3 (n from 1, in this order: add new lines at the END). No file = caption only.
const BOOTH={
 start:['Welcome to the ballpark! Let’s play ball!','A beautiful day for baseball. Let’s go!','Peanuts, popcorn and nine angry people. Baseball!'],
 derby:['It’s the Home Run Derby! Grab a glove and duck!'],
 now:['Now batting…','Coming to the plate…','And here is…'],
 ball:['Just a bit outside.','Ball. Not even close.','Way outside!','Ball. Somebody go find the plate.','Low. Ball.','Good eye! Ball.'],
 full:['Full count! Here it comes.','Three and two. Nobody breathe.'],
 strike:['Strike! Right down the middle.','Called strike!','Strike! Painted the corner.','Strike! Waiting for an invitation?'],
 swing:['Swing and a miss!','Swung right through it!','Nothing but air!','That one was already in the glove.'],
 foul:['Foul ball, back into the seats.','Fouled off. Still alive.','Foul. Somebody up there got a souvenir.','Foul! Watch your nachos!'],
 single:['Base hit!','Line drive, base hit!','That one finds a hole!','That will play! Base hit.'],
 double:['Into the gap! Going for two!','That’s a double!','Stand up double!'],
 triple:['Going for three!','Triple! Look at those wheels!'],
 inside:['No stop sign! Inside the park home run!'],
 homer:['Get up! Get up! Get out of here! Gone!','That ball is history!','Kiss it goodbye!','Way back! Way back! Nobody is catching that!','Somebody call the parking lot!'],
 slam:['Grand slam! Grand slam! Everybody comes home!'],
 fly:['Easy fly ball. Out.','Right under it. Out!','Can of corn.','Caught! Sit down.'],
 ground:['Out by a step!','Routine play. Out.','Scooped up and thrown out!','Out at first!'],
 dp:['Double play! Two for the price of one!','Around the horn! Two outs!'],
 dive:['What a dive! Are you kidding me?','Laid out! What a catch!'],
 robbed:['Robbed! Robbed at the wall!'],
 error:['Dropped it! Oh, that’s ugly.','Bobbled! Everybody’s safe.'],
 fc:['They get the lead runner.'],
 steal:['Stolen base! Nobody even looked!','Safe! What a jump!'],
 caught:['Gunned down! Out!','Out by a mile!'],
 pick:['Picked off! Asleep at the bag!'],
 walk:['Ball four. Take your base.','Free pass to first.'],
 k:['Strike three! Struck out!','Sit down! Strike three!','Good morning, good afternoon, good night!'],
 look:['Strike three! Bat never moved!','Caught looking!'],
 score:['A run scores!','And a run comes home!'],
 inning:['And that’s the side.','Three outs. Change it up.'],
 clean:['Three up, three down.'],
 end:['And that’s the ballgame!','Ballgame! Drive home safely!'],
 walkoff:['It’s over! They win it in their last at bat!']
};
const boothClips=()=>Object.entries(BOOTH).flatMap(([k,L])=>L.map((t,i)=>['bb-v-'+k+'-'+(i+1),t]));
Object.assign(exports,{BOOTH,boothClips});
