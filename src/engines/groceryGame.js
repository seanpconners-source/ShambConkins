// GROCERY GAME (game id grocery-game, engine 'grocerygame'; in The Price Is Right's menu and episodes). Played like the show: five
// groceries at the checkout. One at a time the contestant picks one and how many of it (1 to 5); the register adds it up. Get the
// total to between $20 and $22: the prize. Over $22: out. Each grocery can be picked once. Score = the prize's price.
// 1P vs CPU, 2P one phone, board. Online: the contestant's phone sends {gr:[item,qty]} per pick.
// Pictures (optional): grocery-counter, grocery-register, grocery-logo, stage-grocery(-tall/-fold) (tpirKit2.js).
const SP=require("src/data/showPrizes.js");
const KT=require("src/data/tpirKit2.js");
const KP=require("src/engines/tpir/kit2Play.js");
const {createKit,txt}=require("src/engines/gameshow/pricingKit.js");
const {seededRandom}=require("src/utils.js");
const {vibrate}=require("src/audio.js");
const G=KT.GROCERY_GEOM,RG=KT.REGISTER_GEOM,LO=20,HI=22;
// can these groceries (each once, 1-5 of it) reach $20-$22 in more than a lucky way? (some, but not every, mix)
function playable(items){let ok=0,all=0;const go=(k,t)=>{if(t>=LO&&t<=HI){ok++;return;}if(t>HI||k>=items.length)return;go(k+1,t);for(let q=1;q<=5;q++){all++;go(k+1,t+items[k].price*q);}};go(0,0);return ok>=3;}
async function groceryGame(s){
 const K=createKit(s,{kind:'grocery',clips:['big-winner','losing-horn','buzzer','bell','ding']}),{net,names,snd,sfx}=K;
 const P=names.map((n,i)=>{const R=seededRandom(`${s.seed}:grocery:${i}`);let items;for(let k=0;k<60;k++){items=KP.groceries(R,5,{gap:.4});if(playable(items))break;}
  return {items,pz:KP.asPrize(SP.MID_PRIZES[Math.floor(R()*SP.MID_PRIZES.length)]),qty:[0,0,0,0,0],total:0,sel:-1,n:1,done:false,won:false,score:0,mood:'normal'};});
 for(const p of P){p.items.forEach(it=>SP.prizePhoto(it.id));SP.prizePhoto(p.pz.id);}
 let L={},step=null;const fire=v=>{const f=step;step=null;f?.(v);},act=()=>new Promise(r=>{step=r;});
 function draw(){const g=K.begin();L=KP.layout(K,G.w,G.h,{prizeH:'fill'});K.floorY=L.foot+K.fs*.4;const {fs}=K,p=P[K.cur],B=L.board,live=K.mode==='input'&&!K.waiting()&&step;
  KP.onBoard(g,B,g=>{KP.KA.prop(g,'grocery-counter',0,0,G.w,G.h);const [bx,by,bw,bh]=G.belt,cw=bw/5;
   p.items.forEach((it,j)=>{const r=[bx+j*cw+10,by-bh*.55,cw-20,bh*1.25];if(p.sel===j){g.fillStyle='rgba(255,226,58,.35)';g.beginPath();g.roundRect(...r,20);g.fill();}KP.item(g,it,r,{alpha:p.qty[j]?.35:1});
    const lr=[bx+j*cw+14,by+bh*.74,cw-28,bh*.24];if(p.qty[j]){KP.lit(g,`${p.qty[j]} × ${KP.cents(it.price)}`,lr,'#7dff5a');}else KP.label(g,it,lr);});
   // the register beside the belt
   const rw=G.w-(bx+bw)-40,rh=rw*RG.h/RG.w,rx=bx+bw+20,ry=G.h-rh-30;KP.KA.prop(g,'grocery-register',rx,ry,rw,rh);const [dx,dy,dw,dh]=RG.display,k=rw/RG.w;
   KP.lit(g,KP.cents(p.total),[rx+dx*k,ry+dy*k,dw*k,dh*k],p.total>HI?'#ff3a2a':p.total>=LO?'#7dff5a':'#ff3a2a');});
  if(live)p.items.forEach((it,j)=>{if(p.qty[j])return;const [bx,by,bw,bh]=G.belt,cw=bw/5;K.hits.push({...KP.scr(B,[bx+j*cw,by-bh*.55,cw,bh*1.5]),fn:()=>{p.sel=j;sfx.click?.();}});});
  KP.logo(g,K,L,'grocery-logo','GROCERY GAME',['#7dff5a','#ff6a2a']);
  // the card: the prize, and while picking, how many of the chosen grocery
  const Pz=L.prize;if(live&&p.sel>=0){g.save();g.fillStyle='rgba(20,6,46,.7)';g.beginPath();g.roundRect(Pz.x,Pz.y,Pz.w,Pz.h,fs*.6);g.fill();g.restore();
   txt(g,`HOW MANY ${p.items[p.sel].name.replace(/,.*$/,'').toUpperCase()}?`,Pz.x+Pz.w/2,Pz.y+fs*1,fs*.8,'#ffe23a',{max:Pz.w*.92});
   const kw=Math.min(Pz.w/5.6,fs*3),kh=Math.min(Pz.h-fs*2.6,kw*.85);for(let q=1;q<=5;q++)K.button(g,{x:Pz.x+Pz.w/2+(q-3.5)*kw*1.06,y:Pz.y+fs*1.9,w:kw,h:kh},String(q),()=>{p.n=q;sfx.click?.();},{col:p.n===q?'#2fa84f':'#1b4fd0',size:kh*.55});}
  else KP.prizeCard(g,K,Pz,p.pz,{price:p.done,won:p.done?p.won:null});
  if(K.mode==='input'){if(live)K.button(g,L.btn,p.sel>=0?`RING UP ${p.n}`:'TAP A GROCERY',p.sel>=0?()=>K.mine(K.cur)&&fire([p.sel,p.n]):null,{col:'#2fa84f',dim:p.sel<0});
   else txt(g,`${names[K.cur].toUpperCase()} IS SHOPPING…`,L.btn.x+L.btn.w/2,L.btn.y+L.btn.h/2,fs*.85,'#bfe7ff',{max:L.btn.w*1.2});}
  if(L.info)txt(g,p.done?(p.won?`${KP.cents(p.total)} · YOU WIN!`:`${KP.cents(p.total)} · OVER $22`):'Ring up between $20 and $22',L.info.x,L.info.y,fs*.62,p.done?(p.won?'#7dff5a':'#ff8a6a'):'#bfe7ff',{max:L.info.w});
  K.tags(g,L.tags,i=>P[i].done?(P[i].won?K.money(P[i].score):'OVER $22'):KP.cents(P[i].total),P.map(q=>q.mood));K.overlay(g,L.bub);}
 K.frame(()=>draw());
 async function play(i){const p=P[i];K.cur=i;
  K.say('Ring up between twenty and twenty-two dollars of groceries, and you win! Go over, and you lose.',3800);await K.wait(3400);if(!s.alive)return;
  const R=seededRandom(`${s.seed}:grocerycpu`),sk=K.skill(),est=p.items.map(it=>KP.guess(R,it.price,sk));
  while(!p.done&&s.alive){K.mode='input';p.sel=-1;p.n=1;snd.music(true);let m;
   if(K.cpuTurn()){await K.sleep(1500);const left=[0,1,2,3,4].filter(j=>!p.qty[j]);let best=null;
    for(const j of left)for(let q=1;q<=5;q++){const t=p.total+est[j]*q,sc=Math.abs(21-t)+(t>21.8?3:0);if(!best||sc<best.sc)best={j,q,sc};}
    m=[best.j,best.q];p.sel=m[0];p.n=m[1];await K.sleep(800);}
   else if(!K.mine(i)){for(;;){const r=await K.recv();if(!r)return;if(r.gr){m=r.gr;break;}}}
   else{m=await act();if(net)net.send({gr:m});}
   if(!s.alive)return;K.mode='play';snd.music(false);const [j,q]=m;p.sel=-1;if(p.qty[j])continue;p.qty[j]=q;
   for(let k=0;k<q;k++){p.total=Math.round((p.total+p.items[j].price)*100)/100;sfx.click?.();await K.sleep(330);}
   if(p.total>HI){p.done=true;break;}if(p.total>=LO){p.done=true;p.won=true;break;}
   if(p.qty.every(Boolean)){p.done=true;break;}
   K.say(`${KP.cents(p.total)}. Keep going!`,1600);await K.wait(1200);}
  if(!s.alive)return;p.done=true;
  if(p.won){p.score=p.pz.price;p.mood='win';if(!snd.clip('bell'))sfx.ding();K.show(KP.cents(p.total)+'!',`YOU WIN ${p.pz.name.toUpperCase()}`,3,'#7dff5a');sfx.jackpot(true);vibrate([30,40,30]);}
  else{p.mood='sad';sfx.buzz();K.show(p.total>HI?'OVER!':'NOT ENOUGH!',`${KP.cents(p.total)}`,2.6,'#ff6a5a');if(!snd.clip('losing-horn'))sfx.aww?.();}
  await K.wait(3000);}
 s.debug={get mode(){return K.mode;},P,get cur(){return K.cur;},set hurry(v){K.hurry=!!v;},get hits(){return K.hits.map(h=>({x:h.x,y:h.y,w:h.w,h:h.h}));},ring:(j,q)=>fire([j,q]),
  auto(){const p=P[K.cur];if(K.mode!=='input'||K.waiting()||!step)return;let best=null;for(let j=0;j<5;j++)if(!p.qty[j])for(let q=1;q<=5;q++){const t=p.total+p.items[j].price*q;if(t>HI)continue;const sc=t>=LO?-100:-t;if(!best||sc<best.sc)best={j,q,sc};}
   fire(best?[best.j,best.q]:[p.qty.findIndex(v=>!v),1]);},
  bot:net?()=>{if(!K.mine(K.cur))return '';if(K.mode==='input'&&step){s.debug.auto();return 'go';}K.hurry=true;return '';}:null};
 await K.run({title:'GROCERY GAME',sub:'Ring up between $20 and $22',col:'#5adf5a',pass:K.net?'GROCERY GAME online: pick groceries and how many; get the register to between $20 and $22 without going over.':'GROCERY GAME: pick a grocery and how many of it, one at a time. Get the register to between $20 and $22 and you win; go over $22 and you lose.',
  intro:[['Welcome to the checkout!',1800],['Twenty to twenty-two dollars wins. Over twenty-two, you lose!',2800]],
  ready:['stage-grocery','stage-grocery-tall','stage-grocery-fold','grocery-counter','grocery-register','grocery-logo'],play,
  result:()=>({prizes:P.map(p=>p.won?[p.pz.id]:[]),scores:P.map(p=>p.score),lines:P.map(p=>p.won?`${KP.cents(p.total)} · won ${p.pz.name}`:`${KP.cents(p.total)} · no prize`),summary:`GROCERY GAME · ${names[0]} ${KP.cents(P[0].total)} – ${names[1]} ${KP.cents(P[1].total)}`})});}
Object.assign(exports,{groceryGame,playable});
