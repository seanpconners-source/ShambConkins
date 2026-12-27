// Louder Than Hell: the land. It is pulled along the rail (metal/rail.js) ring by ring: ground, walls, a roof when there is one; towers for a town,
// rocks for space. Built in pieces of 48 m ahead of us and thrown away behind. What lives there (deco: landmarks, falls of sand or lava, giants on
// the horizon, flocks, crowds, searchlights) is drawn by metal/scene.js from the lists made here.
//   const W=makeWorld(St,tex,k); W.at(s,x,y) -> world; W.frame(s); W.ensure(m); W.draw(m,B,t); W.turn(seg,ox); W.deco(fn)
// tex = {ground,side,tower,sky} textures of the place + liquid(name) + cloud()
const RL=require('src/engines/metal/rail.js');const CH=48,STEP=6,PI=Math.PI,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k;
const h2=(i,j)=>{let n=Math.imul(i|0,374761393)+Math.imul(j|0,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296;};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b);return lerp(lerp(h2(i,j),h2(i+1,j),u),lerp(h2(i,j+1),h2(i+1,j+1),u),v);};
const rng=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
// grids of points -> one mesh with soft normals
function geo(){const P=[],N=[],U=[],C=[],I=[];const G={P,N,U,C,I,
 // rows[i][j] = [x,y,z,u,v,shade]; flip turns the lit side round
 grid(rows,flip=1){const a0=P.length/3,m=rows[0].length;for(let i=0;i<rows.length;i++)for(let j=0;j<m;j++){const p=rows[i][j],a=rows[Math.max(0,i-1)][j],b=rows[Math.min(rows.length-1,i+1)][j],c=rows[i][Math.max(0,j-1)],d=rows[i][Math.min(m-1,j+1)],ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-c[0],vy=d[1]-c[1],vz=d[2]-c[2];let nx=(uy*vz-uz*vy)*flip,ny=(uz*vx-ux*vz)*flip,nz=(ux*vy-uy*vx)*flip;const l=Math.hypot(nx,ny,nz)||1;P.push(p[0],p[1],p[2]);N.push(nx/l,ny/l,nz/l);U.push(p[3],p[4]);const s=clamp(p[5]*255,0,255);C.push(s,s,s,255);}
  for(let i=0;i<rows.length-1;i++)for(let j=0;j<m-1;j++){const k=a0+i*m+j;I.push(k,k+1,k+m,k+1,k+m+1,k+m);}},
 quad(a,b,c,d,uv,sh=1,tint=null){const k=P.length/3,ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;[a,b,c,d].forEach((p,i)=>{P.push(p[0],p[1],p[2]);N.push(nx/l,ny/l,nz/l);U.push(uv[i*2],uv[i*2+1]);const s=clamp(sh*255,0,255);C.push(tint?tint[0]*s:s,tint?tint[1]*s:s,tint?tint[2]*s:s,255);});I.push(k,k+1,k+2,k,k+2,k+3);},
 out(){return {pos:new Float32Array(P),nrm:new Float32Array(N),uv:new Float32Array(U),col:new Uint8Array(C),idx:P.length/3>65535?new Uint32Array(I):new Uint16Array(I)};}};return G;}
