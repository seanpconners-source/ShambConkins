// RADICAL BIKE TRIALS physics: one rigid bike with two sprung wheels on a ground made of line pieces (metres, y up). GO drives the back wheel (so
// it wheelies by itself), BRAKE bites both, leaning turns the bike in the air and shifts the rider on the ground. Pure, Node-tested
// (tests/bike-sim.mjs: the bot has to finish every track). dt = 1/240.
const DT=1/240,G=9.8,R=.36,LX=.66,LY=-.3,clamp=(v,a,b)=>v<a?a:v>b?b:v;
const HEAD=[-.08,.92,.24],BW=1.3,BA=1.22,MASS=1,INER=.34,KS=1000,CS=40;
// ---- track builder: pieces add points to the ground line; extras go in objs
function builder(){const T={lines:[],objs:[],cps:[],x:0,y:0,cur:null,signs:[],ups:[]};const start=(x,y)=>{T.x=x;T.y=y;T.cur=[[x,y]];T.lines.push({p:T.cur,k:'g'});};start(-10,7);T.cur.push([-10,0],[0,0]);T.x=0;T.y=0;
 const to=(x,y)=>{T.x=x;T.y=y;T.cur.push([x,y]);};
 const curve=(L,H,n=Math.max(6,Math.ceil(L/.7)))=>{const x=T.x,y=T.y;for(let i=1;i<=n;i++){const t=i/n,s=t*t*(3-2*t);to(x+L*t,y+H*s);}};
 const P={f:L=>to(T.x+L,T.y),u:(L,H)=>curve(L,H),d:(L,H)=>curve(L,-H),
  hill:(L,H)=>{curve(L/2,H);curve(L/2,-H);},wave:(n,L,H)=>{for(let i=0;i<n;i++){curve(L/2,H);curve(L/2,-H);}},
  // a kicker: curved up to an edge, then the ground drops away
  ramp:(L,H,back=H)=>{const x=T.x,y=T.y,n=8;for(let i=1;i<=n;i++){const t=i/n;to(x+L*t,y+H*t*t);}if(back)to(T.x+.05,T.y-back);},
  land:(L,H)=>{const x=T.x,y=T.y;to(x+.05,y+H);const n=8;for(let i=1;i<=n;i++){const t=i/n;to(x+L*t,y+H*(1-t)*(1-t));}},
  gap:(w,dy=0,k='pit')=>{const y=T.y;to(T.x+.04,y-14);T.objs.push({k,x:T.x,w,y});start(T.x+w,y+dy);T.cur.unshift([T.x-.04,y+dy-14]);},
  hop:(w,dy=0)=>{P.ramp(1.8,.46,0);P.gap(w,dy-.46);},step:H=>to(T.x+(H>0?H*.95:.05),T.y+H),table:(L,H,W)=>{P.ramp(L,H,0);P.f(W);const x=T.x,y=T.y;for(let i=1;i<=8;i++){const t=i/8;to(x+L*t,y-H*(1-(1-t)*(1-t)));}},
  log:(r=.3)=>{const x=T.x,y=T.y;T.objs.push({k:'log',x:x+r,y:y+r*.6,r});for(let i=0;i<=6;i++){const a=Math.PI*(1-i/6);to(x+r+Math.cos(a)*r,y+Math.sin(a)*r*.95);}},
  logs:(n,r,sp)=>{for(let i=0;i<n;i++){P.log(r);P.f(sp);}},stairs:(n,w,h)=>{for(let i=0;i<n;i++){P.step(h);P.f(w);}},
  crate:(w=1,h=.8)=>{T.objs.push({k:'crate',x:T.x,y:T.y,w,h});P.step(h);P.f(w);to(T.x+h*.4,T.y-h);},
  // a floating deck over the current ground: dx ahead, dy above
  deck:(dx,dy,w,o={})=>{T.lines.push({p:[[T.x+dx,T.y+dy],[T.x+dx+w,T.y+dy+(o.sl||0)]],k:o.mv?'mv':'deck',...o});},
  see:(w=5,dy=.55)=>{T.lines.push({k:'see',cx:T.x+w/2,cy:T.y+dy,w,a:.21,va:0,p:[]});P.f(w);},
  loop:(r=2.6)=>{const cx=T.x+.3,cy=T.y+r;const A=[],B=[];for(let i=0;i<=22;i++){const a=-Math.PI/2+i/22*Math.PI;A.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r]);const b=Math.PI/2+i/22*Math.PI;B.push([cx+Math.cos(b)*r,cy+Math.sin(b)*r]);}T.lines.push({p:A,k:'loopA',cx,cy,r});T.lines.push({p:B,k:'loopB',cx,cy,r});T.objs.push({k:'loop',x:cx,y:cy,r});P.f(.6);},
  boost:(L=2.4)=>{T.objs.push({k:'boost',x:T.x,y:T.y,w:L});P.f(L);},spk:(w=1.4)=>{T.objs.push({k:'spk',x:T.x,y:T.y,w});P.f(w);},tnt:(dx=0,dy=0)=>T.objs.push({k:'tnt',x:T.x+dx,y:T.y+dy+.42,r:.42}),
  ball:(dx,dy,L=3,ph=0)=>T.objs.push({k:'ball',x:T.x+dx,y:T.y+dy,L,ph,r:.62}),cp:()=>{T.cps.push([T.x-.5,T.y]);T.objs.push({k:'cp',x:T.x-.5,y:T.y,n:T.cps.length});P.f(6);},star:(dx,dy)=>T.ups.push({x:T.x+dx,y:T.y+dy}),sign:t=>T.signs.push([T.x,T.y,t])};
 return {T,P};}
