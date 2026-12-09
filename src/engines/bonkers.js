// BONKERS (game id bonkers, engine 'bonkers'; in The Price Is Right's menu and episodes). Played like the show: a prize with a
// four-digit price; the board shows four WRONG digits. For each one the contestant puts a paddle above it (the real digit is higher)
// or below it (lower), then hits the big button: all four right = the prize. Wrong ones are cleared, fix them and hit it again,
// as often as they like in 30 seconds. Score = the prize's price.
// 1P vs CPU, 2P one phone, board. Online: the contestant's phone runs the clock and sends {bk:[1,-1,..]} per press and {bt:1} when
// time runs out.
// Pictures (optional): bonkers-board, bonkers-paddle, bonkers-button, bonkers-logo, stage-bonkers(-tall/-fold) (tpirKit2.js).
const SP=require("src/data/showPrizes.js");
const KT=require("src/data/tpirKit2.js");
const KP=require("src/engines/tpir/kit2Play.js");
const {createKit,txt}=require("src/engines/gameshow/pricingKit.js");
const {seededRandom}=require("src/utils.js");
const {vibrate}=require("src/audio.js");
const G=KT.BONKERS_GEOM,PG=KT.PADDLE_GEOM,TIME=30;
async function bonkers(s){
 const K=createKit(s,{kind:'bonkers',clips:['big-winner','losing-horn','buzzer','buzzer-wrong','bell','ding']}),{net,names,snd,sfx}=K;
 const pool=SP.GRAND_PRIZES.filter(p=>p[2]>=1000&&p[2]<10000);
 const P=names.map((n,i)=>{const R=seededRandom(`${s.seed}:bonkers:${i}`),q=pool[Math.floor(R()*pool.length)],d=String(q[2]).split('').map(Number);
  const wrong=d.map((v,j)=>{let w;do w=Math.floor(R()*10);while(w===v||(j===0&&w===0));return w;});
  return {pz:KP.asPrize(q),d,wrong,pad:[0,0,0,0],locked:[false,false,false,false],left:TIME,presses:0,flash:0,done:false,won:false,score:0,mood:'normal'};});
 for(const p of P)SP.prizePhoto(p.pz.id);
 let L={},step=null,clockOn=false;const fire=v=>{const f=step;step=null;f?.(v);},act=()=>new Promise(r=>{step=r;});
 const truth=p=>p.d.map((v,j)=>v>p.wrong[j]?1:-1);
 function draw(){const g=K.begin();L=KP.layout(K,G.w,G.h);K.floorY=L.foot+K.fs*.4;const {fs}=K,p=P[K.cur],B=L.board,live=K.mode==='input'&&!K.waiting();
  KP.onBoard(g,B,g=>{KP.KA.prop(g,'bonkers-board',0,0,G.w,G.h);
   G.windows.forEach((r,j)=>KP.lit(g,String(p.done||p.locked[j]?p.d[j]:p.wrong[j]),r,p.locked[j]?'#7dff5a':p.done?'#ffe23a':'#ff3a2a'));
   p.pad.forEach((v,j)=>{if(!v)return;const r=v>0?G.up[j]:G.down[j],w=r[2]*.9,h=w*PG.h/PG.w;g.save();g.translate(r[0]+r[2]/2,r[1]+r[3]/2);if(v<0)g.scale(1,-1);
    if(p.flash>0&&!p.locked[j])g.globalAlpha=.4+.6*Math.abs(Math.sin(p.flash*12));KP.KA.prop(g,'bonkers-paddle',-w/2,-h/2,w,h);g.restore();});});
  if(live&&clockOn)p.d.forEach((v,j)=>{if(p.locked[j])return;K.hits.push({...KP.scr(B,G.up[j]),fn:()=>{p.pad[j]=p.pad[j]===1?0:1;sfx.click?.();}});K.hits.push({...KP.scr(B,G.down[j]),fn:()=>{p.pad[j]=p.pad[j]===-1?0:-1;sfx.click?.();}});});
  KP.logo(g,K,L,'bonkers-logo','BONKERS',['#ffb02a','#ff4a3a']);KP.prizeCard(g,K,L.prize,p.pz,{price:p.done,won:p.done?p.won:null});
  // the clock on the prize card corner + the big button
  txt(g,`${Math.ceil(p.left)}`,L.prize.x+L.prize.w-fs*1.4,L.prize.y+fs*1.3,fs*1.6,p.left<8?'#ff5a4a':'#fff',{font:'"SC Bangers",Impact,sans-serif',w:400});
  if(K.mode==='input'){if(live&&clockOn){const full=p.pad.every((v,j)=>v||p.locked[j]);K.button(g,L.btn,full?'HIT THE BUTTON!':'A PADDLE ON EVERY DIGIT',full?()=>K.mine(K.cur)&&fire(['b',p.pad.slice()]):null,{col:'#e0301a',dim:!full});}
   else txt(g,`${names[K.cur].toUpperCase()} IS GOING BONKERS…`,L.btn.x+L.btn.w/2,L.btn.y+L.btn.h/2,fs*.85,'#bfe7ff',{max:L.btn.w*1.2});}
  if(L.info)txt(g,p.done?(p.won?`${K.money(p.pz.price)} · YOU WIN!`:`IT WAS ${K.money(p.pz.price)}`):'Tap above a digit if the real one is HIGHER, below if LOWER',L.info.x,L.info.y,fs*.62,p.done?(p.won?'#7dff5a':'#ff8a6a'):'#bfe7ff',{max:L.info.w});
  K.tags(g,L.tags,i=>P[i].done?(P[i].won?K.money(P[i].score):'NO PRIZE'):i===K.cur&&clockOn?`${Math.ceil(P[i].left)} SECONDS`:'—',P.map(q=>q.mood));K.overlay(g,L.bub);}
 K.frame(dt=>{const p=P[K.cur];if(p.flash>0)p.flash=Math.max(0,p.flash-dt);
  // the contestant's phone runs the clock (online the other phone takes {bt} as the end)
  if(clockOn&&!p.done&&(K.mine(K.cur)||K.cpuTurn())){const was=Math.ceil(p.left);p.left=Math.max(0,p.left-dt);if(Math.ceil(p.left)<was&&p.left<5)sfx.tick?.();if(p.left<=0)fire(['t']);}draw();});
 function press(p,pads){p.presses++;const t=truth(p);let ok=true;pads.forEach((v,j)=>{if(p.locked[j])return;if(v===t[j])p.locked[j]=true;else{ok=false;p.pad[j]=0;}});
  if(ok&&p.locked.every(Boolean))return true;sfx.buzz();snd.clip('buzzer-wrong');p.flash=.6;return false;}
 async function play(i){const p=P[i];K.cur=i;
  K.say('Every number on the board is wrong! Put a paddle above it if the real number is higher, below it if it\'s lower.',4200);await K.wait(3800);if(!s.alive)return;
  K.say('Then hit the button! You have thirty seconds.',2200);await K.wait(2000);if(!s.alive)return;
  K.mode='input';snd.music(true);clockOn=true;
  const R=seededRandom(`${s.seed}:bonkerscpu`),know=p.d.map(()=>R()<.35+.45*K.skill());
  while(!p.done&&s.alive){let m;
   if(K.cpuTurn()){await K.sleep(2200);if(!step&&p.left<=0)m=['t'];else{const t=truth(p);for(let j=0;j<4;j++)if(!p.locked[j]){p.pad[j]=know[j]?t[j]:(R()<.5?1:-1);know[j]=true;}m=p.left>0?['b',p.pad.slice()]:['t'];}}
   else if(!K.mine(i)){const r=await K.recv();if(!r)return;m=r.bk?['b',r.bk]:r.bt?['t']:null;if(r.l!=null)p.left=r.l;if(!m)continue;}
   else{m=await act();if(net)net.send(m[0]==='b'?{bk:m[1],l:p.left}:{bt:1});}
   if(!s.alive)return;
   if(m[0]==='t'){p.left=0;break;}
   p.pad=m[1].slice();if(press(p,m[1])){p.won=true;break;}}
  clockOn=false;if(!s.alive)return;K.mode='play';snd.music(false);p.done=true;
  if(p.won){p.score=p.pz.price;p.mood='win';if(!snd.clip('bell'))sfx.ding();K.show('YOU WIN!',`${p.pz.name} · ${K.money(p.pz.price)}`,3,'#7dff5a');sfx.jackpot(true);vibrate([30,40,30]);}
  else{p.mood='sad';K.show('TIME\'S UP!',`The price was ${K.money(p.pz.price)}`,2.6,'#ff6a5a');if(!snd.clip('losing-horn'))sfx.aww?.();}
  await K.wait(3000);}
 s.debug={get mode(){return K.mode;},P,get cur(){return K.cur;},set hurry(v){K.hurry=!!v;},get hits(){return K.hits.map(h=>({x:h.x,y:h.y,w:h.w,h:h.h}));},truth:()=>truth(P[K.cur]),hit:pads=>fire(['b',pads]),
  auto(){if(K.mode==='input'&&!K.waiting()&&step&&clockOn)fire(['b',truth(P[K.cur])]);},
  bot:net?()=>{if(!K.mine(K.cur))return '';if(K.mode==='input'&&step&&clockOn){const t=truth(P[K.cur]);fire(['b',t.map(v=>Math.random()<.7?v:-v)]);return 'hit';}K.hurry=true;return '';}:null};
 await K.run({title:'BONKERS',sub:'Higher or lower on every digit, as fast as you can',col:'#ff8a1a',pass:K.net?'BONKERS online: every digit is wrong. Paddle above = higher, below = lower, then hit the button. 30 seconds.':'BONKERS: every digit on the board is wrong. Put a paddle above it if the real one is higher, below if lower, and hit the button. Fix your mistakes and hit it again: 30 seconds.',
  intro:[['Let\'s go bonkers!',1600],['Every digit is wrong: is the real one higher or lower? You have thirty seconds!',3400]],
  ready:['stage-bonkers','stage-bonkers-tall','stage-bonkers-fold','bonkers-board','bonkers-paddle','bonkers-button','bonkers-logo'],play,
  result:()=>({prizes:P.map(p=>p.won?[p.pz.id]:[]),scores:P.map(p=>p.score),lines:P.map(p=>p.won?`Won ${p.pz.name} · ${K.money(p.score)}`:'Ran out of time'),summary:`BONKERS · ${names[0]} ${P[0].won?'won':'ran out'} – ${names[1]} ${P[1].won?'won':'ran out'}`})});}
Object.assign(exports,{bonkers});
