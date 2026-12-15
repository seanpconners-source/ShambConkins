// Entrapment (ROADMAP R88): the laser gallery seen from the side, in metres. Pure logic, Node-testable (tests/entrapment-sim.mjs):
// the rooms and their beams, the thief's skeleton at any pose (stand > sneak > limbo > crawl, plus the dive), body-vs-beam
// collision, the runner (move, pose, dive, alarms, loot, close calls) and a bot (the CPU rival, the online test bot, and the
// test that proves every room can be cleared).
// Floor y=0, ceiling CEIL; x runs along the corridor, the thief goes right. A beam is a segment in this plane (an emitter at
// each end on the back wall): horizontal ones you go under or over, slanted ones you lower yourself along, moving ones you time.
const CEIL=2.4;
const J=['head','neck','hip','k1','f1','k2','f2','e1','h1','e2','h2'];
// key poses (x from the body's centre, y from the floor), facing right
const KEY=[
 // 0 stand
 [[.03,1.6],[.02,1.45],[0,.95],[.06,.5],[.03,.05],[-.03,.5],[-.05,.05],[.06,1.16],[.1,.9],[-.05,1.16],[-.07,.9]],
 // 1 sneak: knees bent, back hunched forward
 [[.38,1.07],[.27,.99],[-.06,.62],[.28,.42],[.13,.05],[0,.3],[-.3,.05],[.36,.72],[.5,.55],[.2,.7],[.32,.45]],
 // 2 limbo: feet forward, torso bent back nearly flat, a hand on the floor behind
 [[-.72,.57],[-.58,.54],[-.05,.42],[.32,.46],[.43,.05],[.24,.38],[.33,.05],[-.52,.33],[-.68,.08],[-.3,.38],[-.36,.1]],
 // 3 crawl: flat on the floor on the elbows
 [[.72,.25],[.55,.2],[0,.14],[-.45,.11],[-.9,.08],[-.45,.13],[-.88,.12],[.5,.06],[.76,.06],[.42,.06],[.68,.05]]];
// the dive: superman-flat, arms past the head (centre = hip), before the arc's rotation
const DIVE=[[.78,.02],[.62,0],[0,0],[-.42,.02],[-.86,.05],[-.4,-.03],[-.84,-.01],[.86,.05],[1.06,.03],[.84,-.03],[1.04,-.03]];
const BONES=[['head','head',.11],['neck','hip',.115],['neck','head',.07],['hip','k1',.085],['k1','f1',.06],['hip','k2',.085],['k2','f2',.06],['neck','e1',.05],['e1','h1',.045],['neck','e2',.05],['e2','h2',.045]];
const IDX=Object.fromEntries(J.map((n,i)=>[n,i]));
const SPEED=[1.85,1.02,.5,.48],FORGIVE=.82,BEAM_R=.014,CLOSE=.07;
// the dive: a superman flight, then a tuck-and-roll along the floor that comes up in a crouch (the whole move is one
// commitment, LEAP_T long, LEAP_D far; the planner and the collisions both use diveAt for all of it)
const FLIGHT_T=.82,FLIGHT_D=1.65,ROLL_T=.3,ROLL_D=.45,LEAP_T=FLIGHT_T+ROLL_T,LEAP_D=FLIGHT_D+ROLL_D,POSE_RATE=4.2;
// tucked ball (centre of the ball at 0,0), facing right, before the roll's rotation
const TUCK=[[.15,.1],[.02,.2],[-.17,-.08],[.16,.04],[-.02,-.2],[.12,-.02],[-.07,-.21],[.1,.08],[.2,-.08],[.05,.05],[.17,-.12]];
const smooth=t=>t*t*(3-2*t);

