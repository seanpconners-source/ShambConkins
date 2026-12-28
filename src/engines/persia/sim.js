// The Fresh Prince of Persia: the rules, no drawing (runs in Node too). Metres; a tile is TW wide and a storey TH high, x to the right, y up.
//   const w=make(LEVEL,{hp}); step(w,{x,y,jump,act},dt) with jump/act = pressed this step; w.ev = what happened ([name,x,y,...])
// Tiles (one letter each): space nothing · _ floor · # wall · ~ loose floor · ^ spikes · g gate · o plate (opens) · c plate (shuts) · X blade ·
//   d exit door · e plate (exit door) · t torch · p pillar · w window · s statue · k carpet · h heal · H life · b poison · f feather · S sword · G guard · B captain · K skeleton
//   M mirror self · @ start · * chest (coins). links: gates belong to the plates listed in LEVEL.link {'o1':['g1']} in reading order.
const TW=1.4,TH=2.8,HAND=2.05,HALF=.26,RUN=4.35,WALK=1.25,clamp=(v,a,b)=>v<a?a:v>b?b:v;
const FLOOR='_~^gocXdetpwskhHbfSGBKM@*';
const rng=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
function make(L,{hp=3,sword=false,seed=1}={}){const rows=L.map,H=rows.length,W=Math.max(...rows.map(r=>r.length)),w={L,W,H,t:0,T:[],guards:[],ev:[],rand:rng(seed),coins:0,over:null,msg:null,plates:[],gates:[],doors:[]};
 const count={};for(let r=0;r<H;r++){w.T[r]=[];for(let c=0;c<W;c++){let k=rows[r][c]||' ';if(k===' '&&(rows[r+1]||'')[c]==='#')k='_';/* the top of a wall is a floor */const q={k,c,r,f:FLOOR.includes(k),s:k==='#'};w.T[r][c]=q;if('gocedX'.includes(k)){count[k]=(count[k]||0)+1;q.id=k+count[k];}
  if(k==='g'){q.open=0;q.want=0;w.gates.push(q);}if(k==='d'){q.open=0;w.doors.push(q);}if('oce'.includes(k)){q.down=0;w.plates.push(q);}if(k==='~'){q.shake=0;}if(k==='^')q.out=0;if(k==='X'){q.ph=((c*7+r*3)%10)/10;}if('hHbfS*'.includes(k))q.item=k;
  if('GBKM'.includes(k))w.guards.push(mkGuard(w,k,c,r,L));if(k==='@')w.start=[c,r];}}
 w.edgeTops=null;const [sc,sr]=w.start;w.p={x:(sc+.5)*TW,y:fy(w,sr),dir:L.dir||1,st:'stand',t:0,vx:0,vy:0,hp,max:hp,sword:sword||!!L.sword,peak:0,inv:0,float:0,buf:0,coy:0,fight:null,busy:0};w.need=L.coins||0;return w;}
const fy=(w,r)=>(w.H-1-r)*TH;
function mkGuard(w,k,c,r,L){const n=w.guards.length,G=(L.guards||[])[n]||{},boss=k==='B',sk=G.sk??(boss?.62:k==='K'?.45:k==='M'?.7:.3);return {k,x:(c+.5)*TW,y:fy(w,r),c,r,dir:G.dir??-1,st:k==='K'?'bones':'watch',t:0,hp:G.hp??(boss?5:k==='M'?4:3),max:G.hp??(boss?5:k==='M'?4:3),sk,look:G.look??(boss?4:1),char:null,cd:1,stun:0,vy:0,boss,alert:0};}
const tile=(w,c,r)=>r<0||r>=w.H?null:c<0||c>=w.W?{k:'#',s:true,c,r,f:false}:w.T[r][c];
const solid=(w,c,r)=>{const q=tile(w,c,r);return !!q&&(q.s);},floor=(w,c,r)=>{const q=tile(w,c,r);return !!q&&(q.f||q.s&&false);};
const cOf=x=>Math.floor(x/TW),rOf=(w,y)=>w.H-1-Math.floor(y/TH+.0001);
// a gate you can't get under, or a wall, between x0 and x1 in row r?
function blocked(w,x,r,dir){const c=cOf(x+dir*HALF),q=tile(w,c,r);if(!q)return false;if(q.s)return (dir>0?c*TW:(c+1)*TW);return null;}
function gateStop(w,x0,x1,r){for(const g of w.gates)if(g.r===r&&g.open<.62){const X=(g.c+.5)*TW,a=Math.min(x0,x1)-HALF,b=Math.max(x0,x1)+HALF;if(X>a&&X<b&&Math.abs(x0-X)>=HALF*.98)return X;}return null;}
function ledges(w){// every floor edge you can hang from: {x, r, dir} dir = the way you face while hanging (into the ledge)
 if(w._l)return w._l;const out=w._l=[];for(let r=0;r<w.H;r++)for(let c=0;c<w.W;c++)if(floor(w,c,r)){for(const d of [1,-1]){const n=tile(w,c-d,r);if(n&&!n.s&&!n.f)out.push({x:d>0?c*TW:(c+1)*TW,r,dir:d,c});}}return out;}
