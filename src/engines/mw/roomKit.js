"use strict";
// City game: a general room builder for the walk-in places that are made from room DATA (src/engines/mw/interiors.js):
// Mom & Dad's upstairs, basement, garage and deck, and any room after them. A room lists its textures (slots from
// src/data/cityTextures.js: a GPT picture replaces the painted stand-in of the same name), extra floor zones (tile in the
// baths), openings in the outer walls (windows, sliders, doors, a garage door), partition walls with door gaps and the
// furniture (items: [kind, lx0, lz0, lx1, lz1, solid, opts]). Everything is in the room's local coordinates (lx 0 = its
// west wall, or the east wall when r.mirror; lz 0 = the street side), like houseInterior.js.
const WB=require("src/engines/mw/world.js");
const IN=require("src/engines/mw/interiors.js");
const {geo,quad,boxP,walls,cyl,bake,canvas}=WB;

// ---------------------------------------------------------------- painted stand-ins (what GPT's pictures replace)
const noise=(g,w,h,n,a,sz=2)=>{for(let i=0;i<n;i++){const v=(Math.random()-.5)*a;g.fillStyle=v>0?`rgba(255,255,255,${v})`:`rgba(0,0,0,${-v})`;g.fillRect(Math.random()*w,Math.random()*h,sz,sz);}};
const flatTex=(col,n=3000,a=.05,sz=2)=>()=>{const [c,g]=canvas(256);g.fillStyle=col;g.fillRect(0,0,256,256);noise(g,256,256,n,a,sz);return c;};
const carpet=col=>()=>{const [c,g]=canvas(256);g.fillStyle=col;g.fillRect(0,0,256,256);noise(g,256,256,16000,.14,1.5);return c;};
function tile(col,grout,n=4,{wood=false}={}){return ()=>{const [c,g]=canvas(512);g.fillStyle=grout;g.fillRect(0,0,512,512);const s=512/n;
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){const t=(Math.random()-.5)*14;g.fillStyle=shade(col,t);g.fillRect(i*s+3,j*s+3,s-6,s-6);}noise(g,512,512,5000,.05);if(wood)void 0;return c;};}
function planks(cols,w=512/8,{gap='rgba(0,0,0,.45)',grain=true}={}){return ()=>{const [c,g]=canvas(512);const n=Math.round(512/w);
 for(let i=0;i<n;i++){let y=-Math.random()*300;while(y<512){const l=140+Math.random()*240,col=cols[Math.floor(Math.random()*cols.length)];g.fillStyle=shade(col,(Math.random()-.5)*16);g.fillRect(i*w,y,w,l);
   if(grain)for(let k=0;k<6;k++){g.fillStyle='rgba(0,0,0,.06)';g.fillRect(i*w+Math.random()*w,y,1.5,l);}g.fillStyle=gap;g.fillRect(i*w,y,w,2);y+=l;}g.fillStyle=gap;g.fillRect(i*w,0,2,512);}return c;};}
function shade(hex,t){const n=parseInt(hex.slice(1),16),r=(n>>16)+t,gg=((n>>8)&255)+t,b=(n&255)+t;return `rgb(${r|0},${gg|0},${b|0})`;}
function siding(col){return ()=>{const [c,g]=canvas(256);g.fillStyle=col;g.fillRect(0,0,256,256);for(let y=0;y<256;y+=21){g.fillStyle='rgba(0,0,0,.2)';g.fillRect(0,y+18,256,3);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(0,y,256,2);}noise(g,256,256,1500,.05);return c;};}
// every painted stand-in this builder knows (slot id -> painter); houseInterior's home-* painters too
const HP=require("src/engines/mw/houseInterior.js").PAINTERS;
const PAINTERS={
 'home-floor':HP.oakTex,'home-wall':HP.wallTex,'home-accent':HP.accentTex,'home-ceil':HP.ceilTex,'home-carpet':HP.carpetTex,'home-door':HP.doorTex,'home-view':HP.viewTex,
 'md-carpet':carpet('#c4b8a4'),'md-tile':tile('#d9d6d0','#a7a39c',4),'md-lvp':planks(['#8b7b6a','#7c6d5e','#9a8a78'],512/6),'md-concrete':flatTex('#9c9a95',9000,.12),
 'md-garagefloor':flatTex('#8f9396',12000,.1,1.5),'md-drywall':flatTex('#ece9e2',1500,.04),'md-deck':planks(['#6e4f3a','#7a5842','#65493a'],512/9,{gap:'rgba(20,10,5,.75)'}),'md-siding':siding('#5f6e4e'),
};