// joints of the body at continuous pose p (0..3), walk phase ph, moving (0..1), facing dir; centre x
function bodyAt(x,p,ph=0,moving=0,dir=1){
 p=Math.max(0,Math.min(3,p));const a=Math.min(2,Math.floor(p)),u=smooth(p-a),A=KEY[a],B=KEY[a+1];
 const out=A.map((q,i)=>[q[0]+(B[i][0]-q[0])*u,q[1]+(B[i][1]-q[1])*u]);
 if(moving>0){const s=Math.sin(ph),c=Math.cos(ph);
  if(p<1.7){const ru=moving*Math.max(0,1-p),st=.17*moving*(1-p/2.2)+.13*ru,lift=.09*moving*(1-p/2)+.1*ru;
   out[IDX.f1][0]+=s*st;out[IDX.f1][1]+=Math.max(0,c)*lift;out[IDX.f2][0]-=s*st;out[IDX.f2][1]+=Math.max(0,-c)*lift;
   out[IDX.k1][0]+=s*st*.6;out[IDX.k1][1]+=Math.max(0,c)*lift*.8;out[IDX.k2][0]-=s*st*.6;out[IDX.k2][1]+=Math.max(0,-c)*lift*.8;
   out[IDX.h1][0]-=s*.1*moving*(1-p/1.7);out[IDX.h2][0]+=s*.1*moving*(1-p/1.7);
   if(ru>0){// a sprint: lean into it, drive the knee, kick the heel up behind, pump the arms
    const ns=-s;out[IDX.head][0]+=.27*ru;out[IDX.head][1]-=.08*ru;out[IDX.neck][0]+=.2*ru;out[IDX.neck][1]-=.05*ru;
    out[IDX.k1][0]+=Math.max(0,c)*.16*ru;out[IDX.k1][1]+=Math.max(0,c)*.1*ru;out[IDX.k2][0]+=Math.max(0,-c)*.16*ru;out[IDX.k2][1]+=Math.max(0,-c)*.1*ru;
    out[IDX.f1][1]+=Math.max(0,c)*Math.max(0,-s)*.3*ru;out[IDX.f2][1]+=Math.max(0,-c)*Math.max(0,s)*.3*ru;
    out[IDX.e1][0]+=.16*ru+ns*.13*ru;out[IDX.e2][0]+=.16*ru-ns*.13*ru;
    out[IDX.h1][0]+=.2*ru+ns*.2*ru;out[IDX.h1][1]+=(.16+Math.max(0,ns)*.16)*ru;out[IDX.h2][0]+=.2*ru-ns*.2*ru;out[IDX.h2][1]+=(.16+Math.max(0,-ns)*.16)*ru;}}
  else if(p>2.4){const k=(p-2.4)/.6*moving;out[IDX.h1][0]+=s*.12*k;out[IDX.h2][0]-=s*.12*k;out[IDX.e1][0]+=s*.07*k;out[IDX.e2][0]-=s*.07*k;out[IDX.f1][0]+=c*.06*k;out[IDX.f2][0]-=c*.06*k;}
  else{const k=moving*.6;out[IDX.f1][0]+=s*.05*k;out[IDX.f2][0]-=s*.05*k;}}
 // the body's lean when bobbing along
 for(const q of out){q[0]=x+q[0]*dir;}
 return out;
}
// the dive: t in 0..LEAP_T from the take-off point x0 going dir
function flightAt(x0,t,dir){
 const u=Math.max(0,Math.min(1,t/FLIGHT_T)),cx=x0+dir*FLIGHT_D*u,cy=.42+.62*Math.sin(Math.PI*u)-.12*u,ang=(.45-.9*u)*dir;
 const ca=Math.cos(ang),sa=Math.sin(ang);
 return DIVE.map(([px,py])=>{px*=dir;return [cx+px*ca-py*sa,cy+px*sa+py*ca];});
}
function diveAt(x0,t,dir=1){
 if(t<FLIGHT_T)return flightAt(x0,t,dir);
 const v=Math.max(0,Math.min(1,(t-FLIGHT_T)/ROLL_T)),cx=x0+dir*(FLIGHT_D+ROLL_D*v),cy=.34,th=-2*Math.PI*v*dir,ca=Math.cos(th),sa=Math.sin(th);
 const tuck=TUCK.map(([px,py])=>{px*=dir;return [cx+px*ca-py*sa,cy+px*sa+py*ca];});
 const mix=(A,B,w)=>{w=smooth(Math.max(0,Math.min(1,w)));return A.map((q,i)=>[q[0]+(B[i][0]-q[0])*w,q[1]+(B[i][1]-q[1])*w]);};
 if(v<.25)return mix(flightAt(x0,FLIGHT_T,dir),tuck,v/.25);
 if(v>.7)return mix(tuck,bodyAt(x0+dir*LEAP_D,1,0,0,dir),(v-.7)/.3);
 return tuck;
}
// where the body is along a dive (the camera follows it), and how far round the twist/roll is (drawing)
function leapHip(L){const t=L.t;if(t<FLIGHT_T)return L.x0+L.dir*FLIGHT_D*Math.min(1,t/FLIGHT_T);return L.x0+L.dir*(FLIGHT_D+ROLL_D*Math.min(1,(t-FLIGHT_T)/ROLL_T));}
function leapPhase(L){return L.t<FLIGHT_T?{k:'flight',u:L.t/FLIGHT_T}:{k:'roll',u:Math.min(1,(L.t-FLIGHT_T)/ROLL_T)};}
function segDist(ax,ay,bx,by,cx,cy,dx,dy){
 // distance between segments AB and CD
 const ux=bx-ax,uy=by-ay,vx=dx-cx,vy=dy-cy,wx=ax-cx,wy=ay-cy,a=ux*ux+uy*uy,b=ux*vx+uy*vy,c=vx*vx+vy*vy,d=ux*wx+uy*wy,e=vx*wx+vy*wy,D=a*c-b*b;
 let sN,sD=D,tN,tD=D;
 if(D<1e-9){sN=0;sD=1;tN=e;tD=c||1;}else{sN=b*e-c*d;tN=a*e-b*d;if(sN<0){sN=0;tN=e;tD=c;}else if(sN>sD){sN=sD;tN=e+b;tD=c;}}
 if(tN<0){tN=0;if(-d<0)sN=0;else if(-d>a)sN=sD;else{sN=-d;sD=a||1;}}else if(tN>tD){tN=tD;if(-d+b<0)sN=0;else if(-d+b>a)sN=sD;else{sN=-d+b;sD=a||1;}}
 const sc=Math.abs(sN)<1e-9?0:sN/(sD||1),tc=Math.abs(tN)<1e-9?0:tN/(tD||1),px=wx+sc*ux-tc*vx,py=wy+sc*uy-tc*vy;return Math.hypot(px,py);
}
// closest approach of a body (joint list) to a beam segment, minus the bone radius: <0 = touching
// quick test: can this body come within m of the beam at all? (boxes)
function mayTouch(bx,L,m){const lx0=Math.min(L.ax,L.bx),lx1=Math.max(L.ax,L.bx),ly0=Math.min(L.ay,L.by);return !(lx1<bx.x0-m||lx0>bx.x1+m||ly0>bx.top+m);}
function clearance(js,L){let best=9;
 for(const [a,b,r] of BONES){const A=js[IDX[a]],B=js[IDX[b]],d=segDist(A[0],A[1],B[0],B[1],L.ax,L.ay,L.bx,L.by)-r*FORGIVE-BEAM_R;if(d<best)best=d;}
 return best;}