const ev=(w,...a)=>w.ev.push(a);
function hurt(w,n,why,push=0){const p=w.p;if(p.st==='dead'||p.inv>0&&n<9)return;p.hp-=n;p.inv=.9;ev(w,'hurt',p.x,p.y,why);if(p.hp<=0){p.hp=0;set(p,'dead');p.why=why;p.vx=push*2;ev(w,'dead',p.x,p.y,why);w.over={won:false,why,t:w.t};}else if(p.fight||push){set(p,'hit');p.vx=push*2.6;}}
const set=(p,st)=>{p.st=st;p.t=0;};
function land(w,yT,q){const p=w.p,st=(p.peak-yT)/TH;p.y=yT;p.vy=0;const fl=p.float>0;if(q.k==='^'){q.out=1;return hurt(w,99,'spikes');}
 if(!fl&&st>2.55){set(p,'land');return hurt(w,99,'fall');}if(!fl&&st>1.55){hurt(w,1,'fall');if(p.st!=='dead'){set(p,'landHard');p.vx=0;}ev(w,'thud',p.x,p.y);}
 else{const run=Math.abs(p.vx)>3;set(p,run?'ground':'land');if(!run)p.vx*=.3;ev(w,'land',p.x,p.y,st);}}
function step(w,inp,dt){const p=w.p;w.ev.length=0;w.t+=dt;p.t+=dt;if(p.inv>0)p.inv-=dt;if(p.float>0){p.float-=dt;}p.buf=inp.jump?.16:Math.max(0,p.buf-dt);
 world(w,dt);if(w.over&&p.st!=='dead'&&p.st!=='exit')return;for(const g of w.guards)guard(w,g,dt);
 const x0=p.x,r=rOf(w,p.y+.1),here=tile(w,cOf(p.x),r);const st=p.st;
 if(st==='dead'){fallBody(w,p,dt);return;}
 if(st==='exit'){if(p.t>1.3&&!w.over)w.over={won:true,t:w.t};return;}
 // ---- a duel: the nearest foe who is up, in front, on this floor
 const foe=nearFoe(w,p);if(p.fight&&(!foe||Math.abs(foe.x-p.x)>4.2||!onFloor(w,p)))p.fight=null;if(!p.fight&&foe&&p.sword&&onGround(st)&&Math.abs(foe.x-p.x)<3.1&&foe.st!=='bones'&&!p.flee){p.fight=foe;p.vx=0;set(p,'draw');p.dir=foe.x>p.x?1:-1;ev(w,'draw',p.x,p.y);}if(p.flee>0)p.flee-=dt;
 if(p.fight&&['draw','guard','adv','ret','strike','block','hit','clash'].includes(p.st))return duel(w,p,inp,dt);
 switch(st){
  case 'stand':case 'ground':case 'land':case 'crouch':case 'turn':{if(st==='land'&&p.t<.16&&Math.abs(inp.x)<.5){p.vx=0;break;}
   if(!here||!here.f){// walked off
    p.peak=p.y;p.coy=.1;p.vy=0;set(p,'fall');break;}
   let want=Math.abs(inp.x)>.72?RUN*Math.sign(inp.x):Math.abs(inp.x)>.18?WALK*Math.sign(inp.x):0;const careful=Math.abs(want)<=WALK+.01;
   if(inp.y>.55&&!want||inp.y>.7){const e=edgeNear(w,p,r);if(e){p.dir=e.dir;p.x=e.x-e.dir*.05;p.ledge=e;p.vx=0;set(p,'climbDown');ev(w,'grab',p.x,p.y);break;}want=0;if(st!=='crouch')set(p,'crouch');}else if(st==='crouch'&&p.t>.12)set(p,'stand');
   if(inp.y<-.6&&!p.upLock||p.buf>0){p.upLock=true;const dr=w.doors.find(d=>d.r===r&&d.open>=1&&Math.abs(p.x-(d.c+.5)*TW)<TW*.9);if(dr&&(inp.y<-.6||Math.abs(inp.x)<.3)){p.x=(dr.c+.5)*TW;p.vx=0;p.buf=0;set(p,'exit');ev(w,'exit',p.x,p.y);break;}
    if(p.buf>0&&Math.abs(inp.x)>.25){p.buf=0;p.dir=Math.sign(inp.x);const run=Math.abs(p.vx)>2.7&&Math.sign(p.vx)===p.dir;p.vx=p.dir*(run?5.75:3.95);p.vy=run?3.65:3.45;p.g=8.6;p.peak=p.y;p.y0=p.y;set(p,run?'runJump':'jump');ev(w,'jump',p.x,p.y,run);break;}
    p.buf=0;p.vx=0;const e=ledgeAbove(w,p,r);p.target=e;if(e){p.dir=e.dir;}set(p,'jumpUp');ev(w,'jump',p.x,p.y);break;}
   if(inp.y>-.3)p.upLock=false;
   if(inp.act&&here){if(take(w,p,here))break;}
   if(want&&Math.sign(want)!==p.dir){p.dir=Math.sign(want);if(Math.abs(p.vx)>2.5)ev(w,'skid',p.x,p.y);}
   const acc=want?16:20;p.vx+=clamp(want-p.vx,-acc*dt,acc*dt);let nx=p.x+p.vx*dt;const d=Math.sign(p.vx);
   if(d){const b=blocked(w,nx,r,d);if(b!=null&&b!==false){nx=b-d*HALF*1.001;if(Math.abs(p.vx)>3)ev(w,'bump',nx,p.y);p.vx=0;}const gs=gateStop(w,p.x,nx,r);if(gs!=null){nx=gs-d*HALF*1.001;p.vx=0;}
    // careful steps never leave the floor
    if(careful||!want){const c=cOf(nx),n=tile(w,c,r);if(n&&!n.f&&!n.s){nx=d>0?c*TW-.03:(c+1)*TW+.03;p.vx=0;p.edge=.3;}}}
   p.x=nx;const mv=Math.abs(p.vx);if(p.st!=='crouch'&&p.st!=='land'||mv>.4)if(p.st!=='crouch')p.st=mv>.1?'ground':'stand';p.careful=mv<WALK+.3;
   // what is underfoot
   const q=tile(w,cOf(p.x),r);if(q){if(q.k==='^'){if(mv>WALK+.4){q.out=1;hurt(w,99,'spikes');}}press(w,q);if(q.item&&'*'.includes(q.item)){q.item=null;w.coins++;ev(w,'coin',p.x,p.y);}if(q.item&&q.item!=='*')p.near=q;else p.near=null;}
   break;}
  case 'jump':case 'runJump':case 'fall':{const g=(p.float>0?2.4:p.vy<0&&p.y<(p.y0??p.y)?17:p.g||8.6);if(st==='fall'){if(p.coy>0){p.coy-=dt;if(p.buf>0&&Math.abs(inp.x)>.25){p.buf=0;p.vx=Math.sign(inp.x)*(Math.abs(p.vx)>2.7?5.75:3.95);p.vy=3.6;p.g=8.6;p.y0=p.y;set(p,'runJump');ev(w,'jump',p.x,p.y,true);break;}}p.vx+=clamp((inp.x*1.6)-p.vx,-3*dt,3*dt);}if(p.float>0&&Math.abs(p.vx)>3.4)p.vx-=Math.sign(p.vx)*2.4*dt;
   p.vy=Math.max(p.float>0?-1.3:-13,p.vy-(st==='fall'&&!(p.float>0)?16:g)*dt);let ny=p.y+p.vy*dt,nx=p.x+p.vx*dt;const d=Math.sign(p.vx)||p.dir;p.peak=Math.max(p.peak,ny);if(p.float>0)p.peak=ny;
   const rr=rOf(w,ny+.35),b=blocked(w,nx,rr,d);if(b!=null&&b!==false){nx=b-d*HALF*1.001;if(Math.abs(p.vx)>2)ev(w,'bump',nx,ny);p.vx=0;if(st!=='fall'){p.y0=ny;}}const gs=gateStop(w,p.x,nx,rr);if(gs!=null&&Math.abs(p.x-gs)>=HALF*.98){nx=gs-d*HALF*1.001;p.vx=0;}
   // head on the ceiling
   if(p.vy>0){const hr=rOf(w,ny+1.72),cr=rOf(w,p.y+.1);if(hr<cr){const up=tile(w,cOf(nx),hr);if(up&&(up.f||up.s)&&fy(w,hr)-.34<ny+1.72){p.vy=Math.min(p.vy,0);ny=Math.min(ny,fy(w,hr)-.34-1.72);if(up.k==='~'&&up.f&&!up.shake)up.shake=.001;}}}
   // hands on an edge
   if(p.vy<1.6&&inp.y<.6&&p.t>.12){const hand=ny+HAND;for(const e of ledges(w)){const yT=fy(w,e.r);if(hand<yT-.22||hand>yT+.5)continue;if(p.lastLedge===e.x+e.r*1000&&p.noGrab>0)continue;const face=Math.abs(p.vx)>.4?Math.sign(p.vx):Math.abs(inp.x)>.3?Math.sign(inp.x):e.dir;if(face!==e.dir)continue;const gap=(e.x-nx)*e.dir;if(gap<-.12||gap>.5)continue;if(tile(w,e.c,e.r).k==='^'&&false)continue;p.dir=e.dir;p.ledge=e;p.x=e.x-e.dir*.2;p.y=yT-HAND;p.vx=p.vy=0;set(p,'hang');ev(w,'grab',p.x,p.y);return;}}
   // just short with the feet: a scramble instead of a face full of stone
   if(p.vy<0)for(const e of ledges(w)){const yT=fy(w,e.r);if(ny<yT&&ny>yT-.5&&p.y>yT-.55&&(e.x-nx)*e.dir>-.05&&(e.x-nx)*e.dir<.36&&Math.sign(p.vx||p.dir)===e.dir&&Math.abs(p.vx)>1.5){nx=e.x+e.dir*.12;ny=yT;p.x=nx;land(w,yT,tile(w,e.c,e.r));ev(w,'scramble',nx,ny);return;}}
   if(p.vy<=0){const c=cOf(nx),r1=rOf(w,p.y+.02),yT=fy(w,r1);const q=tile(w,c,r1);if(q&&q.f&&p.y>=yT-.02&&ny<=yT){p.x=nx;land(w,yT,q);if(p.st!=='dead')press(w,q,true);return;}}
   p.x=nx;p.y=ny;if(p.noGrab>0)p.noGrab-=dt;if(p.y<-3.2)hurt(w,99,'pit');if(st!=='fall'&&p.vy<-4.5&&p.y<(p.y0||0)-.6){p.st='fall';}break;}
  case 'jumpUp':{if(p.t<.2)break;const e=p.target,up=tile(w,cOf(p.x),r-1);if(e){const k=clamp((p.t-.2)/.28,0,1);p.x+=(e.x-e.dir*.2-p.x)*Math.min(1,dt*14);p.y=fy(w,r)+(TH-HAND)*k;if(k>=1){p.ledge=e;p.x=e.x-e.dir*.2;p.y=fy(w,e.r)-HAND;set(p,'hang');ev(w,'grab',p.x,p.y);}}
   else{const k=(p.t-.2)/.5;p.y=fy(w,r0(w,p))+Math.sin(clamp(k,0,1)*Math.PI)*.62;if(k>.4&&up&&up.k==='~'&&up.f&&!up.shake){up.shake=.2;ev(w,'knock',p.x,p.y);}if(k>=1){p.y=fy(w,r0(w,p));set(p,'stand');}}break;}
  case 'hang':{const e=p.ledge;if(!floor(w,e.c,e.r)){drop(p,w);break;}if(p.t>.18&&(inp.y<-.55&&!p.upLock||p.buf>0||Math.abs(inp.x)>.6&&Math.sign(inp.x)===e.dir&&p.t>.42)){p.buf=0;p.upLock=true;if(gateAt(w,e)){ev(w,'bump',p.x,p.y);break;}set(p,'climb');ev(w,'climb',p.x,p.y);}else if(inp.y>.55&&p.t>.2){drop(p,w);}if(inp.y>-.3)p.upLock=false;break;}
  case 'climb':{const e=p.ledge,k=clamp(p.t/.8,0,1),yT=fy(w,e.r);if(!floor(w,e.c,e.r)){drop(p,w);break;}p.y=yT-HAND+HAND*Math.min(1,k*1.25);p.x=e.x-e.dir*.2+e.dir*.52*clamp((k-.5)*2,0,1);if(k>=1){p.y=yT;p.vx=0;p.peak=yT;set(p,'stand');const q=tile(w,e.c,e.r);press(w,q);}break;}
  case 'climbDown':{const e=p.ledge,k=clamp(p.t/.62,0,1),yT=fy(w,e.r);p.y=yT-HAND*Math.max(0,(k-.25)/.75);p.x=e.x+e.dir*.05-e.dir*.25*k;if(k>=1){p.x=e.x-e.dir*.2;p.y=yT-HAND;set(p,'hang');}break;}
  case 'landHard':if(p.t>.75)set(p,'stand');break;
  case 'hit':if(p.t>.35)set(p,p.fight?'guard':'stand');p.vx*=.9;shove(w,p,p.vx*dt);break;
  case 'drink':if(p.t>1.05){const k=p.what;if(k==='h')p.hp=Math.min(p.max,p.hp+1);if(k==='H'){p.max=Math.min(9,p.max+1);p.hp=p.max;}if(k==='f')p.float=9;if(k==='b')hurt(w,1,'poison');ev(w,'drank',p.x,p.y,k);if(p.st!=='dead')set(p,'stand');}break;
  case 'pick':if(p.t>.7){p.sword=true;ev(w,'sword',p.x,p.y);set(p,'stand');}break;
  case 'draw':case 'guard':case 'adv':case 'ret':case 'strike':case 'block':case 'clash':if(!p.fight){set(p,'stand');}break;}
 blades(w,p,x0);}
