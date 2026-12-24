// A board that fights back: the shared engine of Deadite Checkers and Kobayashi Maru Chess (ROADMAP R23/R24, "crazy animated moves
// like old animated PC chess"). A slanted board full of little people (engines/table/figures.js); tap or drag one, and when it
// takes a piece the camera pushes in and the two of them settle it. Rules stay in the game's adapter; this file does the board,
// the camera, the picking, turns (one phone, vs CPU, online), resigning/draws, promotion, and the choreography helpers.
// playBoard(s, conf, make): conf = createTable's options (theme, tune, lines, spec); make(G, B) returns the adapter:
//  {n, theme, moves() -> [{from,to,capture?,promotion?}], turn(), play(from,to,promo) -> {captured: index|null, crowned, extra,
//   castle:{from,to}|null, winner:-1|0|1|2, reason, key, check: king's index|null}, cpu() -> move, piece(i) -> {owner,...}|null,
//   actor(piece,i) -> look fields, base(piece) -> glyph, animate({a,v,from,to,res}) async, drawScene, drawSquares, end(winner) async}
const {createTable}=require("src/engines/table/tableGame.js");
const D=require("src/engines/table/dice3d.js");
const F=require("src/engines/table/figures.js");
const V=require("src/engines/vegasTable.js");
const {vibrate,audioContext}=require("src/audio.js");
const {store}=require("src/state.js");
const {P,blend}=F;

const KEY='sc-board-battles',MODES=['full','quick'];
const readMode=()=>{try{return MODES.includes(localStorage.getItem(KEY))?localStorage.getItem(KEY):'full';}catch{return 'full';}};
const lerp=(a,b,k)=>a+(b-a)*k,ez=k=>k<0?0:k>1?1:k*k*(3-2*k);