function bodyBox(js){let x0=9e9,x1=-9e9,y1=0;for(const [x,y] of js){if(x<x0)x0=x;if(x>x1)x1=x;if(y>y1)y1=y;}return {x0:x0-.12,x1:x1+.12,top:y1+.11};}

// ------------------------------------------------------------------ beams
// kinds: h (horizontal), seg (any static segment), lift (horizontal moving up/down), slide (moving along x), sweep (a
// pendulum from a ceiling pivot), blink (on/off with a warning flicker)
function beamAt(b,t){
 const sp=b.speed||1;
 if(b.kind==='h')return {on:true,ax:b.x0,ay:b.y,bx:b.x1,by:b.y};
 if(b.kind==='seg')return {on:true,ax:b.ax,ay:b.ay,bx:b.bx,by:b.by};
 if(b.kind==='lift'){const y=b.y0+(b.y1-b.y0)*(.5-.5*Math.cos((t*sp*2*Math.PI/b.period)+b.ph));return {on:true,ax:b.x0,ay:y,bx:b.x1,by:y};}
 if(b.kind==='slide'){const o=(b.range)*(.5-.5*Math.cos((t*sp*2*Math.PI/b.period)+b.ph));return {on:true,ax:b.x0+o,ay:b.y,bx:b.x1+o,by:b.y};}
 if(b.kind==='sweep'){const a=b.amp*Math.sin(t*sp*2*Math.PI/b.period+b.ph);return {on:true,ax:b.px,ay:CEIL,bx:b.px+Math.sin(a)*b.len,by:CEIL-Math.cos(a)*b.len,pivot:true};}
 if(b.kind==='blink'){const q=(((t*sp+b.ph)%b.period)+b.period)%b.period/b.period;return {on:q<b.on,warn:q>=b.on&&q>.86,ax:b.x0,ay:b.y,bx:b.x1,by:b.y};}
 return {on:false,ax:0,ay:0,bx:0,by:0};
}
// x span a beam can ever reach (for culling)
function beamSpan(b){
 if(b.kind==='seg')return [Math.min(b.ax,b.bx),Math.max(b.ax,b.bx)];
 if(b.kind==='slide')return [b.x0,b.x1+b.range];
 if(b.kind==='sweep'){const r=Math.sin(b.amp)*b.len;return [b.px-r,b.px+r];}
 return [b.x0,b.x1];
}

