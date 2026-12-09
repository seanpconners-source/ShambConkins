// LUCKY SEVEN (game id lucky-seven, engine 'luckyseven'; in The Price Is Right's menu and episodes). Played like the show: the car's
// price, first digit shown. The contestant holds seven play-money dollars and calls the other four digits one at a time: for every
// number they're off by, they hand over a dollar. A dollar (or more) left at the end = the car. Score = the car's price.
// 1P vs CPU, 2P one phone, board. Online: the contestant's phone sends {lk:digit} per call.
// Pictures (optional): lucky-board, lucky-bill, lucky-logo, stage-lucky(-tall/-fold) (tpirKit2.js).
const SP=require("src/data/showPrizes.js");
const KT=require("src/data/tpirKit2.js");
const KP=require("src/engines/tpir/kit2Play.js");
const {createKit,txt}=require("src/engines/gameshow/pricingKit.js");
const {seededRandom,clamp}=require("src/utils.js");
const {vibrate}=require("src/audio.js");
const G=KT.LUCKY_GEOM,BG=KT.BILL_GEOM;
async function luckySeven(s){
 const K=createKit(s,{kind:'lucky',clips:['new-car','big-winner','losing-horn','buzzer','bell','ding']}),{net,names,snd,sfx}=K;
 const P=names.map((n,i)=>{const R=seededRandom(`${s.seed}:lucky:${i}`),c=SP.CARS[Math.floor(R()*SP.CARS.length)];
  return {car:{id:c[0],name:c[1],price:c[2],em:c[3]},d:String(c[2]).split('').map(Number),calls:[],shown:1,bills:7,done:false,won:false,score:0,mood:'normal'};});
 for(const p of P)SP.prizePhoto(p.car.id);
 let L={},step=null,pick=null;const fire=v=>{const f=step;step=null;f?.(v);},act=()=>new Promise(r=>{step=r;});
 function draw(){const g=K.begin();L=KP.layout(K,G.w,G.h,{prizeH:'fill'});K.floorY=L.foot+K.fs*.4;const {fs}=K,p=P[K.cur],B=L.board,live=K.mode==='input'&&!K.waiting()&&step;
  KP.onBoard(g,B,g=>{KP.KA.prop(g,'lucky-board',0,0,G.w,G.h);KP.lit(g,p.car.name.toUpperCase(),[G.name[0]+40,G.name[1]+20,G.name[2]-80,G.name[3]-40],'#ffe23a');
   G.windows.forEach((r,j)=>{if(j<p.shown)KP.lit(g,String(p.d[j]),r,j===0?'#ffe23a':'#ff3a2a');else if(j===p.shown&&pick!=null)KP.lit(g,String(pick),r,'#bfe7ff');});});
  KP.logo(g,K,L,'lucky-logo','LUCKY SEVEN',['#7dff5a','#ffe23a']);
  // the card: the dollars left (+ the car) and, while calling, the number pad
  const Pz=L.prize;g.save();g.fillStyle='rgba(20,6,46,.62)';g.beginPath();g.roundRect(Pz.x,Pz.y,Pz.w,Pz.h,fs*.6);g.fill();g.strokeStyle=p.done?(p.won?'#7dff5a':'#ff6a5a'):'#ffd75a';g.lineWidth=Math.max(2,fs*.14);g.stroke();g.restore();
  const bw=Math.min(Pz.w/8.2,fs*3.2),bh=bw*BG.h/BG.w,by=Pz.y+fs*.4;for(let k=0;k<7;k++){g.save();g.globalAlpha=k<p.bills?1:.14;KP.KA.prop(g,'lucky-bill',Pz.x+Pz.w/2+(k-3.5)*bw*1.06,by,bw,bh);g.restore();}
  txt(g,`$${p.bills} LEFT`,Pz.x+Pz.w/2,by+bh+fs*.7,fs*.8,p.bills?'#7dff5a':'#ff6a5a');
  const padY=by+bh+fs*1.5,padH=Pz.y+Pz.h-padY-fs*.3;
  if(live&&padH>fs*1.6){const kw=Math.min(Pz.w/5.4,padH/2*1.6),kh=Math.min(padH/2-fs*.15,kw*.8);for(let n=0;n<10;n++){const r={x:Pz.x+Pz.w/2+((n%5)-2.5)*kw*1.05,y:padY+Math.floor(n/5)*(kh+fs*.2),w:kw,h:kh};K.button(g,r,String(n),()=>{pick=n;sfx.click?.();},{col:pick===n?'#2fa84f':'#1b4fd0',size:kh*.6});}}
  else if(padH>fs*2){require("src/engines/gameshow/stage.js").drawPrizeOn(g,SP.prizePhoto(p.car.id),Pz.x+Pz.w/2,Pz.y+Pz.h-fs*.4,Pz.w*.7,padH,{emoji:p.car.em});}
  if(K.mode==='input'){if(live)K.button(g,L.btn,pick!=null?`CALL ${pick}`:'PICK A NUMBER',pick!=null?()=>K.mine(K.cur)&&fire(pick):null,{col:'#2fa84f',dim:pick==null});
   else txt(g,`${names[K.cur].toUpperCase()} IS CALLING A NUMBER…`,L.btn.x+L.btn.w/2,L.btn.y+L.btn.h/2,fs*.85,'#bfe7ff',{max:L.btn.w*1.2});}
  if(L.info)txt(g,p.done?(p.won?`$${p.bills} LEFT · THE CAR IS YOURS!`:`IT WAS ${K.money(p.car.price)}`):'Every number you\'re off costs a dollar',L.info.x,L.info.y,fs*.62,p.done?(p.won?'#7dff5a':'#ff8a6a'):'#bfe7ff',{max:L.info.w});
  K.tags(g,L.tags,i=>P[i].done?(P[i].won?'WON THE CAR':'OUT OF MONEY'):`$${P[i].bills} LEFT`,P.map(q=>q.mood));K.overlay(g,L.bub);}
 K.frame(()=>draw());
 async function play(i){const p=P[i];K.cur=i;pick=null;
  K.show('A NEW CAR!',p.car.name.toUpperCase(),2.6,'#ffe23a');snd.voice('say-new-car');sfx.cheer?.(2.4,.16);await K.wait(2600);if(!s.alive)return;
  K.say('Here\'s seven dollars. Call each number in the price: every number you\'re off costs you a dollar!',3800);await K.wait(3400);if(!s.alive)return;
  const R=seededRandom(`${s.seed}:luckycpu`),sk=K.skill();
  for(let j=1;j<5&&s.alive;j++){K.mode='input';pick=null;snd.music(true);let v;
   if(K.cpuTurn()){await K.sleep(1300);v=clamp(Math.round(p.d[j]+(R()*2-1)*(4.5-3.6*sk)),0,9);pick=v;await K.sleep(700);}
   else if(!K.mine(i)){for(;;){const m=await K.recv();if(!m)return;if(m.lk!=null){v=m.lk;break;}}}
   else{v=await act();if(net)net.send({lk:v});}
   if(!s.alive)return;K.mode='play';snd.music(false);pick=v;await K.sleep(500);const off=Math.abs(v-p.d[j]);p.calls.push(v);pick=null;p.shown=j+1;
   if(off===0){if(!snd.clip('ding'))sfx.ding();K.show('RIGHT ON!','No dollars lost',1.4,'#7dff5a');}else{const lose=Math.min(p.bills,off);for(let k=0;k<lose;k++){p.bills--;sfx.click?.();await K.sleep(220);}sfx.buzz();K.show(`OFF BY ${off}`,`$${p.bills} left`,1.4,'#ff6a5a');}
   await K.wait(1500);if(p.bills<=0)break;}
  p.shown=5;p.done=true;p.won=p.bills>0;
  if(p.won){p.score=p.car.price;p.mood='win';if(!snd.clip('new-car'))sfx.jackpot(true);K.show('YOU WON THE CAR!',`${p.car.name} · ${K.money(p.car.price)}`,3.2,'#7dff5a');vibrate([30,40,30]);}
  else{p.mood='sad';K.show('OUT OF MONEY!',`The car was ${K.money(p.car.price)}`,2.6,'#ff6a5a');if(!snd.clip('losing-horn'))sfx.aww?.();}
  await K.wait(3200);}
 s.debug={get mode(){return K.mode;},P,get cur(){return K.cur;},set hurry(v){K.hurry=!!v;},get hits(){return K.hits.map(h=>({x:h.x,y:h.y,w:h.w,h:h.h}));},call:v=>fire(v),
  auto(){const p=P[K.cur];if(K.mode==='input'&&!K.waiting()&&step)fire(p.d[p.shown]);},
  bot:net?()=>{if(!K.mine(K.cur))return '';const p=P[K.cur];if(K.mode==='input'&&step){fire(clamp(p.d[p.shown]+Math.round(Math.random()*2-1),0,9));return 'call';}K.hurry=true;return '';}:null};
 await K.run({title:'LUCKY SEVEN',sub:'Seven dollars to call the car\'s price',col:'#3fdf6a',pass:K.net?'LUCKY SEVEN online: call the car\'s price one digit at a time; every number off costs a dollar. Keep one of your seven and win the car.':'LUCKY SEVEN: you get seven dollars. Call the car\'s price one digit at a time: every number you\'re off costs a dollar. Have a dollar left and the car is yours.',
  intro:[['We\'re playing for a new car, and you get seven dollars to do it!',3000],['Keep at least one of them and the car is yours!',2400]],
  ready:['stage-lucky','stage-lucky-tall','stage-lucky-fold','lucky-board','lucky-bill','lucky-logo'],play,
  result:()=>({prizes:P.map(()=>[]),cars:P.map(p=>p.won?[p.car.id,'a new '+p.car.name,p.car.price,p.car.em]:null),scores:P.map(p=>p.score),lines:P.map(p=>p.won?`Won the ${p.car.name} with $${p.bills} left`:'Out of money'),summary:`LUCKY SEVEN · ${names[0]} ${P[0].won?'won the car':'missed'} – ${names[1]} ${P[1].won?'won the car':'missed'}`})});}
Object.assign(exports,{luckySeven});