const r0=(w,p)=>rOf(w,p.y+.05>fy(w,rOf(w,p.y))+.62?p.y-.62:p.y+.001);
const onGround=st=>st==='stand'||st==='ground'||st==='land'||st==='crouch';
const onFloor=(w,p)=>{const q=tile(w,cOf(p.x),rOf(w,p.y+.1));return !!q&&q.f;};
const gateAt=(w,e)=>{const q=tile(w,e.c,e.r);return q&&(q.s||solid(w,e.c,e.r));};
function drop(p,w){const e=p.ledge;p.lastLedge=e.x+e.r*1000;p.noGrab=.5;p.peak=p.y+.2;p.vx=0;p.vy=-.5;p.y0=p.y;p.x=e.x-e.dir*.3;set(p,'fall');p.coy=0;}
// the floor edge within a step of the feet, open on the far side; dir = facing back into the ledge once you hang
function edgeNear(w,p,r){let best=null,bd=.62;for(const e of ledges(w))if(e.r===r){const d=Math.abs(e.x-p.x);if(d<bd){const b=tile(w,e.c-e.dir,r+1);if(b&&b.s)continue;bd=d;best=e;}}return best;}
// a ledge one storey up whose open side is over this spot
function ledgeAbove(w,p,r){let best=null,bd=1.02;for(const e of ledges(w))if(e.r===r-1){const d=(e.x-p.x)*e.dir;if(d<-.55||d>bd)continue;if(solid(w,cOf(e.x-e.dir*.3),r))continue;const s=Math.abs(d)+(e.dir===p.dir?0:.35);if(!best||s<best.s)best={...e,s};}return best;}
function take(w,p,q){if(!q.item||q.item==='*')return false;const k=q.item;q.item=null;p.vx=0;p.near=null;if(k==='S'){set(p,'pick');ev(w,'pick',p.x,p.y,k);}else{p.what=k;set(p,'drink');ev(w,'pick',p.x,p.y,k);}return true;}
function press(w,q){if('oce'.includes(q.k)){if(q.down<=0){ev(w,'plate',(q.c+.5)*TW,fy(w,q.r),q.k);}q.down=.25;const L=w.L.link||{};for(const id of L[q.id]||[]){const g=[...w.gates,...w.doors].find(g=>g.id===id);if(!g)continue;if(q.k==='c'){if(g.open>0&&g.want!==-1){g.want=-1;ev(w,'slam',(g.c+.5)*TW,fy(w,g.r));}}else if(g.k==='d'){if(!g.want){g.want=1;ev(w,'doorOpen',(g.c+.5)*TW,fy(w,g.r));}}else{if(g.want<=0&&g.open<1)ev(w,'gateUp',(g.c+.5)*TW,fy(w,g.r));g.want=1;g.hold=w.L.hold||5;}}}
 if(q.k==='~'&&q.f&&!q.shake){q.shake=.001;ev(w,'loose',(q.c+.5)*TW,fy(w,q.r));}}