// ------------------------------------------------------------------ rooms
// The film's jobs, in order, then round again harder: Mac's castle on the Scottish island (the rehearsal: red cords
// strung with bells), the Rembrandt (the New York tower where Gin got her start), Bedford Palace (the Chinese gold mask),
// and the vault in the Petronas Towers (the Y2K job). Same seed = same rooms on both phones.
const THEMES=[
 {id:'castle',name:"MAC'S CASTLE",sub:'The rehearsal',loot:'bell',lootName:'THE LAST BELL'},
 {id:'tower',name:'THE REMBRANDT',sub:'Fifty floors up, New York',loot:'painting',lootName:'THE REMBRANDT'},
 {id:'palace',name:'BEDFORD PALACE',sub:'The Chinese gold mask',loot:'mask',lootName:'THE GOLD MASK'},
 {id:'vault',name:'THE PETRONAS VAULT',sub:'Kuala Lumpur, eleven to midnight',loot:'drive',lootName:'EIGHT BILLION'}];
function mulberry(seed){let a=seed>>>0;return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
function hashStr(s){let h=2166136261;for(const ch of String(s))h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0;}
// gate patterns: each returns its beams placed from x, and how much corridor it uses
const GATES={
 under:(r,x)=>({w:1.2,beams:[{kind:'h',x0:x,x1:x+.5+r()*.6,y:1.3+r()*.18}]}),
 limbo:(r,x)=>({w:1.4,beams:[{kind:'h',x0:x,x1:x+.35+r()*.4,y:.8+r()*.12}]}),
 hurdle:(r,x)=>({w:2.2,beams:[{kind:'h',x0:x,x1:x+.1,y:.2+r()*.15}]}),
 crawl:(r,x)=>{const l=1.6+r()*1.8;return {w:l+.8,beams:[{kind:'h',x0:x,x1:x+l,y:.5+r()*.08}]};},
 stairs:(r,x)=>({w:2.6,beams:[{kind:'h',x0:x,x1:x+.7,y:1.34},{kind:'h',x0:x+.9,x1:x+1.6,y:.84+r()*.06}]}),
 dive:(r,x)=>({w:2.4,beams:[{kind:'h',x0:x,x1:x+.06,y:.28+r()*.06},{kind:'h',x0:x-.04,x1:x+.1,y:1.42+r()*.12}]}),
 slant:(r,x)=>{const l=2.2+r()*1;return {w:l+.8,beams:[{kind:'seg',ax:x,ay:1.75,bx:x+l,by:.58+r()*.1}]};},
 vee:(r,x)=>({w:2.2,beams:[{kind:'seg',ax:x,ay:1.55,bx:x+.8,by:.86},{kind:'seg',ax:x+.8,ay:.86,bx:x+1.6,by:1.55}]}),
 blink:(r,x)=>({w:1.6,beams:[{kind:'blink',x0:x,x1:x+.4,y:.6+r()*.7,period:2.4+r()*.8,on:.48,ph:r()*3}]}),
 lift:(r,x)=>({w:1.8,beams:[{kind:'lift',x0:x,x1:x+.32,y0:.32,y1:1.92,period:3.6+r()*1.2,ph:r()*6.3}]}),
 sweep:(r,x)=>({w:2.6,beams:[{kind:'sweep',px:x+.7,len:1.85,amp:.55+r()*.15,period:2.8+r()*1.1,ph:r()*6.3}]}),
 slide:(r,x)=>({w:3.2,beams:[{kind:'slide',x0:x,x1:x+.6,y:.92+r()*.12,range:1.5,period:3.2+r()*1,ph:r()*6.3}]}),
 cage:(r,x)=>({w:3,beams:[{kind:'h',x0:x,x1:x+1.6,y:1.25},{kind:'blink',x0:x+.4,x1:x+1.1,y:.55,period:2.4,on:.5,ph:r()*3}]})};
// which gates a room may use (by room number), with weights
function poolFor(n){
 const base=[['under',3],['limbo',3],['hurdle',2],['crawl',2]];if(n>=1)base.push(['stairs',2],['slant',2],['dive',1.5],['blink',2]);
 if(n>=2)base.push(['lift',2],['sweep',2],['vee',1.5]);if(n>=3)base.push(['slide',2],['cage',1.5],['dive',1]);return base;}
function buildRoom(seed,n){
 const r=mulberry(hashStr(seed+':trap:'+n)),theme=THEMES[n%THEMES.length],lap=Math.floor(n/THEMES.length),speed=1+lap*.14+n*.02;
 const beams=[],loot=[],gates=[];let x=2.6;const count=n===0?5:Math.min(12,5+Math.floor(n*1.3));
 const pool=poolFor(n),tot=pool.reduce((a,[,w])=>a+w,0);
 // room 0 teaches one move at a time, in order
 const tutorial=['under','limbo','hurdle','crawl','under'];let last='';
 for(let g=0;g<count;g++){let name;
  if(n===0)name=tutorial[g];
  else{for(let tries=0;tries<6;tries++){let q=r()*tot;name=pool[pool.length-1][0];for(const [k,w] of pool){q-=w;if(q<=0){name=k;break;}}if(name!==last)break;}}
  const G=GATES[name](r,x);for(const b of G.beams){if(b.kind!=='h'&&b.kind!=='seg')b.speed=speed;beams.push(b);}gates.push({name,x,w:G.w});
  // loot hangs in the space after some gates, at a height you have to reach for
  if(n>0&&r()<.45)loot.push({x:x+G.w-.35,y:.35+r()*1.1,id:loot.length,kind:'gem'});
  x+=G.w+.7+r()*.9;last=name;}
 const len=x+1.6,room={n,theme,len,beams,loot,gates,prize:{x:len-.9,y:1.05}};room.time=roomTime(room);return room;
}
// the bomb timer for a room (play-alone mode). EST = seconds the route planner's best line takes, fitted over 274 rooms
// (within 5% on 9 rooms in 10): per metre of room + per gate. A person gets a few times that on the first room, then less.
const EST={len:.48,under:.21,limbo:3.21,hurdle:.32,crawl:2.69,stairs:3.47,dive:.54,slant:4.96,vee:3.03,blink:1.74,lift:2.17,sweep:6.01,slide:4.44,cage:3.03,crawlW:1.51};
function roomTime(room){let e=EST.len*room.len;for(const g of room.gates){e+=EST[g.name]||2;if(g.name==='crawl')e+=EST.crawlW*g.w;}
 const n=room.n,[k,b]=n===0?[2,8]:n<4?[1.75,5]:n<8?[1.55,4]:[1.45,3];return Math.ceil(e*k+b);}

// ------------------------------------------------------------------ the runner
// timed:true = the bomb timer runs (R.left seconds; out of time = an alarm with boom:true, the room starts over)
function makeRunner(o={}){return {timed:!!o.timed,left:null,x:.9,p:0,pt:0,dir:1,ph:0,mv:0,leap:null,caught:0,alarms:0,score:0,room:0,got:{},close:{},closeN:0,roomT:0,cleared:0,lastClose:0};}
function jointsOf(R,t){return R.leap?diveAt(R.leap.x0,R.leap.t,R.leap.dir):bodyAt(R.x,R.p,R.ph,R.mv,R.dir);}
// one step. input: {move:-1..1, pose:target 0..3 (or null = keep), leap:bool}. Returns events.
function step(R,room,input,t,dt){
 const ev=[];
 if(R.caught>0){R.caught-=dt;if(R.caught<=0){R.caught=0;R.left=null;R.x=.9;R.p=0;R.pt=0;R.leap=null;R.mv=0;R.dir=1;ev.push({k:'reset'});}return ev;}
 R.roomT+=dt;
 if(R.timed){if(R.left==null)R.left=room.time;R.left-=dt;if(R.left<=0){R.left=0;R.caught=.95;R.alarms++;R.leap=null;const h=jointsOf(R,t)[IDX.hip];ev.push({k:'alarm',boom:true,x:h[0],y:h[1]});return ev;}}
 if(R.leap){R.leap.t+=dt;if(R.leap.t>=LEAP_T){R.x=R.leap.x0+R.leap.dir*LEAP_D;R.leap=null;R.p=1;R.pt=1;ev.push({k:'land'});}}
 else{
  if(input.pose!=null)R.pt=Math.max(0,Math.min(3,input.pose));
  const d=R.pt-R.p,mx=POSE_RATE*dt;R.p+=Math.abs(d)<mx?d:Math.sign(d)*mx;
  const mv=Math.max(-1,Math.min(1,input.move||0));
  if(input.leap&&R.p<1.4){R.leap={x0:R.x,t:0,dir:mv<-.2?-1:1};ev.push({k:'leap'});}
  else{const a=Math.min(2,Math.floor(R.p)),u=R.p-a,sp=SPEED[a]+(SPEED[a+1]-SPEED[a])*u;
   if(Math.abs(mv)>.05){R.x+=mv*sp*dt;R.dir=mv>0?1:-1;R.ph+=Math.abs(mv)*sp*dt*(R.p<1?8.2:R.p<1.7?7.5:9);R.mv=Math.min(1,R.mv+dt*6);}else R.mv=Math.max(0,R.mv-dt*6);
   R.x=Math.max(.35,Math.min(room.len-.2,R.x));}}
 // beams
 const js=jointsOf(R,t),bx=bodyBox(js);let near=9,nb=-1;
 for(let i=0;i<room.beams.length;i++){const b=room.beams[i],sp=beamSpan(b);if(sp[1]<bx.x0||sp[0]>bx.x1)continue;const L=beamAt(b,t);if(!L.on)continue;
  const c=clearance(js,L);if(c<0){R.caught=.95;R.alarms++;R.leap=null;ev.push({k:'alarm',beam:i,x:(js[IDX.hip][0]),y:js[IDX.hip][1]});return ev;}
  if(c<near){near=c;nb=i;}}
 if(nb>=0&&near<CLOSE&&!R.close[nb]&&t-R.lastClose>.6){R.close[nb]=1;R.closeN++;R.lastClose=t;R.score+=5;ev.push({k:'close',beam:nb,d:near});}
 // loot: touch it with any part of the body
 for(const l of room.loot){if(R.got[l.id])continue;for(const [jx,jy] of js){if(Math.hypot(jx-l.x,jy-l.y)<.2){R.got[l.id]=1;R.score+=25;ev.push({k:'loot',id:l.id,x:l.x,y:l.y});break;}}}
 // the prize at the end of the room
 if(!R.leap&&js.some(([jx])=>jx>=room.prize.x-.15)){const left=R.timed?R.left:null;R.score+=R.timed?100+5*Math.ceil(left):100+Math.max(0,Math.round(40-R.roomT*2));R.cleared++;ev.push({k:'clear',room:room.n,time:R.roomT,left});R.left=null;R.room++;R.x=.9;R.p=0;R.pt=0;R.got={};R.close={};R.roomT=0;R.mv=0;}
 return ev;
}
// how near the body would be to every live beam at time t (the CPU's look-ahead)
function hitsAt(R,room,t){const js=jointsOf(R,t),bx=bodyBox(js);let near=9;
 for(const b of room.beams){const sp=beamSpan(b);if(sp[1]<bx.x0-.3||sp[0]>bx.x1+.3)continue;const L=beamAt(b,t);if(!L.on&&!L.warn)continue;const c=clearance(js,L);if(c<near)near=c;}
 return near;}

// ------------------------------------------------------------------ the bot (CPU rival / test autopilot)
// A route planner. plan(room) works out, once per room, the quickest way through the STILL beams on a grid of
// x steps x poses (walk on at a pose, change pose where you stand, or dive); the moving beams (lift/slide/sweep/blink)
// are left out of the plan and handled while playing: before each move it rolls the plan forward a second with the
// real rules and waits (or backs off) when a moving beam would catch it. skill 0..1 = how quick and sure it is.
const POSES=[0,1,1.5,2,2.5,3],GX=.1,PLAN_M=.055,MOVING={lift:1,slide:1,sweep:1,blink:1};
const SPD=p=>{const a=Math.min(2,Math.floor(p)),u=p-a;return SPEED[a]+(SPEED[a+1]-SPEED[a])*u;};
const TS=[...Array(26)].map((_,k)=>k*.47);
// share of moments a body is clear of the moving beams (1 = always)
function movingFrac(room,jss,margin){const bx=bodyBox(jss[0]);const near=room.beams.filter(b=>{if(!MOVING[b.kind])return false;const sp=beamSpan(b);return !(sp[1]<bx.x0-.2||sp[0]>bx.x1+.2);});if(!near.length)return 1;
 const bxs=jss.map(bodyBox);let ok=0;for(const tt of TS){let good=true;for(const b of near){const L=beamAt(b,tt);if(!L.on&&!L.warn)continue;for(let q=0;q<jss.length;q++)if(mayTouch(bxs[q],L,margin)&&clearance(jss[q],L)<margin){good=false;break;}if(!good)break;}if(good)ok++;}return ok/TS.length;}
// clear of the still beams, and (all) of the moving ones at every sampled moment
function staticClear(room,js,all){let near=9;const bx=bodyBox(js);
 if(!room._st){room._st=[];room._mv=[];for(const b of room.beams){const sp=beamSpan(b);(MOVING[b.kind]?room._mv:room._st).push({b,sp,L:beamAt(b,0)});}}
 if(all)for(const {b,sp} of room._mv){if(sp[1]<bx.x0||sp[0]>bx.x1)continue;for(const tt of TS){const L=beamAt(b,tt);if(!L.on)continue;const c=clearance(js,L);if(c<near)near=c;}}
 for(const {sp,L} of room._st){if(sp[1]<bx.x0||sp[0]>bx.x1||!mayTouch(bx,L,.3))continue;const c=clearance(js,L);if(c<near)near=c;}return near;}
// planGen yields between bins so a phone can spread the work over frames (the room card); plan() runs it at once
function* planGen(room,margin=.03){
 const N=Math.ceil(room.len/GX)+2,P=POSES.length,INF=1e9,safe=[],cost=[],nxt=[];
 staticClear(room,bodyAt(0,0));const quiet=i=>{const x=i*GX;return !room._st.some(o=>o.sp[1]>x-1.4&&o.sp[0]<x+1.5);};
 const ok=(i,j)=>{if(i>=N)return true;const x0=i*GX;if(x0<.3)return false;if(quiet(i))return true;for(const x of [x0-GX*.15,x0+GX*.5,x0+GX*1.15]){for(const ph of [0,1.6,3.1,4.7]){if(staticClear(room,bodyAt(x,POSES[j],ph,1,1))<margin)return false;}if(staticClear(room,bodyAt(x,POSES[j],0,0,1))<margin)return false;}return true;};
 const between=(i,j,k)=>{if(quiet(i))return true;const lo=Math.min(POSES[j],POSES[k]),hi=Math.max(POSES[j],POSES[k]);for(let q=lo;q<=hi+1e-9;q+=.125)for(const x of [i*GX-GX*.15,i*GX+GX*1.15])for(const [ph,mv] of [[0,0],[1.6,1],[4.7,1]])if(staticClear(room,bodyAt(x,q,ph,mv,1))<margin)return false;return true;};
 const diveOK=i=>{for(const x0 of [i*GX,i*GX+GX*.5,i*GX+GX])for(let k=0;k<=20;k++){if(staticClear(room,diveAt(x0,LEAP_T*k/20,1))<margin*.6)return false;}return true;};
 // share of start moments at which the whole dive (flight + roll) misses the moving beams (1 = always; under .2 = no dive)
 const dfm={};const diveFrac=i=>{if(dfm[i]!=null)return dfm[i];const x0=i*GX+GX*.5,bodies=[];for(let k=0;k<=12;k++)bodies.push(diveAt(x0,LEAP_T*k/12,1));const all=bodyBox(bodies.flat());
  const near=room._mv.filter(({sp})=>!(sp[1]<all.x0-.2||sp[0]>all.x1+.2));if(!near.length)return dfm[i]=1;let ok=0;
  for(const t0 of TS){let good=true;for(let k=0;k<=12&&good;k++){const tt=t0+LEAP_T*k/12;for(const {b} of near){const L=beamAt(b,tt);if(!L.on&&!L.warn)continue;if(clearance(bodies[k],L)<margin*.6){good=false;break;}}}if(good)ok++;}return dfm[i]=ok/TS.length;};
 const calm=[],frac=[];const fr=(i,j)=>{const x=i*GX+GX*.5;return movingFrac(room,[bodyAt(x,POSES[j],0,1,1),bodyAt(x,POSES[j],3.1,1,1),bodyAt(x-GX*.6,POSES[j],1.6,1,1),bodyAt(x+GX*.6,POSES[j],4.7,1,1)],margin);};
 for(let i=0;i<N;i++){const F=POSES.map((_,j)=>fr(i,j));frac.push(F);safe.push(POSES.map((_,j)=>F[j]>=.3&&ok(i,j)));calm.push(POSES.map((_,j)=>safe[i][j]&&F[j]===1));cost.push(Array(P).fill(INF));nxt.push(Array(P).fill(null));if(i%4===3)yield;}
 const goal=Math.floor((room.prize.x-.3)/GX),land=Math.round(LEAP_D/GX);
 for(let i=N-1;i>=0;i--){
  for(let j=0;j<P;j++){if(!safe[i][j])continue;if(i>=goal){cost[i][j]=0;continue;}
   if(i+1<N&&safe[i+1][j]&&cost[i+1][j]<INF){const c=GX/SPD(POSES[j])+(1-frac[i+1][j])*2.5+cost[i+1][j];if(c<cost[i][j]){cost[i][j]=c;nxt[i][j]={m:1,j};}}
   if(POSES[j]<1.4&&i+land<N&&diveOK(i)){const jl=1,il=i+land;if(calm[il]&&calm[il][jl]&&calm[il+1]&&calm[il+1][jl]&&cost[il][jl]<INF){const f=diveFrac(i);const c=LEAP_T+.15+(1-f)*3+cost[il][jl];if(f>=.2&&c<cost[i][j]){cost[i][j]=c;nxt[i][j]={leap:1,j:jl,il};}}}}
  // changing pose where you stand (a few passes so chains of changes settle)
  const memo={};
  for(let pass=0;pass<P;pass++)for(let j=0;j<P;j++){if(!safe[i][j])continue;for(let k=0;k<P;k++){if(k===j||!safe[i][k]||cost[i][k]>=INF)continue;
   let c=Math.abs(POSES[j]-POSES[k])/POSE_RATE+.04+cost[i][k];if(c>=cost[i][j])continue;
   const key=j<k?j*8+k:k*8+j;let f=memo[key];if(f===undefined){f=memo[key]=-1;if(between(i,j,k)){const lo=Math.min(POSES[j],POSES[k]),hi=Math.max(POSES[j],POSES[k]),mid=[];for(let q=lo;q<=hi+1e-9;q+=.25)mid.push(bodyAt(i*GX+GX*.5,q,0,0,1));f=memo[key]=movingFrac(room,mid,margin);}}
   if(f<.3)continue;c+=(1-f)*3;if(c<cost[i][j]){cost[i][j]=c;nxt[i][j]={m:0,j:k};}}}
  if(i%4===0)yield;}
 return {N,cost,nxt,safe};
}
function plan(room,margin){const g=planGen(room,margin);let r;do r=g.next();while(!r.done);return r.value;}
function makeBot(skill=1){return {skill,next:0,act:{move:0,pose:0,leap:false},plan:null,room:-1,wait:0};}
// what the plan says to do from a (continuous) state
function planAct(B,S){const pl=B.plan,i=Math.max(0,Math.min(pl.N-1,Math.floor(S.x/GX)));
 let j=0,bd=9;for(let k=0;k<POSES.length;k++){const d=Math.abs(POSES[k]-S.pt);if(d<bd){bd=d;j=k;}}
 if(Math.abs(S.p-S.pt)>.04)return {move:0,pose:S.pt,leap:false};
 let n=pl.nxt[i][j];
 if(!n&&pl.cost[i][j]===0)return {move:1,pose:S.pt,leap:false};
 if(!n){let bc=1e9;for(let k=0;k<POSES.length;k++){if(pl.cost[i][k]<bc){bc=pl.cost[i][k];n={m:0,j:k};}}if(!n)return {move:1,pose:S.pt,leap:false};}
 if(n.leap)return {move:1,pose:POSES[n.j],leap:true};
 return {move:n.m,pose:POSES[n.j],leap:false};}
function botInput(B,R,room,t){
 if(R.caught>0||R.leap)return {move:0,pose:null,leap:false};
 if(B.room!==room){B.room=room;B.plan=room._plan||plan(room,PLAN_M);}
 const sk=B.skill,slow=sk>=1?1:.72+.28*sk;
 if(t<B.next){if(B.wait)return {...B.act,leap:false};const a=planAct(B,R);return {...a,move:a.move*slow};}
 const dt=1/30,copy=S=>({...S,got:{...S.got},close:{...S.close},leap:S.leap&&{...S.leap}});
 // is it safe to take this step and then stop where you are? (a dive is a commitment: check the whole flight)
 // ... or, to cross a timed beam, is it safe to keep following the plan for the next 1.6 s?
 const safeStep=(first,follow,commit)=>{const S=copy(R);let tt=t,a=first,stop=null;
   for(let k=0;k*dt<(commit?1.6:1.2);k++){if(!commit&&!stop&&!S.leap&&k*dt>=.16)stop={move:0,pose:S.p,leap:false};
    const ev=step(S,room,stop||a,tt,dt);tt+=dt;a=follow&&!S.leap?planAct(B,S):{...a,leap:false};if(ev.some(e=>e.k==='alarm'))return false;if(ev.some(e=>e.k==='clear'))return true;
    if(!S.leap&&hitsAt(S,room,tt)<.008)return false;}
   return true;};
 const go=planAct(B,R);let act=go;
 if(!safeStep(go,true)&&!safeStep(go,true,true)){
  const opts=[{move:0,pose:R.p,leap:false},{move:0,pose:R.pt,leap:false},{move:-1,pose:R.p,leap:false},{move:-1,pose:0,leap:false},{move:0,pose:3,leap:false}];
  act=opts.find(o=>safeStep(o))||opts[0];B.wait+=1;}else B.wait=0;
 // a nervous robber moves a little slower and thinks a little longer
 act={...act,move:act.move*slow};
 B.act=act;B.next=t+(.07+(1-sk)*.22);
 return act;
}
// run the bot through rooms (tests): returns {cleared, alarms, t}
function simulate(seed,{rooms=4,skill=1,limit=240,dt=1/30,timed=false}={}){const R=makeRunner({timed}),B=makeBot(skill);let t=0,room=buildRoom(seed,0);
 while(t<limit&&R.room<rooms){const inp=botInput(B,R,room,t);const ev=step(R,room,inp,t,dt);t+=dt;if(ev.some(e=>e.k==='clear'))room=buildRoom(seed,R.room);}
 return {cleared:R.room,alarms:R.alarms,t,score:R.score,left:R.left};}

Object.assign(exports,{CEIL,J,IDX,KEY,BONES,THEMES,LEAP_T,LEAP_D,FLIGHT_T,FLIGHT_D,ROLL_T,ROLL_D,TUCK,leapHip,leapPhase,bodyAt,diveAt,jointsOf,clearance,segDist,beamAt,beamSpan,buildRoom,roomTime,makeRunner,step,hitsAt,makeBot,botInput,plan,planGen,planAct,PLAN_M,simulate,hashStr,mulberry});