const f=fn=>fn;
const TRACKS=[
 // THE YARD
 ['Training Wheels',P=>{P.sign('hold GO');P.f(14);P.hill(10,1.1);P.f(4);P.sign('lean back over bumps');P.wave(3,5,.5);P.star(0,1.4);P.f(3);P.cp();P.table(4,1.3,5);P.f(5);P.hill(14,2);P.f(8);}],
 ['Pallet Jumps',P=>{P.f(12);P.ramp(4,1.3);P.f(5);P.log(.24);P.f(5);P.ramp(4,1.5,0);P.sign('lean to land flat');P.gap(4.4,-.6);P.star(-2.2,2.4);P.f(6);P.cp();P.crate(1.6,.35);P.f(4);P.crate(2.4,.5);P.f(5);P.ramp(5,1.9,0);P.gap(6,-.8);P.f(12);}],
 ['The Seesaw',P=>{P.f(12);P.u(6,1);P.f(3);P.see(5.5,.5);P.f(4);P.d(6,1.6);P.wave(2,6,.8);P.cp();P.f(3);P.see(6,.6);P.f(6);P.ramp(4,1.4,0);P.gap(4.6,-.5);P.f(4);P.logs(3,.22,1.7);P.star(-2,1.4);P.f(9);}],
 ['Night Shift',P=>{P.f(10);P.stairs(4,2.6,.34);P.f(3);P.d(9,2.6);P.boost();P.ramp(5,2.2,0);P.gap(9,-.8);P.star(-4.5,3.6);P.f(7);P.cp();P.crate(1.4,.6);P.f(3.6);P.crate(3,.66);P.f(4);P.hill(9,1.8);P.f(2);P.tnt(7.6);P.ramp(4,1.6);P.f(14);}],
 ['The Loop',P=>{P.f(12);P.wave(2,7,1);P.f(5);P.sign('do not let go of GO');P.boost(3);P.f(3);P.loop(2.5);P.f(9);P.cp();P.ramp(4.5,1.7,0);P.gap(6);P.f(6);P.boost(3);P.f(2.5);P.loop(3);P.f(6);P.star(3,1.3);P.f(9);}],
 ['Foreman',P=>{P.f(9);P.logs(2,.3,2.2);P.f(3);P.ramp(3.6,1.6,0);P.gap(4.4,.1);P.f(3.4);P.hop(2.6,.1);P.f(4);P.d(7,2);P.cp();P.ball(6,4.2,3.2);P.f(12);P.stairs(5,2.1,.42);P.f(4);P.see(5,.5);P.f(1);P.cp();P.d(8,3);P.boost();P.ramp(5,2.4,0);P.gap(10.5,-1);P.star(-5,4);P.f(6);P.tnt(3.9);P.ramp(3,1.3);P.f(14);}],
 // THE BIG ADVENTURE
 ['My Bike Is Gone',P=>{P.f(10);P.hill(12,2.2);P.wave(4,3.6,.5);P.f(4);P.cp();P.table(4,1.7,3.2);P.f(4);P.table(4.5,2.1,4);P.star(-6,3.4);P.f(5);P.ramp(5,1.8,0);P.gap(6.4);P.f(12);}],
 ['The Alamo Has No Basement',P=>{P.f(9);P.stairs(3,2.4,.4);P.f(2);P.d(5,2.4);P.f(3);P.crate(1.2,.6);P.f(3.2);P.crate(1.2,.7);P.f(3.4);P.cp();P.d(6,2.6);P.f(2);P.deck(4,2.7,7);P.star(7.5,4);P.f(9);P.u(7,2.8);P.f(3);P.ramp(3.6,1.3,0);P.gap(4.8,.4);P.f(12);}],
 ['Large Marge',P=>{P.f(8);P.d(16,4);P.boost();P.wave(3,8,1.5);P.cp();P.f(6);P.ramp(3.4,1.1);P.spk(2);P.f(12);P.ramp(4,1.6,0);P.gap(5.2,-.4);P.f(3);P.logs(4,.27,1.6);P.star(-3,1.6);P.f(4);P.hill(12,2.8);P.f(12);}],
 ['Tequila',P=>{P.f(10);P.see(5,.55);P.f(1.5);P.see(5,.55);P.f(4);P.cp();P.table(3.6,1.6,1.6);P.f(2.6);P.table(3.6,1.6,1.6);P.f(2.6);P.table(3.6,1.9,1.6);P.star(-5,3.3);P.f(5);P.cp();P.ball(7,4,3);P.f(14);P.ramp(4,1.7,0);P.gap(6,-.4);P.f(12);}],
 ['Dinosaur Park',P=>{P.f(8);P.u(8,2.6);P.f(2);P.d(5,2.2);P.ramp(6,2.4,0);P.gap(5,-1);P.f(5);P.cp();P.f(3);P.deck(5,1.2,4.6,{mv:1,ay:.55,sp:1.1});P.ramp(3.4,1.1,0);P.gap(7.6,-.5,'pit');P.f(5);P.logs(3,.34,2.4);P.f(3);P.cp();P.d(9,3);P.boost(3);P.f(2);P.loop(3);P.f(8);P.star(-2,1.4);P.f(9);}],
 ['The Drive-In',P=>{P.f(8);P.tnt(6.6);P.ramp(3.6,1.6);P.f(7);P.stairs(4,1.9,.46);P.f(6);P.hop(2.9,-.3);P.f(5);P.hop(3.1,-.3);P.f(5);P.cp();P.d(7,2.4);P.boost();P.ramp(5,2.6,0);P.gap(11.5,-1.4);P.star(-6,4.6);P.f(7);P.cp();P.ball(5,4,3);P.ball(11,4,3,1.6);P.f(17);P.see(5.5,.6);P.f(14);}],
 // PHONE HOME
 ['Bikes In The Woods',P=>{P.f(9);P.logs(3,.28,2.2);P.wave(3,6,1.1);P.f(3);P.cp();P.d(8,2.4);P.f(2);P.logs(2,.38,2.8);P.f(2);P.ramp(4,1.6,0);P.gap(5.6,.2);P.star(-3,2.6);P.f(12);}],
 ['Reese’s Trail',P=>{P.f(8);for(let i=0;i<4;i++){P.star(1.6,1);P.hill(5.6,1.5);}P.f(3);P.cp();P.gap(3,0);P.f(2.6);P.hop(3.2,.2);P.f(2.8);P.hop(3.4,.2);P.f(5);P.d(8,2.6);P.ramp(4,1.7,0);P.gap(6.6);P.f(12);}],
 ['Hollow Logs',P=>{P.f(8);P.log(.42);P.f(4);P.log(.46);P.f(4);P.crate(4,.66);P.f(4);P.cp();P.see(6,.7);P.f(2);P.logs(4,.3,1.4);P.f(4);P.stairs(3,2.2,.5);P.star(-2,1.6);P.f(2);P.d(9,3.4);P.hill(9,2.4);P.f(12);}],
 ['The Government Men',P=>{P.f(8);P.d(10,3);P.boost();P.ramp(5,2.2,0);P.gap(9.5,-1);P.f(6);P.cp();P.tnt(4.6);P.ramp(3.2,1.4);P.f(6);P.tnt(4.9);P.ramp(3.4,1.5);P.f(7);P.cp();P.ball(6,4.2,3.2);P.f(12);P.ramp(3.4,1.1);P.spk(2);P.f(10);P.star(-4,1.4);P.f(6);}],
 ['Loop In The Clearing',P=>{P.f(9);P.u(7,2.6);P.f(2);P.d(8,3.2);P.boost(3);P.f(2);P.loop(3.2);P.f(8);P.cp();P.deck(4.6,1.5,3,{mv:1,ay:.8,sp:1.3});P.ramp(3,1,0);P.gap(7.4,-.2);P.f(5);P.logs(2,.4,2.6);P.f(4);P.d(7,2.6);P.boost(3);P.f(2);P.loop(3.4);P.star(6,1.2);P.f(14);}],
 ['Over The Moon',P=>{P.f(8);P.stairs(6,2,.44);P.f(3);P.cp();P.hop(3,-.2);P.f(4);P.see(5.4,.6);P.f(3);P.cp();P.d(14,6.4);P.boost(3);P.ramp(6.4,3.8,0);P.sign('');P.gap(16,-3.5,'moon');P.star(-8,7);P.f(22);}],
 // HELLTRACK
 ['Cru Jones',P=>{P.f(8);P.wave(5,4.4,1);P.f(3);P.table(4,2,2);P.f(3);P.cp();P.table(4.4,2.2,2.4);P.f(9);P.ramp(4.6,2.1,0);P.gap(6.2);P.star(-3,3.4);P.f(6);P.hill(8,2.2);P.f(12);}],
 ['The Lumber Yard',P=>{P.f(8);P.crate(1.4,.66);P.f(3);P.crate(1.4,.66);P.f(3.4);P.stairs(3,1.8,.6);P.f(2.6);P.hop(3.6,-.6);P.f(4);P.cp();P.logs(3,.44,2.6);P.f(4);P.crate(1.6,.66);P.f(3.6);P.see(5,.6);P.star(-2,2);P.f(4);P.d(6,1.6);P.f(12);}],
 ['Backflip Boulevard',P=>{P.f(8);P.d(9,3.6);P.boost();P.ramp(5.6,2.8,0);P.sign('lean back and go round');P.gap(9,-1);P.f(9);P.cp();P.d(8,3);P.boost();P.ramp(5.6,2.9,0);P.gap(9.5,-1);P.star(-5,5);P.f(9);P.cp();P.ramp(5.2,2.5,0);P.gap(7.6,-1.4);P.f(14);}],
 ['Swinging Weights',P=>{P.f(9);P.ball(5,4,3);P.f(9);P.crate(3,.7);P.f(3);P.ball(4,4,3,2);P.f(8);P.cp();P.f(6);P.ramp(4,1.6,0);P.gap(5,-.4);P.f(3);P.ball(3.4,4.1,3.1,1);P.f(8);P.stairs(4,2,.5);P.f(3);P.star(0,1.3);P.ball(4.4,4.2,3.2,3);P.f(9);P.d(6,2);P.f(12);}],
 ['The Cereal Bowl',P=>{P.f(8);P.d(8,4);P.f(3);P.ramp(7,3,0);P.gap(4.6,-1.2);P.f(3);P.d(8,4);P.boost();P.ramp(7,3.2,0);P.gap(7,-1.6);P.star(-2.6,3);P.f(5);P.cp();P.f(4);P.deck(5.6,1.1,4.4,{mv:1,ay:.6,sp:1.1});P.ramp(3.4,1.2,0);P.gap(8.6,-.6);P.f(6);P.cp();P.boost(3);P.f(2);P.loop(3.4);P.f(14);}],
 ['HELLTRACK',P=>{P.f(8);P.d(12,6);P.boost();P.ramp(5,2.6,0);P.gap(11,-1);P.f(6);P.cp();P.crate(1.4,.66);P.f(3.4);P.tnt(4.4);P.ramp(3.2,1.6);P.f(5);P.stairs(4,1.8,.56);P.f(3);P.hop(3.6,.2);P.f(4);P.cp();P.ball(5,4,3);P.f(9);P.see(5,.6);P.f(2);P.d(7,3);P.boost(3);P.f(2);P.loop(3.5);P.f(8);P.cp();P.logs(3,.42,2.2);P.f(4);P.d(10,4.4);P.boost(3);P.ramp(5.6,3.2,0);P.gap(15,-2);P.star(-8,6);P.f(18);}]];
