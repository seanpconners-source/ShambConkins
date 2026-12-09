// SQUEEZE PLAY (game id squeeze-play, engine 'squeezeplay'; in The Price Is Right's menu and episodes). Played like the show: a prize
// with a four-digit price, and five number tiles on the board: the price with one extra digit squeezed in. The contestant pulls one
// of the middle three tiles; the board squeezes shut, and if what's left is the price, they win the prize. Score = its price.
// 1P vs CPU, 2P one phone, board. Online: the contestant's phone sends {sq:tile}.
// Pictures (optional): squeeze-board, squeeze-tile, squeeze-logo, stage-squeeze(-tall/-fold) (tpirKit2.js).
const SP=require("src/data/showPrizes.js");
const KT=require("src/data/tpirKit2.js");
const KP=require("src/engines/tpir/kit2Play.js");
const {createKit,txt}=require("src/engines/gameshow/pricingKit.js");
const {seededRandom}=require("src/utils.js");
const {vibrate}=require("src/audio.js");
const G=KT.SQUEEZE_GEOM,TG=KT.TILE_GEOM;
async function squeezePlay(s){
 const K=createKit(s,{kind:'squeeze',clips:['big-winner','losing-horn','buzzer','bell','ding']}),{net,names,snd,sfx}=K;
 const pool=SP.GRAND_PRIZES.filter(p=>p[2]>=1000&&p[2]<10000);
 const P=names.map((n,i)=>{const R=seededRandom(`${s.seed}:squeeze:${i}`),q=pool[Math.floor(R()*pool.length)],d=String(q[2]).split(''),at=1+Math.floor(R()*3);
  // the extra digit: different from both neighbours, so only one pull gives the price
  let x;do x=String(Math.floor(R()*10));while(x===d[at-1]||x===d[at]);const show=[...d.slice(0,at),x,...d.slice(at)];
  return {pz:KP.asPrize(q),show,extra:at,sel:-1,pulled:-1,squeeze:0,done:false,won:false,score:0,mood:'normal'};});
 for(const p of P)SP.prizePhoto(p.pz.id);
 let L={},step=null;const fire=v=>{const f=step;step=null;f?.(v);},act=()=>new Promise(r=>{step=r;});
 function draw(){const g=K.begin();L=KP.layout(K,G.w,G.h);K.floorY=L.foot+K.fs*.4;const {fs}=K,p=P[K.cur],B=L.board,live=K.mode==='input'&&!K.waiting()&&step;
  KP.onBoard(g,B,g=>{KP.KA.prop(g,'squeeze-board',0,0,G.w,G.h);KP.lit(g,p.pz.name.toUpperCase(),[G.name[0]+30,G.name[1]+20,G.name[2]-60,G.name[3]-40],'#ffe23a');
   // tiles: the pulled one rises out, the rest close the gap (squeeze 0..1)
   const step2=G.tiles[1][0]-G.tiles[0][0];p.show.forEach((dg,j)=>{const [x,y,w,h]=G.tiles[j];let dx=0,dy=0;
    if(p.pulled>=0){if(j===p.pulled)dy=-h*1.15*Math.min(1,p.squeeze*2);else{const c=step2/2*p.squeeze;dx=j<p.pulled?c:-c;}}else if(j===p.sel)dy=-h*.12;
    g.save();g.translate(x+dx,y+dy);g.scale(w/TG.w,h/TG.h);KP.KA.prop(g,'squeeze-tile',0,0,TG.w,TG.h);const [a,b,tw,th]=TG.digit;g.font=`900 ${th*.92}px "SC Bangers",Impact,sans-serif`;g.textAlign='center';g.textBaseline='middle';
    g.fillStyle=p.done&&j!==p.pulled?(p.won?'#1a8a2a':'#b0120a'):'#14062e';g.fillText(dg,a+tw/2,b+th/2+8);g.restore();});});
  if(live)[1,2,3].forEach(j=>K.hits.push({...KP.scr(B,G.tiles[j]),fn:()=>{p.sel=j;sfx.click?.();}}));
  KP.logo(g,K,L,'squeeze-logo','SQUEEZE PLAY',['#c07aff','#ffe23a']);KP.prizeCard(g,K,L.prize,p.pz,{price:p.done,won:p.done?p.won:null});
  if(K.mode==='input'){if(live)K.button(g,L.btn,p.sel>0?`PULL THE ${p.show[p.sel]}`:'TAP A MIDDLE TILE',p.sel>0?()=>K.mine(K.cur)&&fire(p.sel):null,{col:'#7a2ad8',dim:!(p.sel>0)});
   else txt(g,`${names[K.cur].toUpperCase()} IS THINKING…`,L.btn.x+L.btn.w/2,L.btn.y+L.btn.h/2,fs*.85,'#bfe7ff',{max:L.btn.w*1.2});}
  if(L.info)txt(g,p.done?(p.won?`${K.money(p.pz.price)} · YOU WIN!`:`IT WAS ${K.money(p.pz.price)}`):'Pull one of the middle three tiles: what\'s left is the price',L.info.x,L.info.y,fs*.62,p.done?(p.won?'#7dff5a':'#ff8a6a'):'#bfe7ff',{max:L.info.w});
  K.tags(g,L.tags,i=>P[i].done?(P[i].won?K.money(P[i].score):'NO PRIZE'):'—',P.map(q=>q.mood));K.overlay(g,L.bub);}
 K.frame(dt=>{const p=P[K.cur];if(p.pulled>=0&&p.squeeze<1)p.squeeze=Math.min(1,p.squeeze+dt*1.3);draw();});
 async function play(i){const p=P[i];K.cur=i;
  K.say('Pull out one of the three middle numbers, and squeeze the rest together. If it\'s the price, you win!',3800);await K.wait(3400);if(!s.alive)return;
  K.mode='input';snd.music(true);let j;
  if(K.cpuTurn()){const R=seededRandom(`${s.seed}:squeezecpu`);await K.sleep(1400);j=R()<.33+.4*K.skill()?p.extra:[1,2,3][Math.floor(R()*3)];p.sel=j;await K.sleep(900);}
  else if(!K.mine(i)){for(;;){const m=await K.recv();if(!m)return;if(m.sq){j=m.sq;break;}}}
  else{j=await act();if(net)net.send({sq:j});}
  if(!s.alive)return;K.mode='play';snd.music(false);p.sel=j;K.say('Let\'s squeeze it!',1400);sfx.drumroll?.(1.4);await K.wait(1400);
  p.pulled=j;p.squeeze=0;await K.sleep(1100);p.won=j===p.extra;p.done=true;
  if(p.won){p.score=p.pz.price;p.mood='win';if(!snd.clip('bell'))sfx.ding();K.show('YOU WIN!',`${p.pz.name} · ${K.money(p.pz.price)}`,3,'#7dff5a');sfx.jackpot(true);vibrate([30,40,30]);}
  else{p.mood='sad';sfx.buzz();K.show('WRONG NUMBER!',`The price was ${K.money(p.pz.price)}`,2.6,'#ff6a5a');if(!snd.clip('losing-horn'))sfx.aww?.();}
  await K.wait(3000);}
 s.debug={get mode(){return K.mode;},P,get cur(){return K.cur;},set hurry(v){K.hurry=!!v;},get hits(){return K.hits.map(h=>({x:h.x,y:h.y,w:h.w,h:h.h}));},pull:j=>fire(j),
  auto(){if(K.mode==='input'&&!K.waiting()&&step)fire(P[K.cur].extra);},
  bot:net?()=>{if(!K.mine(K.cur))return '';if(K.mode==='input'&&step){fire(Math.random()<.5?P[K.cur].extra:2);return 'pull';}K.hurry=true;return '';}:null};
 await K.run({title:'SQUEEZE PLAY',sub:'Pull one number, squeeze out the price',col:'#a05aff',pass:K.net?'SQUEEZE PLAY online: pull one of the middle three digits; if what\'s left is the price, you win the prize.':'SQUEEZE PLAY: the price has one digit too many. Pull one of the middle three tiles, and if what\'s left is the price, the prize is yours.',
  intro:[['This price has one number too many!',2200],['Take out the right one, and you win!',2200]],
  ready:['stage-squeeze','stage-squeeze-tall','stage-squeeze-fold','squeeze-board','squeeze-tile','squeeze-logo'],play,
  result:()=>({prizes:P.map(p=>p.won?[p.pz.id]:[]),scores:P.map(p=>p.score),lines:P.map(p=>p.won?`Won ${p.pz.name} · ${K.money(p.score)}`:'No prize'),summary:`SQUEEZE PLAY · ${names[0]} ${P[0].won?'won':'missed'} – ${names[1]} ${P[1].won?'won':'missed'}`})});}
Object.assign(exports,{squeezePlay});
