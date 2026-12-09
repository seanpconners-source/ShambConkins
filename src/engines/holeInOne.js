// HOLE IN ONE (OR TWO) (game id hole-in-one, engine 'holeinone'; in The Price Is Right's menu and episodes). Played like the show:
// six groceries; the contestant puts them in order, cheapest to dearest. The prices are shown from the left: every one in order moves
// them a line closer to the hole (stop at the first one out of order). Then they putt for the car from that line: a hole in one wins,
// and if it misses they get a second putt from where the ball stopped. Score = the car's price.
// Putting: drag back anywhere (like pulling the putter back), the arrow shows the line and the power; let go to putt. The roll is a
// fixed-step simulation (feet, friction, the cup catches a ball under CAP_V within CUP_R), so both phones roll it alike.
// 1P vs CPU, 2P one phone, board. Online: {ho:[order]} then {hp:[angle,power]} per putt.
// Pictures (optional): hole-shelf, hole-logo, stage-hole(-tall/-fold) (tpirKit2.js); the green is drawn.
const SP=require("src/data/showPrizes.js");
const KT=require("src/data/tpirKit2.js");
const KP=require("src/engines/tpir/kit2Play.js");
const {createKit,txt}=require("src/engines/gameshow/pricingKit.js");
const {seededRandom,clamp}=require("src/utils.js");
const {vibrate}=require("src/audio.js");
const G=KT.HOLE_GEOM,TAU=Math.PI*2;
// the green in feet: the cup at (0,0), the lines below it (line n = n groceries in order, 6 = closest)
const LINES=[22,18,14.5,11,7.5,4],GW=14,GL=26,FRICT=5,VMAX=Math.sqrt(2*FRICT*34),CUP_R=.42,CAP_V=5.2,DT=1/120;
function roll(x,y,ang,pow){const v0=pow*VMAX,dx=Math.sin(ang),dy=-Math.cos(ang),path=[[x,y]];let v=v0,inCup=false;
 for(let n=0;n<4000&&v>0;n++){x+=dx*v*DT;y+=dy*v*DT;v-=FRICT*DT;if(Math.hypot(x,y)<CUP_R&&v<CAP_V){inCup=true;path.push([0,0]);break;}
  // the fringe stops it
  if(Math.abs(x)>GW/2||y<-3||y>GL){x=clamp(x,-GW/2,GW/2);y=clamp(y,-3,GL);path.push([x,y]);break;}if(n%2===0)path.push([x,y]);}
 return {path,inCup,end:path[path.length-1]};}