const WORLDS=[['THE YARD','yard'],['THE BIG ADVENTURE','desert'],['PHONE HOME','forest'],['HELLTRACK','stadium']];
const CACHE=new Map();
function track(n){if(CACHE.has(n))return CACHE.get(n);const {T,P}=builder();T.name=TRACKS[n][0];T.n=n;T.world=Math.floor(n/6);TRACKS[n][1](P);T.end=T.x-5;P.f(22);T.minY=Math.min(...T.lines.flatMap(l=>l.p.map(q=>q[1])));
 // spikes sit on the ground; the ground needs a way over them
 T.segs=[];T.lines.forEach((l,li)=>{l.i=li;for(let i=1;i<l.p.length;i++)T.segs.push({a:l.p[i-1],b:l.p[i],l});});T.bk=new Map();for(const s of T.segs){for(let b=Math.floor((Math.min(s.a[0],s.b[0])-1)/3);b<=Math.floor((Math.max(s.a[0],s.b[0])+1)/3);b++){if(!T.bk.has(b))T.bk.set(b,[]);T.bk.get(b).push(s);}}CACHE.set(n,T);return T;}
// ---- one rider on a track
function rider(n){const T=track(n),B={T,x:0,y:R+.32,a:0,vx:0,vy:0,w:0,t:0,on:[0,0],pen:[0,0],spin:[0,0],lean:0,crash:0,ct:0,done:0,falls:0,cp:-1,got:new Set(),air:0,turn:0,flips:0,bonus:0,ev:[],lp:0,see:T.lines.map(l=>l.k==='see'?{a:l.a,v:0}:null),dead:new Set(),bst:0,hist:[],best:-9};place(B);return B;}
function place(B){B.mem={};const c=B.cp>=0?B.T.cps[B.cp]:[0,0];Object.assign(B,{x:c[0],y:c[1]+R+.33,a:0,vx:0,vy:0,w:0,crash:0,ct:0,air:0,turn:0,lp:0,lean:0,bst:0,hold:.25});B.see.forEach((s,i)=>{if(s){s.a=B.T.lines[i].a;s.v=0;}});B.ev.push(['spawn']);}
const wheel=(B,i)=>{const c=Math.cos(B.a),s=Math.sin(B.a),lx=(i?LX:-LX),ly=LY;return [B.x+lx*c-ly*s,B.y+lx*s+ly*c];};
const headAt=B=>{const c=Math.cos(B.a),s=Math.sin(B.a),lx=HEAD[0]+B.lean*.16,ly=HEAD[1]-Math.abs(B.lean)*.06;return [B.x+lx*c-ly*s,B.y+lx*s+ly*c];};
function mvY(l,t){return Math.sin(t*l.sp+(l.ph||0))*l.ay;}
// the deepest touches of a circle with the ground: [nx,ny,pen,px,py,line,vy]
function touch(B,x,y,r,out){out.length=0;const T=B.T,L=T.bk.get(Math.floor(x/3));const test=(ax,ay,bx,by,l,vy)=>{const dx=bx-ax,dy=by-ay,q=dx*dx+dy*dy;if(!q)return;const t=clamp(((x-ax)*dx+(y-ay)*dy)/q,0,1),px=ax+dx*t,py=ay+dy*t,ex=x-px,ey=y-py,d=Math.hypot(ex,ey);if(d>=r||d<1e-6)return;let nx=ex/d,ny=ey/d;const len=Math.sqrt(q),sx=-dy/len,sy=dx/len;if(l.k!=='loopA'&&l.k!=='loopB'&&t>0&&t<1&&nx*sx+ny*sy<0){if(l.k==='deck'||l.k==='mv'||l.k==='see')return;nx=sx;ny=sy;}out.push([nx,ny,r-d,px,py,l,vy||0]);};
 if(L)for(const s of L){const l=s.l;if(l.k==='loopA'&&B.lp!==0&&B.lp!==1)continue;if(l.k==='loopB'&&B.lp!==2)continue;if(l.k==='loopA'&&B.lp===0&&x<l.cx-.1&&y<l.cy)continue;if(l.k==='mv'){const o=mvY(l,B.t),v=Math.cos(B.t*l.sp+(l.ph||0))*l.ay*l.sp;test(s.a[0],s.a[1]+o,s.b[0],s.b[1]+o,l,v);}else test(s.a[0],s.a[1],s.b[0],s.b[1],l,0);}
 T.lines.forEach((l,i)=>{if(l.k!=='see'||Math.abs(x-l.cx)>l.w/2+1)return;const q=B.see[i],c=Math.cos(q.a)*l.w/2,s=Math.sin(q.a)*l.w/2;const n0=out.length;test(l.cx-c,l.cy-s,l.cx+c,l.cy+s,l,0);if(out.length>n0){out[out.length-1][6]=q.v*(x-l.cx);out[out.length-1].see=i;}});
 out.sort((a,b)=>b[2]-a[2]);if(out.length>1){const a=out[0];for(let i=1;i<out.length;i++)if(out[i][0]*a[0]+out[i][1]*a[1]<.94){out[1]=out[i];out.length=2;return out;}out.length=1;}return out;}