function world(w,dt){for(const g of w.gates){if(g.want===1){g.open=Math.min(1,g.open+dt*1.7);if(g.open>=1){g.hold-=dt;if(g.hold<=0)g.want=0;}}else if(g.want===-1)g.open=Math.max(0,g.open-dt*7);else if(g.open>0){g.open=Math.max(0,g.open-dt*.24);if(Math.floor(g.open*9)!==Math.floor((g.open+dt*.24)*9))ev(w,'ratchet',(g.c+.5)*TW,fy(w,g.r));}}
 for(const d of w.doors)if(d.want)d.open=Math.min(1,d.open+dt*.8);for(const q of w.plates)if(q.down>0)q.down-=dt;
 const p=w.p,pc=cOf(p.x),pr=rOf(w,p.y+.1);for(const row of w.T)for(const q of row){if(q.k==='^'){const near=Math.abs(q.c+.5-p.x/TW)<1.5&&q.r===pr;q.out=clamp(q.out+(near?5:-3)*dt,0,1);}
  if(q.k==='~'&&q.shake){q.shake+=dt;if(!q.f&&q.shake>12&&Math.abs(p.x-(q.c+.5)*TW)>TW*1.2){q.f=true;q.shake=0;q.fall=null;w._l=null;ev(w,'regrow',(q.c+.5)*TW,fy(w,q.r));continue;}/* a palace that repairs itself: nobody gets stuck */if(q.f&&q.shake>.55){q.f=false;w._l=null;q.fall={y:fy(w,q.r),v:0};ev(w,'crack',(q.c+.5)*TW,fy(w,q.r));}if(q.fall){const o=q.fall.y;q.fall.v+=17*dt;q.fall.y-=q.fall.v*dt;const X=(q.c+.5)*TW;if(Math.abs(p.x-X)<TW*.55&&q.fall.y<p.y+1.7&&o>=p.y+1.6&&p.st!=='dead'){hurt(w,1,'rubble');}for(const g of w.guards)if(g.st!=='dead'&&Math.abs(g.x-X)<TW*.55&&q.fall.y<g.y+1.7&&o>=g.y+1.6){g.hp-=2;if(g.hp<=0)die(w,g);}
    for(let r=q.r+1;r<w.H;r++){const u=tile(w,q.c,r),yT=fy(w,r);if(u&&(u.f||u.s)&&o>=yT&&q.fall.y<=yT){q.fall=null;u.rubble=1;ev(w,'smash',X,yT);if(u.k==='~'&&u.f)u.shake=u.shake||.3;if('oe'.includes(u.k))press(w,{...u,down:0,k:u.k,id:u.id,c:u.c,r:u.r});break;}}if(q.fall&&q.fall.y<-6)q.fall=null;}}
  if(q.k==='X'){const o=q.ph;q.ph=(q.ph+dt/1.7)%1;if(o<.86&&q.ph>=.86)ev(w,'blade',(q.c+.5)*TW,fy(w,q.r));}}}
