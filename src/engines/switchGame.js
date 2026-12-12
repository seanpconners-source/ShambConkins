// SWITCH? (game id switch-game, engine 'switchgame'; in The Price Is Right's menu and episodes). Played like the show: two prizes, a
// price under each. Either both prices are right, or they're on the wrong prizes. The contestant says KEEP or SWITCH: right = both
// prizes. Score = both prices (0 if wrong).
// 1P vs CPU, 2P one phone, board. Online: the contestant's phone sends {sw:0|1}.
// Pictures (optional): switch-board, switch-logo, stage-switch(-tall/-fold) (tpirKit2.js).
const SP=require("src/data/showPrizes.js");
const KT=require("src/data/tpirKit2.js");
const KP=require("src/engines/tpir/kit2Play.js");
const {createKit,txt}=require("src/engines/gameshow/pricingKit.js");
const {seededRandom}=require("src/utils.js");
const {vibrate}=require("src/audio.js");
const G=KT.SWITCH_GEOM,TAU=Math.PI*2;
async function switchGame(s){
 const K=createKit(s,{kind:'switch',clips:['switcharoo','big-winner','losing-horn','buzzer','bell','ding']}),{net,names,snd,sfx}=K;
 const P=names.map((n,i)=>{const R=seededRandom(`${s.seed}:switch:${i}`),pool=SP.MID_PRIZES.concat(SP.GRAND_PRIZES.filter(p=>p[2]<4000));let a,b;
  // two prizes not too far apart in price, so it's a real question
  for(let k=0;k<40;k++){a=pool[Math.floor(R()*pool.length)];b=pool[Math.floor(R()*pool.length)];if(a!==b&&Math.max(a[2],b[2])<Math.min(a[2],b[2])*1.9)break;}
  return {pz:[KP.asPrize(a),KP.asPrize(b)],swapped:R()<.5,ans:null,t:0,done:false,won:false,score:0,mood:'normal'};});
 for(const p of P)p.pz.forEach(q=>SP.prizePhoto(q.id));
 let L={},step=null;const fire=v=>{const f=step;step=null;f?.(v);},act=()=>new Promise(r=>{step=r;});
 // the price shown under prize j (and where it sits while it slides across after a SWITCH)
 const shown=(p,j)=>p.pz[p.swapped?1-j:j].price;
 function draw(){const g=K.begin();L=KP.layout(K,G.w,G.h);K.floorY=L.foot+K.fs*.4;const {fs}=K,p=P[K.cur],B=L.board,live=K.mode==='input'&&!K.waiting()&&step;
  KP.onBoard(g,B,g=>{KP.KA.prop(g,'switch-board',0,0,G.w,G.h);
   G.windows.forEach(([x,y,w,h],j)=>{KP.item(g,p.pz[j],[x+40,24,w-80,y-110]);KP.label(g,{name:p.pz[j].name.replace(/^an? /,'').toUpperCase()},[x-20,y-82,w+40,64]);});
   // the price tags (slide past each other on a switch)
   const sw=p.ans===1?Math.min(1,p.t):0;G.windows.forEach((r,j)=>{const o=G.windows[1-j],k=(1-Math.cos(sw*Math.PI))/2,x=r[0]+(o[0]-r[0])*k,y=r[1]+Math.sin(sw*Math.PI)*(j?-60:60);
    const right=p.done?(p.ans===1?!p.swapped:p.swapped)===false:null;KP.lit(g,K.money(shown(p,j)),[x,y,r[2],r[3]],p.done?(p.won?'#7dff5a':'#ff3a2a'):'#ffe23a');});
   const [ax,ay,ar]=G.arrow;g.strokeStyle='#ffe23a';g.lineWidth=14;g.lineCap='round';for(const s2 of [-1,1]){g.beginPath();g.arc(ax,ay,ar,s2<0?Math.PI*1.15:Math.PI*.15,s2<0?Math.PI*1.85:Math.PI*.85);g.stroke();}});
  KP.logo(g,K,L,'switch-logo','SWITCH?',['#2ae0d0','#ffe23a']);KP.prizePair(g,K,L.prize,p.pz);
  if(K.mode==='input'){if(live){const w=L.btn.w/2-K.fs*.3;K.button(g,{x:L.btn.x,y:L.btn.y,w,h:L.btn.h},'KEEP THEM',()=>K.mine(K.cur)&&fire(0),{col:'#2fa84f'});K.button(g,{x:L.btn.x+L.btn.w-w,y:L.btn.y,w,h:L.btn.h},'SWITCH!',()=>K.mine(K.cur)&&fire(1),{col:'#c8102e'});}
   else txt(g,`${names[K.cur].toUpperCase()} IS DECIDING…`,L.btn.x+L.btn.w/2,L.btn.y+L.btn.h/2,fs*.85,'#bfe7ff',{max:L.btn.w*1.2});}
  if(L.info)txt(g,p.done?(p.won?`BOTH PRIZES · ${K.money(p.score)}`:'WRONG CALL'):'Are these prices on the right prizes?',L.info.x,L.info.y,fs*.62,p.done?(p.won?'#7dff5a':'#ff8a6a'):'#bfe7ff',{max:L.info.w});
  K.tags(g,L.tags,i=>P[i].done?(P[i].won?K.money(P[i].score):'NO PRIZES'):'—',P.map(q=>q.mood));K.overlay(g,L.bub);}
 K.frame(dt=>{const p=P[K.cur];if(p.ans===1&&p.t<1)p.t=Math.min(1,p.t+dt*1.2);draw();});
 async function play(i){const p=P[i];K.cur=i;
  K.say('Here are two prizes and two prices. Keep them where they are, or switch them?',3400);await K.wait(3000);if(!s.alive)return;
  K.mode='input';snd.music(true);let a;
  if(K.cpuTurn()){const R=seededRandom(`${s.seed}:switchcpu`),sk=K.skill(),e0=KP.guess(R,p.pz[0].price,sk),e1=KP.guess(R,p.pz[1].price,sk),s0=shown(p,0),s1=shown(p,1);
   await K.sleep(1800);a=(Math.abs(e0-s0)+Math.abs(e1-s1))>(Math.abs(e0-s1)+Math.abs(e1-s0))?1:0;}
  else if(!K.mine(i)){for(;;){const m=await K.recv();if(!m)return;if(m.sw!=null){a=m.sw;break;}}}
  else{a=await act();if(net)net.send({sw:a});}
  if(!s.alive)return;K.mode='play';snd.music(false);p.ans=a;p.t=0;
  if(a===1){if(!snd.clip('switcharoo',{max:2.4,fout:.4}))sfx.click?.();K.say('Switch them!',1400);await K.sleep(1600);}else{K.say('You\'re keeping them.',1400);await K.wait(1400);}
  if(a===1)p.swapped=!p.swapped;p.t=0;p.ans=null;
  K.say('Let\'s see if you were right!',1800);sfx.drumroll?.(1.6);await K.wait(1800);
  p.won=!p.swapped;p.done=true;
  if(p.won){p.score=p.pz[0].price+p.pz[1].price;p.mood='win';if(!snd.clip('bell'))sfx.ding();K.show('BOTH PRIZES!',K.money(p.score),3,'#7dff5a');sfx.jackpot(true);vibrate([30,40,30]);}
  else{p.mood='sad';sfx.buzz();K.show('WRONG CALL!',`${p.pz[0].name.replace(/^an? /,'')} ${K.money(p.pz[0].price)} · ${p.pz[1].name.replace(/^an? /,'')} ${K.money(p.pz[1].price)}`,3,'#ff6a5a');if(!snd.clip('losing-horn'))sfx.aww?.();
   p.swapped=false;}
  await K.wait(3200);}
 s.debug={get mode(){return K.mode;},P,get cur(){return K.cur;},set hurry(v){K.hurry=!!v;},get hits(){return K.hits.map(h=>({x:h.x,y:h.y,w:h.w,h:h.h}));},choose:a=>fire(a),
  auto(){if(K.mode==='input'&&!K.waiting()&&step)fire(P[K.cur].swapped?1:0);},
  bot:net?()=>{if(!K.mine(K.cur))return '';if(K.mode==='input'&&step){fire(Math.random()<.5?1:0);return 'go';}K.hurry=true;return '';}:null};
 await K.run({title:'SWITCH?',sub:'Keep the prices, or switch them?',col:'#2ae0d0',pass:K.net?'SWITCH? online: two prizes, two prices. Keep or switch: get it right and win both.':'SWITCH?: two prizes and two prices. Keep the prices where they are, or switch them: get it right and both prizes are yours.',
  intro:[['Two prizes, two prices.',1800],['Are the prices on the right prizes, or should you switch them?',3000]],
  ready:['stage-switch','stage-switch-tall','stage-switch-fold','switch-board','switch-logo'],play,
  result:()=>({prizes:P.map(p=>p.won?p.pz.map(q=>q.id):[]),scores:P.map(p=>p.score),lines:P.map(p=>p.won?`Both prizes · ${K.money(p.score)}`:'Wrong call'),summary:`SWITCH? · ${names[0]} ${P[0].won?'won both':'missed'} – ${names[1]} ${P[1].won?'won both':'missed'}`})});}
Object.assign(exports,{switchGame});
