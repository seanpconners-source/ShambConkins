// PATHFINDER (game id pathfinder, engine 'pathfinder'; in The Price Is Right's menu and episodes). Played like the show: a 5x5 floor
// of numbers. The car's price is a path across it: the first digit is lit, and each next digit is on a square right next to the last
// one (up, down, left or right). Step onto the square of the next digit. A wrong step: price a small prize (which of two prices is
// right?) to keep going; miss it, or run out of small prizes (three), and it's over. The whole price = the car.
// Score = the car's price.
// 1P vs CPU, 2P one phone, board. Online: the contestant's phone sends {pf:cell} per step and {pq:0|1} per small-prize answer; the
// floor comes from the seed, so both phones see the same one.
// Pictures (optional): path-floor, path-board, path-logo, stage-path(-tall/-fold) (tpirKit2.js).
const SP=require("src/data/showPrizes.js");
const KT=require("src/data/tpirKit2.js");
const KP=require("src/engines/tpir/kit2Play.js");
const {createKit,txt}=require("src/engines/gameshow/pricingKit.js");
const {seededRandom}=require("src/utils.js");
const {vibrate}=require("src/audio.js");
const G=KT.PATH_GEOM,PB=KT.PATH_BOARD,N=G.n;
const nb=c=>{const x=c%N,y=Math.floor(c/N),o=[];if(x>0)o.push(c-1);if(x<N-1)o.push(c+1);if(y>0)o.push(c-N);if(y<N-1)o.push(c+N);return o;};
// a floor where the price is a path and every step has exactly one right square next to it
function makeFloor(R,price){const d=String(price).split('').map(Number);
 for(let t=0;t<400;t++){const path=[Math.floor(R()*N*N)];while(path.length<5){const opts=nb(path[path.length-1]).filter(c=>!path.includes(c));if(!opts.length)break;path.push(opts[Math.floor(R()*opts.length)]);}
  if(path.length<5)continue;const f=Array.from({length:N*N},()=>Math.floor(R()*10));path.forEach((c,k)=>f[c]=d[k]);
  // no other neighbour of each step holds the next digit
  let ok=true;for(let k=0;k<4&&ok;k++)for(const c of nb(path[k]))if(c!==path[k+1]&&f[c]===d[k+1]){const free=[0,1,2,3,4,5,6,7,8,9].filter(v=>v!==d[k+1]&&!path.includes(c));if(path.includes(c)){ok=false;break;}f[c]=free[Math.floor(R()*free.length)];}
  if(ok&&path.every((c,k)=>k===4||nb(c).filter(x=>f[x]===d[k+1]).length===1))return {floor:f,path};}
 return null;}