const bladeShut=q=>q.ph>.86&&q.ph<.97;
function blades(w,p,x0){const r=rOf(w,p.y+.1);for(const c of [cOf(p.x),cOf(x0)]){const q=tile(w,c,r);if(q&&q.k==='X'&&bladeShut(q)&&Math.abs(p.x-(q.c+.5)*TW)<.3&&p.y-fy(w,r)<2){q.blood=1;hurt(w,99,'blade');}}}
function fallBody(w,p,dt){const r=rOf(w,p.y+.02),q=tile(w,cOf(p.x),r);if(q&&q.f&&p.y<=fy(w,r)+.02){p.vx=0;return;}p.vy-=16*dt;const ny=p.y+p.vy*dt;if(q&&q.f&&ny<=fy(w,r)){p.y=fy(w,r);p.vy=0;}else p.y=ny;}
// ---------------------------------------------------------------- sword fighting: one line, your distance and your timing
function nearFoe(w,p){let b=null,bd=9;for(const g of w.guards){if(g.st==='dead'||g.st==='gone'||g.st==='bones')continue;if(Math.abs(g.y-p.y)>.6)continue;const d=Math.abs(g.x-p.x);if(d<bd&&!wallBetween(w,g.x,p.x,rOf(w,p.y+.1))){bd=d;b=g;}}return b;}
function wallBetween(w,a,b,r){const c0=cOf(Math.min(a,b)),c1=cOf(Math.max(a,b));for(let c=c0;c<=c1;c++)if(solid(w,c,r))return true;for(const g of w.gates)if(g.r===r&&g.open<.4){const X=(g.c+.5)*TW;if(X>Math.min(a,b)&&X<Math.max(a,b))return true;}return false;}
function shove(w,p,dx){if(!dx)return;const r=rOf(w,p.y+.1),d=Math.sign(dx);let nx=p.x+dx;const b=blocked(w,nx,r,d);if(b!=null&&b!==false)nx=b-d*HALF*1.001;const gs=gateStop(w,p.x,nx,r);if(gs!=null)nx=gs-d*HALF*1.001;p.x=nx;}
const REACH=1.62;
function duel(w,p,inp,dt){const g=p.fight,d=Math.abs(g.x-p.x);p.dir=g.x>p.x?1:-1;const f=inp.x*p.dir;if(!onFloor(w,p)){p.fight=null;p.peak=p.y;p.vy=0;set(p,'fall');return;}
 const free=p.st==='guard'||p.st==='adv'||p.st==='ret'||p.st==='draw'&&p.t>.3;
 if(p.st==='strike'){if(p.t>.17&&!p.done){p.done=true;if(d<REACH&&g.st!=='dead'){if(g.st==='block'&&g.t<.45){set(p,'clash');g.rip=.5;ev(w,'clang',(p.x+g.x)/2,p.y);}else hitGuard(w,g,p.rip>0?2:1,p.dir);}}if(p.t>.46)set(p,'guard');shove(w,p,p.dir*(p.t<.2&&d>1.1?2.4:0)*dt);}
 else if(p.st==='block'){if(p.t>.42)set(p,'guard');}else if(p.st==='clash'){shove(w,p,-p.dir*1.4*dt);if(p.t>.34)set(p,'guard');}else if(p.st==='hit'){shove(w,p,-p.dir*2.4*(1-p.t/.35)*dt);if(p.t>.35)set(p,'guard');}
 if(p.rip>0)p.rip-=dt;
 if(free||p.st==='strike'&&p.t>.3&&inp.act){if(inp.act){set(p,'strike');p.done=false;ev(w,'swing',p.x,p.y);return;}if(inp.jump||inp.y<-.6&&!p.upLock){p.upLock=true;p.buf=0;set(p,'block');return;}if(inp.y>-.3)p.upLock=false;if(inp.y>.75){p.fight=null;p.flee=1.4;set(p,'stand');ev(w,'sheathe',p.x,p.y);return;}
  if(f>.3&&d>1.02){shove(w,p,p.dir*1.75*dt);p.st='adv';}else if(f<-.85&&d>2.6){p.fight=null;p.flee=1.2;set(p,'stand');}else if(f<-.3){const c=tile(w,cOf(p.x-p.dir*.4),rOf(w,p.y+.1));if(c&&(c.f||c.s))shove(w,p,-p.dir*1.6*dt);else shove(w,p,-p.dir*1.2*dt);p.st='ret';}else p.st='guard';}}