// ---------------------------------------------------------------- build
function buildRoom(R,r,art={}){
 const SL=require("src/data/cityTextures.js").SLOTS,per=k=>(SL[k]&&SL[k].m)||[2,2];
 const W=r.W,D=r.D,H=r.H,T=r.tex||{},MIR=!!r.mirror,X=lx=>r.x0+(MIR?W-lx:lx),Z=lz=>r.z0+D-lz,mn=n=>MIR?[-n[0],n[1],n[2]]:n,lo=(a,b)=>Math.min(X(a),X(b)),hi=(a,b)=>Math.max(X(a),X(b));
 const G={};const g=k=>G[k]||(G[k]=geo());const col=(a,b,c,d=255)=>[a,b,c,d];
 const wallK=T.wall||'home-wall',floorK=T.floor||'home-floor',ceilK=T.ceil||'home-ceil',viewK=r.view||'home-view';
 const box=(lx0,y0,lz0,lx1,y1,lz1,c)=>boxP(g('plain'),lo(lx0,lx1),y0,Z(Math.max(lz0,lz1)),hi(lx0,lx1),y1,Z(Math.min(lz0,lz1)),c);
 const tbox=(k,lx0,y0,lz0,lx1,y1,lz1,{top=null}={})=>{const [su,sv]=per(k);walls(g(k),lo(lx0,lx1),Z(lz1),hi(lx0,lx1),Z(lz0),y0,y1,su,sv,[255,255,255,255],{v0:0});
  if(top){const [tu,tv]=per(top),x0=lo(lx0,lx1),x1=hi(lx0,lx1),z0=Z(lz1),z1=Z(lz0);quad(g(top),[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0],[[x0/tu,z1/tv],[x1/tu,z1/tv],[x1/tu,z0/tv],[x0/tu,z0/tv]]);}};
 const cyl0=(lx,y0,lz,r0,r1,h,n,c,o)=>cyl(g('plain'),X(lx),y0,Z(lz),r0,r1,h,n,c,o);
 const glowC=(lx,y,lz,rr,c)=>cyl(g('glow'),X(lx),y,Z(lz),rr,rr,.01,12,c,{cap:true});
 // a quad facing n (world), whatever order its corners come in
 const quadN=(k,pts,n,uv,c=[255,255,255,255])=>{const [a,b,c2,d]=pts,e1=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],e2=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],cr=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];
  if(cr[0]*n[0]+cr[1]*n[1]+cr[2]*n[2]>=0)quad(g(k),a,b,c2,d,n,uv,c);else quad(g(k),b,a,d,c2,n,[uv[1],uv[0],uv[3],uv[2]],c);};
 // a flat picture on a wall (one copy, or tiled by the slot's metres)
 const face=(k,lx,y,lz,w,h,n0,tile=false)=>{const n=mn(n0),p=[X(lx),y,Z(lz)],dx=n[2],dz=-n[0],[su,sv]=per(k),u=tile?w/su:1,v=tile?h/sv:1;
  quadN(k,[[p[0]-dx*w/2,p[1]-h/2,p[2]-dz*w/2],[p[0]+dx*w/2,p[1]-h/2,p[2]+dz*w/2],[p[0]+dx*w/2,p[1]+h/2,p[2]+dz*w/2],[p[0]-dx*w/2,p[1]+h/2,p[2]-dz*w/2]],n,[[0,v],[u,v],[u,0],[0,0]]);};
 const NN={l:[1,0,0],r:[-1,0,0],f:[0,0,-1],b:[0,0,1]};// inward normals (local, before mirroring)
 const wh=col(244,243,239),trim=col(236,235,230);
 // ---- floor (+ zones), ceiling
 const fl=(k,x0,z0,x1,z1,y)=>{const [fu,fv]=per(k),a=X(x0),b=X(x1),za=Z(z0),zb=Z(z1);quadN(k,[[a,y,za],[b,y,za],[b,y,zb],[a,y,zb]],[0,1,0],[[x0/fu,z0/fv],[x1/fu,z0/fv],[x1/fu,z1/fv],[x0/fu,z1/fv]]);};
 fl(floorK,0,0,W,D,0);for(const [x0,z0,x1,z1,k] of r.floors||[])fl(k,x0,z0,x1,z1,.004);
 if(!r.outdoor){const [cu,cv]=per(ceilK),a=X(0),b=X(W),za=Z(0),zb=Z(D);quadN(ceilK,[[a,H,za],[b,H,za],[b,H,zb],[a,H,zb]],[0,-1,0],[[0,0],[W/cu,0],[W/cu,D/cv],[0,D/cv]]);}
 // ---- outer walls: pieces round the holes (windows, sliders)
 const side={f:{p0:[0,0],p1:[W,0],len:W},b:{p0:[0,D],p1:[W,D],len:W},l:{p0:[0,0],p1:[0,D],len:D},r:{p0:[W,0],p1:[W,D],len:D}};
 const at=(s,t,y)=>{const S=side[s],k=t/S.len;return [X(S.p0[0]+(S.p1[0]-S.p0[0])*k),y,Z(S.p0[1]+(S.p1[1]-S.p0[1])*k)];};
 const [wu,wv]=per(wallK);
 const wallRun=(s,k,holes,hh=H)=>{const n=mn(NN[s]),piece=(t0,t1,y0,y1)=>{if(t1-t0<.001||y1-y0<.001)return;quadN(k,[at(s,t0,y0),at(s,t1,y0),at(s,t1,y1),at(s,t0,y1)],n,[[t0/wu,1-y0/wv],[t1/wu,1-y0/wv],[t1/wu,1-y1/wv],[t0/wu,1-y1/wv]]);};
  let t=0;for(const [a,b,y0,y1] of holes.slice().sort((p,q)=>p[0]-q[0])){piece(t,a,0,hh);piece(a,b,0,y0);piece(a,b,y1,hh);t=b;}piece(t,side[s].len,0,hh);};
 const ops=r.openings||[];
 for(const s of ['f','b','l','r']){const e=(r.edges&&r.edges[s])||'wall';if(e==='none')continue;
  if(e==='rail'){railing(s);continue;}
  const holes=ops.filter(o=>o[0]===s&&(o[5]==='win'||o[5]==='slider')).map(o=>[o[1],o[2],o[3],o[4]]);wallRun(s,wallK,holes,e==='house'?3.2:H);}
 // windows / sliders: the view picture just outside + white frames; doors: the door picture on the wall; garage door
 for(const [s,a,b,y0,y1,kind] of ops){const n=mn(NN[s]),out=[-n[0]*.04,0,-n[2]*.04],P=(t,y)=>{const p=at(s,t,y);return [p[0]+out[0],p[1],p[2]+out[2]];};
  const ow=r.outdoor&&r.edges&&r.edges[s]==='house';
  if(kind==='win'||kind==='slider'){
   if(!ow){const len=side[s].len,u0=(a/len)*.8+.1,u1=(b/len)*.8+.1;quadN('view',[P(a,y0),P(b,y0),P(b,y1),P(a,y1)],n,[[u0,1-y0/3.2],[u1,1-y0/3.2],[u1,1-y1/3.2],[u0,1-y1/3.2]]);}
   else quadN('plain',[P(a,y0),P(b,y0),P(b,y1),P(a,y1)],n,[[0,1],[1,1],[1,0],[0,0]],col(26,30,34));
   frame(s,a,b,y0,y1,kind==='slider'?2:(b-a>1.6?2:1));}
  else if(kind==='door'){const m=(a+b)/2,io={f:[m,.012],b:[m,D-.012],l:[.012,m],r:[W-.012,m]}[s];face('home-door',io[0],1.03,io[1],b-a,2.05,NN[s]);}
  else if(kind==='garage'&&s==='f'){for(let i=0;i<4;i++){const y=i*y1/4;box(a,y,0,b,y+y1/4-.03,.05,col(232,231,226));}box((a+b)/2-.15,.9,.05,(a+b)/2+.15,.96,.1,col(60,60,60));box(a-.08,0,0,a,y1+.08,.06,trim);box(b,0,0,b+.08,y1+.08,.06,trim);box(a,y1,0,b,y1+.08,.06,trim);}}
 function toL([x,,z]){const lx=x-r.x0;return [MIR?W-lx:lx,r.z0+D-z];}
 function frame(s,a,b,y0,y1,splits){const t=.05,L0=toL(at(s,a,0)),L1=toL(at(s,b,0)),alongX=s==='f'||s==='b',dep=s==='f'||s==='l'?[0,.07]:[-.07,0];
  const bx=(u0,v0,u1,v1)=>{if(alongX)box(Math.min(u0,u1),v0,L0[1]+dep[0],Math.max(u0,u1),v1,L0[1]+dep[1],wh);else box(L0[0]+dep[0],v0,Math.min(u0,u1),L0[0]+dep[1],v1,Math.max(u0,u1),wh);};
  const A=alongX?L0[0]:L0[1],B=alongX?L1[0]:L1[1];bx(A-t,y0-t,B+t,y0);bx(A-t,y1,B+t,y1+t);bx(A-t,y0,A,y1);bx(B,y0,B+t,y1);for(let i=1;i<splits;i++){const m=A+(B-A)*i/splits;bx(m-.025,y0,m+.025,y1);}}
 function railing(s){const S=side[s],n=Math.max(2,Math.round(S.len/.12));const L0=toL(at(s,0,0)),L1=toL(at(s,S.len,0)),alongX=s==='f'||s==='b';
  const bx=(u0,u1,y0,y1,w=.045)=>{if(alongX)box(u0,y0,L0[1]-w,u1,y1,L0[1]+w,wh);else box(L0[0]-w,y0,u0,L0[0]+w,y1,u1,wh);};
  const A=alongX?L0[0]:L0[1],B=alongX?L1[0]:L1[1];bx(Math.min(A,B),Math.max(A,B),.98,1.05,.06);bx(Math.min(A,B),Math.max(A,B),.08,.13);
  for(let i=0;i<=n;i++){const u=A+(B-A)*i/n;bx(u-.02,u+.02,.13,.98,.02);}for(let u=Math.min(A,B);u<=Math.max(A,B)+.01;u+=1.6)bx(u-.06,u+.06,0,1.12,.06);
  // posts under the deck edge + the boards' fascia
  if(r.outdoor){if(alongX)box(Math.min(A,B),-.25,L0[1]-.05,Math.max(A,B),0,L0[1]+.05,col(96,70,52));else box(L0[0]-.05,-.25,Math.min(A,B),L0[0]+.05,0,Math.max(A,B),col(96,70,52));}}
 // ---- partitions with door gaps: wall boxes, a header over each gap, white trim round it
 for(const p of r.parts||[]){for(const q of IN.partPieces(p))tbox(wallK,q[0],0,q[1],q[2],H,q[3]);
  const [x0,z0,x1,z1,gaps=[]]=p,alongX=x1-x0>=z1-z0;
  for(const [g0,g1] of gaps){if(alongX){tbox(wallK,g0,2.08,z0,g1,H,z1);box(g0-.06,0,z0-.02,g0,2.12,z1+.02,trim);box(g1,0,z0-.02,g1+.06,2.12,z1+.02,trim);box(g0-.06,2.06,z0-.02,g1+.06,2.12,z1+.02,trim);}
   else{tbox(wallK,x0,2.08,g0,x1,H,g1);box(x0-.02,0,g0-.06,x1+.02,2.12,g0,trim);box(x0-.02,0,g1,x1+.02,2.12,g1+.06,trim);box(x0-.02,2.06,g0-.06,x1+.02,2.12,g1+.06,trim);}}}
 // ---- skirting round the outer walls (indoors)
 if(!r.outdoor)for(const [a,b,c2,d] of [[0,0,.02,D],[W-.02,0,W,D],[0,D-.02,W,D],[0,0,W,.02]])box(a,0,b,c2,.1,d,trim);
 // ---- the outdoor backdrop: the view picture on three big panels round the deck + a lawn far below
 if(r.backdrop){const far=28,hh=16,yb=-6,cx=W/2,P=(lx,lz,y)=>[X(lx),y,Z(lz)];
  quadN('view',[P(cx-far,D+far*.6,yb),P(cx+far,D+far*.6,yb),P(cx+far,D+far*.6,yb+hh),P(cx-far,D+far*.6,yb+hh)],mn([0,0,1]),[[0,1],[1,1],[1,0],[0,0]]);
  quadN('view',[P(cx-far,-2,yb),P(cx-far,D+far*.6,yb),P(cx-far,D+far*.6,yb+hh),P(cx-far,-2,yb+hh)],mn([1,0,0]),[[.0,1],[.35,1],[.35,0],[.0,0]]);
  quadN('view',[P(cx+far,D+far*.6,yb),P(cx+far,-2,yb),P(cx+far,-2,yb+hh),P(cx+far,D+far*.6,yb+hh)],mn([-1,0,0]),[[.65,1],[1,1],[1,0],[.65,0]]);
  box(-30,-3.4,D,W+30,-3.3,D+30,col(92,118,70));}
 if(r.outdoor&&r.edges&&r.edges.f==='house'){// the house's back wall above the slider: siding + the soffit
  box(-.3,3.2,-.4,W+.3,3.3,.02,col(240,240,236));}
 // ---- lights: two recessed cans per 3 m of room
 if(!r.outdoor)for(let x=1.2;x<W;x+=2.6)for(let z=1.4;z<D;z+=3)glowC(x,H-.01,z,.08,col(255,248,232));
 // ---- furniture
 const F=FURN({box,tbox,cyl0,face,glowC,col,wh,H,D,W,X,Z,g});
 for(const it of r.items||[]){const f=F[it[0]];if(f)f(it[1],it[2],it[3],it[4],it[6]||{});}
 // ---- textures
 const tex={},need=new Set([...Object.keys(G)]);for(const k of need){if(k==='plain'||k==='glow')continue;
  const key=k==='view'?viewK:k,src=art[key]||(PAINTERS[key]?PAINTERS[key]():null);tex[k]=src?R.texture(src,{repeat:k!=='view'&&key!=='home-door',mips:true}):R.white;}
 const meshes=[],glow=[];for(const [k,gg] of Object.entries(G)){const m=bake(R,gg);if(!m)continue;
  if(k==='view')glow.push({m,tex:tex.view,unlit:.9});else if(k==='glow')glow.push({m,tex:R.white,unlit:1});else meshes.push({m,tex:tex[k]||R.white,key:k});}
 return {meshes,glow,room:r};}

