// BEER PONG at Paddy's, in real 3D (makeover, Dec 24). Real cups with a rim the ball rattles round (pub/pongSim.js), the other player at the
// far end, and the real bar rules: two balls a turn, sink both and you BRING IT BACK for a third, one re-rack each, a bounce shot is worth
// two cups, and when your last cup goes you get REDEMPTION: keep shooting until you miss, clear theirs and it's overtime.
// Every cup you drink makes your hand less steady. Also a one-minute SHOOTOUT. Seams: s.story {rows, sign}, s.online, vs CPU, board.
// Online: the thrower's phone sends {sh:[distance,yaw,bounce],hit:[cup ids]} | {rr:1} | {sh:null} (out of time); the other phone runs the
// same throw and ends it the same way.
const {createAct,STOP}=require('src/engines/act/kit.js');
const {createPub}=require('src/engines/pub/stage.js');
const {createHud,COLS}=require('src/engines/pub/hud.js');
const SIM=require('src/engines/pub/pongSim.js');
const {soloFinish}=require('src/solo.js');
const HF=require('src/headFacts.js');
const {L,W:TW,TY,R1,R0,CH,BR,START}=SIM,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,CLOCK=20,MAXT=25;
const CUPS=['#d0202a','#1f5fc8'];
const HIT=['SPLASH!','DRINK!','BOTTOMS UP!','GOOD HANDS!','WET!'],MISS=['AIR BALL','SO CLOSE','OFF THE TABLE','NOT EVEN'];