const TMP=[];
function step(B,I){// I {go,brake,lean -1 back .. 1 forward}
 const T=B.T;if(B.done){B.dt=(B.dt||0)+DT;I={go:0,brake:1,lean:0};}else B.t+=DT;
 if(B.crash){B.ct+=DT;B.vy-=G*DT;B.x+=B.vx*DT*.4;return;}
 if(B.hold>0){B.hold-=DT;I={go:0,brake:1,lean:0};}
 B.lean+=(I.lean-B.lean)*DT*11;B.vy-=G*DT;let on=0;
 for(let i=0;i<2;i++){const [wx,wy]=wheel(B,i);B.pen[i]*=1-DT*20;const C=touch(B,wx,wy,R,TMP);B.on[i]=0;for(const c of C){const [nx,ny,pen,px,py,l,pv]=c,rx=px-B.x,ry=py-B.y,vx=B.vx-B.w*ry,vy=B.vy+B.w*rx-pv,vn=vx*nx+vy*ny,tx=ny,ty=-nx,vt=vx*tx+vy*ty;let N=Math.max(0,KS*pen-CS*vn);if(pen>.2)N+=(pen-.2)*4200;N=Math.min(N,260);on=1;B.on[i]=1;B.pen[i]=Math.max(B.pen[i],Math.min(.18,pen));
    let F=0;const mu=l.k[0]==="l"?1.7:1.4;if(i===0&&I.go)F+=(13.5+(B.bst>0?14:0))*Math.max(0,1-vt/(B.bst>0?21:15.5));if(I.brake)F-=clamp(vt*9,-7.5,7.5)*(i?.55:.75);F-=vt*.09;F=clamp(F,-mu*N,mu*N);
    const fx=nx*N+tx*F,fy=ny*N+ty*F;B.vx+=fx*DT/MASS;B.vy+=fy*DT/MASS;B.w+=(rx*fy-ry*fx)*DT/INER*.62;B.spin[i]=vt;
    if(c.see!==undefined){const q=B.see[c.see],ln=T.lines[c.see];q.v-=N*(px-ln.cx)*DT*.05;}}
   if(!B.on[i])B.spin[i]+=(i===0&&I.go?(16-B.spin[i])*DT*4:I.brake?-B.spin[i]*DT*9:0);}
 T.lines.forEach((l,i)=>{if(l.k!=='see')return;const q=B.see[i],lim=Math.asin(clamp((l.cy-(l.gy??=l.cy-.55))/(l.w/2),0,.9));q.v*=1-DT*1.6;q.v+=-Math.sign(q.a||1)*0;q.a+=q.v*DT;if(q.a>lim){q.a=lim;q.v=0;}if(q.a<-lim){q.a=-lim;q.v=0;}});
 // lean: strong in the air, a nudge on the ground
 B.w-=I.lean*DT*(on?8.2:15);B.w*=1-DT*(on?1.5:I.lean?1.1:3.2);B.w=clamp(B.w,-7.4,7.4);
 B.x+=B.vx*DT;B.y+=B.vy*DT;B.a+=B.w*DT;B.bst=Math.max(0,B.bst-DT);
 // loops: right side first, then the left after the top
 for(const l of T.lines)if(l.k==='loopA'){const dx=B.x-l.cx,dy=B.y-l.cy;if(Math.abs(dx)<l.r+1&&Math.abs(dy)<l.r+1){if(B.lp===0&&dx>0&&dy<0)B.lp=1;if(B.lp===1&&dy>l.r*.35&&dx<.2)B.lp=2;if(B.lp===2&&dy<-l.r*.35&&dx>-.2){B.lp=3;}}else if(Math.abs(dx)<l.r+2.5){B.lp=0;}}
 if(on){if(B.air>.22){const k=Math.round(Math.abs(B.turn)/6.283*1.12);if(k>0){B.flips+=k;B.bonus+=k*.75;B.ev.push(['flip',k,Math.sign(B.turn)]);}else if(B.air>.9)B.ev.push(['air',B.air]);B.ev.push(['land',Math.min(1,B.air)]);}B.air=0;B.turn=0;}else{B.air+=DT;B.turn+=B.w*DT;}
 // the frame's belly slides over things
 const c=touch(B,B.x,B.y-.12,.2,TMP);for(const [nx,ny,pen,px,py] of c){const rx=px-B.x,ry=py-B.y,vx=B.vx-B.w*ry,vy=B.vy+B.w*rx,vn=vx*nx+vy*ny,N=Math.max(0,1500*pen-20*vn),t=vx*ny-vy*nx,F=clamp(-t*2,-.18*N,.18*N);const fx=nx*N+ny*F,fy=ny*N-nx*F;B.vx+=fx*DT;B.vy+=fy*DT;B.w+=(rx*fy-ry*fx)*DT/INER*.5;}
 const [hx,hy]=headAt(B);if(!B.done&&touch(B,hx,hy,HEAD[2]*.8,TMP).length)return crash(B,'head');
 for(const o of T.objs){if(o.k==='pit'||o.k==='moon'){if(B.x>o.x-1&&B.x<o.x+o.w+1&&B.y<o.y-6)return crash(B,'fall');}else if(o.k==='boost'){if(B.x>o.x&&B.x<o.x+o.w&&on&&Math.abs(B.y-o.y)<2){if(B.bst<=0)B.ev.push(['boost']);B.bst=.9;}}
  else if(o.k==='cp'){if(B.x>o.x&&o.n-1>B.cp){B.cp=o.n-1;B.ev.push(['cp',o.n]);}}
  else if(o.k==='spk'){if(B.x>o.x-.5&&B.x<o.x+o.w+.5)for(let i=0;i<2;i++){const [wx,wy]=wheel(B,i);if(wx>o.x&&wx<o.x+o.w&&wy<o.y+R+.12)return crash(B,'spikes');}}
  else if(o.k==='tnt'||o.k==='ball'){let X=o.x,Y=o.y;if(o.k==='ball'){const a=Math.sin(B.t*BW+o.ph)*BA;X=o.x+Math.sin(a)*o.L;Y=o.y-Math.cos(a)*o.L;}if(Math.abs(B.x-X)<3){for(const [qx,qy,r] of [[...wheel(B,0),R],[...wheel(B,1),R],[hx,hy,.24],[B.x,B.y,.3]])if(Math.hypot(qx-X,qy-Y)<r*.86+o.r*.9){B.ev.push(['bang',X,Y,o.k]);return crash(B,o.k);}}}}
 if(B.y<T.minY-6&&B.x>-7)return crash(B,'fall');
 T.ups.forEach((u,i)=>{if(!B.got.has(i)&&Math.hypot(B.x-u.x,B.y-u.y)<1.15){B.got.add(i);B.ev.push(['star',u.x,u.y]);}});
 if(!B.done&&B.x>T.end){B.done=1;B.ev.push(['done']);}}