// ---------------------------------------------------------------- furniture: kind -> (lx0,lz0,lx1,lz1,opts) drawing
// boxes in local coords. opts: col, head/back side ('f' street side, 'b', 'l' lx0, 'r' lx1), y (wall things).
function FURN(K){const {box,cyl0,face,glowC,col,wh}=K;
 const sideBox=(x0,z0,x1,z1,s,th,y0,y1,c)=>{if(s==='f')box(x0,y0,z0,x1,y1,z0+th,c);else if(s==='b')box(x0,y0,z1-th,x1,y1,z1,c);else if(s==='l')box(x0,y0,z0,x0+th,y1,z1,c);else box(x1-th,y0,z0,x1,y1,z1,c);};
 const wood=col(110,78,52),dark=col(52,44,40),steel=col(178,180,182),white=col(236,236,232);
 return {
  bed(x0,z0,x1,z1,o){const c=o.col?col(...o.col):col(220,214,200),h=o.head||'r';box(x0,0,z0,x1,.32,z1,wood);box(x0+.03,.32,z0+.03,x1-.03,.55,z1-.03,white);box(x0+.02,.55,z0+.02,x1-.02,.6,z1-.02,c);
   sideBox(x0,z0,x1,z1,h,.08,0,1.15,wood);const pil=(a,b,c2,d)=>box(a,.6,b,c2,.72,d,white);
   if(h==='r'||h==='l'){const px=h==='r'?x1-.55:x0+.1,m=(z0+z1)/2;pil(px,z0+.12,px+.45,m-.05);pil(px,m+.05,px+.45,z1-.12);}else{const pz=h==='b'?z1-.55:z0+.1,m=(x0+x1)/2;pil(x0+.12,pz,m-.05,pz+.45);pil(m+.05,pz,x1-.12,pz+.45);}},
  nightstand(x0,z0,x1,z1){box(x0,0,z0,x1,.6,z1,wood);glowC((x0+x1)/2,.85,(z0+z1)/2,.12,col(255,232,190));cyl0((x0+x1)/2,.6,(z0+z1)/2,.05,.05,.25,6,dark);},
  dresser(x0,z0,x1,z1){box(x0,0,z0,x1,.9,z1,wood);for(let y=.2;y<.9;y+=.23)box(x0-.005,y,z0-.005,x1+.005,y+.012,z1+.005,col(80,56,38));},
  desk(x0,z0,x1,z1){box(x0,.72,z0,x1,.76,z1,wood);for(const [a,b] of [[x0,z0],[x1-.05,z0],[x0,z1-.05],[x1-.05,z1-.05]])box(a,0,b,a+.05,.72,b+.05,dark);box((x0+x1)/2-.25,.76,z0+.05,(x0+x1)/2+.25,1.1,z0+.08,col(30,30,34));},
  chair(x0,z0,x1,z1){box(x0,.42,z0,x1,.47,z1,dark);box(x0,.47,z0,x1,.95,z0+.05,dark);cyl0((x0+x1)/2,0,(z0+z1)/2,.03,.03,.42,6,dark);},
  armchair(x0,z0,x1,z1,o){const c=o.col?col(...o.col):col(110,92,78);box(x0,0,z0,x1,.42,z1,c);sideBox(x0,z0,x1,z1,o.back||'b',.2,.42,.9,c);box(x0,.42,z0,x0+.15,.62,z1,c);box(x1-.15,.42,z0,x1,.62,z1,c);},
  sofa(x0,z0,x1,z1,o){const c=o.col?col(...o.col):col(122,118,112);box(x0,0,z0,x1,.45,z1,c);sideBox(x0,z0,x1,z1,o.back||'l',.28,.45,.9,c);},
  sectional(x0,z0,x1,z1,o){const c=o.col?col(...o.col):col(90,86,82),b=o.back||'l';box(x0,0,z0,x1,.44,z1,c);sideBox(x0,z0,x1,z1,b,.3,.44,.88,c);sideBox(x0,z0,x1,z1,'b',.3,.44,.88,c);
   for(let z=z0+.4;z<z1-.6;z+=.75)box(x0+.32,.44,z,x0+.95,.56,z+.68,col(c[0]+12,c[1]+12,c[2]+12));},
  coffee(x0,z0,x1,z1){box(x0,.38,z0,x1,.44,z1,col(64,46,34));for(const [a,b] of [[x0,z0],[x1-.05,z0],[x0,z1-.05],[x1-.05,z1-.05]])box(a,0,b,a+.05,.38,b+.05,dark);},
  rug(x0,z0,x1,z1,o){box(x0,0,z0,x1,.012,z1,o.col?col(...o.col):col(160,140,120));},
  tv(x0,z0,x1,z1,o){const y=o.y||1.3,h=(Math.max(x1-x0,z1-z0))*.58;box(x0,y-h/2,z0,x1,y+h/2,z1,col(14,14,16));},
  tvWall(x0,z0,x1,z1,o){const y=o.y||1.4,h=Math.max(x1-x0,z1-z0)*.57;box(x0,y-h/2,z0,x1,y+h/2,z1,col(14,14,16));box(x0,.0,z0-.1,x1+.35,.5,z1+.1,dark);},
  art(x0,z0,x1,z1,o){const y=o.y||1.5;box(x0,y-.35,z0,x1,y+.35,z1,col(60,40,30));box(x0+(x1-x0>.2?.04:.006),y-.3,z0+(z1-z0>.2?.04:.006),x1-(x1-x0>.2?.04:0)+.004,y+.3,z1-(z1-z0>.2?.04:0)+.004,col(120,150,170));},
  bookcase(x0,z0,x1,z1){box(x0,0,z0,x1,1.9,z1,wood);for(let y=.35;y<1.9;y+=.38)for(let z=z0+.05;z<z1-.08;z+=.07)box(x0+.03,y,z,x1-.04,y+.22+Math.random()*.08,z+.05,col(60+Math.random()*140|0,50+Math.random()*90|0,40+Math.random()*80|0));},
  plant(x0,z0,x1,z1){const cx=(x0+x1)/2,cz=(z0+z1)/2;cyl0(cx,0,cz,.15,.12,.35,8,col(180,120,80));for(let i=0;i<5;i++)box(cx-.25+Math.random()*.2,.35,cz-.25+Math.random()*.2,cx+Math.random()*.25,.8+Math.random()*.4,cz+Math.random()*.25,col(50,110+Math.random()*40|0,50));},
  lamp(x0,z0,x1,z1){const cx=(x0+x1)/2,cz=(z0+z1)/2;cyl0(cx,0,cz,.12,.12,.03,8,dark);cyl0(cx,0,cz,.02,.02,1.5,6,dark);cyl0(cx,1.45,cz,.18,.2,.28,10,col(236,224,198),{cap:false});glowC(cx,1.46,cz,.17,col(255,236,196));},
  shelf(x0,z0,x1,z1){for(let y=.02;y<2;y+=.48)box(x0,y,z0,x1,y+.03,z1,col(150,150,150));for(const [a,b] of [[x0,z0],[x1-.04,z0],[x0,z1-.04],[x1-.04,z1-.04]])box(a,0,b,a+.04,2,b+.04,col(120,120,120));
   for(let y=.05;y<1.9;y+=.48)for(let k=0;k<3;k++){const a=x0+(x1-x0)*Math.random()*.6,b=z0+(z1-z0)*Math.random()*.6;box(a,y,b,a+Math.min(.4,(x1-x0)*.35),y+.2+Math.random()*.15,b+Math.min(.4,(z1-z0)*.35),col(150+Math.random()*80|0,120+Math.random()*60|0,80+Math.random()*40|0));}},
  hangRail(x0,z0,x1,z1){box(x0,1.75,z0,x1,1.78,z1,steel);for(let z=z0+.05;z<z1-.05;z+=.09)box(x0+.03,.9,z,x1-.03,1.72,z+.04,col(70+Math.random()*150|0,70+Math.random()*120|0,80+Math.random()*120|0));},
  vanity(x0,z0,x1,z1,o){box(x0,0,z0,x1,.82,z1,col(240,238,232));box(x0-.02,.82,z0-.02,x1+.02,.86,z1+.02,col(200,196,188));const n=o.double?2:1,lz=z1-z0>x1-x0;
   for(let i=0;i<n;i++){const f=(i+.5)/n;cyl0(lz?(x0+x1)/2:x0+(x1-x0)*f,.84,lz?z0+(z1-z0)*f:(z0+z1)/2,.17,.17,.03,12,white);}
   const mx=x1-x0<z1-z0;if(mx){const wx=x1>K.W-.2?x1-.01:x0;box(wx,1.15,z0+.1,wx+.01,1.95,z1-.1,col(190,205,215));}else{const wz=z1>K.D-.2?z1-.01:z0;box(x0+.1,1.15,wz,x1-.1,1.95,wz+.01,col(190,205,215));}},
  toilet(x0,z0,x1,z1){const cx=(x0+x1)/2,cz=(z0+z1)/2;cyl0(cx,0,cz,.18,.2,.4,12,white);box(x0+.05,.4,z0+.05,x1-.05,.75,z0+.2,white);box(x0+.05,.4,z1-.2,x1-.05,.75,z1-.05,white);},
  tub(x0,z0,x1,z1){box(x0,0,z0,x1,.55,z1,white);box(x0+.08,.4,z0+.08,x1-.08,.56,z1-.08,col(210,214,216));box(x0-.02,0,z0-.01,x0+.02,2.0,z1+.01,col(220,220,226,200));},
  shower(x0,z0,x1,z1){box(x0,0,z0,x1,.06,z1,col(225,225,222));for(const s of ['f','l'])sideBox(x0,z0,x1,z1,s,.02,.06,2.0,col(190,210,220,150));cyl0(x1-.15,1.9,z1-.15,.08,.08,.02,10,steel);},
  washer(x0,z0,x1,z1){box(x0,0,z0,x1,.9,z1,white);cyl0((x0+x1)/2,.45,(z0+z1)/2,.2,.2,.01,14,col(80,90,100));},
  dryer(x0,z0,x1,z1){box(x0,0,z0,x1,.9,z1,white);box(x0,.8,z0,x1,.9,z1,col(200,200,200));},
  stairHole(x0,z0,x1,z1){box(x0,-.02,z0,x1,.004,z1,col(30,26,24));},
  railing(x0,z0,x1,z1,o){const y=o.y||.95,alongX=x1-x0>=z1-z0;box(x0,y,z0,x1,y+.06,z1,col(150,98,58));
   for(let u=alongX?x0:z0;u<(alongX?x1:z1);u+=.13){if(alongX)box(u,0,z0,u+.03,y,z1,wh);else box(x0,0,u,x1,y,u+.03,wh);}},
  stairs(x0,z0,x1,z1){const n=12;for(let i=0;i<n;i++){const a=z0+(z1-z0)*i/n;box(x0,0,a,x1,(i+1)*K.H/n,a+(z1-z0)/n,col(150+(i%2)*10,140,126));}},
  poolTable(x0,z0,x1,z1){box(x0,.62,z0,x1,.8,z1,col(70,40,24));box(x0+.1,.8,z0+.1,x1-.1,.81,z1-.1,col(30,110,60));for(const [a,b] of [[x0+.1,z0+.1],[x1-.25,z0+.1],[x0+.1,z1-.25],[x1-.25,z1-.25]])box(a,0,b,a+.15,.62,b+.15,col(60,34,20));
   glowC((x0+x1)/2,K.H-.45,(z0+z1)/2,.35,col(255,236,190));box((x0+x1)/2-.01,K.H-.45,(z0+z1)/2-.01,(x0+x1)/2+.01,K.H,(z0+z1)/2+.01,dark);},
  bar(x0,z0,x1,z1){box(x0,0,z0,x1,1.05,z1,col(64,40,28));box(x0-.05,1.05,z0-.05,x1+.05,1.1,z1+.05,col(36,30,28));for(let z=z0+.1;z<z1-.1;z+=.12)box(x1-.01,1.45,z,x1,1.75,z+.08,col(60+Math.random()*120|0,40+Math.random()*60|0,20));box(x1-.3,1.4,z0,x1,1.43,z1,wood);},
  stool(x0,z0,x1,z1){const cx=(x0+x1)/2,cz=(z0+z1)/2;cyl0(cx,0,cz,.03,.03,.72,6,dark);cyl0(cx,.72,cz,.18,.18,.06,10,col(52,40,34));},
  dartboard(x0,z0,x1,z1,o){const y=o.y||1.7,cz=(z0+z1)/2;box(x0-.04,y-.3,cz-.3,x1,y+.3,cz+.3,col(20,20,20));box(x0-.06,y-.22,cz-.22,x1,y+.22,cz+.22,col(200,40,40));box(x0-.07,y-.1,cz-.1,x1,y+.1,cz+.1,col(30,120,50));},
  bengals(x0,z0,x1,z1,o){const y=o.y||1.5;for(let i=0;i<6;i++){const zz=z0+(z1-z0)*i/6;box(x0-.01,y-.4,zz,x1,y+.4,zz+(z1-z0)/6,i%2?col(20,20,20):col(251,79,20));}},
  fridge2(x0,z0,x1,z1){box(x0,0,z0,x1,1.75,z1,col(226,226,224));box(x0-.005,1.1,z0+.05,x1+.005,1.12,z1-.05,col(180,180,180));},
  furnace(x0,z0,x1,z1){box(x0,0,z0,x1,1.6,z1,col(190,190,186));box(x0+.2,1.6,z0+.2,x1-.2,2.4,z1-.2,col(170,170,170));},
  heater(x0,z0,x1,z1){cyl0((x0+x1)/2,0,(z0+z1)/2,(x1-x0)/2,(x1-x0)/2,1.5,14,col(200,200,196));},
  boxes(x0,z0,x1,z1){let y=0;for(let k=0;k<3;k++){const h=.3+Math.random()*.2;box(x0+Math.random()*.1,y,z0+Math.random()*.1,x1-Math.random()*.1,y+h,z1-Math.random()*.1,col(170,130,90));y+=h;}},
  xmas(x0,z0,x1,z1){box(x0,0,z0,x1,.6,z1,col(30,90,50));box(x0+.1,.6,z0+.1,x1-.1,1.1,z1-.1,col(190,40,40));},
  wbench(x0,z0,x1,z1){box(x0,.88,z0,x1,.93,z1,wood);for(const [a,b] of [[x0,z0],[x1-.06,z0],[x0,z1-.06],[x1-.06,z1-.06]])box(a,0,b,a+.06,.88,b+.06,dark);box(x1-.03,.93,z0,x1,1.8,z1,col(160,140,110));
   for(let z=z0+.1;z<z1-.1;z+=.18)box(x1-.07,1.2+Math.random()*.4,z,x1-.03,1.45+Math.random()*.2,z+.04,col(60,60,64));},
  bins(x0,z0,x1,z1){box(x0,0,z0,x1,1.0,(z0+z1)/2-.02,col(40,80,150));box(x0,0,(z0+z1)/2+.02,x1,1.0,z1,col(40,40,44));},
  bike(x0,z0,x1,z1){const cx=(x0+x1)/2;for(const z of [z0+.35,z1-.35])cyl0(cx,.35,z,.34,.34,.02,14,dark,{cap:false});box(cx-.02,.35,z0+.35,cx+.02,.8,z1-.35,col(30,90,160));},
  car(x0,z0,x1,z1,o){const c=o.paint?col(...o.paint):col(60,70,90);box(x0,.25,z0,x1,.9,z1,c);box(x0+.12,.9,z0+.9,x1-.12,1.38,z1-1.2,col(40,50,60));box(x0+.1,1.38,z0+1.0,x1-.1,1.45,z1-1.3,c);
   for(const [a,b] of [[x0-.02,z0+.65],[x1-.18,z0+.65],[x0-.02,z1-.95],[x1-.18,z1-.95]])box(a,0,b,a+.2,.62,b+.62,col(20,20,22));box(x0+.15,.55,z0-.01,x0+.45,.7,z0,col(240,240,220));box(x1-.45,.55,z0-.01,x1-.15,.7,z0,col(240,240,220));},
  grill(x0,z0,x1,z1){box(x0,0,z0,x1,.85,z1,col(40,40,42));box(x0+.05,.85,z0+.05,x1-.05,1.1,z1-.05,col(30,30,32));box(x1,.5,z0+.1,x1+.25,.85,z1-.1,steel);},
  patioTable(x0,z0,x1,z1){const cx=(x0+x1)/2,cz=(z0+z1)/2;cyl0(cx,.72,cz,(x1-x0)/2,(x1-x0)/2,.04,16,col(40,40,40));cyl0(cx,0,cz,.04,.04,.72,6,dark);cyl0(cx,.76,cz,.02,.02,1.3,6,col(200,200,200));cyl0(cx,1.8,cz,.05,1.2,.4,16,col(30,90,120),{cap:false});},
  patioChair(x0,z0,x1,z1){box(x0,.42,z0,x1,.47,z1,col(40,40,40));box(x0,.47,z1-.05,x1,.9,z1,col(40,40,40));for(const [a,b] of [[x0,z0],[x1-.04,z0],[x0,z1-.04],[x1-.04,z1-.04]])box(a,0,b,a+.04,.42,b+.04,col(40,40,40));},
  planter(x0,z0,x1,z1){box(x0,0,z0,x1,.5,z1,col(120,80,60));for(let i=0;i<6;i++)box(x0+Math.random()*(x1-x0)*.6,.5,z0+Math.random()*(z1-z0)*.6,x0+(x1-x0)*(.4+Math.random()*.6),.8+Math.random()*.3,z0+(z1-z0)*(.4+Math.random()*.6),col(60,130+Math.random()*50|0,60));},
 };}
Object.assign(exports,{buildRoom,PAINTERS,FURN});