async function holeInOne(s){
 const K=createKit(s,{kind:'hole',clips:['new-car','big-winner','losing-horn','buzzer','bell','ding']}),{net,names,snd,sfx}=K;
 const P=names.map((n,i)=>{const R=seededRandom(`${s.seed}:hole:${i}`),items=KP.groceries(R,6,{gap:.25}),cs=SP.CARS.filter(c=>c[2]<36000),c=cs[Math.floor(R()*cs.length)];
  return {items,order:[0,1,2,3,4,5],shown:0,line:0,car:{id:c[0],name:c[1],price:c[2],em:c[3]},ball:null,putts:0,anim:null,done:false,won:false,score:0,mood:'normal'};});
 for(const p of P){p.items.forEach(it=>SP.prizePhoto(it.id));SP.prizePhoto(p.car.id);}
 let L={},phase='shelf',sel=-1,step=null,drag=null,GR=null;
 const fire=v=>{const f=step;step=null;f?.(v);},act=()=>new Promise(r=>{step=r;});
 // the green on screen: feet -> px
 // the green on screen: feet -> px. Upright: the cup at the top; wide: turned, the cup on the right (a = feet along the green from the
 // far end beyond the cup, b = across it)
 function greenBox(){const {W,H,top,fs}=K,tagH=fs*3,y0=top+fs*.6,y1=H-tagH-fs*.8,side=K.wide,len=GL+5;
  if(side){const aw=W*.64-fs,k=Math.min(aw/len,(y1-y0)/GW),w=len*k,h=GW*k,x0=fs*.8+(aw-w)/2,yy=y0+(y1-y0-h)/2;
   return {side,k,x:x0,y:yy,w,h,XY:(fx,fy)=>[x0+w-(fy+3.5)*k,yy+h/2+fx*k]};}
  const h=y1-y0,k=Math.min(W*.9/GW,h/len),w=GW*k,x0=(W-w)/2;return {side,k,x:x0,y:y0,w,h:len*k,XY:(fx,fy)=>[x0+w/2+fx*k,y0+(fy+3.5)*k]};}
 function drawGreen(g,p){const B=GR=greenBox(),k=B.k,{fs}=K,XY=B.XY;
  g.save();g.fillStyle='#2f7a2a';g.beginPath();g.roundRect(B.x-k*.8,B.y-k*.8,B.w+k*1.6,B.h+k*1.6,k*1.6);g.fill();
  const gr=B.side?g.createLinearGradient(B.x+B.w,0,B.x,0):g.createLinearGradient(0,B.y,0,B.y+B.h);gr.addColorStop(0,'#5fc456');gr.addColorStop(1,'#3d9a36');g.fillStyle=gr;g.beginPath();g.roundRect(B.x,B.y,B.w,B.h,k*1.2);g.fill();
  g.globalAlpha=.08;g.fillStyle='#fff';for(let i=0;i<GW;i+=2){if(B.side)g.fillRect(B.x,B.y+i*k,B.w,k);else g.fillRect(B.x+i*k,B.y,k,B.h);}g.globalAlpha=1;
  LINES.forEach((d,j)=>{const [ax,ay]=XY(-GW/2+.4,d),[bx2,by2]=XY(GW/2-.4,d),on=j+1===p.line;g.strokeStyle=on?'#ffe23a':'rgba(255,255,255,.75)';g.lineWidth=Math.max(2,k*.12);g.beginPath();g.moveTo(ax,ay);g.lineTo(bx2,by2);g.stroke();
   const [lx,ly]=XY(GW/2+.55,d);txt(g,String(j+1),lx,ly,Math.max(10,k*.8),on?'#ffe23a':'#fff',{w:900});});
  // the cup + flag
  const [cx,cy]=XY(0,0);g.fillStyle='#0b1a08';g.beginPath();g.ellipse(cx,cy,CUP_R*k*1.1,CUP_R*k*.9,0,0,TAU);g.fill();g.strokeStyle='#ddd';g.lineWidth=Math.max(1.5,k*.06);g.stroke();
  g.strokeStyle='#eee';g.lineWidth=Math.max(2,k*.1);g.beginPath();g.moveTo(cx,cy);g.lineTo(cx,cy-k*5.5);g.stroke();g.fillStyle='#e8102e';g.beginPath();g.moveTo(cx,cy-k*5.5);g.lineTo(cx+k*2.4,cy-k*4.8);g.lineTo(cx,cy-k*4.1);g.fill();
  // the ball (+ the aim arrow while pulling back)
  if(p.ball){let [bx,by]=p.ball;if(p.anim){const a=p.anim,n=Math.min(a.path.length-1,Math.floor((K.t-a.t0)*a.path.length/a.dur));[bx,by]=a.path[n];}const [sx,sy]=XY(bx,by);
   if(drag&&drag.pow>0){const L2=3+drag.pow*14,[ex,ey]=XY(bx+Math.sin(drag.ang)*L2,by-Math.cos(drag.ang)*L2);g.strokeStyle=`hsl(${120-drag.pow*120},90%,60%)`;g.lineWidth=Math.max(3,k*.22);g.setLineDash([k*.6,k*.4]);g.beginPath();g.moveTo(sx,sy);g.lineTo(ex,ey);g.stroke();g.setLineDash([]);
    txt(g,`${Math.round(drag.pow*100)}%`,ex,ey-fs,fs*.9,'#fff');}
   const r=Math.max(4,k*.32);g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(sx+r*.3,sy+r*.4,r,r*.6,0,0,TAU);g.fill();const bg=g.createRadialGradient(sx-r*.35,sy-r*.35,r*.1,sx,sy,r);bg.addColorStop(0,'#fff');bg.addColorStop(1,'#c9ccd2');g.fillStyle=bg;g.beginPath();g.arc(sx,sy,r,0,TAU);g.fill();}
  g.restore();
  // the car beside the green (right column when wide, else above the lines at the top right)
  const ST2=require("src/engines/gameshow/stage.js"),{W,H}=K;
  if(B.side){const cx2=B.x+B.w+(W-B.x-B.w)/2,cw=W-B.x-B.w-fs*1.5,ch=Math.min(H*.36,cw*.6),fy=K.top+fs*2.6+ch;ST2.drawPrizeOn(g,SP.prizePhoto(p.car.id),cx2,fy,cw,ch,{emoji:p.car.em,ped:true});
   txt(g,p.car.name.toUpperCase(),cx2,fy+fs*1.6,fs*.9,'#ffe23a',{max:cw});txt(g,p.putts?`PUTT ${Math.min(2,p.putts+(p.anim?0:1))} OF 2`:`LINE ${p.line}`,cx2,fy+fs*3.2,fs*1.2,'#fff',{font:'"SC Bangers",Impact,sans-serif',w:400});}
  else{const cw=B.w*.34,ch=k*3,[fx2,fy2]=[B.x+B.w*.8,XY(0,1.4)[1]];ST2.drawPrizeOn(g,SP.prizePhoto(p.car.id),fx2,fy2,cw,ch,{emoji:p.car.em});
   txt(g,p.putts?`PUTT ${Math.min(2,p.putts+(p.anim?0:1))} OF 2`:`LINE ${p.line}`,B.x+B.w/2,B.y+B.h+fs*.1,fs*1.1,'#fff',{font:'"SC Bangers",Impact,sans-serif',w:400});}}
 function drawShelf(g,p){L=KP.layout(K,G.w,G.h,{side:.62});K.floorY=L.foot+K.fs*.4;const B=L.board,live=K.mode==='input'&&!K.waiting(),{fs}=K;
  KP.onBoard(g,B,g=>{KP.KA.prop(g,'hole-shelf',0,0,G.w,G.h);p.order.forEach((it,pos)=>{const sp=G.spots[pos];if(sel===pos){g.fillStyle='rgba(255,226,58,.35)';g.beginPath();g.roundRect(...sp.item,24);g.fill();}
   KP.item(g,p.items[it],sp.item,{lift:sel===pos?20:0});if(pos<p.shown){const ok=pos===0||p.items[p.order[pos]].price>p.items[p.order[pos-1]].price;KP.lit(g,KP.cents(p.items[it].price),sp.price,ok?'#7dff5a':'#ff3a2a');}else KP.label(g,p.items[it],sp.price);});});
  if(live)G.spots.forEach((sp,pos)=>K.hits.push({...KP.scr(B,sp.item),fn:()=>tapSpot(pos)}));
  KP.logo(g,K,L,'hole-logo','HOLE IN ONE',['#7dff5a','#ffe23a']);KP.prizeCard(g,K,L.prize,{...p.car,name:'a new '+p.car.name},{price:p.done,won:p.done?p.won:null});
  if(K.mode==='input'){if(live)K.button(g,L.btn,'THAT\'S MY ORDER',()=>{if(K.mine(K.cur))fire(['o',p.order.slice()]);},{col:'#2fa84f'});else txt(g,`${names[K.cur].toUpperCase()} IS ARRANGING…`,L.btn.x+L.btn.w/2,L.btn.y+L.btn.h/2,fs*.85,'#bfe7ff',{max:L.btn.w*1.2});}
  if(L.info)txt(g,'Cheapest on the LEFT, dearest on the RIGHT · tap two to swap',L.info.x,L.info.y,fs*.62,'#bfe7ff',{max:L.info.w});}
 function tapSpot(pos){const p=P[K.cur];if(sel<0){sel=pos;sfx.click?.();return;}if(sel!==pos){[p.order[sel],p.order[pos]]=[p.order[pos],p.order[sel]];sfx.click?.();}sel=-1;}
 function draw(){const g=K.begin();const p=P[K.cur];if(phase==='shelf')drawShelf(g,p);else{K.base();drawGreen(g,p);K.prop({x:GR.x,y:GR.y,w:GR.w,h:GR.h},true);}
  K.tags(g,{x:8,y:K.H-K.fs*3-6,w:K.W-16,h:K.fs*3},i=>P[i].done?(P[i].won?'WON THE CAR':'MISSED'):P[i].line?`LINE ${P[i].line}`:'—',P.map(q=>q.mood));K.overlay(g,L.bub||{x:K.W/2,y:K.H*.3,w:K.fs*14});}
 // putting: pull back anywhere
 K.onDown=pt=>{const p=P[K.cur];if(phase!=='green'||K.mode!=='input'||K.waiting()||!step||p.anim)return false;drag={x:pt.x,y:pt.y,ang:0,pow:0};return true;};
 K.onMove=pt=>{if(!drag||!pt)return;const sx=drag.x-pt.x,sy=drag.y-pt.y,len=Math.hypot(sx,sy);drag.pow=clamp(len/(Math.min(K.W,K.H)*.45),0,1);
  // screen push direction -> feet on the green (turned when wide)
  const [dx,dy]=GR&&GR.side?[sy,-sx]:[sx,sy];drag.ang=Math.atan2(dx,-dy);};
 K.onUp=()=>{if(!drag)return;const d=drag;drag=null;if(d.pow>.04&&K.mine(K.cur))fire(['p',d.ang,d.pow]);};
 K.frame(()=>draw());
 async function getMsg(i,kind,cpu){let m;if(K.cpuTurn()){await K.sleep(1200);return cpu();}
  if(!K.mine(i)){for(;;){const r=await K.recv();if(!r)return null;if(kind==='o'&&r.ho)return ['o',r.ho];if(kind==='p'&&r.hp)return ['p',...r.hp];}}
  for(;;){m=await act();if(m&&m[0]===kind)break;}if(net)net.send(kind==='o'?{ho:m[1]}:{hp:[m[1],m[2]]});return m;}
 async function play(i){const p=P[i];K.cur=i;phase='shelf';sel=-1;K.hideCast=false;
  K.say('Put the groceries in order, from the cheapest to the most expensive. The more you get right, the closer you putt!',4200);await K.wait(3600);if(!s.alive)return;
  K.mode='input';snd.music(true);
  const R=seededRandom(`${s.seed}:holecpu`),sk=K.skill();
  const m=await getMsg(i,'o',()=>['o',p.items.map((it,j)=>[j,KP.guess(R,it.price,sk)]).sort((a,b)=>a[1]-b[1]).map(e=>e[0])]);if(!m||!s.alive)return;
  p.order=m[1].slice(0,6);sel=-1;K.mode='play';snd.music(false);K.say('Let\'s see the prices!',1600);await K.wait(1600);
  p.line=1;for(let pos=0;pos<6;pos++){if(!s.alive)return;p.shown=pos+1;const ok=pos===0||p.items[p.order[pos]].price>p.items[p.order[pos-1]].price;
   if(!ok){sfx.buzz();break;}if(pos>0){p.line=pos+1;if(!snd.clip('ding'))sfx.ding();}else sfx.click?.();await K.sleep(900);}
  p.shown=6;K.show(`LINE ${p.line}`,p.line===6?'ALL SIX IN ORDER! THE CLOSEST LINE!':`${LINES[p.line-1]} FEET FROM THE HOLE`,2.4,'#ffe23a');await K.wait(2400);if(!s.alive)return;
  // to the green
  phase='green';K.hideCast=true;p.ball=[0,LINES[p.line-1]];K.show('PUTT FOR THE CAR!','Drag back, aim, let go',2,'#fff');await K.wait(1800);
  for(p.putts=0;p.putts<2&&!p.won&&s.alive;){K.mode='input';
   const [bx,by]=p.ball,ideal=Math.atan2(-bx,by),need=Math.sqrt(2*FRICT*(Math.hypot(bx,by)+1.2))/VMAX;
   const pm=await getMsg(i,'p',()=>['p',ideal+(R()*2-1)*(.07-.055*sk),clamp(need*(1+(R()*2-1)*(.22-.16*sk)),.05,1)]);if(!pm||!s.alive)return;
   K.mode='play';const r=roll(bx,by,pm[1],pm[2]);p.anim={path:r.path,t0:K.t,dur:Math.max(.6,r.path.length*DT*2)};sfx.click?.();await K.sleep(p.anim.dur*1000+150);p.putts++;
   p.ball=r.end;p.anim=null;if(r.inCup){p.won=true;break;}
   if(p.putts<2){sfx.aww?.();K.show('JUST MISSED!','One more putt, from right there',2,'#ffb03a');await K.wait(2000);}}
  if(!s.alive)return;p.done=true;
  if(p.won){p.score=p.car.price;p.mood='win';if(!snd.clip('new-car'))sfx.jackpot(true);K.show(p.putts===1?'HOLE IN ONE!':'HOLE IN TWO!',`${p.car.name} · ${K.money(p.car.price)}`,3.2,'#7dff5a');vibrate([30,40,30]);}
  else{p.mood='sad';K.show('OH, SO CLOSE!','No car this time',2.6,'#ff6a5a');if(!snd.clip('losing-horn'))sfx.aww?.();}
  await K.wait(3200);phase='shelf';K.hideCast=false;}
 s.debug={get mode(){return K.mode;},get phase(){return phase;},P,get cur(){return K.cur;},set hurry(v){K.hurry=!!v;},get hits(){return K.hits.map(h=>({x:h.x,y:h.y,w:h.w,h:h.h}));},roll,
  get green(){const b=P[K.cur].ball;return GR&&{x:GR.x,y:GR.y,w:GR.w,h:GR.h,k:GR.k,side:GR.side,ball:b&&GR.XY(b[0],b[1]),cup:GR.XY(0,0)};},
  auto(){const p=P[K.cur];if(K.mode!=='input'||K.waiting()||!step)return;if(phase==='shelf')fire(['o',p.items.map((it,j)=>[j,it.price]).sort((a,b)=>a[1]-b[1]).map(e=>e[0])]);
   else{const [bx,by]=p.ball;fire(['p',Math.atan2(-bx,by),Math.sqrt(2*FRICT*(Math.hypot(bx,by)+1.2))/VMAX]);}},
  bot:net?()=>{if(!K.mine(K.cur))return '';if(K.mode==='input'&&step){s.debug.auto();return 'go';}K.hurry=true;return '';}:null};
 await K.run({title:'HOLE IN ONE',sub:'Order the groceries, then putt for the car',col:'#3fbf4a',pass:K.net?'HOLE IN ONE online: order six groceries cheapest to dearest; each one right moves you closer. Then putt for the car: two tries.':'HOLE IN ONE (OR TWO): put six groceries in order, cheapest to dearest. Each one right moves you a line closer to the hole. Then putt for the car: drag back and let go. Miss, and you get one more putt.',
  intro:[['We\'re playing for a new car, on the putting green!',2600],['Get the groceries in order to putt from closer. Sink it in one or two, and the car is yours!',3600]],
  ready:['stage-hole','stage-hole-tall','stage-hole-fold','hole-shelf','hole-logo'],play,
  result:()=>({prizes:P.map(()=>[]),cars:P.map(p=>p.won?[p.car.id,'a new '+p.car.name,p.car.price,p.car.em]:null),scores:P.map(p=>p.score),lines:P.map(p=>p.won?`Sank it · won the ${p.car.name}`:'Missed the putt'),summary:`HOLE IN ONE · ${names[0]} ${P[0].won?'won the car':'missed'} – ${names[1]} ${P[1].won?'won the car':'missed'}`})});}
Object.assign(exports,{holeInOne,roll,LINES});