async function pathfinder(s){
 const K=createKit(s,{kind:'path',clips:['new-car','pathfinder-bell','pathfinder-wrong','big-winner','losing-horn','buzzer','bell','ding']}),{net,names,snd,sfx}=K;
 const P=names.map((n,i)=>{const R=seededRandom(`${s.seed}:path:${i}`);let c,fl;for(let k=0;k<30;k++){c=SP.CARS[Math.floor(R()*SP.CARS.length)];fl=makeFloor(R,c[2]);if(fl)break;}
  const pool=SP.PRIZES.slice(),qs=[0,1,2].map(()=>{const q=pool.splice(Math.floor(R()*pool.length),1)[0],wrong=Math.max(1,q[2]+(R()<.5?-1:1)*Math.max(3,Math.round(q[2]*(.15+R()*.25))));return {...KP.asPrize(q),opts:R()<.5?[q[2],wrong]:[wrong,q[2]]};});
  return {car:{id:c[0],name:c[1],price:c[2],em:c[3]},d:String(c[2]).split('').map(Number),floor:fl.floor,path:fl.path,at:1,miss:-1,qs,qi:0,ask:null,done:false,won:false,score:0,mood:'normal'};});
 for(const p of P){SP.prizePhoto(p.car.id);p.qs.forEach(q=>SP.prizePhoto(q.id));}
 let L={},step=null;const fire=v=>{const f=step;step=null;f?.(v);},act=()=>new Promise(r=>{step=r;});
 // a cell's four corners on the floor picture (bilinear over the grid's corners)
 const [ca,cb,cc,cd]=G.corners,lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],at=(u,v)=>lerp(lerp(ca,cb,u),lerp(cd,cc,u),v);
 const quad=c=>{const x=c%N,y=Math.floor(c/N);return [at(x/N,y/N),at((x+1)/N,y/N),at((x+1)/N,(y+1)/N),at(x/N,(y+1)/N)];};
 function draw(){const g=K.begin();L=KP.layout(K,G.w,G.h,{side:.56,prizeH:'fill'});K.floorY=L.foot+K.fs*.4;const {fs}=K,p=P[K.cur],B=L.board,live=K.mode==='input'&&!K.waiting()&&step&&!p.ask;
  const cur=p.path[p.at-1],next=live?nb(cur).filter(c=>!p.path.slice(0,p.at).includes(c)):[];
  KP.onBoard(g,B,g=>{KP.KA.prop(g,'path-floor',0,0,G.w,G.h);
   for(let c=0;c<N*N;c++){const q=quad(c),k=p.path.indexOf(c),done=k>=0&&k<p.at,mid=q.reduce((a,v)=>[a[0]+v[0]/4,a[1]+v[1]/4],[0,0]),h=Math.abs(q[3][1]-q[0][1]);
    if(done||c===p.miss||next.includes(c)){g.fillStyle=done?(c===cur?'rgba(255,226,58,.75)':'rgba(125,255,90,.55)'):c===p.miss?'rgba(255,60,40,.6)':'rgba(255,255,255,.18)';g.beginPath();g.moveTo(...q[0]);q.slice(1).forEach(v=>g.lineTo(...v));g.closePath();g.fill();}
    g.font=`900 ${h*.6}px "SC Bangers",Impact,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=done?'#14062e':'#fff';g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=h*.08;g.strokeText(p.floor[c],mid[0],mid[1]);g.fillText(p.floor[c],mid[0],mid[1]);}});
  if(live)next.forEach(c=>{const q=quad(c),xs=q.map(v=>v[0]),ys=q.map(v=>v[1]);K.hits.push({...KP.scr(B,[Math.min(...xs),Math.min(...ys),Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys)]),fn:()=>K.mine(K.cur)&&fire(['s',c])});});
  KP.logo(g,K,L,'path-logo','PATHFINDER',['#4a8aff','#ffe23a']);
  // the price board (+ the car) in the card; a small prize question over it when one's asked
  const Pz=L.prize,bw=Math.min(Pz.w,(Pz.h*.62)*PB.w/PB.h),bh=bw*PB.h/PB.w,bx=Pz.x+(Pz.w-bw)/2,by=Pz.y;
  g.save();g.translate(bx,by);g.scale(bw/PB.w,bh/PB.h);KP.KA.prop(g,'path-board',0,0,PB.w,PB.h);KP.lit(g,p.car.name.toUpperCase(),[PB.name[0]+30,PB.name[1]+10,PB.name[2]-60,PB.name[3]-20],'#ffe23a');
  PB.windows.forEach((r,j)=>KP.lit(g,j<p.at||p.done?String(p.d[j]):'',r,j<p.at?'#ff3a2a':'#7a8090'));g.restore();
  if(Pz.h-bh>fs*2)require("src/engines/gameshow/stage.js").drawPrizeOn(g,SP.prizePhoto(p.car.id),Pz.x+Pz.w/2,Pz.y+Pz.h-fs*.2,Pz.w*.6,Pz.h-bh-fs*.6,{emoji:p.car.em});
  if(p.ask){const q=p.ask;g.save();g.fillStyle='rgba(10,4,30,.86)';g.beginPath();g.roundRect(Pz.x,Pz.y,Pz.w,Pz.h,fs*.6);g.fill();g.restore();
   require("src/engines/gameshow/stage.js").drawPrizeOn(g,SP.prizePhoto(q.id),Pz.x+Pz.w/2,Pz.y+Pz.h*.55,Pz.w*.5,Pz.h*.42,{emoji:q.em});txt(g,q.name.toUpperCase(),Pz.x+Pz.w/2,Pz.y+Pz.h*.64,fs*.8,'#ffe23a',{max:Pz.w*.9});
   txt(g,'WHICH IS THE RIGHT PRICE?',Pz.x+Pz.w/2,Pz.y+fs*.9,fs*.8,'#bfe7ff',{max:Pz.w*.9});}
  if(K.mode==='input'){if(p.ask&&!K.waiting()&&step){const w=L.btn.w/2-fs*.3;p.ask.opts.forEach((v,k)=>K.button(g,{x:L.btn.x+k*(L.btn.w-w),y:L.btn.y,w,h:L.btn.h},K.money(v),()=>K.mine(K.cur)&&fire(['q',k]),{col:k?'#c8102e':'#1b4fd0'}));}
   else if(live)K.button(g,L.btn,`FIND THE ${p.at+1}${['','','ND','RD','TH','TH'][p.at+1]} DIGIT`,null,{col:'#1b4fd0',dim:true});
   else txt(g,`${names[K.cur].toUpperCase()} IS FINDING THE PATH…`,L.btn.x+L.btn.w/2,L.btn.y+L.btn.h/2,fs*.85,'#bfe7ff',{max:L.btn.w*1.2});}
  if(L.info)txt(g,p.done?(p.won?'THE WHOLE PRICE · THE CAR IS YOURS!':`IT WAS ${K.money(p.car.price)}`):`Small prizes left: ${3-p.qi} · step next to the lit square`,L.info.x,L.info.y,fs*.62,p.done?(p.won?'#7dff5a':'#ff8a6a'):'#bfe7ff',{max:L.info.w});
  K.tags(g,L.tags,i=>P[i].done?(P[i].won?'WON THE CAR':'LOST THE PATH'):`${P[i].at} OF 5 DIGITS`,P.map(q=>q.mood));K.overlay(g,L.bub);}
 K.frame(()=>draw());
 async function getMsg(i,cpu){if(K.cpuTurn()){await K.sleep(1300);return cpu();}
  if(!K.mine(i)){for(;;){const r=await K.recv();if(!r)return null;if(r.pf!=null)return ['s',r.pf];if(r.pq!=null)return ['q',r.pq];}}
  const m=await act();if(net)net.send(m[0]==='s'?{pf:m[1]}:{pq:m[1]});return m;}
 async function play(i){const p=P[i];K.cur=i;
  K.show('A NEW CAR!',p.car.name.toUpperCase(),2.6,'#ffe23a');snd.voice('say-new-car');sfx.cheer?.(2.4,.16);await K.wait(2600);if(!s.alive)return;
  K.say('The price of the car is a path on the floor. Each number is right next to the last one. Find the path!',4000);await K.wait(3600);if(!s.alive)return;
  const R=seededRandom(`${s.seed}:pathcpu`),sk=K.skill();
  while(p.at<5&&s.alive){K.mode='input';snd.music(true);const cur=p.path[p.at-1];
   const m=await getMsg(i,()=>{const opts=nb(cur).filter(c=>!p.path.slice(0,p.at).includes(c)&&c!==p.miss),right=p.path[p.at];return ['s',R()<.35+.4*sk||opts.length===1?right:opts[Math.floor(R()*opts.length)]];});
   if(!m||!s.alive)return;if(m[0]!=='s')continue;K.mode='play';snd.music(false);
   if(m[1]===p.path[p.at]){p.at++;p.miss=-1;if(!snd.clip('pathfinder-bell'))sfx.ding();await K.sleep(600);continue;}
   p.miss=m[1];if(!snd.clip('pathfinder-wrong'))sfx.buzz();K.show('WRONG STEP!',p.qi<3?'Price a small prize to keep going':'No small prizes left',1.8,'#ff6a5a');await K.wait(1800);
   if(p.qi>=3)break;p.ask=p.qs[p.qi++];K.mode='input';snd.music(true);K.say('Which is the right price?',1600);
   const a=await getMsg(i,()=>{const q=p.ask,e=KP.guess(R,q.price,sk);return ['q',Math.abs(q.opts[0]-e)<Math.abs(q.opts[1]-e)?0:1];});if(!a||!s.alive)return;
   K.mode='play';snd.music(false);const q=p.ask,ok=q.opts[a[1]]===q.price;p.ask=null;
   if(ok){if(!snd.clip('ding'))sfx.ding();K.show('RIGHT!',`${K.money(q.price)} · keep going`,1.6,'#7dff5a');await K.wait(1600);}
   else{sfx.buzz();K.show('NO!',`It was ${K.money(q.price)}`,1.8,'#ff6a5a');await K.wait(1800);break;}}
  if(!s.alive)return;p.done=true;p.won=p.at>=5;
  if(p.won){p.score=p.car.price;p.mood='win';if(!snd.clip('new-car'))sfx.jackpot(true);K.show('YOU FOUND THE PATH!',`${p.car.name} · ${K.money(p.car.price)}`,3.2,'#7dff5a');vibrate([30,40,30]);}
  else{p.mood='sad';K.show('LOST THE PATH',`The car was ${K.money(p.car.price)}`,2.6,'#ff6a5a');if(!snd.clip('losing-horn'))sfx.aww?.();}
  await K.wait(3200);}
 s.debug={get mode(){return K.mode;},P,get cur(){return K.cur;},set hurry(v){K.hurry=!!v;},get hits(){return K.hits.map(h=>({x:h.x,y:h.y,w:h.w,h:h.h}));},stepTo:c=>fire(['s',c]),answer:k=>fire(['q',k]),makeFloor,
  auto(){const p=P[K.cur];if(K.mode!=='input'||K.waiting()||!step)return;if(p.ask)fire(['q',p.ask.opts.indexOf(p.ask.price)]);else fire(['s',p.path[p.at]]);},
  bot:net?()=>{if(!K.mine(K.cur))return '';if(K.mode==='input'&&step){s.debug.auto();return 'go';}K.hurry=true;return '';}:null};
 await K.run({title:'PATHFINDER',sub:'Walk the car\'s price across the floor',col:'#4a8aff',pass:K.net?'PATHFINDER online: the car\'s price is a path of numbers on the floor, each next to the last. Find it; a wrong step costs a small-prize question.':'PATHFINDER: the car\'s price is a path across the floor, each digit right next to the last. Step onto the next one; a wrong step means pricing a small prize to keep going.',
  intro:[['We\'re playing for a new car!',2000],['Its price is hidden on this floor. Find the path, one step at a time!',3000]],
  ready:['stage-path','stage-path-tall','stage-path-fold','path-floor','path-board','path-logo'],play,
  result:()=>({prizes:P.map(()=>[]),cars:P.map(p=>p.won?[p.car.id,'a new '+p.car.name,p.car.price,p.car.em]:null),scores:P.map(p=>p.score),lines:P.map(p=>p.won?`Found the path · won the ${p.car.name}`:'Lost the path'),summary:`PATHFINDER · ${names[0]} ${P[0].won?'won the car':'lost'} – ${names[1]} ${P[1].won?'won the car':'lost'}`})});}
Object.assign(exports,{pathfinder,makeFloor});