// little synth effects for the fights
function battleSounds(){const ok=()=>store.profile?.settings.sound?audioContext():null;let nb=null;
 const noise=a=>nb||=(()=>{const b=a.createBuffer(1,a.sampleRate,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b;})();
 const n=(f,d,v,{q=1,type='bandpass',to=0,at=0}={})=>{const a=ok();if(!a)return;const t=a.currentTime+at,s=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain();s.buffer=noise(a);fl.type=type;fl.Q.value=q;fl.frequency.setValueAtTime(f,t);if(to)fl.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(fl).connect(g).connect(a.destination);s.start(t,Math.random()*.4);s.stop(t+d+.03);};
 const o=(type,f,d,v,{to=0,at=0,vib=0}={})=>{const a=ok();if(!a)return;const t=a.currentTime+at,s=a.createOscillator(),g=a.createGain();s.type=type;s.frequency.setValueAtTime(f,t);if(to)s.frequency.exponentialRampToValueAtTime(to,t+d);if(vib){const l=a.createOscillator(),lg=a.createGain();l.frequency.value=vib;lg.gain.value=f*.06;l.connect(lg).connect(s.frequency);l.start(t);l.stop(t+d);}g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(g).connect(a.destination);s.start(t);s.stop(t+d+.03);};
 return {n,o,step(){n(260,.05,.12,{type:'lowpass'});},swish(){n(900,.16,.22,{to:3200});},hit(){n(320,.12,.6,{type:'lowpass',to:90});n(1800,.05,.25);vibrate(22);},clang(){o('square',1240,.3,.05);o('triangle',2310,.4,.07);n(4200,.08,.2,{q:4});},bones(){for(let i=0;i<9;i++)n(1500+Math.random()*1800,.035,.26,{q:7,at:i*.045+Math.random()*.03});},boom(){n(160,.6,1,{type:'lowpass',to:40});n(900,.25,.45,{to:200});vibrate([50,30,30]);},
  phaser(d=.55){o('sawtooth',1500,d,.05,{to:900,vib:38});o('sine',2100,d,.06,{to:1250,vib:44});},beam(d=1){for(let i=0;i<14;i++)o('sine',1400+Math.random()*2200,d*.5,.018,{at:i*d*.05});n(3000,d,.05,{q:3,to:6000});},saw(d=.8){for(let i=0;i<d*28;i++)n(420+(i%3)*90,.05,.24,{q:2,at:i/28});o('sawtooth',92,d,.12,{to:120,vib:26});},shriek(){o('sawtooth',900,.7,.05,{to:220,vib:17});o('square',1330,.6,.025,{to:300,vib:23});},poof(){n(1200,.3,.3,{to:300});o('sine',520,.18,.1,{to:1200});},alert(){for(const t of [0,.5])o('sawtooth',420,.42,.06,{to:640,at:t});},drop(){o('sine',620,.5,.12,{to:90});}};}

async function playBoard(s,conf,make){
 let A=null;const B={actors:[],mix:0,want:0,focus:{x:0,y:0,z:0},shake:0,mode:readMode(),dimOf:null};
 const G=createTable(s,conf),sfx=battleSounds(),flip=!!G.net&&G.net.me===1;B.sfx=sfx;B.flip=flip;A=make(G,B);const {x,st}=G,n=A.n;
 let L={},base=null,cam=null,sel=null,drag=null,confirm=null,promo=null,last=null,check=null,busy=false,note='';const lost=[[],[]],repeats=new Map();
 // ---- where things are: square i -> world (x right, z toward the player, y up)
 const rc=i=>{let r=Math.floor(i/n),c=i%n;if(flip){r=n-1-r;c=n-1-c;}return [r,c];};
 B.at=i=>{const [r,c]=rc(i);return {x:c-(n-1)/2,z:r-(n-1)/2,y:A.level?A.level(r):0};};
 // the biggest board that fits, seen from as steep as it takes to fill a tall screen
 const fitCam=R=>{const dist=n*2.6,top=A.level?A.level(0):0,H1=(A.height||1.02)*1.05;const test=(u,pitch)=>{const q=D.camera({cx:0,cy:0,unit:u,pitch,dist}),a=q.proj(-n/2-.3,-.35,n/2+.3),b=q.proj(0,top+H1,-n/2),lw=q.proj(-n/2-.3,top,-n/2);return [Math.max(-a[0],-lw[0])*2,a[1]-b[1],a[1]];};
  let best=null;for(let pitch=A.pitch||.92;pitch<=(A.pitchMax||1.32)+.001;pitch+=.05){let lo=6,hi=200;for(let i=0;i<20;i++){const u=(lo+hi)/2,[w,h]=test(u,pitch);if(w<=R.w&&h<=R.h)lo=u;else hi=u;}if(!best||lo>=best.u*.985)best={u:Math.max(lo,0),pitch};}
  const [,h,a]=test(best.u,best.pitch);return D.camera({cx:R.x+R.w/2,cy:R.y+(R.h+h)/2-a,unit:best.u,pitch:best.pitch,dist});};
 const live=()=>{if(B.mix<.002&&B.shake<.01)return base;const k=lerp(1,A.zoom||2.5,B.mix),c=D.camera({cx:0,cy:0,unit:base.unit*k,pitch:base.pitch,dist:base.dist}),f=B.focus,q=c.proj(f.x,f.y+.45,f.z),p0=base.proj(f.x,f.y+.45,f.z),T=[lerp(p0[0],L.view.x+L.view.w/2,B.mix),lerp(p0[1],L.view.y+L.view.h*.56,B.mix)],sh=B.shake*base.unit*.16;c.cx=T[0]-q[0]+(Math.random()-.5)*sh;c.cy=T[1]-q[1]+(Math.random()-.5)*sh;return D.camera({cx:c.cx,cy:c.cy,unit:c.unit,pitch:c.pitch,dist:c.dist});};
 B.proj=(X,Y,Z)=>cam.proj(X,Y,Z);B.quad=(X,Z,Y=0,h=.5)=>[cam.proj(X-h,Y,Z-h),cam.proj(X+h,Y,Z-h),cam.proj(X+h,Y,Z+h),cam.proj(X-h,Y,Z+h)];
 const path=(g,q)=>{g.beginPath();q.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();};B.path=path;
 // ---- the people
 let uid=0;B.spawn=(i,piece)=>{const a={uid:++uid,i,piece,owner:piece.owner,...B.at(i),h:0,size:1,dir:(piece.owner===0)!==flip?1:-1,pose:P.stand,pf:P.stand,pt:P.stand,pk:1,ps:.1,alpha:1,roll:0,squash:0,flash:0,seed:i,mood:'normal',idle:true,...A.actor(piece,i)};a.home=a.dir;B.actors.push(a);return a;};
 B.sync=()=>{const left=[...B.actors];B.actors=[];for(let i=0;i<n*n;i++){const p=A.piece(i);if(!p)continue;let k=left.findIndex(a=>a.i===i&&a.owner===p.owner&&A.same(a.piece,p));if(k>=0){const a=left.splice(k,1)[0];Object.assign(a,B.at(i),{h:0,piece:p,idle:true,alpha:1,roll:0,squash:0,flash:0,sink:0,dir:a.home,mood:'normal',wa:undefined});a.pt=a.pf=a.pose=P.stand;a.weaponFront=false;Object.assign(a,A.actor(p,a.seed));B.actors.push(a);}else B.spawn(i,p);}};
 B.of=i=>B.actors.find(a=>a.i===i);
 B.pose=(a,name,secs=.1)=>{a.idle=false;a.pf=a.pose;a.pt=F.poseOf(name);a.pk=0;a.ps=secs;};
 const RUN=['run1','walk2','run2','walk2'],WALK=['walk1','walk2','walk3','walk2'];
 // move a from where it is to (X,Z): opts {run, arc (jump height), pose (hold one pose), roll (turns), y (level there), after}
 B.go=(a,X,Z,secs,o={})=>{const x0=a.x,z0=a.z,y0=a.y,h0=a.h,cyc=o.run?RUN:WALK,rate=o.run?11:7;let lastK=-1;a.idle=false;if(Math.abs(X-x0)>.12&&!o.keep)a.dir=X>x0?1:-1;if(o.pose)B.pose(a,o.pose,.08);
  return G.play(secs,k=>{const e=o.linear?k:ez(k);a.x=lerp(x0,X,e);a.z=lerp(z0,Z,e);a.y=lerp(y0,o.y??y0,e);a.h=lerp(h0,o.h??0,e)+Math.sin(k*Math.PI)*(o.arc||0);if(o.roll)a.roll=o.roll*Math.PI*2*k*(o.dir||a.dir);if(!o.pose){const c=Math.floor(k*secs*rate);if(c!==lastK){lastK=c;B.pose(a,cyc[c%4],1/rate);if(c%2===0)sfx.step();}}if(k>=1){a.roll=0;}},{skip:true});};
 B.wait=(secs)=>G.play(secs,()=>{},{skip:true});
 B.line=(a,text,secs=1.5)=>{if(text)a.say={text,t0:G.T,until:G.T+secs*(st.fast?.1:1)};};
 B.zoomTo=(X,Z,want=1,y=0)=>{B.focus={x:X,y,z:Z};B.want=want;};
 // a victim's exits: knocked off the board, vaporised, falling apart into bones, crumpling to the ground
 B.fly=(v,dir=1,secs=.95)=>{sfx.hit();B.pose(v,'fall',.06);v.flash=1;B.shake=1;const x0=v.x,z0=v.z;G.play(.3,k=>{v.flash=1-k;});return G.play(secs,k=>{v.x=x0+dir*k*(n*.75);v.z=z0-k*1.2;v.h=Math.sin(Math.min(1,k*1.1)*Math.PI*.62)*2.6;v.roll=dir*k*11;v.alpha=k>.8?(1-k)*5:1;},{skip:true});};
 B.drop=async(v,secs=.7)=>{B.pose(v,'dizzy',.15);await B.wait(.22);B.pose(v,'down',.28);sfx.hit();await B.wait(.4);await G.play(secs*.6,k=>{v.alpha=1-k;},{skip:true});};
 B.dust=(X,Z,y=0,col='rgba(190,170,130,.7)',count=8)=>{for(let i=0;i<count;i++){const a=i/count*Math.PI*2,r=.3+Math.random()*.5;G.addFx(.5+Math.random()*.3,k=>{const [X1,Y1,u]=B.proj(X+Math.cos(a)*r*k*1.6,y+k*.22,Z+Math.sin(a)*r*k*.8);x.globalAlpha=(1-k)*.7;x.fillStyle=col;x.beginPath();x.arc(X1,Y1,u*(.07+k*.13),0,7);x.fill();});}};
 B.sparks=(X,y,Z,cols,count=16,sp=1.4,secs=.7,size=.045)=>{for(let i=0;i<count;i++){const a=Math.random()*Math.PI*2,v=(.4+Math.random()*.8)*sp,up=(.6+Math.random()*1.3)*sp,c=cols[i%cols.length],r=size*(.6+Math.random()*.9);G.addFx(secs*(.7+Math.random()*.6),k=>{const t=k*secs,[X1,Y1,u]=B.proj(X+Math.cos(a)*v*t,Math.max(0,y+up*t-2.6*t*t),Z+Math.sin(a)*v*t*.5);x.globalAlpha=1-k*k;x.fillStyle=c;x.shadowColor=c;x.shadowBlur=u*.12;x.beginPath();x.arc(X1,Y1,u*r,0,7);x.fill();});}};
 // the bits of something that came apart: draw(g,i,size) draws bit i at 0,0
 B.pieces=(X,Z,y,count,draw,sp=1.6,secs=1.1)=>{for(let i=0;i<count;i++){const a=Math.random()*Math.PI*2,v=(.3+Math.random()*.9)*sp,up=(1+Math.random()*1.4)*sp*.8,rot=(Math.random()-.5)*22,h0=y+Math.random()*.6;G.addFx(secs*(.85+Math.random()*.4),k=>{const t=k*secs,hh=h0+up*t-3.6*t*t,[X1,Y1,u]=B.proj(X+Math.cos(a)*v*t,Math.max(.03,hh),Z+Math.sin(a)*v*t*.5);x.globalAlpha=k>.75?(1-k)*4:1;x.translate(X1,Y1);x.rotate(rot*Math.min(t,.7));draw(x,i,u);});}};
 // a glow the shape of the person (vaporising, beaming): colour over their silhouette. Uses one scratch canvas
 let ghost=null;const shape=(a,k,col,q)=>{const c=ghost||=document.createElement('canvas'),w=Math.ceil(k*170),h=Math.ceil(k*190);if(c.width<w)c.width=w;if(c.height<h)c.height=h;const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,c.width,c.height);F.drawFigure(g,{...figure(a,k,0,0),X:w/2,Y:h*.86,alpha:1});g.globalCompositeOperation='source-atop';g.fillStyle=col;g.fillRect(0,0,c.width,c.height);x.save();x.globalAlpha=q;x.globalCompositeOperation='lighter';x.drawImage(c,0,0,w,h,a.sx-w/2,a.sy-h*.86,w,h);x.restore();};
 B.vapor=async(v,col='#ff9a3a',secs=.75)=>{B.pose(v,'hurt',.08);v.glow={col,q:0};await G.play(secs,k=>{v.glow.q=Math.min(1,k*2.4);v.alpha=1-Math.max(0,k-.35)/.65;if(Math.random()<.5)B.sparks(v.x+(Math.random()-.5)*.4,v.y+Math.random(),v.z,[col,'#fff'],1,.5,.6,.03);},{skip:true});v.alpha=0;v.glow=null;};
 B.beam=async(a,dirIn,secs=.7,col='#9fd8ff')=>{sfx.beam(secs);a.glow={col,q:1};await G.play(secs,k=>{const q=dirIn?k:1-k;a.alpha=Math.max(0,q*1.3-.3);a.glow.q=Math.sin(Math.min(1,(1-q)*1.6)*Math.PI*.5);const [X,Y,u]=B.proj(a.x,a.y,a.z);a.column={X,Y,u,q:Math.sin(k*Math.PI)};},{skip:true});a.glow=a.column=null;a.alpha=dirIn?1:0;};
 const figure=(a,k,X,Y)=>({X,Y,k,dir:a.dir,pose:a.pose,look:a.look,id:a.id,mood:a.mood,t:G.T,alpha:a.alpha,flash:a.flash,weapon:a.weapon,weaponFront:a.weaponFront,wa:a.wa,wl:a.wl,crown:a.crown,roll:a.roll,squash:a.squash,seed:a.seed,z:0,hs:a.hs,open:a.open});
 // resting people are drawn from a small cache (32 of them every frame would be a lot for a phone)
 const cache=new Map();const resting=(a,k)=>{const kk=Math.round(k*40)/40,key=[a.look,a.id,a.seed%15,a.dir,a.crown?1:0,a.weapon,a.mood,kk].join('|');let c=cache.get(key);if(c)return c;if(a.id&&!(V.head(a.id,a.mood)?.width>64))return null;   // still the stand-in face: don't keep it
  const w=Math.ceil(kk*150),h=Math.ceil(kk*190);c=document.createElement('canvas');c.width=w;c.height=h;F.drawFigure(c.getContext('2d'),{...figure(a,kk,w/2,h*.88),t:0});c.kk=kk;if(cache.size>160)cache.clear();cache.set(key,c);return c;};
 const HGT=a=>(A.height||1.02)*a.size;
 function drawActor(a,dim){const [X,Y0,u]=cam.proj(a.x,a.y,a.z),[,Yh]=cam.proj(a.x,a.y+a.h,a.z),Y=Yh,k=u*HGT(a)/108;a.sx=X;a.sy=Y;a.sk=k;const al=a.alpha*dim;if(al<=.01)return;
  if(B.classic&&a.classic&&a.idle){x.save();x.globalAlpha=al;x.fillStyle='rgba(0,0,0,.4)';x.beginPath();x.ellipse(X,Y0,u*.33,u*.33*Math.sin(cam.pitch),0,0,7);x.fill();x.font=`${u*1.02}px "Segoe UI Symbol","Noto Sans Symbols2","DejaVu Sans",serif`;x.textAlign='center';x.textBaseline='alphabetic';x.lineWidth=u*.09;x.lineJoin='round';x.strokeStyle=a.owner?'#e9dcff':'#2a1600';x.strokeText(a.classic,X,Y+u*.16);x.fillStyle=a.owner?'#5b2f9c':'#ffc64a';x.fillText(a.classic,X,Y+u*.16);x.restore();return;}
  if(a.sink>0){x.save();x.beginPath();x.rect(X-u,Y0-u*3,u*2,u*3+u*.12);x.clip();const Ys=Y+a.sink*u;const sp=F.drawFigure(x,{...figure(a,k,X,Ys),alpha:al});a.face=sp.face;x.restore();return;}
  x.save();x.globalAlpha=al*.42/(1+a.h*.6);x.fillStyle='#000';x.beginPath();x.ellipse(X,Y0,u*.3*a.size,u*.3*a.size*Math.sin(cam.pitch),0,0,7);x.fill();x.restore();
  if(a.column&&a.column.q>0){const c=a.column,g=x.createLinearGradient(0,Y-u*1.7,0,Y);g.addColorStop(0,'rgba(160,216,255,0)');g.addColorStop(.5,`rgba(190,230,255,${.55*c.q})`);g.addColorStop(1,`rgba(255,255,255,${.8*c.q})`);x.fillStyle=g;x.fillRect(X-u*.34,Y-u*1.7,u*.68,u*1.72);for(let i=0;i<16;i++){x.fillStyle=`rgba(255,255,255,${c.q*Math.random()})`;x.fillRect(X-u*.32+Math.random()*u*.64,Y-Math.random()*u*1.5,2,2+Math.random()*5);}}
  if(a.idle&&B.mix<.01&&a.alpha===1){const c=resting(a,k);if(c){const b=1+Math.sin(G.T*2.2+a.seed)*.012,z=k/c.kk;x.globalAlpha=dim;x.drawImage(c,X-c.width*z/2,Y-c.height*z*.88*b,c.width*z,c.height*z*b);x.globalAlpha=1;return;}}
  x.save();const spots=F.drawFigure(x,{...figure(a,k,X,Y),alpha:al});x.restore();a.face=spots.face;a.hand=spots.hand;if(a.glow&&a.glow.q>0)shape(a,k,a.glow.col,a.glow.q*Math.min(1,.35+a.alpha));}
 // the disc under a piece: whose it is, and what it is
 function drawBase(a,dim){if(B.classic&&a.classic&&a.idle||a.h>.4||a.alpha<.6)return;const [X,Y,u]=cam.proj(a.x,a.y,a.z),sq=Math.sin(cam.pitch),r=u*.38,c=A.colors[a.owner],mine=sel===a.i;x.save();x.globalAlpha=dim*Math.min(1,a.alpha);x.fillStyle='rgba(0,0,0,.45)';x.beginPath();x.ellipse(X,Y+u*.07,r*1.04,r*sq*1.04,0,0,7);x.fill();x.fillStyle=V.shade(c,-.45);x.beginPath();x.ellipse(X,Y+u*.045,r,r*sq,0,0,7);x.fill();x.fillStyle=mine?'#fff':c;x.beginPath();x.ellipse(X,Y,r,r*sq,0,0,7);x.fill();x.strokeStyle='rgba(255,255,255,.4)';x.lineWidth=1.2;x.beginPath();x.ellipse(X,Y,r*.86,r*sq*.86,0,0,7);x.stroke();x.restore();}
 function drawBadge(a,dim){const g=A.base?.(a.piece);if(!g||B.classic&&a.classic||a.h>.3||a.alpha<.6)return;const [X,Y,u]=cam.proj(a.x,a.y,a.z),r=u*.17,bx=X+u*.27,by=Y+u*.1;x.save();x.globalAlpha=dim;x.fillStyle='#14101c';x.beginPath();x.arc(bx,by,r,0,7);x.fill();x.strokeStyle=A.colors[a.owner];x.lineWidth=Math.max(1,u*.035);x.stroke();x.fillStyle=A.colors[a.owner];x.font=`${r*1.55}px "Segoe UI Symbol","Noto Sans Symbols2","DejaVu Sans",serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(g,bx,by+r*.08);x.restore();}

 // ---- layout and drawing
 G.layout=(W,H)=>{const q=G.split(W,H,{panelH:Math.max(168,Math.min(230,H*.255)),panelW:270}),top=q.wide?6:q.top;L={...q,view:{x:4,y:top,w:q.TW-8,h:q.B-top-6}};base=fitCam(L.view);cam=base;cache.clear();boardLayer=null;A.onLayout?.(L);return L;};
 let boardLayer=null;
 function drawBoard(){if(B.mix<.002&&B.shake<.01){if(!boardLayer||boardLayer.width!==L.W||boardLayer.height!==L.H){boardLayer=document.createElement('canvas');boardLayer.width=L.W;boardLayer.height=L.H;A.drawBoard(boardLayer.getContext('2d'),B,cam);}x.drawImage(boardLayer,0,0);}else A.drawBoard(x,B,cam);}
 G.render=()=>{cam=live();x.fillStyle='#000';x.fillRect(0,0,L.W,L.H);x.save();x.beginPath();x.rect(0,0,L.wide?L.TW+26:L.W,L.B+18);x.clip();A.drawScene(L,B.mix);drawBoard();
  const my=st.ui?.mode==='move',ms=my||sel!=null?A.moves():[],mark=(i,fill,edge)=>{const p=B.at(i);path(x,B.quad(p.x,p.z,p.y,.47));if(fill){x.fillStyle=fill;x.fill();}if(edge){x.strokeStyle=edge;x.lineWidth=Math.max(2,cam.unit*.06);x.stroke();}},pulse=.5+.5*Math.sin(G.T*5);
  if(last&&B.mix<.5){mark(last.from,'rgba(255,214,90,.2)');mark(last.to,'rgba(255,214,90,.3)');}if(check!=null)mark(check,`rgba(255,30,30,${.3+.3*pulse})`);
  if(my&&sel==null)for(const i of new Set(ms.map(m=>m.from)))mark(i,null,A.forced?.()?`rgba(255,90,50,${.5+.4*pulse})`:'rgba(255,255,255,.18)');
  if(sel!=null){mark(sel,'rgba(255,255,255,.28)','#fff');for(const m of ms)if(m.from===sel){const hit=m.capture!=null;if(hit)mark(m.to,`rgba(255,60,40,${.25+.2*pulse})`,'#ff5a3a');else{const p=B.at(m.to),[X,Y,u]=cam.proj(p.x,p.y,p.z);x.fillStyle=A.dot||'rgba(140,255,170,.85)';x.beginPath();x.ellipse(X,Y,u*(.15+.03*pulse),u*(.15+.03*pulse)*Math.sin(cam.pitch),0,0,7);x.fill();}}}
  const order=[...B.actors].sort((a,b)=>a.z-b.z||a.x-b.x),dimOf=a=>B.mix>.02&&!a.star?1-.8*B.mix:1;
  for(const a of order)drawBase(a,dimOf(a));for(const a of order){if(drag&&drag.moved&&drag.i===a.i){a.lift=true;continue;}drawActor(a,dimOf(a));drawBadge(a,dimOf(a));}
  if(drag?.moved){const a=B.of(drag.i);if(a){const [,,u]=cam.proj(a.x,a.y,a.z),k=u*1.25*HGT(a)/108;F.drawFigure(x,{...figure(a,k,drag.x,drag.y+k*20),pose:P.jump});}}
  A.drawOver?.(L,B);G.drawFx();for(const a of B.actors)if(a.say&&a.say.until>G.T){const f=a.face||{x:a.sx,y:a.sy-a.sk*90,s:20};V.bubble(x,a.say.text,Math.max(30,Math.min(L.TW-30,f.x)),Math.max(L.view.y+34,f.y-f.s*.55),Math.max(13,Math.min(17,L.TW*.04)),{dir:f.x>L.TW*.6?-1:1,max:Math.min(220,L.TW*.5)});}
  A.drawLate?.(L,B);x.restore();drawPanel();G.bannerDraw(L.TW/2,L.view.y+L.view.h*.45,L.TW);G.front.topBar(A.title,note);if(promo)drawPromo();if(confirm)drawConfirm();};
 function drawPanel(){const q=G.panel(),z=q.wide?34:Math.min(34,q.h*.26);
  // who has taken whom
  [0,1].forEach((p,k)=>{const y=q.y+k*(z+4),list=lost[1-p],w=q.w;x.fillStyle=st.active===p?'rgba(255,255,255,.12)':'rgba(255,255,255,.05)';V.rr(x,q.x,y,w,z,8);x.fill();G.headAt(s.players[p].character,G.moodOf(p),q.x+z*.55,y+z*.46,z*1.2);G.fit(G.NAMES[p],q.x+z*1.2,y+z*.5,z*.42,w*.28,A.colors[p],'left');const x0=q.x+z*1.2+w*.3,room=w-z*1.2-w*.3-6,step=Math.min(z*.6,room/Math.max(1,list.length));list.forEach((v,i)=>A.trophy(x,v,x0+step*(i+.5),y+z*.52,z*.62));if(!list.length)G.small(A.noTrophy||'nobody taken yet',x0,y+z*.52,11,'rgba(255,255,255,.4)','left');});
  const by=q.y+2*(z+4)+4,h=Math.min(44,q.wide?44:q.y+q.h-by-2),btns=[{id:'mode',label:B.mode==='full'?'BATTLES: FULL':'BATTLES: QUICK',tone:B.mode==='full'?'green':'dark'},...(A.buttons?.()||[]),...(G.shared()?[{id:'draw',label:'DRAW',tone:'dark'}]:[]),{id:'resign',label:'RESIGN',tone:'dark'}],cols=q.wide?1:btns.length,bw=(q.w-8*(cols-1))/cols;
  btns.forEach((b,i)=>G.btn({...b,X:q.x+(i%cols)*(bw+8),Y:by+Math.floor(i/cols)*(h+7),w:bw,h,on:b.id==='mode'||b.id==='pieces'||st.ui?.mode==='move'}));}
 function sheet(title,h){const w=Math.min(L.W-28,360),X=(L.W-w)/2,Y=(L.H-h)/2;G.hits=[];x.fillStyle='rgba(4,3,8,.7)';x.fillRect(0,0,L.W,L.H);x.fillStyle='#1b1722';V.rr(x,X,Y,w,h,16);x.fill();x.strokeStyle='rgba(255,233,168,.5)';x.lineWidth=2;x.stroke();G.fit(title,L.W/2,Y+30,22,w-30,'#ffe9a8');return {X,Y,w,h};}
 function drawConfirm(){const q=sheet(confirm.title,140),bw=(q.w-42)/2;G.btn({id:'yes',X:q.X+14,Y:q.Y+66,w:bw,h:54,label:confirm.yes,tone:'red'});G.btn({id:'no',X:q.X+28+bw,Y:q.Y+66,w:bw,h:54,label:'KEEP PLAYING',tone:'green'});}
 function drawPromo(){const q=sheet('PROMOTE TO…',190),list=promo.list,bw=(q.w-28-8*(list.length-1))/list.length;list.forEach((t,i)=>{const X=q.X+14+i*(bw+8),Y=q.Y+56,h=114;x.fillStyle='rgba(255,255,255,.08)';V.rr(x,X,Y,bw,h,12);x.fill();x.strokeStyle=A.colors[promo.owner];x.lineWidth=2;x.stroke();const a={owner:promo.owner,piece:{owner:promo.owner,type:t},...A.actor({owner:promo.owner,type:t},i)};F.drawFigure(x,{X:X+bw/2,Y:Y+h*.74,k:.62,dir:1,pose:P.stand,look:a.look,id:a.id,t:G.T,weapon:a.weapon,seed:i,crown:a.crown});G.fit(A.names[t],X+bw/2,Y+h*.88,14,bw-6,'#fff');G.hit('promo'+t,X,Y,bw,h);});}

 // ---- picking: the square under the finger, or the person whose body is under it
 const inside=(q,p)=>{let c=false;for(let i=0,j=3;i<4;j=i++)if((q[i][1]>p.y)!==(q[j][1]>p.y)&&p.x<(q[j][0]-q[i][0])*(p.y-q[i][1])/(q[j][1]-q[i][1])+q[i][0])c=!c;return c;};
 const squareAt=p=>{let best=-1,by=-1e9;for(let i=0;i<n*n;i++){const a=B.at(i);if(inside(B.quad(a.x,a.z,a.y),p)&&a.y*10+a.z>by){by=a.y*10+a.z;best=i;}}return best;};
 const bodyAt=p=>{let hit=null;for(const a of [...B.actors].sort((a,b)=>b.z-a.z)){const w=a.sk*24,h=a.sk*HGT(a)*100;if(Math.abs(p.x-a.sx)<w&&p.y<a.sy+4&&p.y>a.sy-h){hit=a.i;break;}}return hit;};
 const target=(p,froms,tos)=>{const q=squareAt(p),b=bodyAt(p);if(tos.has(q))return q;if(b!=null&&tos.has(b))return b;if(b!=null&&froms.has(b))return b;if(froms.has(q))return q;return q>=0?q:b??-1;};
 const canPlay=()=>st.ui?.mode==='move'&&!busy&&!confirm&&!promo;
 const tryMove=async to=>{const ms=A.moves().filter(m=>m.from===sel&&m.to===to);if(!ms.length)return false;let t=ms[0].promotion;if(ms.length>1){const u=st.ui;const pick=await new Promise(res=>{promo={list:ms.map(m=>m.promotion),owner:A.turn(),res};});promo=null;if(st.ui!==u||!pick)return true;t=pick;}const from=sel;sel=null;st.ui?.res({f:from,t:to,...(t?{p:t}:{})});return true;};
 G.onDown=p=>{if(!canPlay())return;const ms=A.moves(),froms=new Set(ms.map(m=>m.from)),tos=new Set(ms.filter(m=>m.from===sel).map(m=>m.to)),i=target(p,froms,tos);B.wasSel=sel;if(sel!=null&&tos.has(i)){drag={i:sel,x:p.x,y:p.y,moved:false,to:i};return;}
  if(froms.has(i)){sel=i;drag={i,x:p.x,y:p.y,moved:false};G.snd.tap();const a=B.of(i);if(a)a.squash=.12;}else{if(sel!=null)sel=A.locked?.()??null;else if(i>=0&&B.of(i)?.owner===A.turn()){G.snd.tap();note=A.forced?.()?'You must take a piece':'That one can’t move';}drag=null;}};
 G.onDrag=p=>{if(!drag)return;drag.x=p.x;drag.y=p.y;if(!drag.moved&&Math.hypot(p.x-(drag.x0??=p.x),p.y-(drag.y0??=p.y))>10)drag.moved=drag.to==null;};
 G.onUp=(p,d,moved)=>{const g=drag;drag=null;for(const a of B.actors)a.squash=0;if(!p||!g||!canPlay())return;if(g.to!=null&&moved<18)return void tryMove(g.to);if(g.moved){const tos=new Set(A.moves().filter(m=>m.from===g.i).map(m=>m.to)),i=target(p,new Set(),tos);if(tos.has(i))void tryMove(i);}else if(B.wasSel===g.i&&A.locked?.()==null)sel=null;};
 G.act=id=>{if(id==='mode'){B.mode=B.mode==='full'?'quick':'full';try{localStorage.setItem(KEY,B.mode);}catch{}return;}if(confirm){const c=confirm;confirm=null;if(id==='yes')c.go();return;}if(promo&&id.startsWith('promo'))return promo.res(id.slice(5));if(A.act?.(id))return;if(!canPlay())return;
  if(id==='resign')confirm={title:'GIVE UP THE GAME?',yes:'RESIGN',go:()=>st.ui?.res({resign:1})};if(id==='draw')confirm={title:'DO YOU BOTH AGREE TO A DRAW?',yes:'CALL IT A DRAW',go:()=>st.ui?.res({draw:1})};};
 G.key=(k,u)=>k==='escape'&&sel!=null?(sel=A.locked?.()??null,true):null;
 G.bot=u=>{if(u.mode!=='move'||busy)return null;const ms=A.moves();if(!ms.length)return null;const caps=ms.filter(m=>m.capture!=null),pool=caps.length&&Math.random()<.75?caps:ms,m=pool[Math.floor(Math.random()*pool.length)];return {f:m.from,t:m.to,...(m.promotion?{p:m.promotion}:{})};};
 s.frame(dt=>{B.mix+=(B.want-B.mix)*Math.min(1,dt*(st.fast?30:6.5));if(B.want===0&&B.mix<.003)B.mix=0;B.shake=Math.max(0,B.shake-dt*3.2);for(const a of B.actors){if(a.pk<1){a.pk=Math.min(1,a.pk+dt/Math.max(.01,a.ps)*(st.fast?8:1));a.pose=blend(a.pf,a.pt,ez(a.pk));}}});
 G.debug({B,A,get sel(){return sel;},set sel(v){sel=v;},moves:()=>A.moves(),get busy(){return busy;},get turn(){return A.turn();},screen:i=>{const p=B.at(i),q=base.proj(p.x,p.y,p.z);return {x:q[0],y:q[1],u:q[2]};},lost});
 s.setScores([0,0]);s.howTo=A.howTo;B.sync();A.start?.();
 let out=null;const names=G.names;
 await G.run(async()=>{G.sayD('hello',3);if(A.key)repeats.set(A.key(),1);await A.opening?.();
  while(!out){const p=A.turn(),me=G.local(p),ms=A.moves(),lock=A.locked?.();st.active=p;st.nearP=p;if(lock!=null&&me)sel=lock;note=A.note?.()||'';
   G.front.phase(me&&!G.shared()?'YOUR MOVE':`${G.NAMES[p]}’S MOVE`,me?(lock!=null?'Take again with the same one!':check!=null?A.checkText:A.forced?.()?A.forcedText:A.moveText):G.net?'They’re moving on their phone.':'Thinking it over…',{p});
   const m=await G.ask(p,'move',{think:500,cpu:async()=>A.cpu()},{none:1});if(m.none)return;sel=null;
   if(m.resign){out={winner:1-p,why:`${names[p]} gives up.`};break;}if(m.draw){out={winner:2,why:'A draw, agreed by both.'};break;}
   const mv=ms.find(q=>q.from===m.f&&q.to===m.t&&(!q.promotion||q.promotion===(m.p||'Q')));if(!mv)continue;busy=true;check=null;const a=B.of(m.f),v=mv.capture!=null?B.of(mv.capture):null,res=A.play(m.f,m.t,m.p);last={from:m.f,to:m.t};
   if(v)lost[v.owner].push(v.piece);if(a){a.star=true;if(v)v.star=true;try{await A.animate({a,v,from:m.f,to:m.t,res,quick:B.mode==='quick'||G.calm&&B.mode!=='full'});}finally{B.want=0;a.star=false;}}
   if(v){B.actors=B.actors.filter(q=>q!==v);G.mood(a?.owner??p,'win',1.8);G.mood(1-(a?.owner??p),'sad',1.8);s.react?.(p,'happy',1);}if(a)a.i=m.t;if(res.castle){const rk=B.of(res.castle.from);if(rk)rk.i=res.castle.to;}
   if(!res.extra)B.sync();if(res.crowned||res.promoted)await A.promoted?.(B.of(m.t),res);
   check=res.check??null;if(!res.extra&&A.key){const k=A.key(),c=(repeats.get(k)||0)+1;repeats.set(k,c);if(c>=3&&res.winner<0){res.winner=2;res.reason='The same position three times.';}}
   if(res.winner>=0)out={winner:res.winner,why:res.reason};else if(check!=null)await A.onCheck?.(check);busy=false;}
  busy=true;st.active=null;B.want=0;const w=out.winner;if(w<2){G.mood(w,'win',12);G.mood(1-w,'sad',12);}await A.end?.(w,out.why);
  A.final={winner:w,why:out.why,lost};await G.end(w===2?[0,0]:w===0?[1,0]:[0,1],`${A.resultName} · ${out.why}`);});
}
Object.assign(exports,{playBoard,lerp,ez,battleSounds});
