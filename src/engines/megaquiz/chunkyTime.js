// CHUNKY TIME (Dan Vega's Mega Money Quiz; owner, Dec 23: "the chunky segments should be way way longer. And there should be more of
// them on the board"). Eight long scenes, dealt without repeats until all have been on. Every one has a run-up (Dan has no idea what
// Chunky does, he had all summer to figure it out), something for the player who called the square to do, and a pay-off that nobody
// can explain. Our own lines in the sketch's spirit (dvLines.js, keys ck-*).
// createChunky(K): K = {say, nap, cut, st, banner, snd, C, ask, game, add, swap, poseAll, alive, money, R, isHuman}
//   say(key)            Dan says a line (dvLines)              act(pose,{x,dan,dx,anim})  Chunky (and Dan) on the stage; x, dx = -1..1
//   game(secs,{...})    a tap game on the Chunky shot: resolves when it's over (see megaMoneyQuiz.js)
// play(caller,value) -> resolves when the scene is over; the scores are changed on the way.
function createChunky(K){
 const {say,nap,st,snd,C,ask,game,add,R,money,banner}=K;let deck=[],n=0;
 const act=(pose,o={})=>{if(st.shot!=='chunky')K.cut('chunky');st.chunky=pose;st.ck={...st.ck,anim:null,prop:null,...o};};
 const see=async(i,pose,ms=1300)=>{C[i].pose=pose;K.cut(i<0?'podiums':'player',{focus:i});await nap(ms);};
 const both=async(pose,ms=1300)=>{K.poseAll(pose);K.cut('podiums');await nap(ms);};
 const hop=async(k=3)=>{for(let i=0;i<k&&K.alive();i++){snd.sfx.thud();await nap(360);}};
 const win=(i,v)=>{add(i,v);banner(`${C[i].short.toUpperCase()} ${v<0?'−':'+'}${money(Math.abs(v))}`,v<0?'#ff8a8a':'#7dff5a',2.2);v<0?snd.crowd('aww',.45):snd.crowd('cheer',.45);v<0?snd.sfx.buzz():snd.sfx.chime();};
 const SCENES={
  // he just stands there: it's a staring contest
  async stare(c,o,v){act('stand');await nap(1500);await say('chunky-2');await nap(1800);await say('ck-stare-1');await see(c,'nervous');act('stand',{x:-.1,anim:'lean'});await say('ck-stare-2');await nap(900);await say('ck-stare-3');
   let blinked=false,tease=0;const T=['DON’T TAP','DON’T BLINK','YOU BLINKED?','TAP NOW!','HE’S WINNING','JUST ONE TAP','DON’T TAP'];
   await game(9,{who:c,title:'STARING CONTEST',sub:'Do NOT touch the screen',tick(t,G){const k=Math.floor(t/1.3);if(k!==tease){tease=k;snd.sfx.tick();}G.big=T[k%T.length];st.ck.zoom=1+t*.035;},tap(){blinked=true;return true;},cpu:t=>t>4&&R()<.004});
   st.ck.zoom=1;if(blinked){act('dance',{anim:'hop'});await say('ck-stare-lose');win(c,-v);}else{act('wave');await say('ck-stare-win');win(c,v*2);}
   await nap(1500);act('stand');await say('chunky-4');},
  // he eats the money
  async eat(c,o,v){act('point',{x:.1});await say('ck-eat-1');await nap(700);await say('ck-eat-2');act('dance',{x:-.25,anim:'chomp',prop:'💵'});await hop(3);await say('ck-eat-3');await see(c,'nervous');act('dance',{x:-.25,anim:'chomp',prop:'💵'});await say('ck-eat-4');
   let left=v*2,saved=0;await game(8,{who:c,title:'CHUNKY’S EATING YOUR MONEY',sub:'Tap fast to pull it back out',tick(t,G,dt){const b=Math.min(left,dt*v*.42);left-=b;st.ck.anim='chomp';G.bar=left/(v*2);G.big=money(Math.round(left/10)*10);if((t*3|0)!==((t-dt)*3|0))snd.sfx.pop();},
    tap(){const b=Math.min(v*2-left,v*.075);left+=b;saved++;snd.sfx.click();},cpu:t=>R()<.11});
   const lost=-Math.round((v*2-left)/10)*10;act('stand',{x:-.1});await say(saved>12?'ck-eat-5':'ck-eat-6');if(lost<0)win(c,lost);else win(c,v);await nap(1300);await say('ck-eat-7');act('wave',{anim:'shake'});await nap(1200);await say('ck-eat-8');},
  // he has a dance (that's all of it)
  async dance(c,o,v){act('wave');await say('ck-dance-1');act('dance',{anim:'hop'});await hop(4);act('stand');await say('ck-dance-2');await nap(1200);await both('shrug');act('stand');await say('ck-dance-3');act('dance',{anim:'hop'});
   let hits=0,last=-1;const beat=.8,N=11;await game(beat*N+.4,{who:c,title:'DANCE WITH CHUNKY',sub:'Tap every time the ring lands on him',tick(t,G,dt){G.ring=1-(t%beat)/beat;st.ck.beat=t/beat;if(Math.floor(t/beat)!==Math.floor((t-dt)/beat))snd.sfx.thud();G.big=`${hits} STEPS`;},
    tap(t){const b=Math.round(t/beat);if(b!==last&&Math.abs(t-b*beat)<.17){last=b;hits++;snd.sfx.ding();return false;}snd.sfx.click();},cpu:t=>Math.abs(t/beat-Math.round(t/beat))<.05&&R()<.35});
   act('dance',{anim:'hop'});const pay=Math.round(hits*v*.2/10)*10;await say(hits>=6?'ck-dance-4':'ck-dance-5');if(pay)win(c,pay);await nap(1400);await say('ck-dance-6');act('dance',{anim:'spin'});await nap(1600);act('stand');await say('ck-dance-7');},
  // which hand?
  async hands(c,o,v){act('wave',{prop:'💰'});await say('ck-hands-1');act('stand',{anim:'shake'});await say('ck-hands-2');await nap(1000);act('dance',{anim:'spin'});await hop(4);act('stand');await say('ck-hands-3');
   const k=await ask(K.isHuman(c),[['LEFT HAND',0],['RIGHT HAND',1],['HIS MOUTH',2]],`${C[c].short}, where did Chunky put the money?`),at=Math.floor(R()*3);act('stand',{anim:'lean'});await say('ck-hands-4');await nap(1600);await see(c,'nervous');
   if(k===at){act('wave',{prop:'💰'});await say('ck-hands-win');win(c,v*2);}else{act('point');await say(at===2?'ck-hands-mouth':'ck-hands-lose');win(c,-Math.round(v/2));}
   await nap(1500);act('stand');await say('ck-hands-5');await nap(900);await say('ck-hands-6');},
  // he whispers a deal to Dan
  async deal(c,o,v){act('stand',{x:-.42,anim:'lean'});await say('ck-deal-1');await nap(1500);await say('ck-deal-2');act('stand',{x:-.42,anim:'lean'});await nap(1700);await say('ck-deal-3');await see(c,'think');act('point');await say('ck-deal-4');
   const k=await ask(K.isHuman(c),[[`TAKE ${money(v)}`,0],['WHAT’S BEHIND CHUNKY',1,'gold']],`${C[c].short}: the money, or what's behind Chunky?`);
   if(!k){act('stand');await say('ck-deal-money');win(c,v);await nap(1300);await say('ck-deal-money-2');}
   else{act('stand',{anim:'shake'});await say('ck-deal-behind');await hop(3);act('dance',{x:.45,anim:'hop'});await nap(1500);const r=R();
    if(r<.4){act('wave',{x:.45,prop:'💰',pd:-.6});await say('ck-deal-big');win(c,v*3);}else if(r<.7){act('stand',{x:.45,prop:'🥪',pd:-.6});await say('ck-deal-sandwich');await nap(900);await say('ck-deal-sandwich-2');win(c,10);}else{act('stand',{x:.45,prop:'🧱',pd:-.6});await say('ck-deal-wall');await nap(700);await both('shrug');act('stand',{x:.1});}}
   await nap(1200);await say('ck-deal-5');},
  // he points: stop him on somebody
  async point(c,o,v){act('point');await say('ck-point-1');await see(c,'nervous',1100);act('point',{x:-.2});await say('ck-point-2');await see(o,'nervous',1100);act('point');await say('ck-point-3');await nap(800);await say('ck-point-4');
   const W=[[`${C[c].short.toUpperCase()} WINS`,0],[`${C[o].short.toUpperCase()} WINS`,1],['SWITCH SCORES',2],[`${C[c].short.toUpperCase()} LOSES`,3]];let at=0,stop=false,slow=0,nextT=.4;
   await game(14,{who:c,title:'WHAT’S CHUNKY POINTING AT?',sub:'Tap to make him stop',tick(t,G){if(!stop&&t>9)stop=true;if(t>=nextT){at=(at+1)%4;snd.sfx.tick();if(stop)slow++;nextT=t+(stop?.22+slow*.16:.2);}G.big=W[at][0];G.done=stop&&slow>=5;},tap(){if(!stop){stop=true;snd.sfx.ding();}},cpu:t=>t>2&&R()<.02});
   act('point');await nap(900);const w=W[at][1];if(w===2){await say('chunky-7');K.swap();banner('SCORES SWITCHED','#ffd23a',2.2);snd.crowd('ooh',.45);await both('shrug',1500);}else{await say(w===0?'ck-point-you':w===1?'ck-point-them':'chunky-6');if(w===1)win(o,v);else win(c,w===0?v*2:-v);}
   await nap(1200);act('stand');await say('ck-point-5');await nap(900);await say('ck-point-6');},
  // he runs off with it
  async chase(c,o,v){act('wave',{prop:'💰'});await say('ck-chase-1');await nap(700);act('dance',{x:.8,anim:'run',prop:'💰'});await say('ck-chase-2');act('dance',{x:-.8,anim:'run',prop:'💰',dan:'wince'});await say('ck-chase-3');
   let hits=0,cool=0;await game(10,{who:c,title:'GRAB CHUNKY!',sub:'Tap him as he runs past',tick(t,G,dt){st.ck.x=Math.sin(t*2.1+Math.sin(t*1.3)*.8)*.85;st.ck.anim='run';st.ck.prop='💰';st.ck.dx=Math.sin(t*2.1-.7)*.7;cool-=dt;G.big=`${hits} / 5`;G.done=hits>=5;if((t*4|0)!==((t-dt)*4|0))snd.sfx.thud();},
    tap(t,x,y,on){if(on&&cool<=0){hits++;cool=.25;snd.sfx.pop();st.ck.hit=t;}else snd.sfx.click();},cpu:t=>R()<.012,cpuOn:true});
   act('stand',{x:0,prop:'💰',dan:'wince'});if(hits>=5){await say('ck-chase-win');win(c,v*2);}else{await say('ck-chase-lose');win(c,-v);}await nap(1300);act('stand',{anim:'pant'});await say('ck-chase-4');await nap(1200);await say('ck-chase-5');},
  // Dan stops the show and asks him
  async meeting(c,o,v){act('stand',{dan:'talk'});await say('ck-meet-1');snd.musicOff(.2);await nap(1500);await say('ck-meet-2');await nap(1700);act('stand',{anim:'shake',dan:'talk'});await say('chunky-4');await nap(900);await say('ck-meet-3');act('stand',{dan:'wince'});await nap(1300);await say('ck-meet-4');await both('nervous',1500);act('stand',{dan:'talk'});await say('ck-meet-5');
   const k=await ask(K.isHuman(c),[['GIVE ME MONEY',0,'gold'],[`TAKE ${C[o].short.toUpperCase()}’S`,1],['LET HIM DANCE',2]],`${C[c].short}, what should Chunky do?`);snd.cue('chunky',{vol:.5});act('stand',{anim:'lean',dan:'talk'});await say('ck-meet-6');await nap(1600);
   if(k===2){act('dance',{anim:'hop'});await hop(5);await say('ck-meet-dance');win(c,v);win(o,v);}else if(R()<.6){act('point');await say('ck-meet-yes');if(k===0)win(c,Math.round(v*1.5));else{win(o,-v);await nap(1300);win(c,v);}}else{act('wave');await say('ck-meet-no');win(o,v);}
   await nap(1500);act('stand',{dan:'shrug'});await say('ck-meet-7');}};
 const KEYS=Object.keys(SCENES);
 return {KEYS,get last(){return st.scene;},async play(caller,value,force=null){
  if(!deck.length){deck=KEYS.slice();for(let i=deck.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}if(deck.length>1&&deck[deck.length-1]===st.scene)deck.unshift(deck.pop());}
  const key=force||deck.pop();st.scene=key;st.ck={x:2.6,dx:0,zoom:1,beat:0};K.poseAll('nervous');K.cut('chunky');st.chunky='wave';snd.cue('chunky',{vol:.5});snd.crowd('cheer',.45);
  await say('chunky-1');st.ck.x=0;st.ck.anim='hop';await hop(3);await say(['ck-in-1','ck-in-2','ck-in-3','ck-in-4'][n++%4]);if(!K.alive())return;
  await SCENES[key](caller,1-caller,value);if(!K.alive())return;
  K.poseAll('shrug');act('wave');await say(n%2?'chunky-8':'ck-out-1');st.ck.x=2.6;st.ck.anim='hop';await hop(3);await both('shrug',1200);await say(['ck-out-2','ck-out-3','ck-out-4'][n%3]);snd.musicOff(.3);}};
}
Object.assign(exports,{createChunky});