function hitGuard(w,g,n,dir){if(g.k==='K'&&(g.hits=(g.hits||0)+n)>=3){// it falls to pieces, and puts itself together again a few seconds later
  g.hits=0;g.st='bones';g.t=0;g.nap=6.5;if(w.p.fight===g){w.p.fight=null;set(w.p,'stand');}ev(w,'collapse',g.x,g.y);return;}if(g.k==='K'){g.stun=.5;g.push=dir*3.2;g.st='hit';g.t=0;ev(w,'bones',g.x,g.y);return;}g.hp-=n;g.stun=.42;g.st='hit';g.t=0;g.push=dir*2.2;ev(w,'cut',g.x,g.y,n);if(g.hp<=0)die(w,g);}
function die(w,g){g.st='dead';g.t=0;if(w.p.fight===g){w.p.fight=null;set(w.p,'stand');}ev(w,'slain',g.x,g.y,g.k);}
function guard(w,g,dt){const p=w.p;g.t+=dt;if(g.st==='dead'||g.st==='gone')return;const r=rOf(w,g.y+.1),q=tile(w,cOf(g.x),r);
 if(!q||!q.f||g.fallen){g.fallen=true;g.vy=(g.vy||0)-16*dt;g.y+=g.vy*dt;const r1=rOf(w,g.y),u=tile(w,cOf(g.x),r1);if(u&&u.f&&g.y<=fy(w,r1)+.12&&g.vy<0){g.y=fy(w,r1);const v=-g.vy;g.vy=0;g.fallen=false;if(u.k==='^'||v>8.6){g.hp=0;die(w,g);}else if(g.k!=='K')g.hp-=v>6?1:0;if(g.hp<=0&&g.k!=='K')die(w,g);}if(g.y<-5){g.st='gone';if(p.fight===g){p.fight=null;set(p,'stand');}ev(w,'slain',g.x,0,g.k);}return;}
 if(q.k==='X'&&bladeShut(q)&&Math.abs(g.x-(q.c+.5)*TW)<.3){g.hp=0;q.blood=1;die(w,g);return;}
 const dx=p.x-g.x,d=Math.abs(dx),same=Math.abs(p.y-g.y)<.6&&p.st!=='dead'&&!wallBetween(w,g.x,p.x,r);const mv=v=>{const o=g.x,nd=Math.sign(v),c=tile(w,cOf(g.x+nd*.45),r);if(!c||(!c.f&&!c.s)&&g.k!=='K'||c.k==='^'&&g.k!=='K')return;shove(w,g,v*dt);if(Math.abs(g.x-p.x)<.75&&same)g.x=o;};
 if(g.st==='hit'){if(g.push){shove(w,g,g.push*(1-g.t/.45)*dt);}if(g.t>.42)g.st='guard';return;}
 if(g.st==='bones'){if(same&&d<3.4&&d>(g.nap?0:1.2)&&!(g.t<g.nap)){g.st='rise';g.t=0;ev(w,'rise',g.x,g.y);}return;}if(g.st==='rise'){if(g.t>1.1)g.st='guard';return;}
 if(g.st==='watch'){if(same&&d<6.5&&(Math.sign(dx)===g.dir||d<2)){g.st='guard';g.t=0;g.cd=.7;g.alert=1;ev(w,'alert',g.x,g.y);}return;}
 g.dir=dx>0?1:-1;if(!same||p.st==='exit'){g.st='guard';if(g.t>4&&!same){g.st='watch';}return;}g.cd-=dt;if(g.rip>0)g.rip-=dt;
 if(g.st==='wind'){if(g.t>(g.boss?.3:.38)-g.sk*.08){g.st='strike';g.t=0;g.done=false;ev(w,'swing',g.x,g.y);}return;}
 if(g.st==='strike'){if(g.t<.14)mv(g.dir*2.6);if(g.t>.12&&!g.done){g.done=true;if(d<REACH+.05){if(p.st==='block'&&p.fight){g.stun=.5;g.st='clash';g.t=0;p.rip=.62;ev(w,'clang',(p.x+g.x)/2,p.y);return;}if(['hang','climb','climbDown'].includes(p.st))return;hurt(w,p.sword&&p.fight?1:p.sword?1:99,'sword',g.dir);}}if(g.t>.42){g.st='guard';g.cd=.55+w.rand()*(1.5-g.sk);}return;}
 if(g.st==='clash'){if(g.t>.5){g.st='guard';g.cd=.35+w.rand()*.7;}return;}if(g.st==='block'){if(g.t>.42)g.st='guard';return;}
 // answers your swing if quick enough
 if(p.st==='strike'&&p.t<.06&&d<REACH+.3&&!g.asked){g.asked=true;if(w.rand()<g.sk*(p.rip>0?.25:.85)){g.st='block';g.t=0;return;}}if(p.st!=='strike')g.asked=false;
 if(g.rip>0&&d<REACH){g.rip=0;g.st='wind';g.t=.12;return;}
 if(d>1.45)mv(g.dir*(d>3?1.9:1.35));else if(d<1&&w.rand()<dt*3)mv(-g.dir*1.6);if(d<REACH-.02&&g.cd<=0){g.st='wind';g.t=0;ev(w,'wind',g.x,g.y);}}
Object.assign(exports,{make,step,TW,TH,HAND,FLOOR,fy,tile,solid,floor,ledges,cOf,rOf,bladeShut,set});
