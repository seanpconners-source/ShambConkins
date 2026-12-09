// TEN CHANCES (game id ten-chances, engine 'tenchances'; in The Price Is Right's menu and episodes). Played like the show: three
// prizes in a row: a small one (a two-digit price, three digits given: one is extra), a bigger one (three digits, four given), and the
// car (five digits, all five given). Ten chances in all to make each price from its digits, in order; win each one you get, the car
// last. Score = everything won.
// 1P vs CPU, 2P one phone, board. Online: the contestant's phone sends {tc:'guess'} per try.
// Pictures (optional): ten-board, ten-logo, stage-ten(-tall/-fold) (tpirKit2.js).
const SP=require("src/data/showPrizes.js");
const KT=require("src/data/tpirKit2.js");
const KP=require("src/engines/tpir/kit2Play.js");
const {createKit,txt,shuffle}=require("src/engines/gameshow/pricingKit.js");
const {seededRandom}=require("src/utils.js");
const {vibrate}=require("src/audio.js");
const G=KT.TEN_GEOM,CH=10;
const uniq=(n,len)=>{const d=String(n);return d.length===len&&new Set(d).size===len&&d[0]!=='0';};
// every number of `len` digits made from the given digits (each used once), no leading 0
function perms(digits,len){const out=new Set(),go=(pre,left)=>{if(pre.length===len){if(pre[0]!=='0')out.add(pre);return;}left.forEach((d,k)=>go(pre+d,left.filter((_,j)=>j!==k)));};go('',digits);return [...out];}
async function tenChances(s){
 const K=createKit(s,{kind:'ten',clips:['new-car','big-winner','losing-horn','buzzer','bell','ding']}),{net,names,snd,sfx}=K;
 const P=names.map((n,i)=>{const R=seededRandom(`${s.seed}:ten:${i}`),pick=(list,len)=>{const ok=list.filter(p=>uniq(p[2],len));return ok[Math.floor(R()*ok.length)];};
  const mk=(q,len,extra)=>{const d=String(q[2]).split('');if(extra){let x;do x=String(Math.floor(R()*10));while(d.includes(x));d.push(x);}return {pz:KP.asPrize(q),len,price:String(q[2]),digits:shuffle(d,R),won:false,tries:[]};};
  const c=pick(SP.CARS,5);return {stages:[mk(pick(SP.PRIZES,2),2,true),mk(pick(SP.MID_PRIZES,3),3,true),{...mk(c,5,false),car:true}],at:0,left:CH,entry:[],done:false,score:0,mood:'normal'};});
 for(const p of P)p.stages.forEach(st=>SP.prizePhoto(st.pz.id));
 let L={},step=null,flash=0;const fire=v=>{const f=step;step=null;f?.(v);},act=()=>new Promise(r=>{step=r;});
 function draw(){const g=K.begin();L=KP.layout(K,G.w,G.h,{side:.66,prizeH:K.fs*.01});K.floorY=L.foot+K.fs*.4;const {fs}=K,p=P[K.cur],B=L.board,live=K.mode==='input'&&!K.waiting()&&step;
  KP.onBoard(g,B,g=>{KP.KA.prop(g,'ten-board',0,0,G.w,G.h);KP.lit(g,`${p.left} CHANCE${p.left===1?'':'S'}`,G.chances,p.left>3?'#ffe23a':'#ff3a2a');
   p.stages.forEach((st,k)=>{const pn=G.panels[k],cur=k===p.at&&!p.done;g.save();if(k>p.at&&!p.done)g.globalAlpha=.45;KP.item(g,st.pz,pn.item);
    const show=st.won||(p.done&&!st.won&&k<=p.at)?st.price.split(''):cur?p.entry.map(j=>st.digits[j]):[];
    pn.windows.forEach((r,j)=>KP.lit(g,show[j]??'',r,st.won?'#7dff5a':cur&&flash>0?'#ff3a2a':p.done&&!st.won?'#bfe7ff':'#ffe23a'));
    st.digits.forEach((d,j)=>{const used=cur&&p.entry.includes(j),[x,y,w,h]=pn.digits[j];KP.KA.tile(g,[x,y,w,h]);g.globalAlpha=used?.25:k>p.at&&!p.done?.45:1;
     g.font=`900 ${h*.62}px "SC Bangers",Impact,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#14062e';g.fillText(d,x+w/2,y+h/2+4);g.globalAlpha=k>p.at&&!p.done?.45:1;});
    if(cur){g.strokeStyle='#ffe23a';g.lineWidth=10;g.beginPath();g.roundRect(...pn.panel,30);g.stroke();}g.restore();});});
  if(live){const st=p.stages[p.at],pn=G.panels[p.at];st.digits.forEach((d,j)=>{if(p.entry.includes(j))return;K.hits.push({...KP.scr(B,pn.digits[j]),fn:()=>{if(p.entry.length<st.len){p.entry.push(j);sfx.click?.();}}});});
   pn.windows.forEach((r,j)=>{if(j<p.entry.length)K.hits.push({...KP.scr(B,r),fn:()=>{p.entry.splice(j);sfx.click?.();}});});}
  KP.logo(g,K,L,'ten-logo','TEN CHANCES',['#ff5aa0','#ffe23a']);
  if(K.mode==='input'){if(live){const st=p.stages[p.at],full=p.entry.length===st.len;K.button(g,L.btn,full?`IS IT $${p.entry.map(j=>st.digits[j]).join('')}?`:`TAP ${st.len} DIGITS`,full?()=>K.mine(K.cur)&&fire(p.entry.map(j=>st.digits[j]).join('')):null,{col:'#d82a6a',dim:!full});}
   else txt(g,`${names[K.cur].toUpperCase()} IS GUESSING…`,L.btn.x+L.btn.w/2,L.btn.y+L.btn.h/2,fs*.85,'#bfe7ff',{max:L.btn.w*1.2});}
  if(L.info){const st=p.stages[Math.min(2,p.at)];txt(g,p.done?`WON ${K.money(p.score)}`:`${st.pz.name.replace(/^an? /,'')}: tap the digits for its price`,L.info.x,L.info.y,fs*.62,p.done?(p.score?'#7dff5a':'#ff8a6a'):'#bfe7ff',{max:L.info.w});}
  K.tags(g,L.tags,i=>P[i].done?(P[i].score?K.money(P[i].score):'NO PRIZES'):`${P[i].left} CHANCES`,P.map(q=>q.mood));K.overlay(g,L.bub);}
 K.frame(dt=>{if(flash>0)flash=Math.max(0,flash-dt);draw();});
 async function play(i){const p=P[i];K.cur=i;
  K.say('Ten chances to win all three prizes! Make each price from the digits underneath it.',3600);await K.wait(3200);if(!s.alive)return;
  const R=seededRandom(`${s.seed}:tencpu`),sk=K.skill();
  while(p.left>0&&p.at<3&&s.alive){const st=p.stages[p.at];K.mode='input';p.entry=[];snd.music(true);let gs;
   if(K.cpuTurn()){await K.sleep(1500);const est=KP.guess(R,st.pz.price,sk),cands=perms(st.digits,st.len).filter(x=>!st.tries.includes(x)).sort((a,b)=>Math.abs(a-est)-Math.abs(b-est));
    gs=cands[R()<.6?0:Math.min(cands.length-1,1)];for(const ch of gs){const j=st.digits.findIndex((d,k)=>d===ch&&!p.entry.includes(k));p.entry.push(j);await K.sleep(350);}await K.sleep(400);}
   else if(!K.mine(i)){for(;;){const r=await K.recv();if(!r)return;if(r.tc){gs=String(r.tc);break;}}}
   else{gs=await act();if(net)net.send({tc:gs});}
   if(!s.alive)return;K.mode='play';snd.music(false);p.left--;st.tries.push(gs);
   if(gs===st.price){st.won=true;p.entry=[];p.score+=st.pz.price;if(!snd.clip(st.car?'new-car':'bell'))sfx.ding();K.show(st.car?'YOU WON THE CAR!':'RIGHT!',`${st.pz.name.replace(/^an? /,'')} · ${K.money(st.pz.price)}`,st.car?3.2:2,'#7dff5a');
    await K.wait(st.car?3200:2000);p.at++;if(p.at<3){K.say(p.at===2?'Now for the car!':'On to the next prize!',1600);await K.wait(1200);}}
   else{flash=.6;sfx.buzz();K.show('NO!',`${p.left} chance${p.left===1?'':'s'} left`,1.3,'#ff6a5a');await K.wait(1400);p.entry=[];}}
  if(!s.alive)return;p.done=true;p.mood=p.stages[2].won?'win':p.score?'normal':'sad';
  if(!p.stages[2].won){K.show(p.score?'OUT OF CHANCES':'NO PRIZES',p.score?`You won ${K.money(p.score)}`:`The car was ${K.money(p.stages[2].pz.price)}`,2.8,p.score?'#ffe23a':'#ff6a5a');if(!snd.clip('losing-horn'))sfx.aww?.();await K.wait(2800);}
  else{vibrate([30,40,30]);sfx.jackpot(true);await K.wait(800);}}
 s.debug={get mode(){return K.mode;},P,get cur(){return K.cur;},set hurry(v){K.hurry=!!v;},get hits(){return K.hits.map(h=>({x:h.x,y:h.y,w:h.w,h:h.h}));},guess:x=>fire(String(x)),perms,
  auto(){const p=P[K.cur];if(K.mode==='input'&&!K.waiting()&&step)fire(p.stages[p.at].price);},
  bot:net?()=>{if(!K.mine(K.cur))return '';const p=P[K.cur];if(K.mode==='input'&&step){const st=p.stages[p.at];fire(Math.random()<.5?st.price:perms(st.digits,st.len)[0]);return 'go';}K.hurry=true;return '';}:null};
 await K.run({title:'TEN CHANCES',sub:'Three prices, ten chances, the car last',col:'#ff5aa0',pass:K.net?'TEN CHANCES online: make each price from its digits, small prize, bigger prize, then the car. Ten tries in all.':'TEN CHANCES: make each prize\'s price from the digits under it (the first two have one digit too many). Ten tries in all: small prize, bigger prize, then the car.',
  intro:[['We\'re playing for three prizes, and one of them is a new car!',2800],['You have ten chances to win them all.',2200]],
  ready:['stage-ten','stage-ten-tall','stage-ten-fold','ten-board','ten-logo'],play,
  result:()=>({prizes:P.map(p=>p.stages.filter(st=>st.won&&!st.car).map(st=>st.pz.id)),cars:P.map(p=>{const c=p.stages[2];return c.won?[c.pz.id,'a new '+c.pz.name,c.pz.price,c.pz.em]:null;}),scores:P.map(p=>p.score),
   lines:P.map(p=>p.stages[2].won?`Won the car + ${K.money(p.score-p.stages[2].pz.price)}`:p.score?`Won ${K.money(p.score)}`:'No prizes'),summary:`TEN CHANCES · ${names[0]} ${K.money(P[0].score)} – ${names[1]} ${K.money(P[1].score)}`})});}
Object.assign(exports,{tenChances,perms});