const STEPS={skull:1,forge:1,swamp:0,ice:2,chrome:0,void:0};
function makeWorld(St,tex,k){const {R}=St,S=require('src/engines/metal/sim.js').stage(k),L=S.L,style=STEPS[L.place]??0,look=L.look||{},DEC=new Set(L.deco||[]);
 const rails={};let seg='main',prev=null,s0=0;rails.main=RL.buildRail(S.segs.main.rail,undefined,S.segs.main.end?0:4200);const chunks=new Map();let rockM=null;
 const lumps=()=>rockM||(rockM=[0,1,2].map(q=>{const g=geo(),r=rng(q*77+5),rows=[];for(let i=0;i<=8;i++){const row=[];for(let j=0;j<=12;j++){const a=i/8*PI,b=j%12/12*PI*2,d=.78+.44*vn(Math.sin(a)*Math.cos(b)*2.2+q*9+20,Math.cos(a)*2.2+Math.sin(a)*Math.sin(b)*2+30);row.push([Math.sin(a)*Math.cos(b)*d,Math.cos(a)*d,Math.sin(a)*Math.sin(b)*d,j/6,i/4,.62+.38*(1-i/8)]);}rows.push(row);}g.grid(rows,1);void r;return R.mesh(g.out());}));
 const put=(S1,s,x,y)=>RL.put(S1,s,x,y);
 // the outline of one wall at metre s: [[x (outward), y], ...] from the foot to the edge
 const sdOf=()=>0;let sd=0;void sdOf;
 function side(e,s,d){const nW=style===1?8:6,L1=[],tall=e.cl&&e.cl<50?Math.max(e.wh,e.cl+1):e.wh,H=tall*(1+e.rough*(e.cl?0:.55)*(vn(s*.035+sd,d*7+20)-.35))+e.pit;let ledge=0;for(let j=0;j<=nW;j++){const h=j/nW,n1=vn(s*.09+j*.4+sd,j*1.3+d*31);let x;if(style===1&&e.rough>.3){ledge+=(j%2?.02:.3)*(j?1:0)*(e.sl+3);x=e.gw+ledge+e.rough*(n1*5.4-2.1)*Math.min(1,h*3);}else if(style===2&&e.rough>.1)x=e.gw+e.sl*Math.pow(h,1.2)+e.rough*((Math.abs(Math.sin(s*.26+d))*2.4)-1.2+n1*2)*Math.min(1,h*2+.2);else x=e.gw+e.sl*Math.pow(h,1.35)+e.rough*(n1*5-2)*Math.min(1,h*2);L1.push([Math.max(e.gw*.9,x),-e.pit+H*(style===1&&e.rough>.3?(Math.floor(j/2)*2+(j%2)*1.86)/nW*(nW/(nW)) : h)]);}return L1;}
 // a box standing along the bent rail: across x0..x1, up y0..y1, along a..b
 function obox(g,S1,x0,x1,y0,y1,a,b,T,sh,{top=true,roof=null}={}){const p=(s,x,y)=>put(S1,s,x,y),u=T,W=x1-x0,D=b-a,H=y1-y0;const f=(A,B,C,E,w,q)=>g.quad(A,B,C,E,[0,H/u,w/u,H/u,w/u,0,0,0],q);f(p(a,x0,y0),p(a,x1,y0),p(a,x1,y1),p(a,x0,y1),W,sh);if(x0>0)f(p(b,x0,y0),p(a,x0,y0),p(a,x0,y1),p(b,x0,y1),D,sh*.86);else f(p(a,x1,y0),p(b,x1,y0),p(b,x1,y1),p(a,x1,y1),D,sh*.86);if(top)(roof||g).quad(p(a,x0,y1),p(a,x1,y1),p(b,x1,y1),p(b,x0,y1),[0,0,W/u,0,W/u,D/u,0,D/u],sh*.6);}
 function build(name,i){const S1=rails[name],sg=S.segs[name],id=(name==='main'?0:name==='l'?3000:6000)+i,r=rng(id*7919+k.length*131+k.charCodeAt(1)*17),a=i*CH,E0=RL.envAt(sg,a+CH/2),ch={i,name,parts:[],deco:[],E:E0};const GR=geo(),WA=geo(),TO=geo();
  const ends=S.segs[name].end&&a+CH>S1.len?S1.len:a+CH;if(ends<=a)return ch;
  const rings=[];for(let s=a;s<ends-.01;s+=STEP)rings.push(s);rings.push(ends);const es=rings.map(s=>RL.envAt(sg,s)),fr=rings.map(s=>RL.frame(S1,s,{p:[0,0,0],r:[0,0,0],u:[0,0,0],f:[0,0,0]}));
  const pt=(q,x,y,u,v,sh)=>{const f=fr[q];return [f.p[0]+f.r[0]*x+f.u[0]*y,f.p[1]+f.r[1]*x+f.u[1]*y,f.p[2]+f.r[2]*x+f.u[2]*y,u,v,sh];};
  const sp=E0.space,dark=e=>e.cl&&e.cl<40?.62:1;sd=name==='main'?0:name==='l'?41:83;
  if(!sp){// ---- the floor
   const nG=10;GR.grid(rings.map((s,q)=>{const e=es[q],row=[],w=e.air?170:e.town===3?e.gw+.5:e.town?e.gw+20:e.gw+.6;for(let j=0;j<=nG;j++){const x=lerp(-w,w,j/nG),edge=Math.abs(x)/w,b=e.rough*(vn(x*.13+sd,s*.11)*1.5-.5)*clamp(edge*1.8-.5,0,1);row.push(pt(q,x,-e.pit+b,x/13,s/13,(.74+.26*(1-edge*edge))*dark(e)*(e.pit>4?.62:1)));}return row;}),-1);
   // ---- both sides: the lower part in the picture of the place, ledges and the land behind in plain rock
   for(const d of [-1,1]){if(E0.town&&E0.town!==3||E0.air)continue;const walls=rings.map((s,q)=>side(es[q],s,d)),nW=walls[0].length-1,cut=E0.hall||E0.town===3||E0.cl&&E0.cl<40?nW:style===1?5:4;
    const row=(q,j0,j1,T1)=>{const s=rings[q],e=es[q],L1=walls[q],out=[];let arc=0;for(let j=0;j<=nW;j++){const [x,y]=L1[j];if(j)arc+=Math.hypot(x-L1[j-1][0],y-L1[j-1][1]);if(j<j0||j>j1)continue;const n1=vn(s*.09+j*.4+sd,j*1.3+d*31),led=style===1&&j%2&&j>0;out.push(pt(q,d*x,y,s/T1,1-arc/T1,(.5+.5*Math.min(1,j/nW*1.7+.12))*dark(e)*(.8+.34*n1)*(led?.78:1)));}return out;};
    WA.grid(rings.map((s,q)=>row(q,0,cut,12)),d);const back=rings.map((s,q)=>{const e=es[q],r0=cut<nW?row(q,cut,nW,14):row(q,nW,nW,14),[lx,ly]=walls[q][nW];
     if(!(e.cl&&e.cl<50)){for(const [o,m] of [[10,.92],[26,1.18],[56,1.5],[110,1.7]]){const y=-e.pit+(ly+e.pit)*lerp(1,m*(.5+vn(s*.03+o,d*9+o)),clamp(e.out,0,1.2));r0.push(pt(q,d*(lx+o),y,s/14,-(y+o*.5)/14,.94-.0024*o+(vn(s*.07,o)-.5)*.2));}}else for(const o of [1,3,5,7])r0.push(pt(q,d*(lx+o),ly+o*.2,s/14,0,.3));return r0;});TO.grid(back,d);}
   // ---- a roof
   if(es.some(e=>e.cl&&e.cl<51.5)){const nC=8;TO.grid(rings.map((s,q)=>{const e=es[q],c=e.cl||52,w=e.gw+e.sl+5,row=[];for(let j=0;j<=nC;j++){const x=lerp(-w,w,j/nC),u=x/w,y=c+(e.hall?7*(1-Math.abs(u)):2.4*(1-u*u))-e.rough*2.4*(vn(x*.2+sd,s*.13)-.3);row.push(pt(q,x,Math.max(y,e.hi||0),x/12,s/12,.5+.12*vn(x,s*.2)));}return row;}),1);}
   if(E0.town&&E0.town!==3)town(GR,WA,TO,S1,a,ends,E0,r,ch);if(E0.town===3)trench(WA,TO,S1,a,ends,E0,r,ch);if(E0.hall)for(let s=a+8;s<ends-2;s+=16)for(const d of [-1,1])ch.deco.push({t:'pillar',s,x:d*(E0.gw-1.4),y:-.2,w:4.4,h:E0.cl+1});}
  if(name==='main'&&sg.end&&a<=S1.len&&a+CH>=S1.len-1)ch.fork=1;
  dress(ch,sg,S1,a,ends,E0,r);
  if(GR.I.length)ch.parts.push({m:R.mesh(GR.out()),t:E0.air?'cloud':'ground',un:E0.air?.9:.42});if(WA.I.length)ch.parts.push({m:R.mesh(WA.out()),t:'side',un:E0.town?.5:.34});if(TO.I.length)ch.parts.push({m:R.mesh(TO.out()),t:'tower',un:.34});return ch;}
 // streets: rows of towers left and right, gaps for the side streets, neon, advertising
 function town(GR,WA,TO,S1,a,b,E,r,ch){const near=E.town===2?15:17.5;for(const d of [-1,1]){let s=a+r()*3;while(s<b-6){if(r()<.13){s+=9+r()*5;continue;}const w=8+r()*7,dp=9+r()*8,x=near+r()*3,H=9+r()*r()*(E.tall||34)+(E.town===2?8:0),e=Math.min(b,s+w),x0=d>0?x:-x-dp,x1=x0+dp,sh=.66+r()*.3;obox(WA,S1,x0,x1,0,H,s,e,13,sh,{roof:TO});if(r()<.5){const q=.24+r()*.2,X0=lerp(x0,x1,q),X1=lerp(x0,x1,1-q);obox(TO,S1,X0,X1,H,H+3+r()*8,s+w*.2,e-w*.2,9,sh*.9);}if(r()<.3)ch.deco.push({t:'sign',s:s+w*.5,x:d*(x-.25),y:Math.min(H-3,4+r()*9),d,w:3+r()*2.4,n:r()*6|0});if(r()<.34)ch.deco.push({t:'neon',s,x:d*(x-.1),y:.5,h:Math.min(H,14+r()*10),c:r()*3|0});s=e+(r()<.4?1.2:.1);}
   for(let q=0;q<4;q++){const s1=a+q*12+r()*4,x=(near+17+r()*8),H=20+r()*(E.tall||34)*1.1,dp=12+r()*8,x0=d>0?x:-x-dp;obox(WA,S1,x0,x0+dp,0,H,s1,Math.min(s1+10+r()*4,s1+12),13,.55+r()*.2,{roof:TO});}for(let q=0;q<2;q++){const s1=a+q*24+r()*6,x=near+48+r()*22,H=34+r()*50,dp=20,x0=d>0?x:-x-dp;obox(WA,S1,x0,x0+dp,0,H,s1,s1+20,16,.45+r()*.15,{roof:TO});}}}
 function trench(WA,TO,S1,a,b,E,r,ch){for(const d of [-1,1]){for(let s=a+2;s<b-7;s+=7+r()*5){const y=1+r()*(E.wh-7),h=2+r()*5,out=.8+r()*2.2,x0=d>0?E.gw-out:-E.gw-.3,x1=d>0?E.gw+.3:-E.gw+out;obox(r()<.5?WA:TO,S1,x0,x1,y,y+h,s,s+4+r()*4,7,.6+r()*.35,{roof:TO});}for(let s=a+r()*8;s<b;s+=14+r()*8){const x=E.gw+4+r()*30,H=E.wh+3+r()*16,dp=8+r()*8,x0=d>0?x:-x-dp;obox(WA,S1,x0,x0+dp,E.wh-1,H,s,s+9,10,.55+r()*.25,{roof:TO});}ch.deco.push({t:'valve',s:a+r()*CH,x:d*(E.gw-.4),y:3+r()*10,c:1});}}
 // what stands, runs, flies and glows beside the way
 function dress(ch,sg,S1,a,b,E,r){const D=ch.deco,open=E.gw>30,add=(t,o)=>D.push({t,s:a+r()*(b-a),...o});if(E.space){for(let i=0;i<9;i++){const q=r()*PI*2,R0=17+r()*r()*80,z=2+r()*r()*13;add('stone',{x:Math.cos(q)*R0*1.2,y:6+Math.sin(q)*R0,r:z,m:r()*3|0,w:(r()-.5)*.6,q:r()*6});}if(r()<.4)add('wreck',{x:(r()<.5?-1:1)*(18+r()*20),y:-6+r()*24,h:14+r()*16,i:r()*2|0,roll:(r()-.5)*1.6});return;}
  if(E.air){for(let i=0;i<9;i++){const d=r()<.5?-1:1,up=r()<.3;add('cloud',{x:d*(up?10+r()*70:22+r()*r()*80),y:up?24+r()*16:-22+r()*16,w:30+r()*46,n:r()*3|0});}for(let i=0;i<2;i++)add('cloud',{x:(r()-.5)*26,y:r()*14,w:16+r()*14,n:r()*3|0,a:.34});add('flock',{x:(r()-.5)*90,y:14+r()*20,n:3+r()*4|0,q:r()*9});return;}const cave=E.cl&&E.cl<40;
  if(DEC.has('prop')&&!cave&&!E.town)for(let i=0;i<(open?6:2);i++){const q=r()<.5?0:1,d=r()<.5?-1:1,x=open?15+r()*r()*60:E.gw+E.sl+3+r()*12,h=q?6+r()*6:9+r()*(open?16:9);add('prop',{x:d*x,y:open?-.4:E.wh*.8*(E.out||1)-E.pit*0,h,i:q,flat:1});}
  if(open&&!E.town&&r()<.55)add('pillar',{x:(r()<.5?-1:1)*(15+r()*30),y:-.4,w:5+r()*4,h:20+r()*18});
  // a gigantic gate right over the way, far above our heads
  if(!cave&&!E.town&&r()<(open?.26:.2))D.push({t:'gate',s:a+20,x:0,y:-E.pit-.5,w:open?74:56,h:open?56:46});if(E.town&&r()<.24&&E.town!==3)D.push({t:'gate',s:a+20,x:0,y:-.4,w:50,h:34});
  for(const n of ['sandfall','lavafall','acidfall','icefall'])if(DEC.has(n)&&!E.town&&!open&&r()<.7){const d=r()<.5?-1:1,H=(cave?E.cl:E.wh*.9)+E.pit;{const at1=a+r()*(b-a),e1=RL.envAt(sg,at1),w1=4+r()*5;D.push({t:'fall',s:at1,n:n.slice(0,-4),d,y:-E.pit,h:H,x:d*E.gw,w:w1,P:[side(e1,at1-w1/2,d),side(e1,at1+w1/2,d)],s1:at1-w1/2,s2:at1+w1/2});}}
  if(DEC.has('flock')&&r()<.35)add('flock',{x:(r()-.5)*70,y:20+r()*24,n:7+r()*8|0,q:r()*9});if(DEC.has('crowd')&&!cave&&r()<.8)for(const d of [-1,1])D.push({t:'crowd',s:a,x:d*(E.gw+(E.sl||0)+1.5),y:E.town===3?E.wh:open?-.2:E.wh*.9-E.pit,d,len:CH});
  if(DEC.has('spot')&&!cave&&r()<.6)add('spot',{x:(r()<.5?-1:1)*(24+r()*40),y:0,q:r()*6,c:r()*3|0});if(DEC.has('geyser')&&r()<.5)add('geyser',{x:(r()<.5?-1:1)*(E.gw*(.6+r()*.3)),y:-E.pit,q:r()*5});
  if(cave)for(let i=0;i<2;i++)add('glow',{x:(r()<.5?-1:1)*(E.gw-.6),y:2+r()*7,q:r()*6});if(DEC.has('bubbles')&&r()<.8)add('bubble',{x:(r()-.5)*E.gw*1.6,y:-E.pit,q:r()*4});if(DEC.has('vines')&&(cave||r()<.4))add('vine',{x:(r()<.5?-1:1)*(6+r()*6),y:cave?E.cl:22,h:6+r()*5,w:1.6+r()});}
 const free=c=>{for(const p of c.parts)R.freeMesh(p.m);};
 const key=(n,i)=>n+i;let first=true;
 const W={rails,L,get rail(){return rails[seg];},get seg(){return seg;},geo,lumps,
  frame:(m,o)=>RL.frame(rails[seg],m-s0,o),at:(m,x,y,o)=>RL.put(rails[seg],m-s0,x,y,o),env:m=>RL.envAt(S.segs[seg],Math.max(0,m-s0)),
  // go straight to a place in the stage (checkpoint, a cutscene)
  go(n,at,s1){if(n!=='main'&&!rails[n])W.turn(n,n==='l'?-6.6:n==='r'?6.6:0,s1);seg=n;s0=at;},
  turn(n,ox,s1){const M=rails.main,m1=s1??M.len,f=RL.frame(M,m1),p=RL.put(M,m1,ox,0);if(s1!=null){for(const c of chunks.values())free(c);chunks.clear();first=true;}rails[n]=RL.buildRail(S.segs[n].rail,{p,yaw:f.yaw,pitch:f.pitch},4200);prev={seg:'main',till:60};seg=n;},
  set s0(v){s0=v;},get s0(){return s0;},
  // pieces for m-40 .. m+far; at most `n` new ones per call
  ensure(m,far=250,n=1){const s=m-s0,i0=Math.floor((s-36)/CH),i1=Math.floor((s+far)/CH);if(first){n=99;first=false;}for(let i=Math.max(seg==='main'?-9:0,i0);i<=i1&&n>0;i++)if(!chunks.has(key(seg,i))){if(S.segs[seg].end&&i*CH>=rails[seg].len)break;chunks.set(key(seg,i),build(seg,i));n--;}for(const [q,c] of chunks)if(c.name===seg?c.i<i0||c.i>i1+4:!(prev&&prev.seg===c.name&&s<prev.till&&c.i*CH>rails[c.name].len-130)){free(c);chunks.delete(q);}return n;},
  list(){return [...chunks.values()];},
  draw(m,T,dark){const s=m-s0;for(const c of chunks.values()){if(c.name===seg&&(c.i*CH>s+270))continue;for(const p of c.parts)R.draw(p.m,ID,{tex:T(p.t),unlit:p.un*(1-dark*.45)});}},
  // every living thing beside the way that can be seen: fn(d, metres ahead)
  deco(m,fn){const s=m-s0;for(const c of chunks.values()){if(c.name!==seg)continue;for(const d of c.deco){const z=d.s-s;if(z>-14&&z<255)fn(d,z,c);}}},
  free(){for(const c of chunks.values())free(c);chunks.clear();if(rockM)for(const m of rockM)R.freeMesh(m);}};return W;}
const ID=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
Object.assign(exports,{makeWorld,geo,vn,h2,rng,CH});
