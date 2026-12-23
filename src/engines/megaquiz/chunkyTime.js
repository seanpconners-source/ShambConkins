// CHUNKY TIME (Dan Vega's Mega Money Quiz; owner, Dec 23: "the chunky segments should be way way longer. And there should be more of
// them on the board"). Eleven long scenes, dealt without repeats until all have been on. Every one has a run-up (Dan has no idea what
// Chunky does, he had all summer to figure it out), something for the player who called the square to do, and a pay-off that nobody
// can explain. Three of them are the sketch's own (Dec 23, the owner's recording): the SHIRT, the BACKPACK with the laptop, the HAT. Dan Vega says
// his real lines (r-*) and is furious (danRage.js: a rant on every entrance, madder each visit); the booth announcer calls the rest (ck-*).
// createChunky(K): K = {say, quip (a contestant's or Chunky's own caption), man(i) (a man's body: 'his' lines fit), nap, cut, st, banner, snd, C, ask, game, add, swap, poseAll, alive, money, R, isHuman}
//   say(key)            Dan says a line (dvLines)              act(pose,{x,dan,dx,anim})  Chunky (and Dan) on the stage; x, dx = -1..1
//   game(secs,{...})    a tap game on the Chunky shot: resolves when it's over (see megaMoneyQuiz.js)
// play(caller,value) -> resolves when the scene is over; the scores are changed on the way.
const {createRage}=require('src/engines/megaquiz/danRage.js');
function createChunky(K){
 const {say,nap,st,snd,C,ask,game,add,R,money,banner}=K;let deck=[],n=0,seen=0;
 const act=(pose,o={})=>{if(st.shot!=='chunky')K.cut('chunky');st.chunky=pose;st.ck={...st.ck,anim:null,prop:null,dan:null,rage:0,shout:null,...o};};
 const see=async(i,pose,ms=1300)=>{C[i].pose=pose;K.cut(i<0?'podiums':'player',{focus:i});await nap(ms);};
 const both=async(pose,ms=1300)=>{K.poseAll(pose);K.cut('podiums');await nap(ms);};
 const hop=async(k=3)=>{for(let i=0;i<k&&K.alive();i++){snd.sfx.thud();await nap(360);}};
 const win=(i,v)=>{add(i,v);banner(`${C[i].short.toUpperCase()} ${v<0?'−':'+'}${money(Math.abs(v))}`,v<0?'#ff8a8a':'#7dff5a',2.2);v<0?snd.crowd('aww',.45):snd.crowd('cheer',.45);v<0?snd.sfx.buzz():snd.sfx.chime();};
 const quip=K.quip,D=createRage({...K,act,hop,quip}),yell=D.yell;
 const swear=async(i,t)=>{snd.sfx.bleep();await quip(i,t);};
 const SCENES={
  // THE SHIRT (the sketch): he goes for the contestant and pulls on their shirt
  async shirt(c,o,v){C[c].pose='nervous';act('stand',{guest:c,dan:'shrug'});await say('r-plan');act('point',{guest:c,x:.12,anim:'lean'});await say('ck-shirt-1');act('point',{guest:c,x:.26,anim:'shake',dan:'wince',tug:1});await quip(c,'Ow! Stop! He’s pulling on my shirt!');await yell('hell',{ck:'shake',x:.26,dx:0});
   let p=.55;await game(9,{who:c,title:'HE’S PULLING ON YOUR SHIRT',sub:'Tap fast to pull it back',tick(t,G,dt){p=Math.max(0,p-dt*(.16+t*.028));st.ck.x=.34-p*.3;st.ck.guest=c;st.ck.anim='shake';st.ck.tug=1;G.big=p>.66?'ALMOST LOOSE':p>.33?'PULL!':'IT’S RIPPING!';G.meter=p;G.done=p>=1||p<=0;if((t*3|0)!==((t-dt)*3|0))snd.sfx.click();},
    tap(){p=Math.min(1,p+.055);snd.sfx.pop();},cpu:()=>R()<.085});
   snd.sfx.rip();C[c].pose='sad';act('stand',{guest:c,anim:'cower',tug:0});if(K.man(c))await yell('shirt',{pose:'yell'});await yell('before',{pose:'yell'});await yell('go',{pose:'yell',ck:'cower',x:.1});await swear(c,`What the f***, man? He wrecked my shirt!`);
   C[c].pose='nervous';await yell('swear',{pose:'yell',ck:'lean',x:.1,dx:.3});await yell('swearing',{ck:'lean',x:.1,dx:.3});D.calm('wince',{guest:c,anim:'lean'});await say('r-yeesh');
   if(p>.33){await say('ck-shirt-win');win(c,v*2);}else{await say('ck-shirt-lose');win(c,-v);}await nap(1400);st.ck.guest=null;},
  // THE BACKPACK (the sketch): he's been in the green room. There's a laptop in it
  async bag(c,o,v){act('stand',{dan:'shrug'});await nap(900);act('walk1',{x:2.4,anim:'hop',dan:'shrug'});await hop(3);await nap(900);act('stand',{x:0,anim:'hop',prop:'🎒',dan:'shrug'});await say('ck-bag-1');await say('r-bag');C[c].pose='nervous';act('stand',{guest:c,prop:'🎒',dan:'shrug'});await quip(c,'What the hell? That’s my backpack!');
   await yell(K.man(c)?'green-room':'with-it',{ck:'lean',x:0,dx:.1,prop:'🎒'});act('point',{guest:c,prop:'💻',anim:'shake',dan:'wince'});await quip(c,'Hey, that’s my laptop! Don’t touch that. Put that back!');await yell(K.man(c)?'laptop':'expensive',{pose:'yell',ck:'shake',x:0,prop:'💻'});
   let up=.35;await game(9,{who:c,title:'SAVE THE LAPTOP',sub:'Tap fast to hold his arm down',tick(t,G,dt){up=Math.min(1,up+dt*(.15+t*.026));st.ck.guest=c;st.ck.prop='💻';st.ck.lift=up;st.ck.anim='shake';G.big=up>.75?'HE’S GONNA DO IT!':up>.4?'HOLD HIM!':'PUT IT DOWN…';G.meter=1-up;G.done=up>=1;if((t*3|0)!==((t-dt)*3|0))snd.sfx.tick();},
    tap(){up=Math.max(0,up-.05);snd.sfx.click();},cpu:()=>R()<.085});
   const saved=up<1;if(saved){act('stand',{guest:c,prop:'💻',lift:0,dan:'shrug'});await quip(c,'Thank you.');await nap(700);}
   snd.sfx.crash();st.ck.shoutAt=K.now();C[c].pose='sad';act('stand',{guest:c,prop:'💥',lift:-.4,anim:'hop'});snd.crowd('ooh',.45);await nap(500);act('stand',{guest:c,anim:'cower'});await yell('no',{pose:'yell'});if(K.man(c))await yell('freaking',{pose:'yell'});await yell('pay',{pose:'yell'});
   await quip(-1,'I was just trying to...');await yell('dont-talk',{pose:'yell'});await yell('over-by-me',{pose:'yell',ck:'hop',x:.16});await yell('figure',{pose:'yell'});await yell('summer',{pose:'yell',dx:.3});
   if(saved){await say('ck-bag-win');win(c,v*2);}else{await say('ck-bag-lose');win(c,-v);}await nap(1400);st.ck.guest=null;},
  // THE HAT (the sketch): the bag again. He wants to put the hat on somebody
  async hat(c,o,v){act('stand',{prop:'🎒',dan:'wince'});await say('ck-hat-1');await yell('what-is-it',{ck:'lean',x:0,prop:'🎒'});act('wave',{guest:c,prop:'🧢',dan:'shrug'});C[c].pose='think';await quip(c,'A hat? That’s my hat.');act('point',{guest:c,prop:'🧢',anim:'lean',dan:'shrug'});await say(K.man(c)?'r-hat-on':'r-thing');await say('r-see');
   let at=null,hx=0;await game(10,{who:c,title:'LET HIM PUT THE HAT ON',sub:'Tap when the hat is over your head',tick(t,G){if(at===null)hx=Math.sin(t*2.6+Math.sin(t*.9))*.95;st.ck.guest=c;st.ck.prop=null;st.ck.hat={x:hx,drop:at===null?0:Math.min(1,(t-at)*3)};G.big=at===null?(Math.abs(hx)<.22?'NOW!':'WAIT…'):'';G.done=at!==null&&t-at>.6;},
    tap(t){if(at===null){at=t;snd.sfx.whoosh();}},cpu:t=>t>1.5&&Math.abs(hx)<.3&&R()<.3});
   const ok=at!==null&&Math.abs(hx)<.24;if(ok){snd.sfx.ding();C[c].pose='cheer';}else{snd.sfx.thud();C[c].pose='nervous';}act('dance',{guest:c,anim:'shake',hat:{x:ok?0:hx,drop:1,on:ok},dan:'wince'});await say(ok?'ck-hat-win':'ck-hat-lose');await yell('stop',{pose:'yell',ck:'lean',x:0});if(ok)win(c,v*2);else win(c,-Math.round(v/2));
   await quip(c,'Fine! I’m wearing my own hat!');st.ck.guest=null;st.ck.hat=null;await see(o,'think',300);await quip(o,'We haven’t been to the board in a long time.');K.cut('host',{danPose:'wince'});await say('r-suck');act('wave',{dan:'wince'});await quip(-1,'Like, well...');await yell('fake',{pose:'yell'});
   act('stand',{prop:'🗑️',anim:'hop',dan:'talk',rage:0});await hop(2);await say('r-dump');},
  // he just stands there: it's a staring contest
  async stare(c,o,v){act('stand');await nap(2600);await say('ck-stare-1');await see(c,'nervous');act('stand',{x:-.1,anim:'lean'});await say('ck-stare-2');await nap(900);await say('ck-stare-3');
   let blinked=false,tease=0;const T=['DON’T TAP','DON’T BLINK','YOU BLINKED?','TAP NOW!','HE’S WINNING','JUST ONE TAP','DON’T TAP'];
   await game(9,{who:c,title:'STARING CONTEST',sub:'Do NOT touch the screen',tick(t,G){const k=Math.floor(t/1.3);if(k!==tease){tease=k;snd.sfx.tick();}G.big=T[k%T.length];st.ck.zoom=1+t*.035;},tap(){blinked=true;return true;},cpu:t=>t>4&&R()<.004});
   st.ck.zoom=1;if(blinked){act('dance',{anim:'hop'});await say('ck-stare-lose');win(c,-v);}else{act('wave');await say('ck-stare-win');win(c,v*2);}
   await nap(1500);act('stand');await say('chunky-4');await D.mad(['figure','before','hell'],{pose:'yell'});},
  // he eats the money
  async eat(c,o,v){act('point',{x:.1});await say('ck-eat-1');await nap(700);await say('ck-eat-2');act('dance',{x:-.25,anim:'chomp',prop:'💵'});await hop(3);await say('ck-eat-3');await see(c,'nervous');act('dance',{x:-.25,anim:'chomp',prop:'💵'});await yell('eating',{pose:'yell',ck:'chomp',x:-.05,prop:'💵'});act('dance',{x:-.25,anim:'chomp',prop:'💵',rage:.4,dan:'wince'});await say('ck-eat-4');
   let left=v*2,saved=0;await game(8,{who:c,title:'CHUNKY’S EATING YOUR MONEY',sub:'Tap fast to pull it back out',tick(t,G,dt){const b=Math.min(left,dt*v*.42);left-=b;st.ck.anim='chomp';G.bar=left/(v*2);G.big=money(Math.round(left/10)*10);if((t*3|0)!==((t-dt)*3|0))snd.sfx.pop();},
    tap(){const b=Math.min(v*2-left,v*.075);left+=b;saved++;snd.sfx.click();},cpu:t=>R()<.11});
   const lost=-Math.round((v*2-left)/10)*10;act('stand',{x:-.1});await say(saved>12?'ck-eat-5':'ck-eat-6');if(lost<0)win(c,lost);else win(c,v);await nap(1300);await say('ck-eat-7');act('wave',{anim:'shake'});await nap(1200);await say('ck-eat-8');await D.mad(['omg','hell']);},
  // he has a dance (that's all of it)
  async dance(c,o,v){act('wave');await say('ck-dance-1');act('dance',{anim:'hop'});await hop(4);act('stand');await say('ck-dance-2');await nap(1200);await both('shrug');act('stand');await say('ck-dance-3');act('dance',{anim:'hop'});
   let hits=0,last=-1;const beat=.8,N=11;await game(beat*N+.4,{who:c,title:'DANCE WITH CHUNKY',sub:'Tap every time the ring lands on him',tick(t,G,dt){G.ring=1-(t%beat)/beat;st.ck.beat=t/beat;if(Math.floor(t/beat)!==Math.floor((t-dt)/beat))snd.sfx.thud();G.big=`${hits} STEPS`;},
    tap(t){const b=Math.round(t/beat);if(b!==last&&Math.abs(t-b*beat)<.17){last=b;hits++;snd.sfx.ding();return false;}snd.sfx.click();},cpu:t=>Math.abs(t/beat-Math.round(t/beat))<.05&&R()<.35});
   act('dance',{anim:'hop'});const pay=Math.round(hits*v*.2/10)*10;await say(hits>=6?'ck-dance-4':'ck-dance-5');if(pay)win(c,pay);await nap(1400);await say('ck-dance-6');act('dance',{anim:'spin'});await nap(1600);act('stand');await say('ck-dance-7');await D.mad(['summer','figure','hell']);},
  // which hand?
  async hands(c,o,v){act('wave',{prop:'💰'});await say('ck-hands-1');act('stand',{anim:'shake'});await say('ck-hands-2');await nap(1000);act('dance',{anim:'spin'});await hop(4);act('stand');await say('ck-hands-3');
   const k=await ask(K.isHuman(c),[['LEFT HAND',0],['RIGHT HAND',1],['HIS MOUTH',2]],`${C[c].short}, where did Chunky put the money?`),at=Math.floor(R()*3);act('stand',{anim:'lean'});await say('ck-hands-4');await nap(1600);await see(c,'nervous');
   if(k===at){act('wave',{prop:'💰'});await say('ck-hands-win');win(c,v*2);}else{act('point');await say(at===2?'ck-hands-mouth':'ck-hands-lose');win(c,-Math.round(v/2));}
   await nap(1500);act('stand');await say('ck-hands-5');await nap(900);await say('ck-hands-6');if(k!==at)await D.mad(['hell','omg','figure']);},
  // he whispers a deal to Dan
  async deal(c,o,v){act('stand',{x:-.42,anim:'lean'});await say('ck-deal-1');await nap(1500);await say('ck-deal-2');act('stand',{x:-.42,anim:'lean'});await nap(1700);await say('ck-deal-3');await see(c,'think');act('point');await say('ck-deal-4');
   const k=await ask(K.isHuman(c),[[`TAKE ${money(v)}`,0],['WHAT’S BEHIND CHUNKY',1,'gold']],`${C[c].short}: the money, or what's behind Chunky?`);
   if(!k){act('stand');await say('ck-deal-money');win(c,v);await nap(1300);await say('ck-deal-money-2');}
   else{act('stand',{anim:'shake'});await say('ck-deal-behind');await hop(3);act('dance',{x:.45,anim:'hop'});await nap(1500);const r=R();
    if(r<.4){act('wave',{x:.45,prop:'💰',pd:-.6});await say('ck-deal-big');win(c,v*3);}else if(r<.7){act('stand',{x:.45,prop:'🥪',pd:-.6});await say('ck-deal-sandwich');await nap(900);await say('ck-deal-sandwich-2');win(c,10);}else{act('stand',{x:.45,prop:'🧱',pd:-.6});await say('ck-deal-wall');await D.mad(['hell','omg']);await both('shrug');act('stand',{x:.1,rage:0,dan:null});}}
   await nap(1200);await say('ck-deal-5');},
  // he points: stop him on somebody
  async point(c,o,v){act('point');await say('ck-point-1');await see(c,'nervous',1100);act('point',{x:-.2});await say('ck-point-2');await see(o,'nervous',1100);act('point');await say('ck-point-3');await nap(800);await say('ck-point-4');
   const W=[[`${C[c].short.toUpperCase()} WINS`,0],[`${C[o].short.toUpperCase()} WINS`,1],['SWITCH SCORES',2],[`${C[c].short.toUpperCase()} LOSES`,3]];let at=0,stop=false,slow=0,nextT=.4;
   await game(14,{who:c,title:'WHAT’S CHUNKY POINTING AT?',sub:'Tap to make him stop',tick(t,G){if(!stop&&t>9)stop=true;if(t>=nextT){at=(at+1)%4;snd.sfx.tick();if(stop)slow++;nextT=t+(stop?.22+slow*.16:.2);}G.big=W[at][0];G.done=stop&&slow>=5;},tap(){if(!stop){stop=true;snd.sfx.ding();}},cpu:t=>t>2&&R()<.02});
   act('point');await nap(900);const w=W[at][1];if(w===2){await say('chunky-7');K.swap();banner('SCORES SWITCHED','#ffd23a',2.2);snd.crowd('ooh',.45);await both('shrug',1500);}else{await say(w===0?'ck-point-you':w===1?'ck-point-them':'chunky-6');if(w===1)win(o,v);else win(c,w===0?v*2:-v);}
   await nap(1200);act('stand');await say('ck-point-5');await nap(900);await say('ck-point-6');await D.mad(['figure','before','summer']);},
  // he runs off with it
  async chase(c,o,v){act('wave',{prop:'💰'});await say('ck-chase-1');await nap(700);act('dance',{x:.8,anim:'run',prop:'💰'});await say('ck-chase-2');act('dance',{x:-.8,anim:'run',prop:'💰',dan:'wince'});await say('ck-chase-3');
   let hits=0,cool=0;await game(10,{who:c,title:'GRAB CHUNKY!',sub:'Tap him as he runs past',tick(t,G,dt){st.ck.x=Math.sin(t*2.1+Math.sin(t*1.3)*.8)*.85;st.ck.anim='run';st.ck.prop='💰';st.ck.dx=Math.sin(t*2.1-.7)*.7;cool-=dt;G.big=`${hits} / 5`;G.done=hits>=5;if((t*4|0)!==((t-dt)*4|0))snd.sfx.thud();},
    tap(t,x,y,on){if(on&&cool<=0){hits++;cool=.25;snd.sfx.pop();st.ck.hit=t;}else snd.sfx.click();},cpu:t=>R()<.012,cpuOn:true});
   act('stand',{x:0,prop:'💰',dan:'wince'});if(hits>=5){await say('ck-chase-win');win(c,v*2);}else{await say('ck-chase-lose');win(c,-v);}await D.mad(['stop','hell'],{pose:'yell'});D.calm('wince');await nap(1300);act('stand',{anim:'pant'});await say('ck-chase-4');await nap(1200);await say('ck-chase-5');},
  // Dan stops the show and asks him
  async meeting(c,o,v){act('stand',{dan:'talk'});await say('ck-meet-1');snd.musicOff(.2);await nap(1500);await say('r-plan');await nap(1700);act('stand',{anim:'shake',dan:'talk'});await yell('figure',{ck:'lean',x:0});await say('ck-meet-3');await yell('summer',{pose:'yell'});D.calm('wince');await nap(1300);await say('ck-meet-4');await both('nervous',1500);act('stand',{dan:'talk'});await say('ck-meet-5');
   const k=await ask(K.isHuman(c),[['GIVE ME MONEY',0,'gold'],[`TAKE ${C[o].short.toUpperCase()}’S`,1],['LET HIM DANCE',2]],`${C[c].short}, what should Chunky do?`);snd.cue('chunky',{vol:.5});act('stand',{anim:'lean',dan:'talk'});await say('ck-meet-6');await nap(1600);
   if(k===2){act('dance',{anim:'hop'});await hop(5);await say('ck-meet-dance');win(c,v);win(o,v);}else if(R()<.6){act('point');await say('ck-meet-yes');if(k===0)win(c,Math.round(v*1.5));else{win(o,-v);await nap(1300);win(c,v);}}else{act('wave');await say('ck-meet-no');win(o,v);await D.mad(['hell','omg'],{pose:'yell'});}
   await nap(1500);act('stand',{dan:'shrug'});await say('ck-meet-7');}};
 const KEYS=Object.keys(SCENES);
 return {KEYS,get last(){return st.scene;},async play(caller,value,force=null){
  if(!deck.length){deck=KEYS.slice();for(let i=deck.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}if(deck.length>1&&deck[deck.length-1]===st.scene)deck.unshift(deck.pop());}
  const key=force||deck.pop(),own=key==='shirt'||key==='bag'||key==='hat';st.scene=key;st.ck={x:2.6,dx:0,zoom:1,beat:0,dan:'hype',rage:0};K.poseAll('nervous');K.cut('chunky');st.chunky='wave';snd.cue('chunky',{vol:.5});snd.crowd('cheer',.45);n++;
  // he bounces in, Dan sells it... and then Dan sees he still hasn't worked out what he does
  const intro=n%3===1?say('r-here'):say(['ck-in-1','ck-in-2','ck-in-3','ck-in-4'][n%4]);st.ck.x=0;st.ck.anim='hop';hop(3);await intro;if(!K.alive())return;
  if(!own){await D.entrance();if(!K.alive())return;await nap(500);}
  await SCENES[key](caller,1-caller,value);if(!K.alive())return;D.visit();
  // off he goes
  K.poseAll('shrug');act('wave',{guest:null,hat:null,tug:0,lift:0});await nap(500);await yell('go',{pose:'yell'});st.chunky='sad';st.ck={...st.ck,x:2.6,anim:'hop',dx:0,rage:.4};await hop(3);await both('shrug',1000);
  const outs=['r-suck','ck-out-3','r-yeesh','ck-out-2','r-frick','ck-out-4'],k=outs[(n+(key==='hat'?1:0))%6];if(k[0]==='r')K.cut('host',{danPose:'wince'});await say(k);snd.musicOff(.3);},
  // before the square turns over, now and then: Dan knows (the sketch: "You didn't even turn it over!")
  async before(caller){if(++seen%4!==3)return false;K.cut('host',{danPose:'point'});await say('r-thats-a');K.cut('player',{focus:caller});C[caller].pose='shrug';await quip(caller,'You didn’t even turn it over!');K.cut('host',{danPose:'hype'});await say('r-came-up');return true;}};
}
Object.assign(exports,{createChunky});
