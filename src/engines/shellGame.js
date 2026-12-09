// SHELL GAME (game id shell-game, engine 'shellgame'; in The Price Is Right's menu and episodes). Played like the show: a ball is
// hidden under one of four big shells. Four small prizes, each with a price on it: say whether the real price is HIGHER or LOWER.
// Every right answer earns a chip; then the chips go on shells. A chip on the ball's shell = the prize (no chips: one free pick).
// Score = the prize's price.
// 1P vs CPU, 2P one phone, board. Online: the contestant's phone sends {hl:'h'|'l'} per
// small prize, then {ch:[shells]}.
// Pictures (optional): shell-table, shell-shell, shell-ball, shell-chip, shell-logo, stage-shell(-tall/-fold) (tpirKit2.js).
const SP=require("src/data/showPrizes.js");
const KT=require("src/data/tpirKit2.js");
const KP=require("src/engines/tpir/kit2Play.js");
const {createKit,txt}=require("src/engines/gameshow/pricingKit.js");
const {seededRandom}=require("src/utils.js");
const {vibrate}=require("src/audio.js");
const G=KT.SHELL_GEOM,S1=KT.SHELL_ONE;
async function shellGame(s){
 const K=createKit(s,{kind:'shell',clips:['big-winner','losing-horn','buzzer','bell','ding']}),{net,names,snd,sfx}=K;
 const P=names.map((n,i)=>{const R=seededRandom(`${s.seed}:shell:${i}`),pool=SP.PRIZES.slice(),smalls=[];
  for(let k=0;k<4;k++){const q=pool.splice(Math.floor(R()*pool.length),1)[0],up=R()<.5,off=Math.max(2,Math.round(q[2]*(.12+R()*.3)));smalls.push({...KP.asPrize(q),shown:up?q[2]-off:q[2]+off,ans:null});}
  const pz=KP.asPrize(SP.MID_PRIZES[Math.floor(R()*SP.MID_PRIZES.length)]);return {smalls,pz,ball:Math.floor(R()*4),chips:0,on:[],lift:0,q:0,phase:'price',done:false,won:false,score:0,mood:'normal'};});
 for(const p of P){p.smalls.forEach(q=>SP.prizePhoto(q.id));SP.prizePhoto(p.pz.id);}
 let L={},step=null;const fire=v=>{const f=step;step=null;f?.(v);},act=()=>new Promise(r=>{step=r;});
 function draw(){const g=K.begin();L=KP.layout(K,G.w,G.h);K.floorY=L.foot+K.fs*.4;const {fs}=K,p=P[K.cur],B=L.board,live=K.mode==='input'&&!K.waiting()&&step;
  KP.onBoard(g,B,g=>{KP.KA.prop(g,'shell-table',0,0,G.w,G.h);
   G.spots.forEach((sp,j)=>{const [bx,by]=sp.base,sw=S1.w*.62,sh=S1.h*.62,up=p.lift>0&&(p.done?true:p.on.includes(j))?Math.min(1,p.lift)*sh*.7:0;
    if(up>0&&j===p.ball)KP.KA.prop(g,'shell-ball',bx-60,by-120,120,120);
    KP.KA.prop(g,'shell-shell',bx-sw/2,by-sh*(S1.base[1]/S1.h)-up,sw,sh);
    const n=p.on.filter(v=>v===j).length;if(n)KP.KA.prop(g,'shell-chip',bx-55,by+40,110,110);});});
  if(live&&p.phase==='chips')G.spots.forEach((sp,j)=>K.hits.push({...KP.scr(B,sp.box),fn:()=>{const k=p.on.indexOf(j);if(k>=0)p.on.splice(k,1);else if(p.on.length<Math.max(1,p.chips))p.on.push(j);sfx.click?.();}}));
  KP.logo(g,K,L,'shell-logo','SHELL GAME',['#ffe23a','#4ad0ff']);
  if(p.phase==='price'){const q=p.smalls[p.q];if(q)KP.prizeCard(g,K,L.prize,{...q,name:`${q.name}: ${K.money(q.shown)}?`},{price:false});}
  else KP.prizeCard(g,K,L.prize,p.pz,{price:p.done,won:p.done?p.won:null});
  // the chips earned so far, in a row over the card
  for(let k=0;k<4;k++){const r=fs*.7,x=L.prize.x+L.prize.w-fs*(1+k*1.6),y=L.prize.y-fs*.1;g.globalAlpha=k<p.chips?1:.2;g.fillStyle='#ffd23f';g.beginPath();g.arc(x,y,r,0,K.TAU);g.fill();g.strokeStyle='#8a5a0a';g.lineWidth=2;g.stroke();g.globalAlpha=1;}
  if(K.mode==='input'){if(live){if(p.phase==='price'){const w=L.btn.w/2-fs*.3;K.button(g,{x:L.btn.x,y:L.btn.y,w,h:L.btn.h},'HIGHER',()=>K.mine(K.cur)&&fire('h'),{col:'#2fa84f'});K.button(g,{x:L.btn.x+L.btn.w-w,y:L.btn.y,w,h:L.btn.h},'LOWER',()=>K.mine(K.cur)&&fire('l'),{col:'#c8102e'});}
    else{const need=Math.max(1,p.chips),full=p.on.length===need;K.button(g,L.btn,full?'LIFT THE SHELLS!':`PUT ${need-p.on.length} CHIP${need-p.on.length===1?'':'S'} ON THE SHELLS`,full?()=>K.mine(K.cur)&&fire(p.on.slice()):null,{col:'#e0a01a',dim:!full});}}
   else txt(g,`${names[K.cur].toUpperCase()} IS THINKING…`,L.btn.x+L.btn.w/2,L.btn.y+L.btn.h/2,fs*.85,'#bfe7ff',{max:L.btn.w*1.2});}
  if(L.info)txt(g,p.done?(p.won?'FOUND THE BALL!':'NOT UNDER THOSE SHELLS'):p.phase==='price'?'Is the real price HIGHER or LOWER?':'Tap the shells to put your chips on them',L.info.x,L.info.y,fs*.62,p.done?(p.won?'#7dff5a':'#ff8a6a'):'#bfe7ff',{max:L.info.w});
  K.tags(g,L.tags,i=>P[i].done?(P[i].won?K.money(P[i].score):'NO PRIZE'):`${P[i].chips} CHIP${P[i].chips===1?'':'S'}`,P.map(q=>q.mood));K.overlay(g,L.bub);}
 K.frame(dt=>{const p=P[K.cur];if(p.phase==='lift'&&p.lift<1.2)p.lift+=dt*1.4;draw();});
 async function getMsg(i,key,cpu){if(K.cpuTurn()){await K.sleep(1400);return cpu();}
  if(!K.mine(i)){for(;;){const m=await K.recv();if(!m)return null;if(m[key]!=null)return m[key];}}const v=await act();if(net)net.send({[key]:v});return v;}
 async function play(i){const p=P[i];K.cur=i;
  K.say('The ball is under one of these shells. Earn chips by pricing these small prizes: is the price higher or lower?',4000);await K.wait(3600);if(!s.alive)return;
  const R=seededRandom(`${s.seed}:shellcpu`),sk=K.skill();
  for(p.q=0;p.q<4&&s.alive;p.q++){const q=p.smalls[p.q];K.mode='input';snd.music(true);
   const a=await getMsg(i,'hl',()=>{const e=KP.guess(R,q.price,sk);return e>q.shown?'h':'l';});if(a==null||!s.alive)return;
   K.mode='play';q.ans=a;const right=(q.price>q.shown)===(a==='h');K.show(K.money(q.price),right?'RIGHT! A CHIP!':'NO CHIP',1.4,right?'#7dff5a':'#ff6a5a');
   if(right){p.chips++;if(!snd.clip('ding'))sfx.ding();}else sfx.buzz();await K.wait(1500);}
  p.phase='chips';K.mode='input';
  K.say(p.chips?`You have ${p.chips} chip${p.chips===1?'':'s'}! Put them on the shells.`:'No chips, but I\'ll give you one free pick!',2600);await K.wait(1600);if(!s.alive)return;
  const need=Math.max(1,p.chips);
  const on=await getMsg(i,'ch',()=>{const o=[0,1,2,3].sort(()=>R()-.5).slice(0,need);p.on=o;return o;});if(on==null||!s.alive)return;
  p.on=on.slice(0,need);K.mode='play';snd.music(false);K.say('Let\'s lift the shells!',1500);sfx.drumroll?.(1.4);await K.wait(1500);
  p.phase='lift';p.lift=0;await K.sleep(1100);p.won=p.on.includes(p.ball);p.done=true;
  if(p.won){p.score=p.pz.price;p.mood='win';if(!snd.clip('bell'))sfx.ding();K.show('YOU FOUND IT!',`${p.pz.name} · ${K.money(p.pz.price)}`,3,'#7dff5a');sfx.jackpot(true);vibrate([30,40,30]);}
  else{p.mood='sad';sfx.buzz();K.show('NOT THERE!','The ball was under another shell',2.6,'#ff6a5a');if(!snd.clip('losing-horn'))sfx.aww?.();}
  await K.wait(3000);}
 s.debug={get mode(){return K.mode;},P,get cur(){return K.cur;},set hurry(v){K.hurry=!!v;},get hits(){return K.hits.map(h=>({x:h.x,y:h.y,w:h.w,h:h.h}));},answer:a=>fire(a),place:o=>fire(o),
  auto(){const p=P[K.cur];if(K.mode!=='input'||K.waiting()||!step)return;if(p.phase==='price'){const q=p.smalls[p.q];fire(q.price>q.shown?'h':'l');}else fire([p.ball,...[0,1,2,3].filter(j=>j!==p.ball)].slice(0,Math.max(1,p.chips)));},
  bot:net?()=>{if(!K.mine(K.cur))return '';if(K.mode==='input'&&step){s.debug.auto();return 'go';}K.hurry=true;return '';}:null};
 await K.run({title:'SHELL GAME',sub:'Win chips, find the ball under the shells',col:'#ffd23f',pass:K.net?'SHELL GAME online: higher or lower on four small prizes earns chips; put them on the shells and find the ball.':'SHELL GAME: say higher or lower on four small prizes. Every right answer is a chip. Put your chips on the shells: find the ball and win the prize.',
  intro:[['Somewhere under these shells is a ball.',2200],['Find it, and you win!',1800]],
  ready:['stage-shell','stage-shell-tall','stage-shell-fold','shell-table','shell-shell','shell-ball','shell-chip','shell-logo'],play,
  result:()=>({prizes:P.map(p=>p.won?[p.pz.id]:[]),scores:P.map(p=>p.score),lines:P.map(p=>p.won?`Found the ball · ${K.money(p.score)}`:'No prize'),summary:`SHELL GAME · ${names[0]} ${P[0].won?'found it':'missed'} – ${names[1]} ${P[1].won?'found it':'missed'}`})});}
Object.assign(exports,{shellGame});