function crash(B,how){B.crash=1;B.ct=0;B.falls++;B.how=how;B.ev.push(['crash',how]);}
// ---- a rider that knows the track: used by the tests (every track must be possible) and by the CPU
function bot(B,k=1,mem=B.mem??={}){if(B.done||B.crash)return {go:0,brake:0,lean:0};const T=B.T;let a=Math.atan2(Math.sin(B.a),Math.cos(B.a));
 const gy=x=>{let y=-1e9;const L=T.bk.get(Math.floor(x/3))||[];for(const s of L){if(s.l.k[0]==='l')continue;const [ax,ay]=s.a,[bx,by]=s.b;if(x<Math.min(ax,bx)||x>Math.max(ax,bx)||Math.abs(bx-ax)<.12)continue;const v=ay+(by-ay)*(x-ax)/(bx-ax)+(s.l.k==='mv'?mvY(s.l,B.t):0);if(v>y&&v<B.y+2.4)y=v;}return y;};
 const on=B.on[0]||B.on[1],y0=gy(B.x);let want=0,go=1,brake=0;
 if(on){const g=gy(B.x+1.6),g2=gy(B.x+.3);want=g>-1e8&&g2>-1e8?Math.atan2(g-g2,1.3)*.8+.1:.12;}
 else{// where will it come down, and how steep is it there
  let x=B.x,y=B.y-.6,vy=B.vy,t=0;while(t<2.4){t+=.03;x+=B.vx*.03;vy-=G*.03;y+=vy*.03;const q=gy(x);if(q>-1e8&&y<q){const n=gy(x+.7),p=gy(x-.7);want=n>-1e8&&p>-1e8?clamp(Math.atan2(n-p,1.4),-.9,.7)+.07:.12;break;}}go=t>.9?0:1;}
 const e=a-want+B.w*.2;let lean=clamp(e*2.6*k,-1,1);
 const ball=T.objs.filter(o=>o.k==='ball'&&o.x-B.x>-.6).sort((p,q)=>p.x-q.x)[0];if(ball&&on){const d=ball.x-B.x,away=()=>{for(let tt=0,v=Math.max(0,B.vx),x=0;x<d+4&&tt<5;tt+=.04){v=Math.min(9,v+6.2*.04);x+=v*.04;const s=Math.sin((B.t+tt)*BW+ball.ph)*BA,bx=d+Math.sin(s)*ball.L,by=ball.y-Math.cos(s)*ball.L-B.y+.7;if(Math.abs(bx-x)<1.6&&by<2.5)return false;}return true;};if(d<16&&d>4.5){const lim=Math.sqrt(2*4.4*Math.max(0,d-5));if(mem.go===ball){}else if(d<6.6&&B.vx<2.2){const ok=mem.go===ball||away();if(ok)mem.go=ball;go=ok||d>5.9?1:0;brake=ok?0:d<5.9?1:0;if(d>5.9&&!ok&&B.vx>1.1){go=0;brake=1;}}else if(B.vx>lim){go=0;brake=B.vx>lim+.4?1:0;}}}
 if(on&&a>.75&&B.w>0&&!B.lp)go=0;if(B.lp===1||B.lp===2){go=1;lean=0;}
 return {go,brake,lean};}
const STARS=[];
Object.assign(exports,{BW,BA,DT,R,LX,LY,HEAD,TRACKS,WORLDS,track,rider,place,step,bot,wheel,headAt,mvY,clamp});
