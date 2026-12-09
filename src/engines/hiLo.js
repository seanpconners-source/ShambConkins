// HI-LO (game id hi-lo, engine 'hilo'; in The Price Is Right's menu and episodes). Played like the show: six groceries sit on the LO
// shelf; the contestant moves the three they think cost the most up to the HI shelf. The prices are shown one by one: if the three on
// the HI shelf really are the three dearest, they win the prize. Score = the prize's price (0 if not).
// 1P vs CPU, 2P one phone, board. Online: the contestant's phone sends {hl:[a,b,c]} (the groceries picked); both phones reveal alike.
// Pictures (optional): hilo-board, hilo-logo, stage-hilo(-tall/-fold) (src/data/tpirKit2.js); stand-ins drawn by tpir/kit2Art.js.
const SP=require("src/data/showPrizes.js");
const KT=require("src/data/tpirKit2.js");
const KP=require("src/engines/tpir/kit2Play.js");
const {createKit,txt}=require("src/engines/gameshow/pricingKit.js");
const {seededRandom}=require("src/utils.js");
const {vibrate}=require("src/audio.js");
const G=KT.HILO_GEOM;
async function hiLo(s){
 const K=createKit(s,{kind:'hilo',clips:['big-winner','losing-horn','buzzer','bell','ding']}),{net,names,snd,sfx}=K;
 const P=names.map((n,i)=>{const R=seededRandom(`${s.seed}:hilo:${i}`),items=KP.groceries(R,6,{gap:.3}),pz=KP.asPrize(SP.MID_PRIZES[Math.floor(R()*SP.MID_PRIZES.length)]);
  const rank=items.map((_,j)=>j).sort((a,b)=>items[b].price-items[a].price);return {items,pz,top:new Set(rank.slice(0,3)),hi:[],shown:new Set(),done:false,won:false,score:0,mood:'normal'};});
 for(const p of P){p.items.forEach(it=>SP.prizePhoto(it.id));SP.prizePhoto(p.pz.id);}
 let L={},pickDone=null;
 const hiAt=(p,j)=>p.hi.indexOf(j);
 function draw(){const g=K.begin();L=KP.layout(K,G.w,G.h);K.floorY=L.foot+K.fs*.4;const {fs}=K,p=P[K.cur],B=L.board,live=K.mode==='input'&&!K.waiting();
  KP.onBoard(g,B,g=>{KP.KA.prop(g,'hilo-board',0,0,G.w,G.h);
   p.items.forEach((it,j)=>{const h=hiAt(p,j),slot=h>=0?G.hi[h]:G.lo[j],show=p.shown.has(j);KP.item(g,it,slot.item);
    if(!show)KP.label(g,it,slot.price);else KP.lit(g,KP.cents(it.price),slot.price,p.top.has(j)?(h>=0?'#7dff5a':'#ffb03a'):(h>=0?'#ff3a2a':'#bfe7ff'));});});
  if(live)p.items.forEach((it,j)=>{const h=hiAt(p,j),r=KP.scr(B,(h>=0?G.hi[h]:G.lo[j]).item);K.hits.push({...r,fn:()=>toggle(j)});});
  KP.logo(g,K,L,'hilo-logo','HI-LO',['#ff6a2a','#2ad0ff']);KP.prizeCard(g,K,L.prize,p.pz,{price:p.done,won:p.done?p.won:null});
  if(K.mode==='input'){if(live){const full=p.hi.length===3;K.button(g,L.btn,full?'THOSE ARE MY HI ITEMS':`MOVE ${3-p.hi.length} MORE UP TO HI`,full?lockIn:null,{col:'#2fa84f',dim:!full});}
   else txt(g,`${names[K.cur].toUpperCase()} IS CHOOSING…`,L.btn.x+L.btn.w/2,L.btn.y+L.btn.h/2,fs*.85,'#bfe7ff',{max:L.btn.w*1.2});}
  if(L.info)txt(g,p.done?(p.won?'THE THREE MOST EXPENSIVE · YOU WIN!':'NOT THE THREE MOST EXPENSIVE'):'Put the three dearest groceries on the HI shelf',L.info.x,L.info.y,fs*.62,p.done?(p.won?'#7dff5a':'#ff8a6a'):'#bfe7ff',{max:L.info.w});
  K.tags(g,L.tags,i=>P[i].done?(P[i].won?K.money(P[i].score):'NO PRIZE'):'—',P.map(q=>q.mood));K.overlay(g,L.bub);}
 function toggle(j){const p=P[K.cur],h=hiAt(p,j);if(h>=0)p.hi.splice(h,1);else if(p.hi.length<3)p.hi.push(j);else return;sfx.click?.();}
 function lockIn(pick){const p=P[K.cur];if(pick)p.hi=pick.slice(0,3);if(p.hi.length!==3)return;if(net&&K.mine(K.cur))net.send({hl:p.hi});const d=pickDone;pickDone=null;d?.();}
 K.frame(()=>draw());
 async function play(i){const p=P[i];K.cur=i;
  K.say('Pick the three most expensive groceries and move them up to the HI shelf.',3600);await K.wait(3200);if(!s.alive)return;
  K.mode='input';snd.music(true);
  if(K.cpuTurn()){const R=seededRandom(`${s.seed}:hilocpu`),sk=K.skill(),est=p.items.map((it,j)=>[j,KP.guess(R,it.price,sk)]).sort((a,b)=>b[1]-a[1]);
   await K.sleep(1500);for(const [j] of est.slice(0,3)){toggle(j);await K.sleep(800);}await K.sleep(600);lockIn();}
  else if(!K.mine(i)){for(;;){const m=await K.recv();if(!m)return;if(m.hl){lockIn(m.hl);break;}}}
  else await new Promise(r=>{pickDone=r;});
  if(!s.alive)return;K.mode='play';snd.music(false);K.say('Let\'s see the prices on the HI shelf!',2200);await K.wait(2200);
  // the HI shelf first, one by one, then the rest
  for(const j of p.hi){if(!s.alive)return;p.shown.add(j);if(p.top.has(j)){if(!snd.clip('ding'))sfx.ding();}else{sfx.buzz();}await K.sleep(1100);}
  for(let j=0;j<6;j++)if(!p.shown.has(j)){p.shown.add(j);sfx.click?.();await K.sleep(350);}
  p.won=p.hi.every(j=>p.top.has(j));p.done=true;
  if(p.won){p.score=p.pz.price;p.mood='win';if(!snd.clip('bell'))sfx.ding();K.show('YOU WIN!',`${p.pz.name} · ${K.money(p.pz.price)}`,3,'#7dff5a');sfx.jackpot(true);vibrate([30,40,30]);}
  else{p.mood='sad';K.show('SO CLOSE!','Those weren\'t the three most expensive',2.6,'#ff6a5a');if(!snd.clip('losing-horn'))sfx.aww?.();}
  await K.wait(3000);}
 s.debug={get mode(){return K.mode;},P,get cur(){return K.cur;},toggle,lockIn:pk=>lockIn(pk),auto(){const p=P[K.cur];if(K.mode==='input'&&!K.waiting()&&!p.done)lockIn([...p.top]);},set hurry(v){K.hurry=!!v;},get hits(){return K.hits.map(h=>({x:h.x,y:h.y,w:h.w,h:h.h}));},
  bot:net?()=>{if(!K.mine(K.cur))return '';const p=P[K.cur];if(K.mode==='input'&&!p.done){lockIn([...p.top].slice(0,Math.random()<.5?3:2).concat([0,1,2,3,4,5].filter(j=>!p.top.has(j))).slice(0,3));return 'pick';}K.hurry=true;return '';}:null};
 await K.run({title:'HI-LO',sub:'Find the three most expensive groceries',col:'#ff8a3a',pass:K.net?'HI-LO online: move the three most expensive groceries up to the HI shelf to win the prize.':'HI-LO: six groceries, three go up to the HI shelf. Pick the three most expensive and you win the prize.',
  intro:[['Here are six grocery items. Three of them cost more than the other three.',3000],['Put the three most expensive ones up on the HI shelf, and you win!',2800]],
  ready:['stage-hilo','stage-hilo-tall','stage-hilo-fold','hilo-board','hilo-logo'],play,
  result:()=>({prizes:P.map(p=>p.won?[p.pz.id]:[]),scores:P.map(p=>p.score),lines:P.map(p=>p.won?`Won ${p.pz.name} · ${K.money(p.score)}`:'No prize'),summary:`HI-LO · ${names[0]} ${P[0].won?'won':'missed'} – ${names[1]} ${P[1].won?'won':'missed'}`})});}
Object.assign(exports,{hiLo});