async function beerpong(s){
 const G=createAct(s,{bg:'#120b08',hint:'Flick up from the ball toward a cup: the direction aims, the speed is the distance. Two balls a turn; sink both and bring it back for a third. BOUNCE shots count two cups. One re-rack each. Clear the rack to win, but the other side gets redemption.'}),P=createPub(G,{at:s.story?700:1500,season:s.story?.season||8}),sfx=G.sfx,net=G.net,cpu=G.cpu,story=s.story||null;
 if(!P)return G.run(async()=>{await G.card({title:'BEER PONG',lines:['This phone could not open the 3D picture, so the bar calls it a draw.'],btn:'OK'});s.finish([0,0],'No 3D picture on this phone');});
 const H=createHud(G),calm=G.calm;let rows=story?.rows||4;
 // ---- meshes
 const cupM=CUPS.map(c=>P.cupMesh(R1,R0,CH,c)),beerM=P.beerMesh(R1,R0,CH,SIM.FILL),goldM=P.cupMesh(R1,R0,CH,'#e0a81c'),table=P.tableMesh(TW,L,TY,{edge:'#1c130f'});
 const ballM=(()=>{const b=P.builder();b.sphere(BR,26,18);return P.mesh(b);})();
 const topT=(()=>{const c=P.cvs(512,1408),x=c.getContext('2d'),g=x.createLinearGradient(0,0,512,0);g.addColorStop(0,'#13251f');g.addColorStop(.5,'#1d3a30');g.addColorStop(1,'#13251f');x.fillStyle=g;x.fillRect(0,0,512,1408);
  x.strokeStyle='#e8dcc0';x.lineWidth=9;x.strokeRect(16,16,480,1376);x.lineWidth=4;x.beginPath();x.moveTo(16,704);x.lineTo(496,704);x.stroke();
  for(const q of [0,1]){x.save();x.translate(256,704);if(!q)x.rotate(Math.PI);x.translate(0,-250);x.fillStyle=q?'#4aa0ff':'#ff5a4a';x.globalAlpha=.9;x.font='400 118px "SC Bangers",Impact,sans-serif';x.textAlign='center';x.fillText(story?.sign||'PADDY’S',0,0);x.globalAlpha=.6;x.fillStyle='#e8dcc0';x.font='800 30px "SC Nunito",sans-serif';x.fillText('PHILADELPHIA',0,46);
   x.globalAlpha=.35;x.strokeStyle='#e8dcc0';x.lineWidth=3;const k=512/TW;for(let r=0;r<4;r++)for(let i=0;i<=r;i++){x.beginPath();x.arc((i-r/2)*SIM.SP*k,-(L/2-.13-(3-r)*SIM.SP*.866)*k+250,R0*k,0,7);x.stroke();}x.restore();}
  const r=(()=>{let v=7;return()=>(v=(v*16807)%2147483647)/2147483647;})();for(let i=0;i<340;i++){x.globalAlpha=.05+r()*.07;x.strokeStyle=r()<.5?'#000':'#fff';x.lineWidth=1+r()*2;const a=r()*512,b=r()*1408;x.beginPath();x.moveTo(a,b);x.lineTo(a+(r()-.5)*90,b+(r()-.5)*90);x.stroke();}
  for(let i=0;i<7;i++){x.globalAlpha=.12;x.strokeStyle='#d9a05a';x.lineWidth=5;x.beginPath();x.arc(60+r()*392,120+r()*1160,34,0,7);x.stroke();}return P.tex(c);})();
 // the ball carries the thrower's face on both sides
 const ballT=G.chars.map(id=>{const c=P.cvs(512,256),x=c.getContext('2d'),t=P.tex(c);let n=0;return {tex:t,tick(){if(n>40||n++%8)return;x.fillStyle='#fdf6ea';x.fillRect(0,0,512,256);for(const q of [0,1,2,3]){x.save();x.translate(64+q*128,122);HF.drawFaceById(x,id,'win',0,0,74,1);x.restore();}P.retex(t,c);}};});
 const cards=G.chars.map(id=>P.personCard(id));
 // ---- state
 const S={racks:[SIM.rack(rows),SIM.rack(rows)],score:[0,0],turns:[0,0],shots:[0,0],streak:[0,0],best:[0,0],rer:[true,true],actor:0,turnShots:0,turnHits:0,bonus:false,phase:'intro',clock:CLOCK,ball:null,mode:'match',redeem:-1,ot:0,sink:[],trail:[],spill:[[],[]],mood:['normal','normal'],moodT:[0,0],hop:[0,0],b:false,aim:localStorage.getItem('sc-pong-aim')||'flick',yaw:0,watchY:0};
 const ptOf=p=>net?net.me:cpu?0:p,view=()=>S.viewer??ptOf(S.actor),me=()=>!net||S.actor===net.me,human=p=>net?p===net.me:!(cpu&&p===1);
 const drunk=p=>story?0:clamp(S.racks[1-p].filter(c=>c.gone).length/S.racks[1-p].length,0,1);
 const W3=(p,x,d,y=TY)=>p===view()?[x,y,-d]:[-x,y,-(L-d)];
 const mood=(p,m,t=1.6)=>{S.mood[p]=m;S.moodT[p]=t;if(m==='win')S.hop[p]=.7;};
 const debug=s.debug={st:G.st,get phase(){return S.phase;},get actor(){return S.actor;},get score(){return S.score;},get turnShots(){return S.turnShots;},get bonus(){return S.bonus;},get message(){return S.msg||'';},S,G,P,SIM,bot:null,resolve(hit){forceNext=!!hit;auto=1;},cam:null};
 let auto=0,forceNext=null;const fast=()=>G.st.fast||!!debug.fast;
 // ---- picture
 const cam=()=>{const w=s.W,h=s.H,tall=h>w*1.05;if(debug.cam)return debug.cam;
  if(S.phase==='flight'&&S.actor===view()){const b=S.ball,k=clamp((b?.d||0)/1.6,0,1);return {eye:[0,lerp(1.74,1.44,k),lerp(.78,-.4,k*k)],tgt:[0,lerp(tall?1.08:1,tall?.98:.9,k),-1.82],fov:P.fit(lerp(.36,.28,k),lerp(2.7,1.5,k),lerp(30,34,k))};}
  if(S.actor!==view()&&S.phase!=='over')return {eye:[0,1.5,.92],tgt:[0,tall?.98:1.06,-1.15],fov:P.fit(.3,1.32,36,62)};
  return {eye:[0,1.74,.78],tgt:[0,tall?1.08:1,-1.82],fov:P.fit(.36,2.7,30)};};
 let flown=0;const heldAt=()=>P.ray(s.W/2+S.holdX,s.H*(s.H>s.W?.845:.84)+Math.sin(G.T*2.6)*3+S.pull*.35,.74);S.holdX=0;S.pull=0;
 function world(dt){P.aim(cam(),S.snap?1:1-Math.pow(.0015,dt));S.snap=false;for(const p of [0,1]){S.moodT[p]-=dt;if(S.moodT[p]<=0)S.mood[p]=S.phase==='aim'&&p===S.actor?'think':'normal';S.hop[p]=Math.max(0,S.hop[p]-dt);ballT[p].tick();}
  const v=view(),far=1-v;if(!P.begin({}))return;
  // the other player, behind the far end
  const hop=Math.abs(Math.sin(S.hop[far]*9))*.05*(S.hop[far]>0?1:0),lean=S.lean?.[far]||0;P.card(cards[far].mood(S.mood[far]),0,-L-.62,{y0:.33+hop,h:1.2,bob:Math.sin(G.T*1.7)*.004,tilt:lean+Math.sin(G.T*.9)*.02*drunk(far)*3});
  P.shadow(0,0,-L/2,.7,1.5,.75);P.draw(table.body,null,{spec:[.2,20]});P.draw(table.top,null,{tex:topT,spec:[.75,46]});
  for(const p of [0,1])for(const q of S.spill[p]){const [X,Y,Z]=W3(p,q[0],q[1]);P.shadow(X,Y,Z,q[2],q[2],.35);}
  const cup=(p,c,X,Y,Z,o={})=>{const m=o.m||P.modelOf(X,Y,Z,1,1,1,o.ry||0,o.rx||0,o.rz||0);P.draw(c.gold?goldM:cupM[1-p],m,{spec:[.6,34],alpha:o.a??1,blend:o.a<1});if((o.a??1)>.4)P.draw(beerM,m,{spec:[.9,60],emis:.12});};
  for(const p of [0,1])for(const c of S.racks[p]){if(c.gone)continue;const [X,Y,Z]=W3(p,c.x,c.d);P.shadow(X,Y,Z,.062,.062,.62);const w=c.wob>0?(c.wob-=dt,Math.sin(c.wob*46)*c.wob*.34):0;cup(p,c,X,Y,Z,{rz:w,rx:w*.6});}
  // sunk cups: the ball bobs in the beer, then the cup goes up to whoever has to drink it
  for(const k of S.sink){k.t+=dt;const e=G.ease(clamp((k.t-.42)/.5,0,1)),[X,Y,Z]=W3(k.p,k.x,k.d),mine=1-k.p===v,tx=X*.3,ty=mine?1.2:1.42,tz=mine?.7:-L-.12;cup(k.p,k,lerp(X,tx,e),lerp(Y,ty,e)+Math.sin(e*Math.PI)*.1,lerp(Z,tz,e),{rx:(mine?-1:1)*e*1.1,a:k.t>.86?clamp(1-(k.t-.86)*7,0,1):1});if(k.ball&&k.t<.55){const y=Y+CH*SIM.FILL+Math.sin(k.t*20)*.008*(1-k.t);P.draw(ballM,P.modelOf(X,y,Z,1,1,1,k.t*4,.4),{tex:ballT[k.p].tex,spec:[.5,40]});}}
  S.sink=S.sink.filter(k=>k.t<1.02);
  // the ball
  const p=S.actor,b=S.ball;if(b){let [X,Y,Z]=W3(p,b.x,b.d,b.y);if(p===v&&b.from){const k=clamp(b.age/.16,0,1);X=lerp(b.from[0],X,k);Y=lerp(b.from[1],Y,k);Z=lerp(b.from[2],Z,k);}S.spin=(S.spin||0)+dt*13;const fire=S.streak[p]>=3;S.trail.push([X,Y,Z]);if(S.trail.length>(fire?16:9))S.trail.shift();
   if(b.y>TY)P.shadow(X,TY,Z,.03+.05*(b.y-TY),.03+.05*(b.y-TY),clamp(.6-.8*(b.y-TY),.08,.6)*(Math.abs(b.x)<TW/2&&b.d>0&&b.d<L?1:0));P.draw(ballM,P.modelOf(X,Y,Z,1,1,1,S.spin*.3,S.spin),{tex:ballT[p].tex,spec:[.5,40],emis:.12});S.trail.forEach((q,i)=>P.glow(...q,(fire?.055:.026)*(i/S.trail.length),fire?[1,.45+.3*(i/S.trail.length),.1]:[1,.95,.85],(fire?.5:.2)*i/S.trail.length));}
  else if(S.phase==='aim'&&p===v&&S.actor===ptOf(p)){const [X,Y,Z]=heldAt();P.draw(ballM,P.modelOf(X,Y,Z,1,1,1,-Math.PI/4+Math.sin(G.T*.8)*.25,.12),{tex:ballT[p].tex,spec:[.5,40],emis:.12});}
  else if(S.phase==='aim'&&p!==v){const y=1.18+Math.sin(G.T*3)*.02;P.draw(ballM,P.modelOf(.16,y,-L-.12,1.15,1.15,1.15,G.T,.2),{tex:ballT[p].tex,spec:[.5,40],emis:.2});}
  if(S.preview){S.preview.forEach((q,i)=>{const [X,Y,Z]=W3(p,q[0],q[2],q[1]);P.glow(X,Y,Z,.016,[1,.9,.5],.8*(1-i/S.preview.length)+.1);});}}
 const headPx=i=>{const v=view();if(i===v)return [s.W*.16,s.H*.74,20];const q=P.px(0,1.2,-L-.62),r=P.px(.12,1.2,-L-.62);return [q[0],q[1],Math.max(22,(r[0]-q[0])*1.05)];};
 function hud(){const x=G.x,W=s.W,h=s.H,a=S.actor;
  if(S.mode==='shoot'){const r=S.run;G.oneplate=true;H.plates(i=>({big:r.score,sub:r.mult>1?`x${r.mult} STREAK`:'streak pays up to x5',subCol:r.mult>1?'#ffd23f':undefined,on:true,mood:S.mood[S.actor]}));const y=H.bottom+8;G.bar(12,y,Math.min(270,W-24),9,r.left/r.secs,r.left<10?'#ff5a4a':'#7dff5a');G.text(Math.ceil(r.left),Math.min(290,W-20),y+5,22,{al:'left',col:r.left<10?'#ff5a4a':'#fff',edge:'#000'});}
  else H.plates(i=>({big:S.score[i],pips:[S.racks[i].filter(c=>!c.gone).length,S.racks[i].length,CUPS[1-i]],on:a===i&&S.phase!=='over',mood:S.mood[i],fire:S.streak[i]>=3}));
  if(S.mode==='match'&&(S.phase==='aim'||S.phase==='flight')){const n=S.bonus?3:2,y=H.bottom+22;let t=S.redeem===a?'REDEMPTION: DON’T MISS':S.bonus?'BRING IT BACK!':human(a)&&(!net||a===net.me)?`${G.NAMES[a]} · YOUR SHOT`:`${G.NAMES[a]} SHOOTS`;const fs=Math.min(20,W*.045);x.font=`400 ${fs}px ${G.FONT}`;const tw=x.measureText(t).width,w=tw+(S.redeem===a?0:n*17)+(S.phase==='aim'?44:12)+26;G.box(W/2-w/2,y-16,w,32,{r:16,fill:'rgba(14,10,12,.8)',line:COLS[a]});let X=W/2-w/2+13;G.text(t,X,y+1,fs,{al:'left',col:S.redeem===a||S.bonus?'#7dff8a':'#fff'});X+=tw+12;if(S.redeem!==a)for(let i=0;i<n;i++){x.beginPath();x.arc(X+5+i*17,y,5.5,0,7);x.fillStyle=i<S.turnShots?'rgba(255,255,255,.2)':'#fdf6ea';x.fill();}if(S.phase==='aim'){const u=S.clock<6;G.text(Math.ceil(Math.max(0,S.clock)),W/2+w/2-14,y+1,fs,{al:'right',col:u?'#ff5a4a':'#ffd23f'});}}
  if(S.phase==='aim'&&human(a)&&!S.busy){const free=S.mode==='shoot',left=S.racks[a].filter(c=>!c.gone).length;H.chips([{id:'b',label:S.b?'BOUNCE ×2 ON':'BOUNCE ×2',on:S.b,col:'#7dff8a'},!free&&S.rer[a]&&left<S.racks[a].length&&left>0?{id:'rr',label:'RE-RACK'}:null,{id:'aim',label:S.aim==='pull'?'PULL':'FLICK',side:'r'}]);
   if(S.hintOn&&!S.drag&&S.hintT>1.1)(S.aim==='pull'?G.small('Pull down, aim, let go',W/2,h*.68,15,{edge:'#000'}):H.finger(W/2,h*.85,S.hintT,Math.min(150,h*.2)));}
  G.fx.draw(x);H.draw(headPx);}
 const draw=(x,W,h)=>{world(G.dt||.016);hud();};
 const over=(p)=>P.px(...p);
 const splash=(p,c)=>{const [X,Y,Z]=over(W3(p,c.x,c.d,TY+CH)),r=over(W3(p,c.x+R1,c.d,TY+CH)),k=Math.max(6,Math.abs(r[0]-X));G.fx.burst(X,Y,{n:26,col:['#f0b040','#ffe9b0','#fff6da','#d98a1c'],speed:k*10,g:k*26,size:k*.16,life:.65,ang:-Math.PI/2,spread:1.7});G.fx.ring(X,Y,{r:k*2.4,col:'#fff3c0',life:.32,w:4});};
 // ---- throws
 const land=(shot)=>({x:START.x+Math.sin(shot.yaw)*(shot.D-START.d),d:START.d+Math.cos(shot.yaw)*(shot.D-START.d)});
 function assist(shot,p,k){const q=land(shot);let best=null,bd=.12;for(const c of S.racks[p]){if(c.gone)continue;const d=Math.hypot(c.x-q.x,c.d-q.d);if(d<bd){bd=d;best=c;}}if(!best)return shot;const t=SIM.at(best,shot.b);return {D:lerp(shot.D,t.D,k),yaw:lerp(shot.yaw,t.yaw,k),b:shot.b};}
 // a flick: the direction goes where you point on the screen, the speed decides how deep it drops
 function flickShot(o){const v=-o.vy*clamp(s.flickSensitivity||1,.6,1.5);if(v<330)return null;const B=[s.W/2+S.holdX,s.H*.845],mid=SIM.L-.3,q=over([0,TY+CH,-mid]),r=over([.2,TY+CH,-mid]),ppm=(r[0]-q[0])/.2,up=Math.max(60,B[1]-q[1]),sx=B[0]+o.vx/-o.vy*up,x3=clamp((sx-q[0])/ppm,-.62,.62),k=clamp((v-420)/2100,0,1.12),p=S.actor,z=drunk(p),j=()=>Math.random()+Math.random()-1;
  const sh={D:1.5+.62*Math.pow(k,.85)+j()*.05*z,yaw:Math.atan2(x3,mid-START.d)+j()*.022*z,b:S.b};return assist(sh,p,(s.solo?.level==='hard'?.42:.58)*(1-.35*z));}
 function pullShot(o){const u=clamp(s.H*.3,120,260),k=clamp((o.y-o.sy)/u,0,1),p=S.actor,z=drunk(p),t=G.T;return {D:1.35+.86*k+Math.sin(t*2.3)*(.02+.06*z),yaw:-(o.x-o.sx)/s.W*.62+Math.sin(t*1.7+1)*(.01+.035*z),b:S.b};}
 async function throwIt(shot,remote=null){const p=S.actor,cups=S.racks[p],res=forceNext===null?SIM.play(shot,cups):null;let ids;
  if(remote)ids=remote.hit||[];else if(forceNext!==null){const c=cups.find(c=>!c.gone);ids=forceNext&&c?[c.id]:[];if(c&&forceNext)shot=SIM.at(c,false);else shot={D:1.1,yaw:.2,b:false};forceNext=null;}
  else{ids=res.cup?[res.cup.id]:[];if(res.cup&&shot.b){const near=cups.filter(c=>!c.gone&&c!==res.cup).sort((a,b)=>Math.hypot(a.x-res.cup.x,a.d-res.cup.d)-Math.hypot(b.x-res.cup.x,b.d-res.cup.d))[0];if(near)ids.push(near.id);}}
  if(net&&!remote)net.send({sh:[shot.D,shot.yaw,shot.b?1:0],hit:ids});
  const left=cups.filter(c=>!c.gone).length,last=ids.length>=left&&left>0,rim=(res||SIM.play(shot,cups)).rim>0,drama=!calm&&(last||rim&&(ids.length||Math.random()<.6));
  S.shots[p]++;S.phase='flight';S.preview=null;S.trail=[];const from=p===view()?heldAt():null;S.ball=Object.assign(SIM.launch(shot),{from});sfx.play('whoosh',{v:.7});let slow=false,end=null;S.lean=[0,0];
  await G.play({hz:120,pad:false,draw,step(){const b=S.ball;if(!b||end)return;for(let i=0;i<4&&!end;i++){const e=SIM.step(b,cups);if(!e)continue;if(e.k==='table'){sfx.play('clack',{p:1.5,v:.8});const q=over(W3(p,b.x,b.d,TY));G.fx.ring(q[0],q[1],{r:16,col:'#ffe9c0',life:.28,w:2});}else if(e.k==='rim'||e.k==='wall'){if(e.v>.4||e.k==='wall'){sfx.play('tick',{p:.8+Math.random()*.4,v:2,gap:.05});e.cup.wob=.32;}}else end=e;}
    if(!slow&&drama&&b.d>1.5&&b.vy<0&&b.y<TY+CH+.13){slow=true;G.slow(last?.22:.34,last?.75:.45);sfx.play('heart');}},
   frame(){if(end||this.t>4||fast()&&this.t>.05)this.end();}});
  S.ball=null;if(!s.alive)throw STOP;const got=ids.map(id=>cups.find(c=>c.id===id)).filter(c=>c&&!c.gone);return finishThrow(p,got,shot,rim,end);}
 async function finishThrow(p,got,shot,rim,end){S.phase='after';S.turnShots++;const o=1-p;
  if(got.length){S.turnHits++;S.streak[p]++;S.best[p]=Math.max(S.best[p],S.streak[p]);let i=0;for(const c of got){c.gone=true;S.score[p]++;S.sink.push({...c,p,t:-i*.16,ball:!i});if(!i++)splash(p,c);S.spill[p].push([c.x,c.d,.05+Math.random()*.03]);}s.setScores([...S.score]);H.bump(p);
   sfx.play('plop');sfx.play('splash',{v:.8});sfx.play('crowd',{v:.5+.12*Math.min(4,S.streak[p])});G.shake(7);G.vib(25);mood(p,'win',2);mood(o,'sad',2);s.react?.(p,'win');s.react?.(o,'sad');
   const left=S.racks[p].filter(c=>!c.gone).length,st=S.streak[p];S.msg=left?'cup':'cleared';H.say(!left?'RACK CLEARED!':got.length>1?'BOUNCE! TWO CUPS!':st===2?'HEATING UP':st===3?'ON FIRE!':st>3?`${st} IN A ROW!`:HIT[Math.floor(Math.random()*HIT.length)],{col:!left?'#7dff8a':st>=3?'#ff9a3d':'#ffd23f',secs:1.15});H.quote(o,.3);}
  else{S.streak[p]=0;const why=!end||rim?'OFF THE RIM':shot.D>2.06?'TOO LONG':shot.D<1.6?'TOO SHORT':MISS[Math.floor(Math.random()*MISS.length)];S.msg='miss';H.say(why,{col:'#d9d2c3',secs:.95,size:.72});sfx.play(rim?'gasp':'lose',{v:rim?1.6:.5});mood(p,'sad',1.4);mood(o,'win',1.4);s.react?.(p,'sad');H.quote(o,.22);}
  await hold(got.length?1150:820);}
 const hold=ms=>G.play({pad:false,draw,frame(){if(this.t>ms/1000*(fast()?.05:1))this.end();}});
 // ---- one shot by whoever's turn it is
 async function takeShot(){const p=S.actor;S.phase='aim';S.clock=CLOCK;S.busy=false;S.holdX=0;S.pull=0;S.hintT=0;S.b=false;
  if(net&&p!==net.me){S.busy=true;for(;;){let m;const q=net.next();let got=false;void q.then(v=>{m=v;got=true;});await G.play({pad:false,draw,frame(d,r){S.clock-=r;if(got)this.end();}});if(!m){// they left: the bar's regular finishes their turn
     return throwIt(SIM.cpuShot(S.racks[p],.4));}if(m.rr){doRerack(p);await hold(500);continue;}if(m.sh===null){S.turnShots++;S.shots[p]++;S.streak[p]=0;H.say('TIME!',{col:'#ff5a4a'});await hold(800);return;}return throwIt({D:m.sh[0],yaw:m.sh[1],b:!!m.sh[2]},m);}}
  if(cpu&&p===1){S.busy=true;const sk=G.skill(),left=S.racks[1].filter(c=>!c.gone).length;if(S.rer[1]&&left<S.racks[1].length&&(left===6||left===3||left===4)&&Math.random()<.6){await hold(600);doRerack(1);await hold(500);}await hold(700+Math.random()*700);return throwIt(forceNext!==null?{}:SIM.cpuShot(S.racks[1],sk));}
  const shot=await G.play({pad:false,draw,frame(d,r){S.clock-=r;S.hintT+=r;const b=debug.bot;if(auto){auto=0;this.end({D:1.8,yaw:0,b:false});return;}if((G.st.auto||b)&&this.t>(fast()?.05:.7)){this.end(SIM.cpuShot(S.racks[p],typeof b==='number'?b:.6));return;}if(S.clock<=0){this.end(null);return;}
    if(S.clock<5&&Math.ceil(S.clock)!==this.k){this.k=Math.ceil(S.clock);sfx.play('tick');}const o=S.drag;if(o&&S.aim==='pull'&&o.y-o.sy>18){S.pull=o.y-o.sy;S.holdX=(o.x-o.sx)*.3;S.preview=SIM.path(pullShot(o)).slice(0,S.b?16:13);}else S.preview=null;},
   act(id){if(id==='b'){S.b=!S.b;sfx.play('tap');}else if(id==='rr'){if(net)net.send({rr:1});doRerack(p);}else if(id==='aim'){S.aim=S.aim==='pull'?'flick':'pull';try{localStorage.setItem('sc-pong-aim',S.aim);}catch{}sfx.play('tap');H.say(S.aim==='pull'?'PULL BACK, LET GO':'FLICK IT',{secs:.9,size:.5,col:'#fff'});}},
   down(o){S.drag=o;},move(o){if(S.aim==='flick')S.holdX=clamp((o.x-o.sx)*.5,-60,60);},key(k){if(k===' '||k==='enter'){this.end(SIM.cpuShot(S.racks[p],.5));return 1;}if(k==='b'){this.act('b');return 1;}if(k==='r'&&S.rer[p]){this.act('rr');return 1;}},
   up(o){if(S.drag!==o)return;S.drag=null;let sh=null;if(S.aim==='pull'){if(o.y-o.sy>26)sh=pullShot(o);}else if(o.sy-o.y>16)sh=flickShot(o);S.holdX=0;S.pull=0;if(sh){S.hintOn=false;this.end(sh);}else S.hintT=1;}});
  S.drag=null;S.preview=null;
  if(!shot){if(net)net.send({sh:null});S.turnShots++;S.shots[p]++;S.streak[p]=0;H.say('TIME!',{col:'#ff5a4a'});sfx.play('buzz');await hold(800);return;}
  return throwIt(shot);}
 function doRerack(p){if(!S.rer[p])return;S.rer[p]=false;SIM.rerack(S.racks[p]);for(const c of S.racks[p])c.wob=.3;sfx.play('clink',{p:.8});sfx.play('wood',{v:.5});H.say('RE-RACK',{size:.6,secs:.8,col:'#bfe8ff'});}
 // ---- the match
 async function match(){S.phase='intro';S.snap=true;P.song(s.story?'night':'party');if(!story){H.say(`${rows===3?'SIX':'TEN'} CUPS EACH`,{secs:1.5,col:'#fff',sub:'Two balls a turn. Sink both, bring it back.'});sfx.play('crowd');await hold(1500);}
  if(net){await hold(200);}
  let winner=-1,first=true;S.hintOn=true;
  while(winner<0){const p=S.actor;S.turnShots=0;S.turnHits=0;S.bonus=false;S.turns[p]++;S.viewer=undefined;if(!first&&!net&&!cpu){S.snap=true;H.say(`${G.NAMES[p]}’S BALLS`,{col:COLS[p],secs:.9,size:.7});sfx.play('ding',{v:.6});}else if(!first){S.snap=true;sfx.play('ding',{v:.4});}first=false;
   const cleared=()=>S.racks[p].every(c=>c.gone);
   if(S.redeem===p){// redemption: one ball after another until you miss
    H.say('REDEMPTION!',{col:'#7dff8a',sub:`${G.names[p]}: don’t miss. Clear them all for overtime.`,secs:1.7});sfx.play('alarm');await hold(1500);let ok=true;while(ok&&!cleared()){const n=S.score[p];S.turnShots=0;await takeShot();ok=S.score[p]>n;}
    if(!cleared()){winner=1-p;break;}S.redeem=-1;S.ot++;await overtime();S.actor=1-p;continue;}
   for(;;){await takeShot();if(cleared())break;const again=S.turnShots<2||S.turnShots===2&&S.turnHits===2;S.bonus=again&&S.turnShots===2;if(!again)break;if(S.bonus){H.say('BRING IT BACK!',{col:'#7dff8a',secs:1.2});sfx.play('power');S.msg='BRING IT BACK!';await hold(700);}}
   S.bonus=false;
   if(cleared()){if(S.ot<2&&S.turnShots){S.redeem=1-p;S.actor=1-p;continue;}winner=p;break;}
   if(S.turns[0]>=MAXT&&S.turns[1]>=MAXT&&S.turns[0]===S.turns[1]&&S.score[0]!==S.score[1]){H.say('LAST CALL!',{col:'#ffd23f'});await hold(1200);winner=S.score[0]>S.score[1]?0:1;break;}
   S.actor=1-p;}
  S.phase='over';S.viewer=net?net.me:cpu?0:winner;S.actor=winner;mood(winner,'win',9);mood(1-winner,'sad',9);S.hop[winner]=9;S.snap=false;const human1=human(winner);sfx.play(human1?'win':'lose');sfx.play('crowd',{v:1.4});G.music(null);
  for(let i=0;i<5;i++)G.fx.burst(s.W*(.1+.2*i),s.H*.2,{n:18,col:['#ffd23f','#ff5a4a','#4aa0ff','#7dff8a','#fff'],speed:240,g:320,size:5,life:1.8,shape:'dot'});
  H.say(`${G.NAMES[winner]} ${net&&winner===net.me?'WIN'+(G.names[winner]==='You'?'':'S'):'WINS'}!`,{col:COLS[winner],secs:3,sub:`${S.score[0]}–${S.score[1]} cups · ${[0,1].map(i=>`${G.names[i]} ${S.shots[i]?Math.round(S.score[i]/S.shots[i]*100):0}%, best run ${S.best[i]}`).join(' · ')}`});await hold(2600);
  let sc=[...S.score];if(sc[winner]<=sc[1-winner])sc[winner]=sc[1-winner]+1;s.finish(sc,`Beer Pong · cups ${S.score[0]}–${S.score[1]}${S.ot?' after overtime':''}`);}
 async function overtime(){H.say('OVERTIME!',{col:'#ff9a3d',sub:'Three cups each.',secs:1.8,size:1.1});sfx.play('alarm');sfx.play('crowd',{v:1.4});S.racks=[SIM.rack(2),SIM.rack(2)];S.rer=[false,false];S.spill=[[],[]];S.streak=[0,0];await hold(1700);}
 // ---- one minute, as many cups as you can
 async function shootout(p,secs){S.mode='shoot';S.actor=p;S.viewer=p;S.phase='aim';S.snap=true;S.hintOn=true;S.hintT=0;const r=S.run={score:0,left:secs,secs,mult:1,n:0,cups:0,racks:0};const fresh=()=>{const c=SIM.rack(3);c.forEach(q=>{q.id=r.n++;q.x0=q.x;});c[Math.floor(Math.random()*c.length)].gold=true;r.racks++;return c;};S.racks[p]=fresh();S.racks[1-p]=[];S.score=[0,0];S.spill=[[],[]];
  await G.count(draw,3);G.musicLevel(2);const balls=[];let botT=0;
  await G.play({hz:120,pad:false,draw(x,W,h){S.balls=balls;world(G.dt||.016);for(const b of balls){const [X,Y,Z]=W3(p,b.x,b.d,b.y),k=clamp(b.age/.14,0,1);P.draw(ballM,P.modelOf(lerp(b.from[0],X,k),lerp(b.from[1],Y,k),lerp(b.from[2],Z,k),1,1,1,b.age*4,b.age*13),{tex:ballT[p].tex,spec:[.5,40],emis:.12});if(b.y>TY)P.shadow(X,TY,Z,.04,.04,.3);if(r.mult>=4)P.glow(X,Y,Z,.05,[1,.5,.1],.5);}hud();},
   step(dt){const cups=S.racks[p],sway=clamp((r.racks-2)*.035,0,.13),v=Math.sin(this.t*1.35)*sway;for(const c of cups)c.x=c.x0+v;for(let i=balls.length-1;i>=0;i--){const b=balls[i];for(let k=0;k<4;k++){const e=SIM.step(b,cups);if(!e)continue;if(e.k==='table')sfx.play('clack',{p:1.5,v:.6});else if(e.k==='rim'){sfx.play('tick',{v:2});e.cup.wob=.3;}else if(e.k==='cup'){const c=e.cup;c.gone=true;S.sink.push({...c,p,t:0,ball:true});splash(p,c);const pts=(c.gold?300:100)*(b.b?2:1)*r.mult;r.score+=pts;r.cups++;r.mult=Math.min(5,r.mult+1);r.left=Math.min(r.secs,r.left+1);H.bump(0);mood(p,'win',1);const q=over(W3(p,c.x,c.d,TY+CH*2));G.fx.text(q[0],q[1],`+${pts}`,{col:c.gold?'#ffd23f':'#fff',size:26});sfx.play('plop');sfx.play(c.gold?'coin':'splash',{v:.8});G.shake(4);if(r.mult===5)H.say('ON FIRE!',{col:'#ff9a3d',secs:.8,size:.7});balls.splice(i,1);break;}else if(e.k==='miss'){r.mult=1;balls.splice(i,1);break;}}}
     if(cups.filter(c=>!c.gone).length===0&&!this.re){this.re=.45;const rest=r.left;r.score+=250;H.say('CLEAN RACK +250',{col:'#7dff8a',secs:.9,size:.6});sfx.play('power');}if(this.re){this.re-=dt;if(this.re<=0){this.re=0;S.racks[p]=fresh();S.spill[p]=[];}}},
   frame(d,rr){r.left-=rr;S.hintT+=rr;S.clock=9;S.busy=false;if((G.st.auto||debug.bot)&&(botT-=rr)<0){botT=.8;const live=S.racks[p].some(c=>!c.gone);if(live)this.toss(SIM.cpuShot(S.racks[p],.6));}s.soloProgress={score:r.score,level:r.cups,label:`${r.cups} cups`};if(r.left<=0&&!balls.length||r.left<-3)this.end();else if(r.left<=5&&Math.ceil(r.left)!==this.k){this.k=Math.ceil(r.left);if(this.k>0)sfx.play('count');}},
   toss(sh){if(r.left<=0||balls.length>3)return;balls.push(Object.assign(SIM.launch(sh),{from:heldAt()}));sfx.play('whoosh',{v:.6});S.hintOn=false;},
   act(id){if(id==='b'){S.b=!S.b;sfx.play('tap');}else if(id==='aim'){S.aim=S.aim==='pull'?'flick':'pull';}},down(o){S.drag=o;},move(o){if(S.aim==='flick')S.holdX=clamp((o.x-o.sx)*.5,-60,60);else S.preview=o.y-o.sy>18?SIM.path(pullShot(o)).slice(0,13):null;},
   up(o){S.drag=null;S.holdX=0;S.preview=null;let sh=null;if(S.aim==='pull'){if(o.y-o.sy>26)sh=pullShot(o);}else if(o.sy-o.y>16)sh=flickShot(o);if(sh)this.toss(sh);else S.hintT=1;},key(k){if(k===' '){this.toss(SIM.cpuShot(S.racks[p],.55));return 1;}}});
  S.phase='over';H.say('TIME!',{col:'#ffd23f'});sfx.play('ding');await hold(1100);return r;}
 return G.run(async()=>{P.aim(cam(),1);P.song(story?'night':'party');
  const pick=!story&&!net&&!G.board&&s.origin!=='board'&&!globalThis.__pongMode;let mode=globalThis.__pongMode||(story||net||s.origin==='board'?'match':'');
  if(pick){S.phase='menu';S.viewer=0;mode=await G.menu({title:'BEER PONG',items:[{id:'ten',label:'TEN CUPS',sub:cpu?`The full rack against ${G.names[1]}`:'The full rack'},{id:'six',label:'SIX CUPS',sub:'A quick one'},{id:'shoot',label:'SHOOTOUT',sub:s.solo?'One minute. Beat your best.':'One minute each. Most points wins.',tone:'gold'}],draw(){world(G.dt||.016);G.dim(.38);},foot:'Real rims. Bounce shots count double. Lose your last cup and you get redemption.'});}
  if(mode==='shoot'){if(s.solo){s.solo.kind='levels';G.oneplate=true;let best=0;try{best=+localStorage.getItem('sc-pong-best')||0;}catch{}P.song('party');const r=await shootout(0,60);const nb=r.score>best;if(nb)try{localStorage.setItem('sc-pong-best',r.score);}catch{}soloFinish(s,r.score,r.cups,`Beer Pong Shootout · ${r.cups} cups, ${r.racks} racks${nb&&best?' · your best yet':''}`,nb||r.score>=1500);return;}
   const sc=[0,0];for(const p of [0,1]){await G.pass(p,p?`${G.names[0]} made ${sc[0].toLocaleString()}. Your minute, ${G.names[1]}!`:`${G.names[0]} shoots first. One minute: every cup in a row pays more, gold pays triple, bounces double.`,'Ready');P.song('party');const r=await shootout(p,45);sc[p]=r.score;s.setScores([...sc]);}
   s.finish(sc,`Beer Pong Shootout · ${sc[0].toLocaleString()} – ${sc[1].toLocaleString()}`);return;}
  if(mode==='six')rows=3;S.racks=[SIM.rack(rows),SIM.rack(rows)];S.viewer=undefined;await match();});}
Object.assign(exports,{beerpong});
