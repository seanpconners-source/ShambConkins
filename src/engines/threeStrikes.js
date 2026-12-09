// THREE STRIKES (game id three-strikes, engine 'threestrikes'; in The Price Is Right's menu and episodes). Played like the show (the
// one-strike-chip rules): the car's price has five different digits, hidden on the board. The bag holds a chip for each digit and one
// STRIKE chip. Draw a chip: a digit = say where it goes in the price (right = it lights up and stays out of the bag, wrong = it goes
// back); the STRIKE chip = a strike, and it goes back in. Every digit lit = the car. Three strikes = out. Score = the car's price.
// 1P vs CPU, 2P one phone, board. Online: the contestant's phone sends {td:1} (draw) and {tw:window}; the draws come from a seeded
// stream per contestant, so both phones pull the same chips.
// Pictures (optional): strikes-board, strikes-chip, strikes-strike, strikes-bag, strikes-logo, stage-strikes(-tall/-fold) (tpirKit2.js).
const SP=require("src/data/showPrizes.js");
const KT=require("src/data/tpirKit2.js");
const KP=require("src/engines/tpir/kit2Play.js");
const {createKit,txt}=require("src/engines/gameshow/pricingKit.js");
const {seededRandom}=require("src/utils.js");
const {vibrate}=require("src/audio.js");
const G=KT.STRIKES_GEOM,CG=KT.CHIP_GEOM,BG=KT.BAG_GEOM,ST=()=>require("src/engines/gameshow/stage.js");
const CARS=()=>SP.CARS.filter(c=>new Set(String(c[2])).size===5);
async function threeStrikes(s){
 const K=createKit(s,{kind:'strikes',clips:['new-car','big-winner','losing-horn','buzzer','buzzer-wrong','bell','ding']}),{net,names,snd,sfx}=K;
 const P=names.map((n,i)=>{const R=seededRandom(`${s.seed}:strikes:${i}`),cs=CARS(),c=cs[Math.floor(R()*cs.length)];
  return {car:{id:c[0],name:c[1],price:c[2],em:c[3]},digits:String(c[2]),lit:[false,false,false,false,false],bag:[0,1,2,3,4,'S'],R:seededRandom(`${s.seed}:strikes:bag:${i}`),
   chip:null,strikes:0,wrong:{},done:false,won:false,score:0,mood:'normal'};});
 for(const p of P)SP.prizePhoto(p.car.id);
 let L={},step=null,flash=-1;
 // the next message from whoever plays (tap / CPU / the other phone)
 const act=()=>new Promise(r=>{step=r;});
 const fire=v=>{const f=step;step=null;f?.(v);};
 function drawChip(g,ch,digit,x,y,d){g.save();g.translate(x-d/2,y-d/2);g.scale(d/CG.w,d/CG.h);KP.KA.prop(g,ch==='S'?'strikes-strike':'strikes-chip',0,0,CG.w,CG.h);
  if(ch!=='S'){const [a,b,w,h]=CG.digit;g.font=`900 ${h*.9}px "SC Bangers",Impact,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#14062e';g.fillText(digit,a+w/2,b+h/2+6);}g.restore();}
 function draw(){const g=K.begin();L=KP.layout(K,G.w,G.h);K.floorY=L.foot+K.fs*.4;const {fs}=K,p=P[K.cur],B=L.board,live=K.mode==='input'&&!K.waiting();
  KP.onBoard(g,B,g=>{KP.KA.prop(g,'strikes-board',0,0,G.w,G.h);KP.lit(g,p.car.name.toUpperCase(),[G.name[0]+40,G.name[1]+20,G.name[2]-80,G.name[3]-40],'#ffe23a');
   G.windows.forEach((r,j)=>{if(p.lit[j]||p.done)KP.lit(g,p.digits[j],r,p.lit[j]?'#ff3a2a':'#7a8090');else if(flash===j)KP.lit(g,'?',r,'#ff8a3a');});
   G.strikes.forEach(([x,y,r],j)=>{if(j<p.strikes){const gl=g.createRadialGradient(x,y,0,x,y,r*1.6);gl.addColorStop(0,'#ffe0d0');gl.addColorStop(.35,'#ff3a2a');gl.addColorStop(1,'rgba(255,40,20,0)');g.fillStyle=gl;g.beginPath();g.arc(x,y,r*1.6,0,K.TAU);g.fill();
    g.strokeStyle='#fff';g.lineWidth=r*.2;g.lineCap='round';g.beginPath();g.moveTo(x-r*.42,y-r*.42);g.lineTo(x+r*.42,y+r*.42);g.moveTo(x+r*.42,y-r*.42);g.lineTo(x-r*.42,y+r*.42);g.stroke();}});});
  if(live&&p.chip!=null&&p.chip!=='S')G.windows.forEach((r,j)=>{if(!p.lit[j])K.hits.push({...KP.scr(B,r),fn:()=>K.mine(K.cur)&&fire(['w',j])});});
  KP.logo(g,K,L,'strikes-logo','THREE STRIKES',['#ffe23a','#ff3a2a']);
  // the card: the car on the left, the bag (and the chip just drawn) on the right
  const Pz=L.prize,half=Pz.w*.5;g.save();g.fillStyle='rgba(20,6,46,.62)';g.beginPath();g.roundRect(Pz.x,Pz.y,Pz.w,Pz.h,fs*.6);g.fill();g.strokeStyle=p.done?(p.won?'#7dff5a':'#ff6a5a'):'#ffd75a';g.lineWidth=Math.max(2,fs*.14);g.stroke();g.restore();
  ST().drawPrizeOn(g,SP.prizePhoto(p.car.id),Pz.x+half/2,Pz.y+Pz.h-fs*1.3,half*.9,Pz.h-fs*1.8,{emoji:p.car.em});txt(g,p.done&&p.won?K.money(p.car.price):'A NEW CAR!',Pz.x+half/2,Pz.y+Pz.h-fs*.6,fs*.72,'#ffe23a',{max:half*.9});
  const bh=Pz.h*.86,bw=bh*BG.w/BG.h,bx=Pz.x+half+half*.28-bw/2,by=Pz.y+(Pz.h-bh)/2;KP.KA.prop(g,'strikes-bag',bx,by,bw,bh);
  if(p.chip!=null){const d=Math.min(bh*.62,half*.42);drawChip(g,p.chip,p.chip==='S'?'':p.digits[p.chip],Pz.x+half+half*.74,Pz.y+Pz.h/2,d);}
  if(live&&p.chip==null)K.hits.push({x:bx,y:by,w:bw,h:bh,fn:()=>K.mine(K.cur)&&fire(['d'])});
  if(K.mode==='input'){if(live){if(p.chip==null)K.button(g,L.btn,'DRAW A CHIP',()=>fire(['d']),{col:'#2fa84f'});else if(p.chip!=='S')K.button(g,L.btn,`WHERE DOES THE ${p.digits[p.chip]} GO?`,null,{col:'#1b4fd0',dim:true});}
   else txt(g,`${names[K.cur].toUpperCase()} IS PLAYING…`,L.btn.x+L.btn.w/2,L.btn.y+L.btn.h/2,fs*.85,'#bfe7ff',{max:L.btn.w*1.2});}
  if(L.info)txt(g,p.done?(p.won?'EVERY DIGIT · THE CAR IS YOURS!':`IT WAS ${K.money(p.car.price)}`):`Strikes: ${p.strikes} of 3 · tap a window for each digit`,L.info.x,L.info.y,fs*.62,p.done?(p.won?'#7dff5a':'#ff8a6a'):'#bfe7ff',{max:L.info.w});
  K.tags(g,L.tags,i=>P[i].done?(P[i].won?'WON THE CAR':'STRUCK OUT'):`${P[i].strikes} STRIKE${P[i].strikes===1?'':'S'}`,P.map(q=>q.mood));K.overlay(g,L.bub);}
 K.frame(()=>draw());
 // the CPU: where it thinks a digit goes (it knows roughly how car prices look, and remembers its misses)
 function cpuWindow(p,ci){const open=[0,1,2,3,4].filter(j=>!p.lit[j]&&!(p.wrong[ci]||[]).includes(j)),R=seededRandom(`${s.seed}:strikescpu:${p.strikes}:${ci}:${open.length}`);
  if(open.includes(ci)&&R()<.3+.45*K.skill())return ci;return open[Math.floor(R()*open.length)];}
 async function play(i){const p=P[i];K.cur=i;
  K.show('A NEW CAR!',p.car.name.toUpperCase(),2.6,'#ffe23a');snd.voice('say-new-car');sfx.cheer?.(2.4,.16);await K.wait(2600);if(!s.alive)return;
  K.say('Draw a chip from the bag. If it\'s a number, tell me where it goes in the price!',3400);await K.wait(3000);if(!s.alive)return;
  K.mode='input';snd.music(true);
  while(!p.done&&s.alive){
   let m;if(K.cpuTurn()){await K.sleep(900);m=p.chip==null?['d']:['w',cpuWindow(p,p.chip)];}
   else if(!K.mine(i)){const r=await K.recv();if(!r)return;m=r.td?['d']:r.tw!=null?['w',r.tw]:null;if(!m)continue;}
   else{m=await act();if(net)net.send(m[0]==='d'?{td:1}:{tw:m[1]});}
   if(!s.alive)return;
   if(m[0]==='d'&&p.chip==null){p.chip=p.bag[Math.floor(p.R()*p.bag.length)];sfx.click?.();
    if(p.chip==='S'){p.strikes++;sfx.buzz();snd.clip('buzzer-wrong');vibrate(40);K.show('STRIKE!',`${p.strikes} of 3`,1.4,'#ff6a5a');await K.sleep(1500);
     if(p.strikes>=3){p.chip=null;p.done=true;break;}p.chip=null;K.say('Draw again.',1200);}
    else{K.say(`${p.digits[p.chip]==='8'?'An':'A'} ${p.digits[p.chip]}! Where does it go?`,2000);}}
   else if(m[0]==='w'&&p.chip!=null&&p.chip!=='S'&&!p.lit[m[1]]){const ci=p.chip,j=m[1];flash=j;await K.sleep(500);flash=-1;
    if(j===ci){p.lit[j]=true;p.bag=p.bag.filter(c=>c!==ci);if(!snd.clip('ding'))sfx.ding();p.chip=null;if(p.lit.every(Boolean)){p.done=true;p.won=true;}}
    else{(p.wrong[ci]=p.wrong[ci]||[]).push(j);sfx.buzz();K.say('No! It goes back in the bag.',1600);await K.sleep(700);p.chip=null;}}}
  if(!s.alive)return;K.mode='play';snd.music(false);
  if(p.won){p.score=p.car.price;p.mood='win';if(!snd.clip('new-car'))sfx.jackpot(true);K.show('YOU WON THE CAR!',`${p.car.name} · ${K.money(p.car.price)}`,3.2,'#7dff5a');vibrate([30,40,30]);}
  else{p.mood='sad';K.show('THREE STRIKES!',`The car was ${K.money(p.car.price)}`,2.8,'#ff6a5a');if(!snd.clip('losing-horn'))sfx.aww?.();}
  await K.wait(3200);}
 s.debug={get mode(){return K.mode;},P,get cur(){return K.cur;},set hurry(v){K.hurry=!!v;},get hits(){return K.hits.map(h=>({x:h.x,y:h.y,w:h.w,h:h.h}));},
  drawChip:()=>fire(['d']),place:j=>fire(['w',j]),
  auto(){const p=P[K.cur];if(K.mode!=='input'||K.waiting()||!step)return;if(p.chip==null)fire(['d']);else if(p.chip!=='S')fire(['w',p.chip]);},
  bot:net?()=>{if(!K.mine(K.cur))return '';const p=P[K.cur];if(K.mode==='input'&&step){if(p.chip==null)fire(['d']);else if(p.chip!=='S')fire(['w',Math.random()<.6?p.chip:p.lit.findIndex(v=>!v)]);return 'go';}K.hurry=true;return '';}:null};
 await K.run({title:'THREE STRIKES',sub:'Five digits, one strike chip: three strikes and you\'re out',col:'#ff4a3a',pass:K.net?'THREE STRIKES online: draw chips and place the digits of the car\'s price. Draw the strike three times and you\'re out.':'THREE STRIKES: draw chips from the bag and place each digit of the car\'s price. The strike chip goes back in: draw it three times and you\'re out.',
  intro:[['We\'re playing for a new car! Its price has five different digits.',2800],['Draw the numbers, put them in the right place, and don\'t get three strikes!',3000]],
  ready:['stage-strikes','stage-strikes-tall','stage-strikes-fold','strikes-board','strikes-chip','strikes-strike','strikes-bag','strikes-logo'],play,
  result:()=>({prizes:P.map(()=>[]),cars:P.map(p=>p.won?[p.car.id,'a new '+p.car.name,p.car.price,p.car.em]:null),scores:P.map(p=>p.score),lines:P.map(p=>p.won?`Won the ${p.car.name} · ${K.money(p.score)}`:'Struck out'),summary:`THREE STRIKES · ${names[0]} ${P[0].won?'won the car':'struck out'} – ${names[1]} ${P[1].won?'won the car':'struck out'}`})});}
Object.assign(exports,{threeStrikes});
