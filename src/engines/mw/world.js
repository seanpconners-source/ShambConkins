// Open-world city game: the 3D city built from mw/city.js. Everything is made here in code: canvas-painted textures
// (asphalt, sidewalk, brick, glass, stone, art deco, storefronts, roofs, water) and merged meshes, one per texture, so
// the whole downtown draws in ~25 draw calls. Landmarks get their own shapes: Carew Tower's setbacks, the Great American
// Tower's tiara, the P&G towers' hats, the Contemporary Arts Center's stacked boxes, City Hall's clock tower, the Tyler
// Davidson Fountain, the ballpark, the blue Roebling suspension bridge. Billboards show the commercials made for the
// Price Is Right show (show:ad-<id> pictures, shrunk). Street-name blades, shop signs and landmark signs come from one
// text atlas.
const C=require("src/engines/mw/city.js");
const FILL=require("src/engines/mw/fill.js");
const RK=require("src/engines/mw/roadKit.js");
const RP=require("src/engines/mw/ramps.js");
const TR=require("src/engines/mw/terrain.js");const SKI=require("src/engines/mw/ski.js");const AIRW=require("src/engines/mw/airWorld.js");const EEW=require("src/engines/mw/eeWorld.js");/* the hills, the East End */
const IW=require("src/engines/mw/indyWorld.js");const CW=require("src/engines/mw/chiWorld.js");const CTRY=require("src/engines/mw/country.js");/* the countryside between and round the halves */
const PL=require("src/engines/mw/places.js");const BZ=require("src/engines/mw/bizSigns.js");// shop names per area, the services (hospitals, police, gun + paint shops)// Gary + Chicago + the road north
const {seededRandom}=require("src/utils.js");

// ---------------------------------------------------------------- geometry buckets
function pivotOf(o){return o.rp||[(o.x0+o.x1)/2,(o.z0+o.z1)/2];}
// a growing list of plain numbers (.a = the typed array behind it, only the first .length are real): the map's ~4 million
// corners as ordinary lists took close to a gigabyte while it was built (Dec 28)
class NumList{constructor(T){this.T=T;this.a=new T(96);this.length=0;}
 room(n){if(this.length+n>this.a.length){const b=new this.T(Math.max(this.length+n,Math.ceil(this.a.length*1.6)));b.set(this.a);this.a=b;}}
 push(...v){this.room(v.length);for(const x of v)this.a[this.length++]=x;}
 p2(a,b){this.room(2);const q=this.a;let i=this.length;q[i++]=a;q[i++]=b;this.length=i;}
 p3(a,b,c){this.room(3);const q=this.a;let i=this.length;q[i++]=a;q[i++]=b;q[i++]=c;this.length=i;}
 p4(a,b,c,d){this.room(4);const q=this.a;let i=this.length;q[i++]=a;q[i++]=b;q[i++]=c;q[i++]=d;this.length=i;}
 full(){return this.a.subarray(0,this.length);}clear(){this.a=new this.T(0);this.length=0;}}
function geo(){return {P:new NumList(Float32Array),N:new NumList(Float32Array),U:new NumList(Float32Array),Cl:new NumList(Uint8Array),I:new NumList(Int32Array)};}
// RIG: while a number, new vertices are RIGID: terrain.js drape() lifts them all by that height (a building stands level
// on a slope instead of bending over the hill); g.A[v] = that height, NaN = follows the ground
let RIG=null;
function vtx(g,p,n,u,c){g.P.p3(p[0],p[1],p[2]);g.N.p3(n[0],n[1],n[2]);g.U.p2(u[0],u[1]);g.Cl.p4(c[0],c[1],c[2],c[3]??255);const v=g.P.length/3-1;
 if(RIG!==null||g.A){const A=g.A||(g.A=[]);while(A.length<v)A.push(NaN);A[v]=RIG===null?NaN:RIG;}return v;}
// build something standing on the ground at x0..x1, z0..z1: on a slope it is lifted as one piece to the middle height of
// the ground under it, and a stone foundation fills down to the lowest ground (the downhill side's basement wall)
const FOOT=[];/* every building footprint stand() raised (tests check none sits on a road) */
function stand(x0,z0,x1,z1,fn,fg){FOOT.push([x0,z0,x1,z1]);const f=TR.footprint(x0,z0,x1,z1);if(!(f.hi>.05)||RIG!==null){fn();return;}const base=(f.lo+f.hi)/2;RIG=base;
 try{fn();if(base-f.lo>.1&&fg)walls(fg,x0+.04,z0+.04,x1-.04,z1-.04,f.lo-base-.8,.05,3,3,[176,170,160,255]);}finally{RIG=null;}}
// a small thing (a tree, a parked car, a lamp) set down whole on the ground at (x,z): lifted as one piece instead of being
// cut up to follow the slope under it (that cutting had quadrupled the triangles of the wooded hills)
function rigAt(x,z,fn){if(RIG!==null){fn();return;}RIG=TR.terrainAt(x,z);try{fn();}finally{RIG=null;}}
function quad(g,a,b,c,d,n,uv=[[0,0],[1,0],[1,1],[0,1]],col=[255,255,255,255]){const i=vtx(g,a,n,uv[0],col),j=vtx(g,b,n,uv[1],col),k=vtx(g,c,n,uv[2],col),l=vtx(g,d,n,uv[3],col);g.I.push(i,j,k,i,k,l);}
function tri(g,a,b,c,col=[255,255,255,255],uv){const n=norm(cross(sub(b,a),sub(c,a)));const i=vtx(g,a,n,uv?uv[0]:[0,0],col),j=vtx(g,b,n,uv?uv[1]:[0,0],col),k=vtx(g,c,n,uv?uv[2]:[0,0],col);g.I.push(i,j,k);}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l);};
// a box's 4 walls (+ top) with texture coordinates in metres / (su,sv); faces outward
const AO_H=1.3,AO_K=.6;
function walls(g,x0,z0,x1,z1,y0,y1,su,sv,col,{top=false,topG=null,topS=10,v0=null}={}){
 const vb=v0!=null?v0:y0/sv,vt=vb+(y1-y0)/sv;
 // walls standing on the ground get darker toward their foot (baked contact shade, the bottom AO metres)
 const ao=y0<.25&&y1-y0>2.5?AO_H:0,ya=y0+ao,va=vb+ao/sv,dk=[col[0]*AO_K|0,col[1]*AO_K|0,col[2]*AO_K|0,col[3]??255];
 const side=(ax,az,bx,bz,n)=>{const L=Math.hypot(bx-ax,bz-az)/su;// canvas row 0 is the top: v runs down
  if(ao){const i=vtx(g,[ax,y0,az],n,[0,1-vb],dk),j=vtx(g,[bx,y0,bz],n,[L,1-vb],dk),k=vtx(g,[bx,ya,bz],n,[L,1-va],col),l=vtx(g,[ax,ya,az],n,[0,1-va],col);g.I.push(i,j,k,i,k,l);}
  quad(g,[ax,ya,az],[bx,ya,bz],[bx,y1,bz],[ax,y1,az],n,[[0,1-va],[L,1-va],[L,1-vt],[0,1-vt]],col);};
 side(x0,z1,x1,z1,[0,0,1]);side(x1,z1,x1,z0,[1,0,0]);side(x1,z0,x0,z0,[0,0,-1]);side(x0,z0,x0,z1,[-1,0,0]);
 if(top){const t=topG||g;quad(t,[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0],[[x0/topS,z1/topS],[x1/topS,z1/topS],[x1/topS,z0/topS],[x0/topS,z0/topS]],col);}}
function boxP(g,x0,y0,z0,x1,y1,z1,col){walls(g,x0,z0,x1,z1,y0,y1,1,1,col,{top:true});quad(g,[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0],undefined,col);}
// an oriented box (centre, half sizes, yaw) in the plain bucket
function obox(g,cx,cy,cz,hx,hy,hz,yaw,col){const c=Math.cos(yaw),s=Math.sin(yaw),P=(x,y,z)=>[cx+x*c+z*s,cy+y,cz-x*s+z*c],R=(x,z)=>[x*c+z*s,0,-x*s+z*c];
 const v=[[-hx,-hy,-hz],[hx,-hy,-hz],[hx,-hy,hz],[-hx,-hy,hz],[-hx,hy,-hz],[hx,hy,-hz],[hx,hy,hz],[-hx,hy,hz]].map(p=>P(...p));
 quad(g,v[3],v[2],v[6],v[7],R(0,1),undefined,col);quad(g,v[1],v[0],v[4],v[5],R(0,-1),undefined,col);quad(g,v[2],v[1],v[5],v[6],R(1,0),undefined,col);
 quad(g,v[0],v[3],v[7],v[4],R(-1,0),undefined,col);quad(g,v[7],v[6],v[5],v[4],[0,1,0],undefined,col);}
function cyl(g,cx,y0,cz,r0,r1,h,n,col,{cap=true}={}){for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),m=(a+b)/2;
 quad(g,[cx+ca*r0,y0,cz+sa*r0],[cx+cb*r0,y0,cz+sb*r0],[cx+cb*r1,y0+h,cz+sb*r1],[cx+ca*r1,y0+h,cz+sa*r1],[Math.cos(m),.2,Math.sin(m)],undefined,col);
 if(cap&&r1>0)tri(g,[cx,y0+h,cz],[cx+cb*r1,y0+h,cz+sb*r1],[cx+ca*r1,y0+h,cz+sa*r1],col);}}
function blob(g,cx,cy,cz,r,col,sy=1){// low-poly ball (tree crowns)
 const st=6,sl=4;const P=(i,j)=>{const t=i/st*Math.PI*2,p=j/sl*Math.PI-Math.PI/2;return [cx+Math.cos(t)*Math.cos(p)*r,cy+Math.sin(p)*r*sy,cz+Math.sin(t)*Math.cos(p)*r];};
 for(let i=0;i<st;i++)for(let j=0;j<sl;j++){const a=P(i,j),b=P(i+1,j),c=P(i+1,j+1),d=P(i,j+1);const n=norm(sub([(a[0]+c[0])/2,(a[1]+c[1])/2,(a[2]+c[2])/2],[cx,cy,cz]));quad(g,a,d,c,b,n,undefined,col);}}
function bake(R,g){if(!g.I.length)return null;globalThis.__mwTris=(globalThis.__mwTris||0)+g.I.length/3;/* triangle count (tests read it) */const n=g.P.length/3;return R.mesh({pos:g.P.full(),nrm:g.N.full(),uv:g.U.full(),col:g.Cl.full(),idx:n>65535?new Uint32Array(g.I.full()):new Uint16Array(g.I.full())});}
/* bakeChunks (Dec 25): split one bucket into ~256 m squares (by triangle middle) so the game draws only the squares the
   camera can see (midwest.js inView) and the sun's shadow square (updateShadow). Each piece = {m, box:{x0,y0,z0,x1,y1,z1}}. */
function boxOf(P){const b={x0:1e9,y0:1e9,z0:1e9,x1:-1e9,y1:-1e9,z1:-1e9};for(let i=0;i<P.length;i+=3){const x=P[i],y=P[i+1],z=P[i+2];if(x<b.x0)b.x0=x;if(x>b.x1)b.x1=x;if(y<b.y0)b.y0=y;if(y>b.y1)b.y1=y;if(z<b.z0)b.z0=z;if(z>b.z1)b.z1=z;}return b;}
/* Written straight into the renderer's packed pages (Dec 28), one shared scratch list instead of a Map and new lists per square, and
   the bucket is emptied afterwards: building the map took ~3 GB of the phone's memory before. */
let STAMP=new Int32Array(0);
function bakeChunks(R,g,CH=400){const P=g.P.a,I=g.I.a,nt=g.I.length/3;if(!nt)return [];globalThis.__mwTris=(globalThis.__mwTris||0)+nt;/* triangle count (tests read it) */
 const cells=new Map(),of=new Int32Array(nt),info=[];
 for(let t=0;t<nt;t++){const a=I[t*3]*3,b=I[t*3+1]*3,c=I[t*3+2]*3,cx=Math.floor((P[a]+P[b]+P[c])/3/CH),cz=Math.floor((P[a+2]+P[b+2]+P[c+2])/3/CH),k=(cx+5000)*10000+cz+5000;let n=cells.get(k);if(n==null){n=info.length;cells.set(k,n);info.push({n:0,at:0,region:Math.floor(cx/3)+','+Math.floor(cz/3)});}of[t]=n;info[n].n++;}
 let s=0;for(const c of info){c.at=s;s+=c.n;c.w=c.at;}const order=new Int32Array(nt);for(let t=0;t<nt;t++)order[info[of[t]].w++]=t;
 const nv=g.P.length/3;if(STAMP.length<nv)STAMP=new Int32Array(nv+(nv>>2));STAMP.fill(-1,0,nv);
 const out=[];for(const c of info){const idx=new Int32Array(c.n*3),vs=new Int32Array(Math.min(nv,c.n*3));let n=0;const b={x0:1e9,y0:1e9,z0:1e9,x1:-1e9,y1:-1e9,z1:-1e9};
  for(let q=0;q<c.n;q++){const t=order[c.at+q];for(let j=0;j<3;j++){const v=I[t*3+j];let w=STAMP[v];if(w<0){w=STAMP[v]=n;vs[n++]=v;const x=P[v*3],y=P[v*3+1],z=P[v*3+2];if(x<b.x0)b.x0=x;if(x>b.x1)b.x1=x;if(y<b.y0)b.y0=y;if(y>b.y1)b.y1=y;if(z<b.z0)b.z0=z;if(z>b.z1)b.z1=z;}idx[q*3+j]=w;}}
  for(let i=0;i<n;i++)STAMP[vs[i]]=-1;
  out.push({m:R.pooled({pos:P,nrm:g.N.a,uv:g.U.a,col:g.Cl.a,idx,vs:n===vs.length?vs:vs.subarray(0,n)},c.region),box:b});}// 3x3 squares share pages (trun/render.js pooled)
 for(const l of [g.P,g.N,g.U,g.Cl,g.I])l.clear();g.A=null;return out;}

// ---------------------------------------------------------------- textures (painted once)
function canvas(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')];}
function noiseFill(g,w,h,base,amt,n=6000,sz=2){g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<n;i++){const v=(Math.random()-.5)*amt;g.fillStyle=v>0?`rgba(255,255,255,${v})`:`rgba(0,0,0,${-v})`;g.fillRect(Math.random()*w,Math.random()*h,sz,sz);}}
// window with a sky reflection and the odd lit/curtained one
function windowPane(g,x,y,w,h,{frame='#e8e2d4',fw=3,dark='#24303c',light=false}={}){g.fillStyle=frame;g.fillRect(x-fw,y-fw,w+2*fw,h+2*fw);
 const gr=g.createLinearGradient(x,y,x+w*.3,y+h);gr.addColorStop(0,light?'#e8d29a':'#8fb3cf');gr.addColorStop(.45,light?'#b89a5c':dark);gr.addColorStop(1,light?'#7a6034':'#16202a');g.fillStyle=gr;g.fillRect(x,y,w,h);
 if(Math.random()<.3){g.fillStyle=`rgba(${200+Math.random()*50|0},${170+Math.random()*60|0},${120+Math.random()*60|0},.55)`;g.fillRect(x,y,w,h*(.3+Math.random()*.5));}
 g.fillStyle=frame;g.fillRect(x+w/2-1,y,2,h);g.fillRect(x,y+h*.45,w,2);}
const TEX={
 rsign(){return RK.paintSheet();},
 snow(){const [c,g]=canvas(256);noiseFill(g,256,256,'#eef3f8',.06,5000,2);for(let y=0;y<256;y+=4){g.fillStyle=`rgba(140,160,190,${.05+Math.random()*.04})`;g.fillRect(0,y,256,1.5);}for(let i=0;i<300;i++){g.fillStyle='rgba(255,255,255,.7)';g.fillRect(Math.random()*256,Math.random()*256,1,1);}return c;},/* groomed snow: corduroy lines, sparkle */
 asphalt(){const [c,g]=canvas(512);noiseFill(g,512,512,'#3d3f42',.12,26000,2);for(let i=0;i<30;i++){g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=1+Math.random()*2;g.beginPath();let x=Math.random()*512,y=Math.random()*512;g.moveTo(x,y);for(let k=0;k<6;k++){x+=(Math.random()-.5)*60;y+=(Math.random()-.5)*60;g.lineTo(x,y);}g.stroke();}
  for(let i=0;i<8;i++){g.fillStyle='rgba(0,0,0,.12)';g.beginPath();g.ellipse(Math.random()*512,Math.random()*512,20+Math.random()*50,10+Math.random()*30,Math.random()*3,0,7);g.fill();}return c;},
 walk(){const [c,g]=canvas(512);noiseFill(g,512,512,'#a7a39b',.1,14000,2);g.strokeStyle='rgba(60,55,50,.45)';g.lineWidth=3;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*128,0);g.lineTo(i*128,512);g.stroke();g.beginPath();g.moveTo(0,i*128);g.lineTo(512,i*128);g.stroke();}
  for(let i=0;i<40;i++){g.fillStyle='rgba(40,35,30,.18)';g.beginPath();g.arc(Math.random()*512,Math.random()*512,2+Math.random()*5,0,7);g.fill();}return c;},
 plaza(){const [c,g]=canvas(512);noiseFill(g,512,512,'#b9aea0',.08,9000,2);for(let y=0;y<512;y+=32)for(let x=(y/32%2)*32;x<512;x+=64){g.fillStyle=`rgba(${140+Math.random()*40|0},${110+Math.random()*30|0},${90+Math.random()*30|0},.35)`;g.fillRect(x+1,y+1,62,30);}return c;},
 grass(){const [c,g]=canvas(256);noiseFill(g,256,256,'#4f7a35',.18,9000,2);for(let i=0;i<500;i++){g.fillStyle=`rgba(${60+Math.random()*40|0},${110+Math.random()*50|0},40,.5)`;g.fillRect(Math.random()*256,Math.random()*256,1,4);}return c;},
 roof(){const [c,g]=canvas(256);noiseFill(g,256,256,'#77736e',.16,9000,2);g.strokeStyle='rgba(0,0,0,.2)';for(let i=0;i<256;i+=64){g.beginPath();g.moveTo(i,0);g.lineTo(i,256);g.stroke();}return c;},
 pool(){const [c,g]=canvas(256);g.fillStyle='#3fb8e0';g.fillRect(0,0,256,256);/* a pool: bright blue with the light rippling on the bottom */
  for(let i=0;i<260;i++){g.strokeStyle=`rgba(230,252,255,${.08+Math.random()*.22})`;g.lineWidth=1+Math.random()*1.6;const x=Math.random()*256,y=Math.random()*256,r=4+Math.random()*12;g.beginPath();g.arc(x,y,r,Math.random()*6,Math.random()*6+2.4);g.stroke();}return c;},
 water(){const [c,g]=canvas(512);const gr=g.createLinearGradient(0,0,0,512);gr.addColorStop(0,'#3d5a52');gr.addColorStop(1,'#2c463f');g.fillStyle=gr;g.fillRect(0,0,512,512);
  for(let i=0;i<900;i++){g.strokeStyle=`rgba(${180+Math.random()*60|0},${200+Math.random()*40|0},${190+Math.random()*40|0},${.06+Math.random()*.14})`;g.lineWidth=1+Math.random()*2;const x=Math.random()*512,y=Math.random()*512,l=6+Math.random()*30;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l/2,y-2,x+l,y);g.stroke();}return c;},
 dirt(){const [c,g]=canvas(256);noiseFill(g,256,256,'#a8774c',.14,8000,2);return c;},
 // facades: one tile = 2 bays x 2 floors (see FACADE for metres)
 brick(){return brickTex('#8e3f2c','#6f2f22',false);},
 brickTan(){return brickTex('#b99a72','#9a7c58',true);},
 ky(){return brickTex('#9b5a3c','#7d4630',false);},
 glass(){return glassTex('#5d86a6','#2a4157','#9fb7c7');},
 glassGreen(){return glassTex('#5f9a8f','#23443f','#a9c9bf');},
 stone(){const [c,g]=canvas(512);noiseFill(g,512,512,'#c9bfa9',.08,9000,2);for(let b=0;b<2;b++)for(let f=0;f<2;f++){windowPane(g,b*256+46,f*256+60,164,150,{frame:'#d9d0bd',fw:4,dark:'#2b3640'});g.fillStyle='rgba(120,100,80,.35)';g.fillRect(b*256+40,f*256+216,176,10);}
  g.fillStyle='rgba(255,255,255,.12)';for(let b=0;b<=2;b++)g.fillRect(b*256-10,0,20,512);return c;},
 concrete(){const [c,g]=canvas(512);noiseFill(g,512,512,'#a9a59d',.1,9000,2);for(let f=0;f<2;f++){g.fillStyle='#1f2a33';g.fillRect(0,f*256+70,512,120);const gr=g.createLinearGradient(0,f*256+70,0,f*256+190);gr.addColorStop(0,'rgba(150,180,200,.55)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,f*256+70,512,120);
  g.fillStyle='#8e8a82';for(let x=0;x<512;x+=64)g.fillRect(x,f*256+70,4,120);}return c;},
 deco(){const [c,g]=canvas(512);noiseFill(g,512,512,'#b8a888',.07,9000,2);// limestone piers + dark brown spandrels
  for(let b=0;b<4;b++){const x=b*128;g.fillStyle='#d8ccb0';g.fillRect(x,0,26,512);g.fillStyle='rgba(0,0,0,.15)';g.fillRect(x+24,0,3,512);
   for(let f=0;f<2;f++){windowPane(g,x+40,f*256+40,76,170,{frame:'#5b4636',fw:3,dark:'#20262c'});g.fillStyle='#6b5038';g.fillRect(x+34,f*256+214,88,34);g.fillStyle='#8b6a48';for(let k=0;k<3;k++)g.fillRect(x+42+k*26,f*256+220,18,22);}}return c;},
 cac(){const [c,g]=canvas(256);noiseFill(g,256,256,'#d9d9d4',.05,3000,2);g.strokeStyle='rgba(0,0,0,.15)';for(let i=0;i<256;i+=64){g.beginPath();g.moveTo(i,0);g.lineTo(i,256);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(256,i);g.stroke();}return c;},
 cacDark(){const [c,g]=canvas(256);g.fillStyle='#22272b';g.fillRect(0,0,256,256);g.fillStyle='rgba(140,170,190,.25)';for(let i=0;i<256;i+=32)g.fillRect(i,0,2,256);return c;},
 hall(){const [c,g]=canvas(512);noiseFill(g,512,512,'#9a5a48',.1,9000,2);g.fillStyle='rgba(60,30,20,.25)';for(let y=0;y<512;y+=22)g.fillRect(0,y,512,3);
  for(let b=0;b<2;b++)for(let f=0;f<2;f++){const x=b*256+70,y=f*256+60;g.fillStyle='#e1cfae';g.beginPath();g.arc(x+58,y+40,62,Math.PI,0);g.fill();windowPane(g,x,y+40,116,140,{frame:'#e1cfae',fw:5});g.fillStyle='#2b2f36';g.beginPath();g.arc(x+58,y+40,54,Math.PI,0);g.fill();}return c;},
 chili(){const [c,g]=canvas(512);g.fillStyle='#f2b51d';g.fillRect(0,0,512,512);g.fillStyle='#1d4f9b';g.fillRect(0,0,512,80);g.fillRect(0,432,512,80);g.fillStyle='#f2b51d';g.font='bold 40px sans-serif';g.textAlign='center';g.fillText('3-WAY 4-WAY 5-WAY',256,56);
  for(let b=0;b<2;b++)windowPane(g,b*256+40,140,176,200,{frame:'#1d4f9b',fw:6,light:true});return c;},
 bellevue(){return italianate('#b5543c','#ead9bd','#2c4a3e');},
 bellevue2(){return italianate('#d6c7a8','#7a2f2a','#1f3550');},
 // Over-the-Rhine (mw/otr.js): Italianate row houses in red brick, dark umber brick, cream and sage paint; Music Hall's
 // orange-red brick with pointed Gothic windows; Union Terminal's limestone with its fluted Art Deco piers; Findlay
 // Market's cream market house with green-framed windows
 otr1(){return italianate('#9c4a36','#e8dcc0','#3a2a22');},otr2(){return italianate('#5e3427','#d8c8a8','#1e2a22');},
 otr3(){return italianate('#e2d6bc','#6a4a30','#2a3a4a');},otr4(){return italianate('#8c9c7c','#efe8d8','#3a2a22');},
 mhbrick(){const [c,g]=canvas(512);noiseFill(g,512,512,'#b2583c',.1,6000,2);for(let y=0;y<512;y+=12){g.fillStyle='rgba(230,214,190,.22)';g.fillRect(0,y+10,512,2);}
  g.fillStyle='#e2cfa8';g.fillRect(0,236,512,16);g.fillRect(0,496,512,16);
  for(let b=0;b<2;b++)for(let f=0;f<2;f++){const x=b*256+86,y=f*256+40;g.fillStyle='#e2cfa8';g.beginPath();g.moveTo(x-10,y+60);g.lineTo(x+42,y-20);g.lineTo(x+94,y+60);g.lineTo(x+94,y+184);g.lineTo(x-10,y+184);g.fill();
   g.fillStyle='#22303c';g.beginPath();g.moveTo(x,y+60);g.lineTo(x+42,y-6);g.lineTo(x+84,y+60);g.lineTo(x+84,y+176);g.lineTo(x,y+176);g.fill();
   g.fillStyle='rgba(150,180,200,.35)';g.fillRect(x+4,y+64,36,108);g.fillStyle='#e2cfa8';g.fillRect(x+40,y+10,4,166);g.fillRect(x,y+110,84,4);}return c;},
 utstone(){const [c,g]=canvas(512);noiseFill(g,512,512,'#d8ccb0',.07,5000,2);for(let x=0;x<512;x+=32){g.fillStyle='rgba(120,100,70,.16)';g.fillRect(x,0,4,512);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x+4,0,3,512);}
  for(let b=0;b<2;b++){const x=b*256+98;g.fillStyle='#2c3640';g.fillRect(x,70,60,380);g.fillStyle='rgba(200,160,90,.3)';g.fillRect(x+4,74,52,180);g.fillStyle='#d8ccb0';for(let y=150;y<450;y+=76)g.fillRect(x,y,60,6);}
  g.fillStyle='rgba(90,70,50,.3)';g.fillRect(0,0,512,14);return c;},
 findlay(){const [c,g]=canvas(512);noiseFill(g,512,512,'#e6dcc4',.06,4000,2);g.fillStyle='#2f5e3e';g.fillRect(0,0,512,18);g.fillRect(0,494,512,18);
  for(let b=0;b<2;b++)for(let f=0;f<2;f++){const x=b*256+40,y=f*256+40;windowPane(g,x,y,176,170,{frame:'#2f5e3e',fw:6,dark:'#27333a',light:Math.random()<.4});}return c;},
 // the childhood home (owner's photos): salmon-tan brick, white-framed windows with black shutters; the wing in lighter paint
 cbrick(){return colonial('#c48a6c',false);},cbrick2(){return colonial('#e2cdb8',true);},
 // Columbia-Tusculum's painted ladies: clapboard in bright paint, white trim, tall narrow windows with hoods
 painted1(){return lady('#4f7fa8','#f6f0e2','#2d4a66');},painted2(){return lady('#b8456a','#fff2d8','#6a2440');},painted3(){return lady('#7a9a4a','#fbf3dc','#3e5226');},painted4(){return lady('#e8b04a','#fff8e6','#8a5a1a');},
 plank(){const [c,g]=canvas(256);noiseFill(g,256,256,'#9a7250',.12,1800,2);for(let x=0;x<256;x+=32){g.fillStyle='rgba(40,24,12,.5)';g.fillRect(x,0,2,256);for(let y=(x*7)%64;y<256;y+=96){g.fillStyle='rgba(40,24,12,.35)';g.fillRect(x,y,32,2);}}return c;},
 house(){const [c,g]=canvas(512);g.fillStyle='#d9d2c2';g.fillRect(0,0,512,512);for(let y=0;y<512;y+=16){g.fillStyle='rgba(0,0,0,.12)';g.fillRect(0,y+14,512,2);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(0,y,512,2);}
  for(let b=0;b<2;b++)for(let f=0;f<2;f++){windowPane(g,b*256+78,f*256+58,100,150,{frame:'#f5f1e6',fw:5});g.fillStyle='#3d5a44';g.fillRect(b*256+54,f*256+54,20,158);g.fillRect(b*256+182,f*256+54,20,158);}return c;},
 townhome(){// the riverside townhome row (owner's listing photos, Dec 20): green vinyl siding on the lower floors, tan on the
  // top floor, white trim, wide white-framed windows. One tile = one unit, three floors (walkout + main + upstairs).
  const [c,g]=canvas(512,768);const lap=(y0,y1,col)=>{g.fillStyle=col;g.fillRect(0,y0,512,y1-y0);for(let y=y0;y<y1;y+=10){g.fillStyle='rgba(0,0,0,.16)';g.fillRect(0,y+8,512,2);g.fillStyle='rgba(255,255,255,.1)';g.fillRect(0,y,512,1.5);}};
  lap(0,250,'#a99c84');lap(250,768,'#5f6e4e');g.fillStyle='#f4f2ec';g.fillRect(0,244,512,10);g.fillRect(0,0,12,768);g.fillRect(500,0,12,768);
  windowPane(g,70,60,170,130,{frame:'#f4f2ec',fw:7});windowPane(g,300,60,140,130,{frame:'#f4f2ec',fw:7});
  windowPane(g,50,320,260,180,{frame:'#f4f2ec',fw:7,dark:'#2a3138'});windowPane(g,350,330,110,150,{frame:'#f4f2ec',fw:7});
  windowPane(g,60,570,300,190,{frame:'#f4f2ec',fw:7,dark:'#2a3138'});windowPane(g,390,590,90,130,{frame:'#f4f2ec',fw:7});
  return c;},
 // ---- the real Slow Ride block (owner's Street View, Oct 2024). One tile = one whole front, so walls() gets su = width.
 srupper(){// red brick, two floors of 3 bays (pair, single, pair) with white stone lintels + sills, corbelled panels between
  const [c,g]=canvas(512,560);noiseFill(g,512,560,'#9b3d2c',.1,7000,2);for(let y=0;y<560;y+=9){g.fillStyle='rgba(60,20,12,.22)';g.fillRect(0,y+7,512,1.5);}
  g.fillStyle='#8a3426';g.fillRect(0,0,26,560);g.fillRect(486,0,26,560);
  const bays=[[40,170,2],[204,104,1],[332,140,2]];
  for(const [fy,top] of [[0,70],[1,330]]){g.fillStyle='rgba(70,25,15,.5)';for(let x=40;x<472;x+=8)for(let k=0;k<3;k++)g.fillRect(x+(k%2)*4,top-36+k*7,4,4);// corbelled band
   for(const [x,w,n] of bays){g.fillStyle='#ebe6da';g.fillRect(x-8,top-16,w+16,14);g.fillRect(x-6,top+176,w+12,10);
    const pw=n===2?(w-10)/2:w;for(let k=0;k<n;k++){const wx=x+k*(pw+10);windowPane(g,wx,top,pw,170,{frame:'#f2efe6',fw:5,dark:'#2a3138',light:Math.random()<.2});g.fillStyle='#f2efe6';g.fillRect(wx,top+82,pw,5);}}}
  return c;},
 srfront(){// shop front: cream pilasters with purple pin-stripes, two display windows each side of the recessed purple door,
  // transom lights with hanging ferns, a dark side passage at the right
  const [c,g]=canvas(512,312);g.fillStyle='#f0ead8';g.fillRect(0,0,512,312);g.fillStyle='#1b1a1c';g.fillRect(0,0,512,40);g.fillStyle='#e8dfc6';g.fillRect(0,36,512,8);
  const win=(x,w)=>{g.fillStyle='#2d2a30';g.fillRect(x,48,w,60);for(let k=0;k<3;k++){g.fillStyle='#9fb6c2';g.fillRect(x+4+k*w/3,52,w/3-8,52);g.fillStyle='#3f7a35';g.beginPath();g.arc(x+w/6+k*w/3,64,10,0,7);g.fill();}
   g.fillStyle='#6b2f7a';g.fillRect(x-4,110,w+8,6);g.fillStyle='#2a2730';g.fillRect(x,118,w,150);const gr=g.createLinearGradient(0,118,0,268);gr.addColorStop(0,'#c8b28a');gr.addColorStop(1,'#4e3a2a');g.fillStyle=gr;g.fillRect(x+4,122,w-8,142);
   for(let k=0;k<9;k++){g.fillStyle=['#c0392b','#2c3e50','#e67e22','#3b5a8a','#16a085','#8e44ad','#ecf0f1','#d35400','#5a7ab0'][k];g.fillRect(x+10+k*(w-20)/9,170+((k*29)%18),(w-20)/9-3,90);}
   g.fillStyle='rgba(220,235,245,.25)';g.beginPath();g.moveTo(x+4,122);g.lineTo(x+w*.4,122);g.lineTo(x+4,200);g.fill();g.fillStyle='#e8dfc6';g.fillRect(x-6,266,w+12,40);g.fillStyle='#6b2f7a';g.fillRect(x-6,270,w+12,4);};
  win(36,160);win(268,140);
  g.fillStyle='#e0d6bb';for(const x of [20,204,256,420])g.fillRect(x,40,16,272);g.fillStyle='#6b2f7a';for(const x of [26,210,262,426])g.fillRect(x,40,3,272);
  g.fillStyle='#5b2a6b';g.fillRect(214,60,40,248);g.fillStyle='#9fb6c2';g.fillRect(220,74,28,130);g.fillStyle='#c9a86a';g.fillRect(242,214,4,10);// purple door
  g.fillStyle='#d9a2a8';g.fillRect(220,206,28,26);g.fillStyle='#1b1b1b';g.font='bold 10px sans-serif';g.textAlign='center';g.fillText('OPEN',234,222);
  g.fillStyle='#231817';g.fillRect(440,56,64,256);g.fillStyle='#7a2a24';g.fillRect(456,120,32,192);// the side passage
  return c;},
 pinkbrick(){const [c,g]=canvas(512,560);noiseFill(g,512,560,'#cf8f8a',.08,6000,2);for(let y=0;y<560;y+=9){g.fillStyle='rgba(255,255,255,.12)';g.fillRect(0,y+7,512,1.5);}
  g.fillStyle='#eee8dc';g.fillRect(0,0,22,560);g.fillRect(490,0,22,560);for(let y=0;y<560;y+=22)g.fillRect(4,y,14,10);
  for(const top of [60,320])for(const x of [56,206,356]){g.fillStyle='#f0ebe0';g.fillRect(x-14,top-30,128,24);g.beginPath();g.moveTo(x-14,top-30);g.lineTo(x+50,top-50);g.lineTo(x+114,top-30);g.fill();
   windowPane(g,x,top,100,180,{frame:'#f3efe6',fw:5});g.fillStyle='#f0ebe0';g.fillRect(x-10,top+184,120,12);for(let k=0;k<4;k++)g.fillRect(x+8+k*24,top+200,14,10);}
  return c;},
 pinkfront(){const [c,g]=canvas(512,288);g.fillStyle='#ebe5d8';g.fillRect(0,0,512,288);g.fillStyle='#d7cfbf';g.fillRect(0,0,512,30);
  for(const x of [10,130,250,370,490])g.fillRect(x,30,14,258);
  for(const [x,w,door] of [[26,100,0],[146,100,1],[266,100,0],[386,100,0]]){if(door){g.fillStyle='#a32a22';g.fillRect(x+20,60,60,228);g.fillStyle='#9fb6c2';g.fillRect(x+30,76,40,90);continue;}
   g.fillStyle='#2a2730';g.fillRect(x,44,w,200);g.fillStyle='#8a7c6a';g.fillRect(x+4,48,w-8,192);g.fillStyle='rgba(220,235,245,.3)';g.fillRect(x+4,48,w*.35,192);}
  return c;},
 slate(){const [c,g]=canvas(512,320);noiseFill(g,512,320,'#4f5a5c',.06,4000,2);for(let y=0;y<320;y+=9){g.fillStyle='rgba(0,0,0,.12)';g.fillRect(0,y+7,512,1.5);}
  for(const x of [96,316]){g.fillStyle='#f1efe8';g.beginPath();g.arc(x+50,110,66,Math.PI,0);g.fill();g.fillRect(x-16,110,132,14);windowPane(g,x,110,100,140,{frame:'#f1efe8',fw:5});
   g.fillStyle='#2a3138';g.beginPath();g.arc(x+50,110,50,Math.PI,0);g.fill();g.fillStyle='#f1efe8';g.fillRect(x-10,256,120,12);}
  return c;},
 slatefront(){const [c,g]=canvas(512,312);g.fillStyle='#4a5456';g.fillRect(0,0,512,312);g.fillStyle='#f1efe8';g.fillRect(0,0,512,36);g.fillRect(0,40,512,10);
  windowPane(g,40,70,280,170,{frame:'#f1efe8',fw:8,dark:'#3a3d40'});for(let k=0;k<8;k++){g.fillStyle=['#fff','#cfd8dc','#9fb6c2','#e8e0cc'][k%4];g.fillRect(58+k*32,150,22,80);}
  g.fillStyle='#2b2f33';g.fillRect(370,70,90,240);g.fillStyle='#9fb6c2';g.fillRect(382,86,66,110);g.fillStyle='#b5651d';g.beginPath();g.arc(415,140,20,0,7);g.fill();g.fillStyle='#f1efe8';g.fillRect(360,60,110,10);return c;},
 whitewall(){const [c,g]=canvas(256);noiseFill(g,256,256,'#e9e6df',.1,3000,3);for(let i=0;i<14;i++){g.fillStyle='rgba(150,90,70,.25)';g.fillRect(Math.random()*256,Math.random()*256,20+Math.random()*40,8+Math.random()*20);}
  windowPane(g,96,60,64,90,{frame:'#f5f3ee',fw:4});return c;},
 shop(){// storefront band: two bays of shop window + door + a sign board strip (tinted per building)
  const [c,g]=canvas(512,256);g.fillStyle='#d8d2c6';g.fillRect(0,0,512,256);g.fillStyle='#3a3430';g.fillRect(0,0,512,46);
  for(let b=0;b<2;b++){const x=b*256;const lit=g.createLinearGradient(0,60,0,240);lit.addColorStop(0,'#c9b48a');lit.addColorStop(.5,'#6f5a3c');lit.addColorStop(1,'#2a2420');
   g.fillStyle='#2b2b2b';g.fillRect(x+14,58,228,192);g.fillStyle=lit;g.fillRect(x+20,64,150,160);g.fillStyle='rgba(160,200,230,.35)';g.beginPath();g.moveTo(x+20,64);g.lineTo(x+90,64);g.lineTo(x+20,160);g.fill();
   for(let k=0;k<5;k++){g.fillStyle=`hsl(${Math.random()*360},45%,45%)`;g.fillRect(x+30+k*26,150+Math.random()*30,18,74-Math.random()*30);}
   g.fillStyle='#4a3324';g.fillRect(x+180,72,56,178);g.fillStyle='#8fb3cf';g.fillRect(x+188,82,40,80);g.fillStyle='#c9a86a';g.fillRect(x+222,170,6,6);}
  g.fillStyle='#6a645c';g.fillRect(0,250,512,6);return c;},
 siding(){const [c,g]=canvas(256);g.fillStyle='#5f6e4e';g.fillRect(0,0,256,256);for(let y=0;y<256;y+=16){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(0,y+13,256,3);g.fillStyle='rgba(255,255,255,.1)';g.fillRect(0,y,256,1.5);}return c;},
 garage(){const [c,g]=canvas(256);g.fillStyle='#8e3f2c';g.fillRect(0,0,256,256);g.fillStyle='#c9c4b8';g.fillRect(30,40,196,216);g.fillStyle='#9a958c';for(let y=48;y<256;y+=22)g.fillRect(36,y,184,3);
  g.fillStyle='#1b1b1b';g.font='bold 22px sans-serif';g.textAlign='center';g.fillText('GARAGE',128,32);return c;},
};
const FACADE={cbrick:[7,6.8],cbrick2:[7,6.8],painted1:[6.4,7.2],painted2:[6.4,7.2],painted3:[6.4,7.2],painted4:[6.4,7.2],siding:[3,3],bellevue:[8,7.4],bellevue2:[8,7.4],srupper:[7.6,8.4],srfront:[7.6,4.6],pinkbrick:[8.2,9],pinkfront:[8.2,4.6],slate:[7.2,4.8],slatefront:[7.2,4.6],whitewall:[6,6],townhome:[7,10],house:[8,7],brick:[8,7.2],brickTan:[8,7.2],ky:[8,6.8],glass:[7,8],glassGreen:[7,8],stone:[8,8],concrete:[9,8],deco:[8,7.6],cac:[6,6],cacDark:[6,6],hall:[9,9],chili:[9,9],otr1:[7,7.4],otr2:[7,7.4],otr3:[7,7.4],otr4:[7,7.4],mhbrick:[8,8],utstone:[9,8],findlay:[6,6]};
Object.assign(TEX,IW.TEX);Object.assign(FACADE,IW.FACADE);Object.assign(TEX,CW.TEX);Object.assign(FACADE,CW.FACADE);
function colonial(base,painted){const [c,g]=canvas(512);noiseFill(g,512,512,base,painted?.05:.11,painted?1500:4500,2);
 if(!painted)for(let y=0;y<512;y+=11){const off=(y/11%2)*17;for(let x=-34;x<512;x+=34){g.fillStyle=`rgba(${Math.random()<.5?255:60},${Math.random()<.5?120:40},30,.06)`;g.fillRect(x+off,y,32,9);}g.fillStyle='rgba(232,222,206,.32)';g.fillRect(0,y+9,512,2);}
 for(let b=0;b<2;b++)for(let f=0;f<2;f++){const x=b*256+80,y=f*256+60;g.fillStyle='#f3efe6';g.fillRect(x-8,y-12,112,10);g.fillRect(x-6,y+166,108,8);
  windowPane(g,x,y,96,160,{frame:'#f6f4ee',fw:6,dark:'#2a3440',light:Math.random()<.1});g.fillStyle='rgba(246,244,238,.95)';for(let k=1;k<3;k++){g.fillRect(x+k*32-2,y,4,160);}g.fillRect(x,y+78,96,4);
  g.fillStyle='#1e2226';g.fillRect(x-30,y-2,22,164);g.fillRect(x+104,y-2,22,164);g.fillStyle='rgba(255,255,255,.08)';for(let k=0;k<8;k++){g.fillRect(x-28,y+6+k*20,18,3);g.fillRect(x+106,y+6+k*20,18,3);}}return c;}
function lady(base,trim,dark){const [c,g]=canvas(512);g.fillStyle=base;g.fillRect(0,0,512,512);for(let y=0;y<512;y+=14){g.fillStyle='rgba(0,0,0,.14)';g.fillRect(0,y+12,512,2);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(0,y,512,2);}
 g.fillStyle=trim;g.fillRect(0,0,18,512);g.fillRect(494,0,18,512);
 for(let b=0;b<2;b++)for(let f=0;f<2;f++){const x=b*256+90,y=f*256+48;g.fillStyle=trim;g.beginPath();g.moveTo(x-18,y-6);g.lineTo(x+48,y-34);g.lineTo(x+114,y-6);g.fill();g.fillRect(x-12,y+186,120,12);
  windowPane(g,x,y,96,180,{frame:trim,fw:7,dark:'#25303a',light:Math.random()<.14});g.fillStyle=dark;g.fillRect(x-4,y-4,104,6);}
 g.fillStyle=dark;g.fillRect(0,250,512,8);g.fillStyle=trim;g.fillRect(0,256,512,4);return c;}
function brickTex(base,dark,tan){const [c,g]=canvas(512);noiseFill(g,512,512,base,.1,4000,2);
 for(let y=0;y<512;y+=12){const off=(y/12%2)*18;for(let x=-36;x<512;x+=36){g.fillStyle=`rgba(${Math.random()<.5?255:0},${Math.random()<.5?255:0},0,.05)`;g.fillRect(x+off,y,34,10);}g.fillStyle='rgba(225,215,200,.28)';g.fillRect(0,y+10,512,2);}
 for(let b=0;b<2;b++)for(let f=0;f<2;f++){const x=b*256+68,y=f*256+52;g.fillStyle=tan?'#e7dcc3':'#d9ccb1';g.fillRect(x-10,y-16,140,14);g.fillRect(x-8,y+176,136,10);// lintel + sill
  windowPane(g,x,y,120,170,{frame:tan?'#3b4a40':'#efe7d6',fw:5,dark:'#26313a',light:Math.random()<.12});}
 g.fillStyle=dark;g.globalAlpha=.25;g.fillRect(0,0,512,8);g.globalAlpha=1;return c;}
// Bellevue's Italianate storefront fronts: tall arched upper windows with hood moulds, a cornice line
function italianate(base,trim,accent){const [c,g]=canvas(512);noiseFill(g,512,512,base,.09,5000,2);
 for(let y=0;y<512;y+=12){const off=(y/12%2)*18;g.fillStyle='rgba(225,215,200,.18)';g.fillRect(0,y+10,512,2);void off;}
 for(let b=0;b<2;b++)for(let f=0;f<2;f++){const x=b*256+78,y=f*256+54;g.fillStyle=trim;g.beginPath();g.arc(x+50,y+18,60,Math.PI,0);g.fill();g.fillRect(x-12,y+176,124,12);
  windowPane(g,x,y+18,100,158,{frame:trim,fw:5,dark:'#25303a',light:Math.random()<.15});g.fillStyle='#25303a';g.beginPath();g.arc(x+50,y+18,50,Math.PI,0);g.fill();}
 g.fillStyle=accent;g.fillRect(0,0,512,14);g.fillStyle=trim;g.fillRect(0,14,512,6);return c;}
function glassTex(a,b,frame){const [c,g]=canvas(512);const gr=g.createLinearGradient(0,0,512,512);gr.addColorStop(0,a);gr.addColorStop(.5,b);gr.addColorStop(1,a);g.fillStyle=gr;g.fillRect(0,0,512,512);
 for(let i=0;i<6;i++){g.fillStyle=`rgba(255,255,255,${.04+Math.random()*.08})`;g.beginPath();const x=Math.random()*512;g.moveTo(x,0);g.lineTo(x+80,0);g.lineTo(x-60,512);g.lineTo(x-140,512);g.fill();}
 g.fillStyle=frame;for(let x=0;x<=512;x+=128)g.fillRect(x-3,0,6,512);for(let y=0;y<=512;y+=256)g.fillRect(0,y-5,512,10);for(let y=128;y<512;y+=256)g.fillRect(0,y-1,512,2);
 for(let i=0;i<10;i++){if(Math.random()<.5)continue;g.fillStyle='rgba(240,220,170,.18)';g.fillRect((Math.random()*4|0)*128+4,(Math.random()*2|0)*256+6,120,244);}return c;}

// ---------------------------------------------------------------- text atlas (street blades, shop signs, landmark names)
const SHOPS=['SKYLINE CHILI','GOLD STAR CHILI','GRAETER\'S','LAROSA\'S','UDF','KROGER','BUSKEN BAKERY','TUCKER\'S','CAMP WASHINGTON CHILI','PORKOPOLIS BBQ',
 'GOETTA HOUSE','SEVEN HILLS DELI','RHINE PHARMACY','QUEEN CITY DRUGS','RIVERBOAT LIQUOR','ZINZINNATI BRAUHAUS','QUEEN CITY RADIO','QUEEN CITY PAWN','OTR VINTAGE','FINDLAY MEATS',
 'MONTGOMERY INN','HOLTMAN\'S DONUTS','MOLLY MALONE\'S','THE LISTING LOON','ROOKWOOD POTTERY','COLONEL DE GOURMET','EMPRESS CHILI','BLUE ASH CHILI','WKRP IN CINCINNATI','FOUNTAIN SQUARE TATTOO'];
function atlas(names){const SW=256,SH=64,cols=8,rows=Math.ceil(names.length/cols),[c,g]=canvas(SW*cols,Math.max(64,SH*rows));const at={};
 names.forEach(([key,text,bg,fg],i)=>{const x=(i%cols)*SW,y=Math.floor(i/cols)*SH;g.fillStyle=bg;g.fillRect(x,y,SW,SH);g.strokeStyle=fg;g.lineWidth=3;g.strokeRect(x+4,y+4,SW-8,SH-8);
  g.fillStyle=fg;let fs=38;g.font=`bold ${fs}px "Arial Narrow",Arial,sans-serif`;while(g.measureText(text).width>SW-22&&fs>12){fs--;g.font=`bold ${fs}px "Arial Narrow",Arial,sans-serif`;}
  g.textAlign='center';g.textBaseline='middle';g.fillText(text,x+SW/2,y+SH/2+2);at[key]=[x/c.width,y/c.height,(x+SW)/c.width,(y+SH)/c.height];});
 return {canvas:c,at};}

// ---------------------------------------------------------------- the city
// plaza kinds drawn by the zone dressing (chiWorld.js), not as a plain paved square
const OWN_PLAZA=new Set(['millennium','buckingham','soldier','marina','navypier','beach','wrigley','weeds','mill']);
// the breakables still standing in one chunk, as two meshes: bodies, and the lamp heads (lit at night)
const BRK_CURB=.15;
function bakeBreakables(R,items){const G=geo(),H=geo(),g45=[45,45,45,255];
 for(const b of items){const y=b.y+BRK_CURB;
  if(b.k==='lamp'){const ax=b.ax||0,az=b.az||0;cyl(G,b.x,y,b.z,.12,.1,5.4,6,g45,{cap:false});obox(G,b.x+ax/2,y+5.25,b.z+az/2,Math.abs(ax)/2+.05,.05,Math.abs(az)/2+.05,0,g45);obox(H,b.x+ax,y+5.1,b.z+az,az?.18:.35,.08,az?.35:.18,0,[255,255,255,255]);}
  else if(b.k==='hydrant'){cyl(G,b.x,y,b.z,.2,.18,.7,6,[200,40,30,255]);cyl(G,b.x,y+.7,b.z,.13,.08,.14,6,[170,30,24,255]);}
  else if(b.k==='trash')cyl(G,b.x,y,b.z,.3,.3,.9,8,[40,70,50,255]);}
 return {m:bake(R,G),head:bake(R,H)};}
function buildWorld(R,city,{ads=[],art={},zone='c',share=null}={}){
 // zone 'c' = Cincinnati (the old map), 'n' = the road north + Indianapolis (mw/indyWorld.js); `share` = the first world, whose textures and sign atlas are reused
 const Zc=zone==='c',rnd=seededRandom(city.seed+':dress'+zone),B={},bk=k=>B[k]||(B[k]=geo());
 const boards=[];function addBoard(p,n,w,h,ad){if(!ad)return;boards.push({p,n,w,h,ad});}
 // a GPT picture (src/data/cityTextures.js, assets/city) replaces the painted texture of the same name
 const T=share?share.tex:{},SRC=share?share.src:{};if(!share)for(const k of Object.keys(TEX)){SRC[k]=art[k]||TEX[k]();T[k]=R.texture(SRC[k],{repeat:true,mips:true});}
 // owner's real logos (Dec 21): Slow Ride Vintage's round logo (blade sign), Unlimited Savory Systems' roadside sign face
 for(const k of ['srlogo','ussign'])if(!share&&art[k]){SRC[k]=art[k];T[k]=R.texture(art[k],{mips:true});}
 const lampPos=[],breaks=[];// breaks: streetlamps, hydrants, trash cans you can knock down (midwest.js)
 // labels
 const streetNames=[...new Set([...C.NS.map(s=>s[0]),...C.EW.map(s=>s[0])])];
 const shopCols=['#7a1f1f','#1f3f7a','#1f5a2f','#5a1f6a','#202020','#7a4a10','#0f5a5a','#6a1f3a'];
 const labels=[...streetNames.map(n=>['st:'+n,n.toUpperCase(),'#1d6b3a','#ffffff']),...PL.ALL_SHOPS.map((n,i)=>['shop:'+i,n,shopCols[i%shopCols.length],'#fff4d6']),
  ['poi:hospital','✚ HOSPITAL','#ffffff','#c8102e'],['poi:police','POLICE','#10204a','#ffffff'],['poi:guns','GUNS · AMMO · ARMOR','#141414','#f08a2c'],['poi:spray','PAINT & BODY · DRIVE IN','#3a1a5a','#ffffff'],['poi:food','OPEN · EAT IN','#3a1a10','#ffcf6a'],['poi:hotel','HOTEL · VACANCY','#1a1a2a','#e8d08a'],['poi:apt','APARTMENTS','#123a22','#ffffff'],['poi:motel','MOTEL · VACANCY','#2a0a14','#ff4a6a'],['poi:bank','BANK · ATM','#0e3a24','#ffffff'],['poi:pawn','PAWN · WE BUY GOLD','#2a1e0a','#ffcf6a'],['poi:casino','CASINO · OPEN 24 HOURS','#1a0610','#ffd23a'],['poi:club','NIGHTCLUB','#14041a','#ff4ad8'],['poi:cabaret','CABARET · COCKTAILS','#1a0414','#ff6fb8'],['poi:gym','GYM · OPEN 24/7','#0a1a0a','#7dff5a'],['poi:clothes','CLOTHING','#2a0a1e','#ffffff'],
  ...PL.POIS.map(p=>['poiname:'+p.id,p.name.toUpperCase(),'#1a1a1a','#ffffff']),
  ...C.IND.KI.LABELS,...CTRY.LABELS,...C.IND.OTR.LABELS,...C.IND.EE.LABELS,...RP.LABELS,
  ['lm:carew','CAREW TOWER','#2a2018','#e8c878'],['lm:taft','TAFT THEATRE','#6a1010','#ffe9a8'],['lm:paycor','PAYCOR STADIUM','#fb4f14','#000000'],['lm:library','PUBLIC LIBRARY','#1b2b3b','#ffffff'],['lm:chili','EMPRESS CHILI','#1d4f9b','#f2b51d'],['lm:convention','DUKE ENERGY CONVENTION CENTER','#0a2a4a','#ffffff'],['lm:iccindy','INDIANA CONVENTION CENTER','#1a1a1a','#ffffff'],['lm:heritage','HERITAGE BANK CENTER','#0a2a4a','#ffffff'],['lm:tql','TQL STADIUM','#f05123','#13294b'],['lm:victory','VICTORY FIELD','#c8102e','#ffffff'],['lm:ratefield','RATE FIELD','#000000','#ffffff'],['lm:steelyard','U.S. STEEL YARD','#1b3a6b','#ffffff'],
  ['lm:ballpark','GREAT AMERICAN BALL PARK','#b01e24','#ffffff'],['lm:fountain','FOUNTAIN SQUARE','#22302a','#e8dcb8'],['lm:cityhall','CITY HALL','#3a2018','#f0e0c0'],['lm:home','HOME','#3a2a20','#ffd27a'],
  ['lm:police','POLICE','#ffffff','#10204a'],['lm:taxi','TAXI','#f2c21d','#111111'],['lm:covington','WELCOME TO KENTUCKY','#1c3e7a','#ffffff'],['lm:newport','NEWPORT','#1c3e7a','#ffffff'],['lm:bellevue','BELLEVUE','#1c3e7a','#ffffff'],['lm:dayton','DAYTON','#1c3e7a','#ffffff'],['lm:marianne','MARIANNE','#1a1a1a','#ffd23a'],['lm:slowride','SLOW RIDE','#14232d','#f3b13b'],['lm:momdad',"MOM & DAD'S",'#3a2a20','#ffd27a'],['lm:riverpointe','RIVERPOINTE','#2a4a3a','#f4efe2'],['lm:roebling','JOHN A. ROEBLING BRIDGE','#203a6a','#ffffff'],...IW.LABELS,...CW.LABELS,...FILL.LABELS,...SKI.LABELS,...AIRW.LABELS,...require("src/engines/mw/riverboats.js").LABELS];
 const A=share?share.atlas:atlas(labels),atlasTex=share?share.atlasTex:R.texture(A.canvas,{mips:true});
 // the text reads left to right for someone facing the sign: the width runs along the viewer's right = (n.z, -n.x)
 /* every sign sits 3 cm out along its own normal: back-to-back faces (street blades) used to share one plane and flicker, the back one showing mirrored */
const sign=(g,key,p0,_dx,_dz,w,h,n)=>{const r=A.at[key];if(!r)return;const p=[p0[0]+n[0]*.03,p0[1]+(n[1]||0)*.03,p0[2]+n[2]*.03],dx=n[2],dz=-n[0];const [u0,v0,u1,v1]=r;quad(g,[p[0]-dx*w/2,p[1],p[2]-dz*w/2],[p[0]+dx*w/2,p[1],p[2]+dz*w/2],[p[0]+dx*w/2,p[1]+h,p[2]+dz*w/2],[p[0]-dx*w/2,p[1]+h,p[2]-dz*w/2],n,[[u0,v1],[u1,v1],[u1,v0],[u0,v0]]);};
 const Gs=bk('sign'),Gp=bk('plain');
 // ---- the businesses' own signs (mw/bizSigns.js): quads in two buckets ('biz' lit at night, 'bizd' painted), each one
 // remembered with its sign key; after the dressing one atlas of just this zone's signs is painted and the UVs mapped into it
 const Gb=bk('biz'),Gd=bk('bizd'),BREC=[];const hexC=h=>{const v=parseInt((h||'#888888').slice(1),16);return [v>>16,(v>>8)&255,v&255,255];};
 const bq=(key,p0,w,h,n,dz=.04)=>{const g=BZ.lit(key.replace(/^blade:/,''))?Gb:Gd,p=[p0[0]+n[0]*dz,p0[1],p0[2]+n[2]*dz],dx=n[2],dzz=-n[0],st=g.U.length;
  quad(g,[p[0]-dx*w/2,p[1],p[2]-dzz*w/2],[p[0]+dx*w/2,p[1],p[2]+dzz*w/2],[p[0]+dx*w/2,p[1]+h,p[2]+dzz*w/2],[p[0]-dx*w/2,p[1]+h,p[2]-dzz*w/2],n,[[0,1],[1,1],[1,0],[0,0]]);BREC.push([g,key,st,g.U.length]);};
 // a whole sign on a wall: c = the spot on the wall face (its foot), n = out of the wall, a = along the wall, w = width
 function bizSignAt(key,c,n,w,y){const S=BZ.specOf(key),h=w/4,t=S.s==='box'?.22:S.s==='marquee'?.3:S.s==='neon'?.06:0;
  if(t){const a=[Math.abs(n[2]),Math.abs(n[0])],x0=c[0]-a[0]*w/2+Math.min(0,n[0]*t),x1=c[0]+a[0]*w/2+Math.max(0,n[0]*t),z0=c[2]-a[1]*w/2+Math.min(0,n[2]*t),z1=c[2]+a[1]*w/2+Math.max(0,n[2]*t);
   boxP(Gp,x0,y-.04,z0,x1,y+h+.04,z1,S.s==='neon'?[18,16,20,255]:hexC(S.ac&&S.s!=='box'?S.ac:S.bg));}
  bq(key,[c[0],y,c[2]],w,h,n,t+.03);}
 // a blade: hangs off the wall over the sidewalk, readable from both ways along the street
 function bizBlade(key,c,n,y){const t=[n[2],0,-n[0]],o=[c[0]+n[0]*.95,y,c[2]+n[2]*.95];boxP(Gp,Math.min(c[0],c[0]+n[0]*1.5)-.03,y+2.75,Math.min(c[2],c[2]+n[2]*1.5)-.03,Math.max(c[0],c[0]+n[0]*1.5)+.03,y+2.82,Math.max(c[2],c[2]+n[2]*1.5)+.03,[40,40,40,255]);
  bq('blade:'+key,[o[0],y,o[2]],.9,2.7,t,.03);bq('blade:'+key,[o[0],y,o[2]],.9,2.7,[-t[0],0,-t[2]],.03);}
 // things that move: spinners turn round their local z axis (wind turbines, the Ferris wheel), movers run along a closed path (the L)
 const spinG={},spins=[],movG={},movers=[];
 const spin=(key,build,inst)=>{if(!spinG[key]){spinG[key]=geo();build(spinG[key]);}spins.push({key,...inst});};
 const mover=(key,build,inst)=>{if(!movG[key]){movG[key]=geo();build(movG[key]);}const P=inst.path,cum=[0];for(let i=1;i<=P.length;i++){const a=P[i-1],b=P[i%P.length];cum.push(cum[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]));}movers.push({key,...inst,cum,len:cum[cum.length-1]});};
 const W=[255,255,255,255],gray=v=>[v,v,v,255];
 // ground: one asphalt sheet under the city (north bank) and Kentucky
 const ga=bk('asphalt');
 // a flat sheet; a big one is cut into <= 240 m tiles (a single km-wide triangle loses depth precision when the GPU clips it,
 // and the road 3 cm above it flickered away in some views)
 const flat=(g,x0,z0,x1,z1,y,s,col=W)=>{const nx=Math.max(1,Math.ceil((x1-x0)/240)),nz=Math.max(1,Math.ceil((z1-z0)/240));
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const a0=x0+(x1-x0)*i/nx,a1=x0+(x1-x0)*(i+1)/nx,b0=z0+(z1-z0)*j/nz,b1=z0+(z1-z0)*(j+1)/nz;
   quad(g,[a0,y,b1],[a1,y,b1],[a1,y,b0],[a0,y,b0],[0,1,0],[[a0/s,b1/s],[a1/s,b1/s],[a1/s,b0/s],[a0/s,b0/s]],col);}};
 const gG=bk('grass'),gw=bk('water'),gc=bk('walk');
 const gao=geo();
 // a building / lot / plaza with `rot` (radians, clockwise on the map) is built axis-aligned, then everything it added to
 // the buckets is turned round its pivot `rp` (default: its middle), so any drawing code works on rotated things
 const snapG=()=>{const m=new Map();for(const g of Object.values(B))m.set(g,g.P.length);m.set(gao,gao.P.length);return m;};
 const rotG=(s0,o)=>{const c=Math.cos(o.rot),sn=Math.sin(o.rot),[px,pz]=pivotOf(o);for(const g of [...Object.values(B),gao]){const i0=s0.get(g)??0;
  for(let i=i0;i<g.P.length;i+=3){const P=g.P.a,N=g.N.a,x=P[i]-px,z=P[i+2]-pz;P[i]=px+x*c-z*sn;P[i+2]=pz+x*sn+z*c;const nx=N[i],nz=N[i+2];N[i]=nx*c-nz*sn;N[i+2]=nx*sn+nz*c;}}};
 if(Zc){
 flat(ga,-330,-380,330,346,0,8);flat(ga,-90,610,330,800,0,8);flat(ga,360,610,900,800,0,8);
 // Riverpointe: grass hillside (its drives and lots are drawn on top)
 {const RP=C.IND.RIVERPOINTE;flat(gG,900,610,RP.x1,RP.z1,0,10);}
 // outside the playable box: more town (dark fill streets) and hills, so the edge isn't a cliff
 // (40 m tiles: flat ground = town streets, hillsides = grass with woods, like Cincinnati's hills; all draped on the
 // real ground, mw/terrain.js)
 const rf=seededRandom(city.seed+':fill'),wood=(x,z)=>{const y=-.02,r=2.6+rf()*1.6;cyl(Gp,x,y,z,.26,.18,3.2,4,[78,60,44,255],{cap:false});blob(Gp,x,y+3.2+r*.8,z,r,[45+rf()*30|0,82+rf()*40|0,38+rf()*20|0,255],1.1);};// one crown a tree: the hills are wooded, cheaply
 const fillT=(x0,z0,x1,z1,town)=>{for(let x=x0;x<x1;x+=40)for(let z=z0;z<z1;z+=40){const xa=x,xb=Math.min(x+40,x1),za=z,zb=Math.min(z+40,z1),f=TR.footprint(xa,za,xb,zb);
   if(town&&f.hi-f.lo<1.6&&f.hi<3)flat(ga,xa,za,xb,zb,-.02,8,gray(200));else{flat(gG,xa,za,xb,zb,-.02,10,f.hi-f.lo>2.5?[150,175,130,255]:gray(220));
    const cx=(xa+xb)/2,cz=(za+zb)/2,town2=Math.hypot(cx,cz)<840&&cz<340||cx>-620&&cx<620&&cz>630&&cz<1010;if(f.hi-f.lo>4&&!town2){const n=2+(rf()*2|0);for(let k=0;k<n;k++)wood(xa+rf()*(xb-xa),za+rf()*(zb-za));}}}};
 // (Dec 25: the old flat 'town' tiles and bare grass hills here are now real neighbourhoods: mw/fill.js, after the road kit)
 // river + banks
 flat(gw,-1400,C.RIVER.z0-6,1400,C.RIVER.z1+6,C.RIVER.y+1.2,30);
 for(const [z,f] of [[346,1],[610,-1]])quad(gc,[-1400,0,z],[1400,0,z],[1400,C.RIVER.y,z],[-1400,C.RIVER.y,z],[0,0,f],[[0,0],[700,0],[700,1.5],[0,1.5]],gray(170));
 }
 // ---- sidewalks (raised .15 slabs with curbs) and lots
 const gk=bk('walk'),CURB=.15;
 for(const c of city.cells){if(c.noSlab)continue;const Wk=c.walk;flat(gk,Wk.x0,Wk.z0,Wk.x1,Wk.z1,CURB,4);walls(gk,Wk.x0,Wk.z0,Wk.x1,Wk.z1,0,CURB,4,4,gray(150));}
 for(const p of city.plazas){if(p.kind==='circleDrive'||p.kind==='drive'||p.kind==='infield'||p.kind==='ussyard'||p.kind==='pool'||p.kind==='woods'||p.kind==='ussfield'||p.kind==='trailer'||p.kind==='sign'||p.kind==='pool2'||p.kind==='apron'||p.kind==='walkway'||OWN_PLAZA.has(p.kind))continue;const g=p.kind==='lawn'?gG:bk('plaza');flat(g,p.x0,p.z0,p.x1,p.z1,CURB+.01,p.kind==='lawn'?10:6);}
 for(const l of city.lots){const s0=l.rot?snapG():null;const ly=l.y??CURB+.01;flat(ga,l.x0,l.z0,l.x1,l.z1,ly,8,gray(235));// parking stripes
  for(let x=l.x0+2;x<l.x1-1;x+=3)quad(Gp,[x,ly+.02,l.z0+1],[x+.15,ly+.02,l.z0+1],[x+.15,ly+.02,l.z0+6],[x,ly+.02,l.z0+6],[0,1,0],undefined,[230,230,220,255]);if(s0)rotG(s0,l);}
 // ---- lane markings, stop lines, crosswalks (plain bucket, a hair above the asphalt)
 const Y=.02,mk=(x0,z0,x1,z1,col)=>quad(Gp,[x0,Y,z1],[x1,Y,z1],[x1,Y,z0],[x0,Y,z0],[0,1,0],undefined,col);
 const yellow=[230,190,40,255],white=[236,236,230,255];
 const zebra=(x0,z0,x1,z1,alongX)=>{if(alongX)for(let x=x0+.4;x<x1-.4;x+=1.2)mk(x,z0,x+.6,z1,white);else for(let z=z0+.4;z<z1-.4;z+=1.2)mk(x0,z,x1,z+.6,white);};
 // Dec 25: each end of a block is painted by who controls that corner: a light = zebra crosswalk + stop line, a stop sign =
 // a two-line crosswalk + stop line (only on the lanes that stop), a bend or a dead end = nothing
 const ladder=(x0,z0,x1,z1,alongX)=>{if(alongX){mk(x0+.3,z0,x1-.3,z0+.25,white);mk(x0+.3,z1-.25,x1-.3,z1,white);}else{mk(x0,z0+.3,x0+.25,z1-.3,white);mk(x1-.25,z0+.3,x1,z1-.3,white);}};
 const endOf=(s,n)=>{if(!n.ctl)return {cw:null,stop:false};return {cw:n.ctl==='signal'?zebra:ladder,stop:n.ctl==='signal'||!!(n.stopSegs&&n.stopSegs.has(s.id))};};
 for(const s of city.segs){const a=city.nodes[s.a],b=city.nodes[s.b],h=C.ROAD/2+.5,R2=C.ROAD/2;if(s.bridge||s.hwy)continue;
  const lo=s.dir==='ns'?(a.z<b.z?a:b):(a.x<b.x?a:b),hi=lo===a?b:a,E0=endOf(s,lo),E1=endOf(s,hi);
  // which way a one-way block runs: 'ab' = from a to b; in = traffic arriving at the lo/hi end
  const inLo=!s.oneway||(s.oneway==='ab'?hi===a:hi===b),inHi=!s.oneway||(s.oneway==='ab'?lo===a:lo===b);
  if(s.oneway){
   if(s.dir==='ns'){const z0=lo.z+h,z1=hi.z-h;for(let z=z0+4;z<z1-4;z+=9)mk(a.x-.07,z,a.x+.07,z+3,white);if(E0.cw)E0.cw(a.x-R2,z0,a.x+R2,z0+3,true);if(E1.cw)E1.cw(a.x-R2,z1-3,a.x+R2,z1,true);
    if(E1.stop&&inHi)mk(a.x-R2+.3,z1-3.9,a.x+R2-.3,z1-3.4,white);if(E0.stop&&inLo)mk(a.x-R2+.3,z0+3.4,a.x+R2-.3,z0+3.9,white);}
   else{const x0=lo.x+h,x1=hi.x-h;for(let x=x0+4;x<x1-4;x+=9)mk(x,a.z-.07,x+3,a.z+.07,white);if(E0.cw)E0.cw(x0,a.z-R2,x0+3,a.z+R2,false);if(E1.cw)E1.cw(x1-3,a.z-R2,x1,a.z+R2,false);
    if(E1.stop&&inHi)mk(x1-3.9,a.z-R2+.3,x1-3.4,a.z+R2-.3,white);if(E0.stop&&inLo)mk(x0+3.4,a.z-R2+.3,x0+3.9,a.z+R2-.3,white);}
   continue;}
  if(s.dir==='ns'){const z0=lo.z+h,z1=hi.z-h;mk(a.x-.22,z0,a.x-.07,z1,yellow);mk(a.x+.07,z0,a.x+.22,z1,yellow);
   if(E0.cw)E0.cw(a.x-R2,z0,a.x+R2,z0+3,true);if(E1.cw)E1.cw(a.x-R2,z1-3,a.x+R2,z1,true);if(E0.stop)mk(a.x+.3,z0+3.4,a.x+R2-.3,z0+3.9,white);if(E1.stop)mk(a.x-R2+.3,z1-3.9,a.x-.3,z1-3.4,white);}
  else if(s.dir==='ew'){const x0=lo.x+h,x1=hi.x-h;mk(x0,a.z-.22,x1,a.z-.07,yellow);mk(x0,a.z+.07,x1,a.z+.22,yellow);
   if(E0.cw)E0.cw(x0,a.z-R2,x0+3,a.z+R2,false);if(E1.cw)E1.cw(x1-3,a.z-R2,x1,a.z+R2,false);if(E1.stop)mk(x1-3.9,a.z+.3,x1-3.4,a.z+R2-.3,white);if(E0.stop)mk(x0+3.4,a.z-R2+.3,x0+3.9,a.z-.3,white);}}
 // ---- bus stop shelters (city.js marks the blocks; the bus pulls in beside them): glass sides, a back panel, a roof,
 // a bench and the blue bus-stop sign
 for(const s of city.segs){if(!s.busStop)continue;const A=city.nodes[s.a],B=city.nodes[s.b];
  for(const [P,Q,t] of [[A,B,s.busStop],[B,A,s.busStop]]){const L=Math.hypot(Q.x-P.x,Q.z-P.z),ux=(Q.x-P.x)/L,uz=(Q.z-P.z)/L,rx=-uz,rz=ux,o=C.ROAD/2+1.5;
   const x=P.x+(Q.x-P.x)*t+rx*o,z=P.z+(Q.z-P.z)*t+rz*o;if(C.surfaceAt(city,x,z)!=='walk')continue;const yaw=Math.atan2(-uz,ux),Y=CURB;
   const frame=gray(60),glassC=[150,190,210,255];
   obox(Gp,x+rx*1.05,Y+1.2,z+rz*1.05,1.6,1.05,.04,yaw,glassC);// back panel (glass)
   for(const sd of [-1,1])obox(Gp,x+ux*sd*1.6+rx*.55,Y+1.2,z+uz*sd*1.6+rz*.55,.04,1.05,.5,yaw,glassC);// side panels
   obox(Gp,x+rx*.55,Y+2.33,z+rz*.55,1.75,.06,.62,yaw,frame);// roof
   for(const sd of [-1,1])for(const fz of [.08,1.05])cyl(Gp,x+ux*sd*1.6+rx*fz,Y,z+uz*sd*1.6+rz*fz,.05,.05,2.3,5,frame,{cap:false});
   obox(Gp,x+rx*.8,Y+.45,z+rz*.8,1.2,.04,.2,yaw,[120,90,60,255]);obox(Gp,x+rx*.8,Y+.22,z+rz*.8,1.1,.22,.03,yaw,frame);// bench
   const px=x-ux*2.6+rx*.0,pz=z-uz*2.6;cyl(Gp,px,Y,pz,.05,.05,2.7,5,gray(150),{cap:false});obox(Gp,px,Y+2.5,pz,.3,.22,.03,yaw,[30,90,190,255]);}}
 // ---- buildings
 const roofG=bk('roof');
 const aoStrip=(b,y)=>{const o=1.5,a=[0,0,0,112],z=[0,0,0,0],U=[0,1,0];const e=[[b.x0,b.z1,b.x1,b.z1,0,o],[b.x1,b.z1,b.x1,b.z0,o,0],[b.x1,b.z0,b.x0,b.z0,0,-o],[b.x0,b.z0,b.x0,b.z1,-o,0]];
  for(const [ax,az,bx,bz,dx,dz] of e){const i=vtx(gao,[ax,y,az],U,[0,0],a),j=vtx(gao,[bx,y,bz],U,[0,0],a),k=vtx(gao,[bx+dx,y,bz+dz],U,[0,0],z),l=vtx(gao,[ax+dx,y,az+dz],U,[0,0],z);gao.I.push(i,k,j,i,l,k);}};
 // the services: each POI's door goes on the nearest street face of a building in this part of the map
 const poiDoors=[],shopDoors=[];
 for(const P of PL.POIS){if(!P.door)continue;const [fx,fz,nx,nz]=P.door;if(C.zoneOf(fx,fz)!==zone)continue;poiDoors.push({id:P.id,kind:P.kind,name:P.name,x:fx+nx*1.5,z:fz+nz*1.5,nx,nz,fx,fz,b:null,own:true});}
 for(const P of PL.POIS){if(!P.lm)continue;const list=city.blds.filter(q=>q.lm===P.lm&&!q.y0),b=list.find(q=>q.door)||list[0];if(!b)continue;
  // a landmark's own door (Music Hall, Union Terminal, Rhinegeist, the train stations): the face given, in the middle or at `along`
  const sd=P.side,n=sd==='n'?[0,-1]:sd==='s'?[0,1]:sd==='e'?[1,0]:[-1,0],al=sd==='n'||sd==='s'?(P.along!=null?b.x0+P.along:(b.x0+b.x1)/2):(P.along!=null?b.z0+P.along:(b.z0+b.z1)/2);
  const fx=(sd==='e'?b.x1:sd==='w'?b.x0:al)+(P.out||0)*n[0],fz=(sd==='n'?b.z0:sd==='s'?b.z1:al)+(P.out||0)*n[1];poiDoors.push({id:P.id,kind:P.kind,name:P.name,x:fx+n[0]*1.5,z:fz+n[1]*1.5,nx:n[0],nz:n[1],fx,fz,b,own:true});}
 for(const P of PL.POIS){if(!P.at||P.lm||P.door)continue;const [px,pz]=P.at;let best=null,bd=14;
  for(const b of city.blds){if(b.hidden||b.y0||b.rot||b.lm)continue;const cx=Math.max(b.x0,Math.min(b.x1,px)),cz=Math.max(b.z0,Math.min(b.z1,pz)),d=Math.hypot(px-cx,pz-cz);if(d<bd){bd=d;best=b;}}
  if(!best)continue;const b=best,dn=pz-b.z0<0?0:1;void dn;
  const side=pz<=b.z0?'n':pz>=b.z1?'s':px>=b.x1?'e':px<=b.x0?'w':[['n',pz-b.z0],['s',b.z1-pz],['w',px-b.x0],['e',b.x1-px]].sort((a,c)=>a[1]-c[1])[0][0];
  const n=side==='n'?[0,-1]:side==='s'?[0,1]:side==='e'?[1,0]:[-1,0],along=side==='n'||side==='s'?Math.max(b.x0+2,Math.min(b.x1-2,px)):Math.max(b.z0+2,Math.min(b.z1-2,pz));
  const fx=side==='e'?b.x1:side==='w'?b.x0:along,fz=side==='n'?b.z0:side==='s'?b.z1:along;(b.poiSide||(b.poiSide={}))[side]=P;
  poiDoors.push({id:P.id,kind:P.kind,name:P.name,x:fx+n[0]*1.5,z:fz+n[1]*1.5,nx:n[0],nz:n[1],fx,fz,b});}
 for(const b of city.blds){if(b.hidden||b.own)continue;const fp=b.rot?null:TR.footprint(b.x0,b.z0,b.x1,b.z1),rig=fp&&fp.hi>.05?(fp.lo+fp.hi)/2:null;if(rig!==null){RIG=rig;if(rig-fp.lo>.1&&!b.y0)walls(bk('stone'),b.x0+.04,b.z0+.04,b.x1-.04,b.z1-.04,fp.lo-rig-.8,.05,3,3,[176,170,160,255]);}
  const s0=b.rot?snapG():null;const y0=b.y0||0,y1=y0+b.h,[su,sv]=FACADE[b.style]||[8,8];const tint=b.lm?W:[235+rnd()*20|0,230+rnd()*25|0,225+rnd()*30|0,255];
  let base=y0;if(y0===0)aoStrip(b,CURB+.022);
  if(b.shop&&y0===0){walls(bk('shop'),b.x0,b.z0,b.x1,b.z1,0,4.6,8,4.6,[200+rnd()*55|0,200+rnd()*55|0,200+rnd()*55|0,255],{v0:0});base=4.6;
   // a shop sign over the window on each street-facing side (random shop names)
   addShopSigns(b);}
  if(b.garage){walls(bk('garage'),b.x0,b.z0,b.x1,b.z1,0,4.6,8,4.6,W,{v0:0});base=4.6;}
  if(b.base&&y0===0){walls(bk(b.base),b.x0,b.z0,b.x1,b.z1,0,4.6,b.x1-b.x0,4.6,W,{v0:0});base=4.6;}
  const su2=b.su||su,sv2=b.sv||sv;walls(bk(b.style in TEX?b.style:'brick'),b.x0,b.z0,b.x1,b.z1,base,y1,su2,sv2,b.su?W:tint,{v0:b.su?0:(base-y0)/sv2});
  if(b.cornice&&(b.front==='e'||b.front==='w')){// the same cornice on a front facing east or west (Over-the-Rhine's rows)
   const fx=b.front==='w'?b.x0:b.x1,o=b.front==='w'?-.7:.7,col=[...b.cornice,255],dk=[b.cornice[0]*.7|0,b.cornice[1]*.7|0,b.cornice[2]*.7|0,255];
   const x0=Math.min(fx,fx+o),x1=Math.max(fx,fx+o);boxP(Gp,x0,y1-.25,b.z0-.15,x1,y1+.35,b.z1+.15,col);
   for(let z=b.z0+.3;z<b.z1-.2;z+=.75)boxP(Gp,Math.min(fx,fx+o*.7),y1-.95,z,Math.max(fx,fx+o*.7),y1-.25,z+.22,dk);
   if(!b.shop)boxP(Gp,Math.min(fx,fx+o*.35),4.4,b.z0-.1,Math.max(fx,fx+o*.35),4.75,b.z1+.1,col);
   if(b.otr&&(b.x1-b.x0)*(b.z1-b.z0)>40){const st=Math.min(fx,fx+o*1.6);boxP(Gp,Math.min(st,fx),0,(b.z0+b.z1)/2-1,Math.max(st,fx),.5,(b.z0+b.z1)/2+1,[190,180,165,255]);}}// a stoop
  else if(b.cornice){// bracketed Italianate cornice on the street front
   const fz=b.front==='n'?b.z0:b.z1,o=b.front==='n'?-.7:.7,col=[...b.cornice,255],dk=[b.cornice[0]*.7|0,b.cornice[1]*.7|0,b.cornice[2]*.7|0,255];
   const z0=Math.min(fz,fz+o),z1=Math.max(fz,fz+o);boxP(Gp,b.x0-.15,y1-.25,z0,b.x1+.15,y1+.35,z1,col);
   for(let x=b.x0+.3;x<b.x1-.2;x+=.75)boxP(Gp,x,y1-.95,Math.min(fz,fz+o*.7),x+.22,y1-.25,Math.max(fz,fz+o*.7),dk);
   boxP(Gp,b.x0-.1,4.4,Math.min(fz,fz+o*.35),b.x1+.1,4.75,Math.max(fz,fz+o*.35),col);}
  if(b.deck){// main-floor deck on the river side: posts, joists, white railing
   const zb=b.deck==='n'?b.z0:b.z1,d=b.deck==='n'?-3.2:3.2,za=Math.min(zb,zb+d),zc=Math.max(zb,zb+d),yd=3.3,wh=[240,240,236,255];
   boxP(Gp,b.x0+.6,yd-.25,za,b.x1-.6,yd,zc,[120,105,90,255]);for(const x of [b.x0+.8,b.x1-.9])boxP(Gp,x,0,zb+d-.15*Math.sign(d)-.12,x+.25,yd,zb+d-.15*Math.sign(d)+.12,wh);
   const zr=zb+d;boxP(Gp,b.x0+.6,yd+.95,Math.min(zr,zr-.08),b.x1-.6,yd+1.05,Math.max(zr,zr-.08),wh);for(let x=b.x0+.7;x<b.x1-.6;x+=.18)boxP(Gp,x,yd,zr-.05,x+.05,yd+.95,zr+.02,wh);
   for(const x of [b.x0+.6,b.x1-.65])boxP(Gp,x,yd+.95,za,x+.06,yd+1.05,zc,wh);}
  // doors drawn on a face (Mom & Dad's side door, a garage door): {side s|n|e|w, at 'mid' | m from the west/north end (<0 = from the other end), w, h, kind}
  for(const d of b.extDoors||[]){const alongX=d.side==='s'||d.side==='n',a0=alongX?b.x0:b.z0,a1=alongX?b.x1:b.z1,m=d.at==='mid'?(a0+a1)/2:d.at<0?a1+d.at:a0+d.at,f={s:b.z1,n:b.z0,e:b.x1,w:b.x0}[d.side],o=d.side==='s'||d.side==='e'?1:-1;
   const bx=(u0,u1,y0,y1,t0,t1,col)=>alongX?boxP(Gp,u0,y0,Math.min(f+o*t0,f+o*t1),u1,y1,Math.max(f+o*t0,f+o*t1),col):boxP(Gp,Math.min(f+o*t0,f+o*t1),y0,u0,Math.max(f+o*t0,f+o*t1),y1,u1,col);
   const wh=[244,243,238,255];bx(m-d.w/2-.1,m+d.w/2+.1,0,d.h+.1,0,.05,wh);
   if(d.kind==='garage'){for(let i=0;i<4;i++)bx(m-d.w/2,m+d.w/2,i*d.h/4+.02,(i+1)*d.h/4-.03,.05,.09,d.col||[234,233,228,255]);}
   else{bx(m-d.w/2,m+d.w/2,0,d.h,.05,.1,[62,36,26,255]);bx(m-.15,m+.15,d.h*.72,d.h*.9,.1,.11,[150,170,185,255]);bx(m-d.w/2-.4,m+d.w/2+.4,0,.18,0,1.3,[170,166,160,255]);bx(m+d.w/2+.2,m+d.w/2+.32,d.h+.05,d.h+.35,.05,.18,[40,40,40,255]);}}
  // roof + parapet + rooftop kit
  if(b.roof==='pyramid'||b.roof==='pghat'){const cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2,hh=b.roof==='pghat'?16:14,top=[cx,y1+hh,cz],col=b.roof==='pghat'?[150,160,150,255]:[90,110,100,255];
   const e=b.roof==='pghat'?2:0;const c4=[[b.x0-e,b.z1+e],[b.x1+e,b.z1+e],[b.x1+e,b.z0-e],[b.x0-e,b.z0-e]];for(let i=0;i<4;i++){const p=c4[i],q=c4[(i+1)%4];tri(Gp,[p[0],y1,p[1]],[q[0],y1,q[1]],top,col);}
   if(b.lm==='carew')cyl(Gp,cx,y1+hh,cz,.25,.05,8,6,gray(60));}
  else if(b.roof==='hip'||b.roof==='gable'||b.roof==='barrel'||b.roof==='lcgable'){}// drawn by indyWorld.js
  else{flat(roofG,b.x0,b.z0,b.x1,b.z1,y1,10);if(!b.row||rnd()<.5){const p=.5,ph=.9;const col=[150,140,130,255];for(const [x0,z0,x1,z1] of [[b.x0,b.z0,b.x1,b.z0+p],[b.x0,b.z1-p,b.x1,b.z1],[b.x0,b.z0,b.x0+p,b.z1],[b.x1-p,b.z0,b.x1,b.z1]])boxP(Gp,x0,y1,z0,x1,y1+ph,z1,col);}
   const big=(b.x1-b.x0)*(b.z1-b.z0);for(let k=0;k<Math.min(4,big/200);k++){const w=1.5+rnd()*2.5,x=b.x0+2+rnd()*(b.x1-b.x0-4-w),z=b.z0+2+rnd()*(b.z1-b.z0-4-w);boxP(Gp,x,y1,z,x+w,y1+1+rnd()*1.5,z+w*.7,gray(150+rnd()*40|0));}
   if(b.roof==='crown'){const cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2,w=(b.x1-b.x0)*.35,d=(b.z1-b.z0)*.35;walls(bk(b.style),cx-w,cz-d,cx+w,cz+d,y1,y1+8,su,sv,tint,{top:true,topG:roofG});cyl(Gp,cx,y1+8,cz,.4,.05,16,6,gray(200));}
   if(b.roof==='tiara')tiara(b,y1);
   if(b.roof==='hall')clockTower(b,y1);}
  // big landmark names on their walls
  if(b.lm==='carew'&&y0===0)for(const [x,z,dx,dz,n] of [[(b.x0+b.x1)/2,b.z0-.05,1,0,[0,0,-1]],[b.x1+.05,(b.z0+b.z1)/2,0,1,[1,0,0]]])sign(Gs,'lm:carew',[x,16,z],dx,dz,16,3.4,n);
  if(b.sign){const key=b.lm==='chili'?'lm:chili':b.lm==='taft'?'lm:taft':b.lm==='paycor'?'lm:paycor':'lm:library';sign(Gs,key,[(b.x0+b.x1)/2,b.lm==='chili'?b.h+.2:b.h-4,b.z0-.08],1,0,14,3,[0,0,-1]);sign(Gs,key,[b.x1+.08,b.lm==='chili'?b.h+.2:b.h-4,(b.z0+b.z1)/2],0,1,14,3,[1,0,0]);}
  if(b.lm==='home')sign(Gs,'lm:home',[b.x1+.08,5.2,b.z0+6],0,1,6,1.4,[1,0,0]);
  if(s0)rotG(s0,b);RIG=null;
 }
 function addShopSigns(b){for(const [side,n] of [['n',[0,0,-1]],['s',[0,0,1]],['e',[1,0,0]],['w',[-1,0,0]]]){
   const len=side==='n'||side==='s'?b.x1-b.x0:b.z1-b.z0;if(len<7||rnd()<.35)continue;if(b.poiSide&&b.poiSide[side])continue;
   const list=PL.SHOP_LISTS[PL.shopListAt((b.x0+b.x1)/2,(b.z0+b.z1)/2)],pick=list[Math.floor(rnd()*list.length)],i=PL.ALL_SHOPS.indexOf(pick[0]),w=Math.min(len-1.5,8),h=w/4;
   const p=side==='n'?[(b.x0+b.x1)/2,3.4,b.z0-.06]:side==='s'?[(b.x0+b.x1)/2,3.4,b.z1+.06]:side==='e'?[b.x1+.06,3.4,(b.z0+b.z1)/2]:[b.x0-.06,3.4,(b.z0+b.z1)/2];
   const bkey='shop:'+pick[0],BS0=BZ.specOf(bkey);bizSignAt(bkey,[p[0],0,p[2]],n,w,3.25);
   if(BS0.win&&pick[1]!=='none'&&len>7){const a=[Math.abs(n[2]),Math.abs(n[0])];bq('win:'+BS0.win,[p[0]+a[0]*2.3,1.35,p[2]+a[1]*2.3],1.5,.56,n,.07);}
   // a door you can walk into (the room type behind the sign: mart, diner, bar, pawn, clothes)
   if(pick[1]!=='none'&&!b.rot)shopDoors.push({name:pick[0],type:pick[1],x:p[0]+n[0]*1.45,z:p[2]+n[2]*1.45,nx:n[0],nz:n[2],fx:p[0],fz:p[2]});
   // awning
   const aw=BS0.awn?hexC(BS0.awn).slice(0,3):[[120,30,30],[30,60,120],[30,100,50],[120,90,30],[60,60,60]][i%5];const o=1.6;
   if(side==='n')quad(Gp,[b.x0+.5,4.3,b.z0],[b.x1-.5,4.3,b.z0],[b.x1-.5,3.7,b.z0-o],[b.x0+.5,3.7,b.z0-o],[0,.9,-.4],undefined,[...aw,255]);
   if(side==='s')quad(Gp,[b.x1-.5,4.3,b.z1],[b.x0+.5,4.3,b.z1],[b.x0+.5,3.7,b.z1+o],[b.x1-.5,3.7,b.z1+o],[0,.9,.4],undefined,[...aw,255]);}}
 function tiara(b,y1){// the Great American Tower's crown: open steel ribs round the top, highest at the middle of each side
  const cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2,hx=(b.x1-b.x0)/2,hz=(b.z1-b.z0)/2,n=64,col=[220,226,232,255];
  for(let i=0;i<n;i++){const t=i/n*Math.PI*2,x=cx+Math.cos(t)*hx*1.02,z=cz+Math.sin(t)*hz*1.02,h=7+16*Math.pow(Math.abs(Math.sin(t)),1.6);
   obox(Gp,x,y1+h/2,z,.18,h/2,.5,-t,col);}
  for(let k=1;k<=3;k++){const yy=y1+k*4;for(let i=0;i<n;i++){const t=i/n*Math.PI*2,t2=(i+1)/n*Math.PI*2;const a=[cx+Math.cos(t)*hx*1.02,yy,cz+Math.sin(t)*hz*1.02],c2=[cx+Math.cos(t2)*hx*1.02,yy,cz+Math.sin(t2)*hz*1.02];
   quad(Gp,a,c2,[c2[0],yy+.3,c2[2]],[a[0],yy+.3,a[2]],[Math.cos(t),0,Math.sin(t)],undefined,col);}}}
 function clockTower(b,y1){const x0=b.x1-12,z0=b.z0,x1=b.x1-2,z1=b.z0+10,top=y1+20;walls(bk('hall'),x0,z0,x1,z1,y1,top,9,9,W);
  const cx=(x0+x1)/2,cz=(z0+z1)/2;for(let i=0;i<4;i++){const c4=[[x0-1,z1+1],[x1+1,z1+1],[x1+1,z0-1],[x0-1,z0-1]],p=c4[i],q=c4[(i+1)%4];tri(Gp,[p[0],top,p[1]],[q[0],top,q[1]],[cx,top+12,cz],[70,90,80,255]);}
  cyl(Gp,cx,top-4,z0-.05,2.2,2.2,.1,12,[240,236,220,255]);// clock face (north)
  const hip=(b.x1-b.x0)/2,cz2=(b.z0+b.z1)/2,cx2=(b.x0+b.x1)/2;for(let i=0;i<4;i++){const c4=[[b.x0,b.z1],[b.x1,b.z1],[b.x1,b.z0],[b.x0,b.z0]],p=c4[i],q=c4[(i+1)%4];tri(Gp,[p[0],y1,p[1]],[q[0],y1,q[1]],[cx2,y1+Math.min(9,hip*.5),cz2],[110,70,55,255]);}}
 // ---- street food carts (places.js VENDORS with cart = 1): a steel cart, an umbrella, two wheels
 for(const [,,x,z,,cart] of PL.VENDORS){if(!cart||C.zoneOf(x,z)!==zone)continue;const y=C.surfaceAt(city,x,z)==='walk'?CURB:0,um=[[200,40,40,255],[240,190,40,255],[40,110,200,255]][Math.abs(Math.round(x+z))%3];
  boxP(Gp,x-.9,y+.35,z-.5,x+.9,y+1.05,z+.5,[196,200,204,255]);boxP(Gp,x-.95,y+1.05,z-.55,x+.95,y+1.1,z+.55,gray(120));for(const sx of [-.6,.6])cyl(Gp,x+sx,y,z+.52,.3,.3,.08,8,gray(40));
  cyl(Gp,x,y+1.1,z,.04,.04,1.3,5,gray(80),{cap:false});cyl(Gp,x,y+2.3,z,1.3,.05,.35,10,um);}
 // ---- the services' fronts: name board + what it is, a canopy, the door (a big roll-up door at the paint shops)
 for(const d of poiDoors){if(d.kind==='safe'||d.own&&d.kind!=='food')continue;const n=[d.nx,0,d.nz],al=d.nx===0,cn={hospital:[236,236,232,255],police:[28,46,104,255],guns:[34,34,36,255],spray:[86,40,132,255],food:[140,40,30,255],hotel:[40,36,60,255],apt:[30,90,60,255],motel:[160,30,60,255],bank:[20,80,50,255],pawn:[90,70,30,255],casino:[120,20,40,255],club:[60,10,70,255],cabaret:[90,20,60,255],gym:[30,70,30,255],clothes:[110,30,80,255]}[d.kind]||W;
  const span=(a,b,o0,o1,y0,y1,c)=>{if(al)boxP(Gp,a,y0,Math.min(d.fz+d.nz*o0,d.fz+d.nz*o1),b,y1,Math.max(d.fz+d.nz*o0,d.fz+d.nz*o1),c);else boxP(Gp,Math.min(d.fx+d.nx*o0,d.fx+d.nx*o1),y0,a,Math.max(d.fx+d.nx*o0,d.fx+d.nx*o1),y1,b,c);};
  const c0=al?d.fx:d.fz,big=d.kind==='spray';
  span(c0-(big?2.6:1.1),c0+(big?2.6:1.1),.01,.06,0,big?3.6:2.4,big?[70,72,76,255]:[40,52,60,255]);// the door
  if(big)for(let y=.4;y<3.5;y+=.45)span(c0-2.6,c0+2.6,.06,.08,y,y+.05,[110,112,116,255]);
  // the place's own front (src/data/cityBiz.js): its sign, its colour canopy, the window neon, a blade over the sidewalk
  const P0=PL.POIS.find(q=>q.id===d.id),house=P0&&(P0.home||/^house-/.test(P0.room||'')),S0=BZ.specOf(d.id);
  const ca=S0.awn?hexC(S0.awn):cn;span(c0-2.6,c0+2.6,0,1.7,2.75,2.9,ca);span(c0-2.6,c0+2.6,1.68,1.72,2.62,2.9,hexC(S0.ac||'#ffffff'));// canopy + its edge
  if(!house){const a=al?[1,0]:[0,1];let lo=-1e9,hi=1e9;if(d.b){lo=al?d.b.x0:d.b.z0;hi=al?d.b.x1:d.b.z1;}
   let w={channel:6.8,box:5.6,marquee:6.4,neon:5.2,panel:6}[S0.s]||5.6;w=Math.max(2.4,Math.min(w,hi-lo-.8));const ca2=Math.max(lo+w/2+.4,Math.min(hi-w/2-.4,c0));
   const wc=[al?ca2:d.fx,0,al?d.fz:ca2];bizSignAt(d.id,wc,n,w,3.05);
   if(S0.win){const sx=c0-2.1;if(sx-.8>lo)bq('win:'+S0.win,[al?sx:d.fx,1.3,al?d.fz:sx],1.5,.56,n,.07);}
   if(S0.blade){const bx=c0+3.4;if(bx+.3<hi)bizBlade(d.id,[al?bx:d.fx,0,al?d.fz:bx],n,3.2);}void a;}
  if(d.kind==='hospital'){span(c0-.6,c0+.6,.05,.12,5.0,6.2,[200,20,30,255]);span(c0-.2,c0+.2,.06,.14,4.6,6.6,[200,20,30,255]);}}
 // ---- Fountain Square: plaza, the Tyler Davidson Fountain, trees, and the big screen on the hotel across the square
 const bronze=[70,120,100,255],granite=[150,140,130,255];
 for(const p of city.plazas)if(p.kind==='fountain'){const x=p.fx,z=p.fz,y=CURB;
  cyl(Gp,x,y,z,7.5,7.5,.7,16,granite);cyl(bk('water'),x,y+.55,z,7,7,.02,16,W);
  cyl(Gp,x,y,z,2.6,2.2,1.6,8,granite);cyl(Gp,x,y+1.6,z,3.4,3.4,.35,10,bronze);cyl(Gp,x,y+1.95,z,1.4,1,2.6,8,bronze);
  cyl(Gp,x,y+4.5,z,2.2,2.2,.3,10,bronze);cyl(Gp,x,y+4.8,z,.9,.6,2,8,bronze);
  // the Genius of Water with her arms out
  cyl(Gp,x,y+6.8,z,.55,.35,2.2,8,bronze);blob(Gp,x,y+9.3,z,.4,bronze);obox(Gp,x,y+8.6,z,1.6,.13,.13,0,bronze);
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]])obox(Gp,x+dx*3,y+4.6,z+dz*3,.25,.5,.25,0,bronze);
  for(let i=0;i<8;i++){const t=i/8*Math.PI*2,r=11;if(Math.abs(Math.cos(t))<.3)continue;tree(x+Math.cos(t)*r*1.6,z+Math.sin(t)*r*.6,y);}
  if(p.face){boxP(Gp,x-5.4,y,p.z1-.65,x+5.4,y+.5,p.z1-.15,granite);sign(Gs,'lm:fountain',[x,y+.5,p.z1-.12],-1,0,10,1.1,[0,0,1]);}else{boxP(Gp,x-5.4,y,p.z0+.15,x+5.4,y+.5,p.z0+.65,granite);sign(Gs,'lm:fountain',[x,y+.5,p.z0+.12],1,0,10,1.1,[0,0,-1]);}}
 // ---- trees along wide sidewalks + parks
 function tree(x,z,y=CURB){cyl(Gp,x,y,z,.18,.14,2.6,5,[80,62,45,255],{cap:false});const g=[60+rnd()*30|0,100+rnd()*40|0,45+rnd()*20|0,255];blob(Gp,x,y+3.6,z,1.7+rnd()*.6,g,1.1);blob(Gp,x+.6,y+4.3,z-.3,1.2,g);}
 for(const c of city.cells){if(c.river||c.ky||c.lm==='park')continue;const Wk=c.walk;if(rnd()<.45)for(let x=Wk.x0+8;x<Wk.x1-6;x+=11)if(rnd()<.55)tree(x,Wk.z0+2.2);}
 for(const p of city.parks)if(p.kind==='field')flat(gG,p.x0,p.z0,p.x1,p.z1,CURB+.02,10);
 for(const p of city.parks)if(p.kind==='park'){flat(gG,p.x0,p.z0,p.x1,p.z1,CURB+.02,10);for(let i=0;i<46;i++)tree(p.x0+4+rnd()*(p.x1-p.x0-8),p.z0+4+rnd()*(p.z1-p.z0-8));
  for(let x=p.x0+10;x<p.x1-10;x+=1)if(Math.sin(x*.07)*12>-100)flat(bk('plaza'),x,(p.z0+p.z1)/2+Math.sin(x*.05)*14-1.5,x+1.05,(p.z0+p.z1)/2+Math.sin(x*.05)*14+1.5,CURB+.04,6);}
 // ---- the ballpark (open to the river like the real one): field, stands round three sides, light towers, scoreboard
 for(const p of city.parks)if(p.kind==='ballpark')ballpark(p);
 function ballpark(p){const x0=p.x0+6,x1=p.x1-6,z0=p.z0+8,z1=p.z1-4,hz=(x0+x1)/2;flat(gG,x0,z0,x1,z1,CURB+.02,10,[120,200,120,255]);
  // infield diamond (home plate at the north end)
  const hx=hz,hz2=z0+12,d=18;quad(bk('dirt'),[hx,CURB+.04,hz2],[hx+d,CURB+.04,hz2+d],[hx,CURB+.04,hz2+2*d],[hx-d,CURB+.04,hz2+d],[0,1,0],[[0,0],[4,0],[4,4],[0,4]]);
  quad(gG,[hx,CURB+.05,hz2+5],[hx+d-5,CURB+.05,hz2+d],[hx,CURB+.05,hz2+2*d-5],[hx-d+5,CURB+.05,hz2+d],[0,1,0],[[0,0],[2,0],[2,2],[0,2]],[120,200,120,255]);
  const brick=bk('brick'),seat=[30,70,150,255];walls(brick,x0,z0,x1,z1,0,12,8,7.2,[255,235,225,255]);// outer wall (the stadium box blocks you)
  // stands: sloped seat decks inside the wall along north, west and east
  const st=(ax,az,bx,bz,nx,nz)=>{for(let k=0;k<3;k++){const o=k*5,y=2+k*4.2;quad(Gp,[ax+nx*o,y,az+nz*o],[bx+nx*o,y,bz+nz*o],[bx+nx*(o+5),y+4.2,bz+nz*(o+5)],[ax+nx*(o+5),y+4.2,az+nz*(o+5)],[ -nx*.6,.8,-nz*.6],undefined,k===1?[150,30,35,255]:seat);}};
  st(x0+15,z0+15,x1-15,z0+15,0,-1);st(x0+15,z0+15,x0+15,z1-10,-1,0);st(x1-15,z1-10,x1-15,z0+15,1,0);
  for(const [lx,lz] of [[x0+4,z0+4],[x1-4,z0+4],[x0+4,z1-6],[x1-4,z1-6]]){cyl(Gp,lx,0,lz,.5,.4,34,6,gray(200));obox(Gp,lx,35,lz,3,1.5,.6,0,[240,240,230,255]);}
  addBoard([hz,22,z1-4],[0,0,-1],26,14,ads[0]);sign(Gs,p.label||'lm:ballpark',[hz,12.4,z0-.1],1,0,20,3,[0,0,-1]);}
 // ---- Contemporary Arts Center / the rest have no extra kit
 // ---- streetlamps, traffic lights, street-name blades, hydrants, trash cans at the corners
 const lampHead=geo();// bulbs grouped by colour and by which street they face
 const bulbs=[0,1,2,3].map(()=>({ns:{r:geo(),y:geo(),g:geo()},ew:{r:geo(),y:geo(),g:geo()}}));// per signal group (city.js signalGroup)
 for(const n of city.nodes){if(city.nodeOk&&!city.nodeOk(n))continue;const nl=n.links.length,h=C.ROAD/2+C.WALK*.55;
  for(const [sx,sz] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const x=n.x+sx*h,z=n.z+sz*h;
   if(C.surfaceAt(city,x,z)!=='walk')continue;
   // pole (the traffic-signal poles are baked; streetlamps are BREAKABLE (Dec 24): drawn in chunks by midwest.js, see breaks)
   const sig=(n.ctl!==undefined?n.ctl==='signal':(nl>=3&&!n.hwyThru))&&((sx<0&&sz<0)||(sx>0&&sz>0));if(sig)cyl(Gp,x,CURB,z,.12,.1,5.4,6,gray(45),{cap:false});
   if(sig){// signal heads on two corners: one over each street
    for(const [dir,ax,az] of [['ns',0,-sz],['ew',-sx,0]]){const ln=4.6;const ex=x+ax*ln,ez=z+az*ln;obox(Gp,(x+ex)/2,5.3,(z+ez)/2,Math.abs(ax)*ln/2+.06,.06,Math.abs(az)*ln/2+.06,0,gray(40));
     const fx=dir==='ns'?0:-sx,fz=dir==='ns'?-sz:0;// the face looks along the street, at oncoming cars
     const hx=ex,hz=ez;obox(Gp,hx,4.7,hz,.28,.75,.28,0,[30,30,25,255]);
     for(const [k,dy] of [['r',.45],['y',0],['g',-.45]]){const c=[hx+(dir==='ew'?fx*.3:0)+(dir==='ns'?0:0),4.7+dy,hz+(dir==='ns'?fz*.3:0)];
      const off=dir==='ns'?[.17,0]:[0,.17],nrm=dir==='ns'?[0,0,fz]:[fx,0,0];
      quad(bulbs[n.grp||0][dir][k],[c[0]-off[0],c[1]-.17,c[2]-off[1]],[c[0]+off[0],c[1]-.17,c[2]+off[1]],[c[0]+off[0],c[1]+.17,c[2]+off[1]],[c[0]-off[0],c[1]+.17,c[2]-off[1]],nrm);
      quad(bulbs[n.grp||0][dir][k],[c[0]+off[0],c[1]-.17,c[2]+off[1]],[c[0]-off[0],c[1]-.17,c[2]-off[1]],[c[0]-off[0],c[1]+.17,c[2]-off[1]],[c[0]+off[0],c[1]+.17,c[2]+off[1]],nrm.map(v=>-v));}}}
   else{// street lamp arm
    const ax=-sx*1.6;breaks.push({k:'lamp',x,z,ax,li:lampPos.length});lampPos.push([x+ax,5,z]);}
   // street blades (both names) on one corner
   if(sx<0&&sz>0){const nmNS=n.streets.find(s=>C.NS.some(q=>q[0]===s)),nmEW=n.streets.find(s=>C.EW.some(q=>q[0]===s));
    if(nmNS){sign(Gs,'st:'+nmNS,[x,3.2,z],0,1,2.4,.6,[1,0,0]);sign(Gs,'st:'+nmNS,[x,3.2,z],0,-1,2.4,.6,[-1,0,0]);}
    if(nmEW){sign(Gs,'st:'+nmEW,[x,3.85,z],1,0,2.4,.6,[0,0,-1]);sign(Gs,'st:'+nmEW,[x,3.85,z],-1,0,2.4,.6,[0,0,1]);}}
   if(rnd()<.3)breaks.push({k:'hydrant',x:x+sx*1.4,z:z-sz*.3});// hydrant
   if(rnd()<.25)breaks.push({k:'trash',x:x-sx*.2,z:z-sz*1.6});}}
 // ---- the road kit (mw/roadKit.js, Dec 25): stop signs, street lights along the blocks, utility poles + wires, speed limits,
 // one-way signs, warnings, and the interstates' shields, mile markers and city lights
 { const I74=C.IND.I74,rural=(x,z)=>{const n=I74&&I74.near(x,z);if(n&&n.d<40)return n.s>900&&n.s<I74.len-520;if(x<-5000&&x>-7300&&z<-3200&&z>-7300)return true;/* I-65 across the farm country */return false;};
  RK.dressRoads({city,zone,rs:bk('rsign'),Gp,quad,obox,cyl,breaks,lampPos,rnd,lampHead,urbanHwy:(x,z)=>!rural(x,z)});}
 // ---- the land round the playable map (mw/fill.js, Dec 25): Cincinnati's and Northern Kentucky's neighbourhoods on the
 // flat land, wooded hillsides where it's steep; kept out of every playable area and back from the highways
 const FL=FILL.makeFill({bk,Gp,quad,walls,flat,boxP,obox,cyl,blob,stand,tri,rigAt,rnd:seededRandom(city.seed+':fill2'+zone),FACADE,lampHead,lampPos,sign:(k,p,a,b,w,h,n)=>sign(Gs,k,p,a,b,w,h,n)});
 const keepOut=(x0,z0,x1,z1)=>C.IND.REGIONS.some(r=>{const m=r.hwy||/^I-/.test(r.name||'')?26:8;return x1>r.x0-m&&x0<r.x1+m&&z1>r.z0-m&&z0<r.z1+m;})||(z1>C.RIVER.z0-30&&z0<C.RIVER.z1+20&&x1>-1500&&x0<1400);
 // what's really there: Walnut Hills / Mt. Auburn / Clifton just north of downtown, Norwood and Kenwood's suburbs up I-71,
 // Queensgate's rail yards and warehouses west of downtown with Price Hill on the hill behind, Mt. Adams to the east, and
 // over the river Covington / Ludlow / Fort Wright (older town) and Fort Thomas (suburbs)
 if(Zc&&!globalThis.__mwNoFill){for(const [R,k] of [[{x0:-1500,z0:-1300,x1:-640,z1:-380},'urban'],[{x0:-560,z0:-700,x1:1400,z1:-380},'urban'],[{x0:-560,z0:-1300,x1:1400,z1:-700},'suburb'],[{x0:-1500,z0:-380,x1:-900,z1:346},'urban'],[{x0:330,z0:-380,x1:700,z1:190},'urban'],
   [{x0:-1500,z0:610,x1:-90,z1:1700},'urban'],[{x0:900,z0:610,x1:1400,z1:1700},'suburb'],[{x0:-90,z0:800,x1:900,z1:1700},'urban']]){flat(gG,R.x0,R.z0,R.x1,R.z1,-.025,10,[205,220,190,255]);FL.town(R,k,keepOut);}
  flat(gG,-640,-1300,-560,-380,-.025,10,[205,220,190,255]);/* the strip I-74 runs up */
  FL.yard({x0:-900,z0:-380,x1:-330,z1:330},keepOut);
  // Kenwood Towne Centre and the strip malls round the Kenwood exit, east of I-71
  FL.mall({x0:360,z0:-880,x1:560,z1:-740},'w');FL.strip({x0:360,z0:-980,x1:500,z1:-905},'w',FILL.STRIP_SETS[4]);FL.strip({x0:150,z0:-980,x1:250,z1:-905},'e',FILL.STRIP_SETS[0]);FL.gas(206,-870,'fl:speedway');}

 if(Zc){
 // ---- the Roebling bridge: deck, stone towers with twin arches, blue main cables and suspenders, railings
 roebling();
 function roebling(){const Bd=C.BRIDGE,x=Bd.x,hw=Bd.w/2,blue=[52,104,180,255],stone=[176,150,118,255],n=48;
  for(let i=0;i<n;i++){const za=Bd.z0+(Bd.z1-Bd.z0)*i/n,zb=Bd.z0+(Bd.z1-Bd.z0)*(i+1)/n,ya=C.heightAt(x,za+.01),yb=C.heightAt(x,zb-.01);
   quad(ga,[x-hw,ya,za],[x+hw,ya,za],[x+hw,yb,zb],[x-hw,yb,zb],[0,1,0],[[(x-hw)/8,za/8],[(x+hw)/8,za/8],[(x+hw)/8,zb/8],[(x-hw)/8,zb/8]]);
   quad(Gp,[x-hw,ya-1.2,za],[x-hw,yb-1.2,zb],[x-hw,yb,zb],[x-hw,ya,za],[-1,0,0],undefined,blue);quad(Gp,[x+hw,yb-1.2,zb],[x+hw,ya-1.2,za],[x+hw,ya,za],[x+hw,yb,zb],[1,0,0],undefined,blue);
   quad(Gp,[x-hw,ya-1.2,za],[x+hw,ya-1.2,za],[x+hw,yb-1.2,zb],[x-hw,yb-1.2,zb],[0,-1,0],undefined,gray(60));
   for(const sx of [-1,1]){obox(Gp,x+sx*(hw-.1),(ya+yb)/2+.55,(za+zb)/2,.08,.55,(zb-za)/2,0,blue);}
   mk(x-.2,za,x-.06,zb,yellow);mk(x+.06,za,x+.2,zb,yellow);}
  for(const tz of Bd.towers){const ty=C.heightAt(x,tz),top=ty+38;for(const sx of [-1,1]){const lx=x+sx*(hw+2.4);boxP(Gp,lx-2.2,C.RIVER.y,tz-3,lx+2.2,top,tz+3,stone);
    for(let k=0;k<4;k++)cyl(Gp,lx,top+k*0,tz,.6,0,4,4,[60,80,110,255]);}
   boxP(Gp,x-hw-.2,top-7,tz-3,x+hw+.2,top,tz+3,stone);boxP(Gp,x-hw-4,C.RIVER.y,tz-4,x+hw+4,ty-1.3,tz+4,stone);}
  // main cables: catenary between the tower tops, down to anchors on each shore
  const t0=Bd.towers[0],t1=Bd.towers[1],ytop=C.heightAt(x,t0)+37;const cableY=z=>{if(z<t0)return ytop-(t0-z)/(t0-Bd.z0+20)*(ytop-2);if(z>t1)return ytop-(z-t1)/(Bd.z1+20-t1)*(ytop-2);const k=(z-t0)/(t1-t0);return 8+C.heightAt(x,z)+(ytop-8-C.heightAt(x,z))*Math.pow(2*k-1,2);};
  for(const sx of [-1,1]){const cx=x+sx*(hw+.3);let pz=Bd.z0-20,py=cableY(pz);for(let z=pz+4;z<=Bd.z1+20;z+=4){const y=cableY(z);const mz=(pz+z)/2,my=(py+y)/2,len=Math.hypot(z-pz,y-py);
    obox(Gp,cx,my,mz,.22,.22,len/2,0,blue);// slanted? approximate by stacking short boxes
    if(z>Bd.z0&&z<Bd.z1)obox(Gp,cx,(y+C.heightAt(x,z))/2,z,.05,(y-C.heightAt(x,z))/2,.05,0,blue);pz=z;py=y;}}
  sign(Gs,'lm:roebling',[x,C.heightAt(x,Bd.towers[0])+30,Bd.towers[0]-3.05],-1,0,10,1.4,[0,0,-1]);sign(Gs,'lm:covington',[x+hw+3,2.2,616],-1,0,9,1.5,[0,0,-1]);}
 }
 if(Zc){
 // ---- the Licking River (Covington | Newport) with Riverside Dr's little bridge, and the towns' welcome signs
 { const Lk=C.LICKING;flat(gw,Lk.x0,604,Lk.x1,1600,C.RIVER.y+1.2,30);
  for(const x of [Lk.x0,Lk.x1])quad(gc,[x,0,1600],[x,0,Lk.bz1],[x,C.RIVER.y,Lk.bz1],[x,C.RIVER.y,1600],[x===Lk.x0?1:-1,0,0],[[0,0],[300,0],[300,1.5],[0,1.5]],gray(170));
  flat(ga,Lk.x0,Lk.bz0,Lk.x1,Lk.bz1,0,8);for(const z of [Lk.bz0,Lk.bz1])boxP(Gp,Lk.x0,0,z-.15,Lk.x1,1,z+.15,[150,140,130,255]);
  quad(Gp,[Lk.x0,-.01,Lk.bz0],[Lk.x1,-.01,Lk.bz0],[Lk.x1,-1.2,Lk.bz0],[Lk.x0,-1.2,Lk.bz0],[0,0,-1],undefined,gray(90));
  const town=(key,x,z,n)=>{cyl(Gp,x-2,0,z,.08,.08,2.4,5,gray(80),{cap:false});cyl(Gp,x+2,0,z,.08,.08,2.4,5,gray(80),{cap:false});sign(Gs,key,[x,1.3,z],1,0,5,1.1,n);sign(Gs,key,[x,1.3,z+.02],1,0,5,1.1,n.map(v=>-v));};
  town('lm:newport',366,628,[-1,0,0].map((v,i)=>i===0?-1:0));town('lm:bellevue',396,628,[-1,0,0]);town('lm:dayton',804,628,[-1,0,0]);}
 }
 // the Marianne Theatre's marquee and the Slow Ride sign blade over the sidewalk
 for(const b of city.blds){if(b.lm==='marianne'){const z=b.z1+.1,x=(b.x0+b.x1)/2;boxP(Gp,x-6,6,z,x+6,7.6,z+2.6,[40,30,30,255]);sign(Gs,'lm:marianne',[x,6.05,z+2.62],1,0,11,1.5,[0,0,1]);boxP(Gp,x-1.2,7.6,z+.1,x+1.2,14,z+1,[160,30,30,255]);sign(Gs,'lm:marianne',[x+1.21,8.5,z+.55],0,1,5,1,[1,0,0]);}
  if(b.lm==='slowride'){const z=b.z1,x=b.x1-.8;
   // the real round Slow Ride Vintage logo as a disc sign on a bracket (both faces), else the drawn board
   if(T.srlogo){const r=.72,cy=4.05,cz=z+.95,N=28,G=bk('srlogo');boxP(Gp,x-.03,cy+r+.02,z,x+.03,cy+r+.1,cz+.1,[40,40,40,255]);
    boxP(Gp,x-.03,cy+r-.02,cz-.02,x+.03,cy+r+.06,cz+.02,[40,40,40,255]);
    // u runs along the viewer's right: z goes -cos for the +x face, +cos for the -x face; winding picked so the normal faces out
    for(const sd of [1,-1])for(let i=0;i<N;i++){const a0=i/N*2*Math.PI,a1=(i+1)/N*2*Math.PI,P=a=>[x+sd*.06,cy+Math.sin(a)*r,cz-sd*Math.cos(a)*r],U=a=>[.5+Math.cos(a)*.5,.5-Math.sin(a)*.5];
     const c=[x+sd*.06,cy,cz],p0=P(a0),p1=P(a1),nx=(p0[1]-cy)*(p1[2]-cz)-(p0[2]-cz)*(p1[1]-cy),ok=Math.sign(nx)===sd;
     tri(G,c,ok?p0:p1,ok?p1:p0,[255,255,255,255],[[.5,.5],ok?U(a0):U(a1),ok?U(a1):U(a0)]);}}
   else{boxP(Gp,x-.05,3.4,z,x+.05,4.9,z+1.6,[40,40,40,255]);sign(Gs,'lm:slowride',[x+.06,3.5,z+.8],0,1,1.5,1.3,[1,0,0]);sign(Gs,'lm:slowride',[x-.06,3.5,z+.8],0,1,1.5,1.3,[-1,0,0]);}}}
 // ---- highway curves (indy.js CURVES): a smooth strip along the arc with the interstate's median barrier and lines
 {const done=new Set(),ga=bk('asphalt'),Y=.025,white=[236,236,230,255],yel=[230,190,40,255];
  // a ribbon along polyline P at offsets o0..o1 metres right of it, y0..y1 high (a flat stripe when y0 == y1)
  const ribbon=(g,P,o0,o1,y,col,dash=0,uvS=8)=>{const N=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return [-dz/l,dx/l];});
   let run=0;for(let i=0;i+1<P.length;i++){const p=P[i],q=P[i+1],n=N[i],m=N[i+1],L=Math.hypot(q[0]-p[0],q[1]-p[1]);const on=!dash||((run/dash)|0)%4===0;run+=L;if(!on)continue;
    quad(g,[p[0]+n[0]*o0,y,p[1]+n[1]*o0],[p[0]+n[0]*o1,y,p[1]+n[1]*o1],[q[0]+m[0]*o1,y,q[1]+m[1]*o1],[q[0]+m[0]*o0,y,q[1]+m[1]*o0],[0,1,0],[[0,run/uvS],[(o1-o0)/uvS,run/uvS],[(o1-o0)/uvS,(run+L)/uvS],[0,(run+L)/uvS]],col);}};
  const fixUp=g=>{};void fixUp;
  for(const sg of city.segs){const cv=sg.curve;if(!cv||done.has(cv))continue;done.add(cv);
   const P=cv.draw||[[cv.x+cv.uA[0]*(cv.R+10),cv.z+cv.uA[1]*(cv.R+10)],...cv.pts,[cv.x+cv.uB[0]*(cv.R+10),cv.z+cv.uB[1]*(cv.R+10)]];
   if(cv.local){ribbon(ga,P,-4.4,4.4,0,W);ribbon(Gp,P,-.12,.12,Y,yel);for(const sx of [-1,1])ribbon(Gp,P,sx*4.1-.07,sx*4.1+.07,Y,white);continue;}/* a two-lane country road */
   ribbon(ga,P,-9.2,9.2,0,W);
   const hw=C.IND.HWY.has(cv.name)||cv.name==='Dan Ryan Expy';if(!hw)continue;
   for(const sx of [-1,1]){ribbon(Gp,P,sx*.5-.08,sx*.5+.08,Y,yel);ribbon(Gp,P,sx*6-.08,sx*6+.08,Y,white);ribbon(Gp,P,sx*3-.07,sx*3+.07,Y,white,3);}
   // the concrete median barrier (two faces + top)
   const Nn=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return [-dz/l,dx/l];});
   for(let i=0;i+1<P.length;i++){const p=P[i],q=P[i+1],n=Nn[i],m=Nn[i+1],c=gray(185);for(const sx of [-1,1])quad(Gp,[p[0]+n[0]*.25*sx,0,p[1]+n[1]*.25*sx],[q[0]+m[0]*.25*sx,0,q[1]+m[1]*.25*sx],[q[0]+m[0]*.25*sx,.8,q[1]+m[1]*.25*sx],[p[0]+n[0]*.25*sx,.8,p[1]+n[1]*.25*sx],[n[0]*sx,0,n[1]*sx],undefined,c);
    quad(Gp,[p[0]-n[0]*.25,.8,p[1]-n[1]*.25],[p[0]+n[0]*.25,.8,p[1]+n[1]*.25],[q[0]+m[0]*.25,.8,q[1]+m[1]*.25],[q[0]-m[0]*.25,.8,q[1]-m[1]*.25],[0,1,0],undefined,gray(200));}}}
 // ---- roads that reach the edge of the map carry on into the distance past a ROAD CLOSED barricade (owner: "Lots of roads
 // turn into grass suddenly"); a residential dead end gets a turnaround bulb
 {const EDGE={'Kellogg Ave':1,'Riverside Dr':1,'Sutton Rd':1,'Kings Island Dr':1,'E 82nd St':1},BULB={'Gwendolyn Dr':1};const ga=bk('asphalt');
  for(const sg of city.segs){for(const [e,o] of [[sg.a,sg.b],[sg.b,sg.a]]){const N=city.nodes[e],O=city.nodes[o];if(N.links.length!==1||!city.nodeOk||!city.nodeOk(N))continue;
   const dx=N.x-O.x,dz=N.z-O.z,l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l,rx=-uz,rz=ux,h=C.ROAD/2;
   if(BULB[sg.name]){const n=16;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2;quad(ga,[N.x,0.004,N.z],[N.x,0.004,N.z],[N.x+Math.cos(b)*11,0.004,N.z+Math.sin(b)*11],[N.x+Math.cos(a)*11,0.004,N.z+Math.sin(a)*11],[0,1,0],[[N.x/8,N.z/8],[N.x/8,N.z/8],[(N.x+Math.cos(b)*11)/8,(N.z+Math.sin(b)*11)/8],[(N.x+Math.cos(a)*11)/8,(N.z+Math.sin(a)*11)/8]]);}continue;}
   if(!EDGE[sg.name])continue;
   // the road on (scenery: 420 m, its centre lines), then the barricade across where you have to stop
   const L=420,P=(t,o)=>[N.x+ux*t+rx*o,N.z+uz*t+rz*o];
   for(let t=0;t<L;t+=20){const a=P(t,-h),b=P(t,h),c=P(t+20,h),d=P(t+20,-h);quad(ga,[a[0],0,a[1]],[b[0],0,b[1]],[c[0],0,c[1]],[d[0],0,d[1]],[0,1,0],[[a[0]/8,a[1]/8],[b[0]/8,b[1]/8],[c[0]/8,c[1]/8],[d[0]/8,d[1]/8]]);
    for(const o of [-.15,.15]){const p=P(t,o-.07),q=P(t,o+.07),r=P(t+20,o+.07),w=P(t+20,o-.07);quad(Gp,[p[0],.02,p[1]],[q[0],.02,q[1]],[r[0],.02,r[1]],[w[0],.02,w[1]],[0,1,0],undefined,[230,190,40,255]);}}
   for(let o=-h+1;o<=h-1;o+=2.4){const c=P(1.5,o);for(let k=0;k<3;k++)obox(Gp,c[0],.35+k*.32,c[1],.95,.12,.06,Math.atan2(-uz,ux)+Math.PI/2,k%2?[240,240,236,255]:[236,110,20,255]);
    for(const s2 of [-.85,.85]){const f=P(1.5,o+s2);boxP(Gp,f[0]-.05,0,f[1]-.05,f[0]+.05,1.1,f[1]+.05,gray(60));}}}}}
 if(zone==='n'){IW.dress({snapG,rotG,bk,Gp,Gs,flat,walls,boxP,obox,cyl,blob,tri,quad,sign,addBoard,tree,rnd,city,CURB,ads,FACADE,T,fill:FL,keep:keepOut});C.IND.KI.dress({bk,Gp,Gs,flat,boxP,cyl,blob,quad,sign,tree,rnd,addBoard,ads,fill:FL,keep:keepOut});SKI.dress({bk,Gp,Gs,flat,walls,boxP,obox,cyl,blob,tri,quad,sign,rnd,mover,lampPos,lampHead,fill:FL});}
 else if(zone==='h'||zone==='k')CW.dress({snapG,rotG,bk,Gp,Gs,flat,walls,boxP,obox,cyl,blob,tri,quad,sign,addBoard,tree,rnd,city,CURB,ads,FACADE,T,zone,spin,mover,fill:FL,keep:keepOut});
 else if(zone==='r')CTRY.dress({bk,Gp,Gs,quad,tri,boxP,walls,cyl,sign,rnd,FACADE,C,I74:C.IND.PATHS[0]});
 else{IW.dressSites({snapG,rotG,bk,Gp,Gs,flat,walls,boxP,obox,cyl,blob,tri,quad,sign,addBoard,tree,rnd,city,CURB,ads,FACADE,T});C.IND.OTR.dress({bk,Gp,Gs,flat,walls,boxP,obox,cyl,blob,tri,quad,sign,tree,rnd,city,T});EEW.dress({bk,Gp,Gs,flat,walls,boxP,obox,cyl,blob,tri,quad,sign,tree,rnd,city,CURB,spin,mover,fill:FL});}
 AIRW.dress({bk,Gp,Gs,quad,walls,boxP,obox,cyl,sign,lampHead,fill:FL,atlasAt:k=>A.at[k]},zone);// the airports (mw/airWorld.js)
 RP.dress({bk,Gp,Gs,quad,boxP,sign},C.zoneOf,zone);// stunt jump ramps
 // ---- billboards with the Price Is Right commercials: on mid-height roofs facing the street, a few on walls
 { let k=1;const cands=city.blds.filter(b=>!b.y0&&!b.rot&&b.h>12&&b.h<34&&(b.x1-b.x0)>14&&!b.lm);for(let i=cands.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[cands[i],cands[j]]=[cands[j],cands[i]];}
  for(const b of cands.slice(0,Math.min(22,ads.length*2))){const side=rnd()<.5?'n':'e',w=Math.min(14,(side==='n'?b.x1-b.x0:b.z1-b.z0)-2),h=w*9/16;
   const p=side==='n'?[(b.x0+b.x1)/2,b.h+2,b.z0+1]:[b.x1-1,b.h+2,(b.z0+b.z1)/2];const n=side==='n'?[0,0,-1]:[1,0,0];
   for(const d of [-.3,.3]){const lx=side==='n'?p[0]+d*w:p[0]-.6,lz=side==='n'?p[2]+.6:p[2]+d*w;cyl(Gp,lx,b.h,lz,.15,.15,2.2,4,gray(70),{cap:false});}
   addBoard(p,n,w,h,ads[k++%ads.length]);}}
 const boardMeshes=new Map();
 for(const bd of boards){let g=boardMeshes.get(bd.ad);if(!g)boardMeshes.set(bd.ad,g=geo());const [x,y,z]=bd.p,dx=bd.n[2]!==0?-bd.n[2]:0,dz=bd.n[0]!==0?bd.n[0]:0;
  const a=[x-dx*bd.w/2,y,z-dz*bd.w/2],b2=[x+dx*bd.w/2,y,z+dz*bd.w/2];quad(g,a,b2,[b2[0],y+bd.h,b2[2]],[a[0],y+bd.h,a[2]],bd.n,[[0,1],[1,1],[1,0],[0,0]]);
  // frame + back
  obox(Gp,x-bd.n[0]*.15,y+bd.h/2,z-bd.n[2]*.15,Math.abs(dx)*bd.w/2+.25+Math.abs(bd.n[0])*.1,bd.h/2+.25,Math.abs(dz)*bd.w/2+.25+Math.abs(bd.n[2])*.1,0,gray(55));}
 if(Zc){
 // ---- beyond the edge: more city (plain boxes, no shops), Kentucky houses, and the hills round the river valley
 { const st=['brick','brickTan','concrete','stone','glass','brick'];
  for(let gx=-9;gx<=9;gx++)for(let gz=-11;gz<=4;gz++){const x0=gx*72-36,z0=gz*84-42+0,x1=x0+72,z1=z0+84;
   if(x1>-340&&x0<340&&z1>-390&&z0<350)continue;if(x1>-700&&x0<-500||z1>-380&&z0<-300&&x0<-300)continue;if(z1>340)continue;if(C.IND.OTR.BOXES.some(b=>x1>b.x0-12&&x0<b.x1+12&&z1>b.z0-12&&z0<b.z1+12))continue;if(x1>246&&x0<334&&z0<-300)continue;if(x1>330&&z1>190)continue;/* Sawyer Point + the river road (mw/eastEnd.js) *//* Over-the-Rhine + the West End, I-71 */const d=Math.hypot((x0+x1)/2,(z0+z1)/2);if(d>820)continue;
   const L={x0:x0+10.5,x1:x1-10.5,z0:z0+10.5,z1:z1-10.5};const tall=d<450?(rnd()<.25?40+rnd()*50:10+rnd()*24):8+rnd()*14;
   const xm=(L.x0+L.x1)/2;for(const [a,b2] of [[L.x0,xm],[xm,L.x1]]){const h=tall*(.6+rnd()*.6),style=st[Math.floor(rnd()*st.length)],[su,sv]=FACADE[style];
    const tc=[230+rnd()*25|0,225+rnd()*30|0,220+rnd()*35|0,255];stand(a,L.z0,b2,L.z1,()=>walls(bk(style),a,L.z0,b2,L.z1,0,h,su,sv,tc,{top:true,topG:roofG}),bk('stone'));}
   flat(gk,x0+6,z0+6,x1-6,z1-6,.15,4);}
  // Kentucky: rows of small brick houses with roofs up the hill
  // (Dec 26, owner: "houses in the middle of where the road is supposed to be": these rows were laid before CVG's road
  // ran up this hill; every house now keeps 30 m off any road path and out of every region)
  const offRoad=(x0,z0,x1,z1)=>{const m=30;for(const [px,pz] of [[x0,z0],[x1,z0],[x0,z1],[x1,z1],[(x0+x1)/2,(z0+z1)/2]])if(C.IND.onPath(px,pz,m))return false;return true;};
  for(let x=-600;x<600;x+=16)for(let z=640;z<1000;z+=20){if(x>-90&&x<1090&&z<800)continue;if(rnd()<.35)continue;const h=6+rnd()*5,hx=x+rnd()*3,hz=z+rnd()*3,w=8+rnd()*3,d2=9;if(!offRoad(hx,hz,hx+w,hz+d2))continue;
   stand(hx,hz,hx+w,hz+d2,()=>{walls(bk('ky'),hx,hz,hx+w,hz+d2,0,h,8,6.8,W);quad(Gp,[hx-.3,h,hz+d2+.3],[hx+w+.3,h,hz+d2+.3],[hx+w+.3,h+3,hz+d2/2],[hx-.3,h+3,hz+d2/2],[0,.7,.7],undefined,[70,60,58,255]);
   quad(Gp,[hx+w+.3,h,hz-.3],[hx-.3,h,hz-.3],[hx-.3,h+3,hz+d2/2],[hx+w+.3,h+3,hz+d2/2],[0,.7,-.7],undefined,[70,60,58,255]);},bk('stone'));}
  for(let x=-84;x<886;x+=14)for(const z of [800,820]){if(x>320&&x<370)continue;if(rnd()<.3)continue;if(!offRoad(x,z+2,x+12,z+16))continue;const h=7+rnd()*8;stand(x,z+2,x+12,z+16,()=>walls(bk('ky'),x,z+2,x+12,z+16,0,h,8,6.8,W,{top:true,topG:roofG}),bk('stone'));}
  // (the old ring of cone hills round the valley is gone: mw/terrain.js carries the real ground out to the fog)
 }
 }
 // ---- Covington: a little Kentucky waterfront
 // ---- the hills (mw/terrain.js): drape the meshes over the ground
 // ---- paint this zone's sign atlas and map the sign quads into it (before the drape splits any of them)
 const BA=BZ.makeAtlas(BREC.map(r=>r[1])),bizTex=R.lazyTexture(BA.canvas,{mips:true});
 for(const [g,key,a,b] of BREC){const r=BA.at[key];if(!r)continue;for(let i=a;i<b;i+=2){const U=g.U.a;U[i]=r[0]+U[i]*(r[2]-r[0]);U[i+1]=r[1]+U[i+1]*(r[3]-r[1]);}}
 let dress1=()=>{};/* each bucket is draped just before it is baked, so only one of them is in memory twice */
 if(Zc){const BASE=new Set(['grass','corn','beans','dirt','field','lawn','gravel','sand']);dress1=(k,g)=>TR.drape(g,BASE.has(k)?'base':'');for(const g of [gao,lampHead])TR.drape(g);for(let gi=0;gi<4;gi++)for(const d of ['ns','ew'])for(const k of ['r','y','g'])TR.drape(bulbs[gi][d][k]);
  for(const g of boardMeshes.values())TR.drape(g);for(const p of lampPos)p[1]+=TR.terrainAt(p[0],p[2]);for(const b of breaks)b.y=TR.terrainAt(b.x,b.z);for(const sp of spins)sp.y+=TR.terrainAt(sp.x,sp.z);for(const mv of movers)mv.y+=TR.terrainAt(mv.path[0][0],mv.path[0][1]);}
 // ---- bake
 const meshes=[];if(globalThis.__mwKeys){for(const [k,g] of Object.entries(B))globalThis.__mwKeys[k]=(globalThis.__mwKeys[k]||0)+g.I.length/3;globalThis.__mwKeys.plain=(globalThis.__mwKeys.plain||0)+Gp.I.length/3;}for(const [k,g] of Object.entries(B)){if(k==='sign'||k==='plain'||k==='biz'||k==='bizd')continue;const bm=/^(back|fwd)(\d):/.exec(k),tk=bm?k.slice(bm[0].length):k;dress1(k,g);for(const c of bakeChunks(R,g))meshes.push({m:c.m,box:c.box,tex:T[tk]||R.white,key:tk,back:bm?(bm[1]==='fwd'?-1:1)*bm[2]:0});}/* 'back3:grass' = drawn pushed back in depth, 'fwd1:asphalt' = pulled forward (mw/country.js) */
 for(const k of ['plain','sign','biz','bizd'])if(B[k])dress1(k,B[k]);
 for(const c of bakeChunks(R,Gp))meshes.push({m:c.m,box:c.box,tex:R.white,key:'plain'});for(const c of bakeChunks(R,Gs))meshes.push({m:c.m,box:c.box,tex:atlasTex,key:'sign'});for(const k of ['biz','bizd'])for(const c of bakeChunks(R,B[k]))meshes.push({m:c.m,box:c.box,tex:bizTex,key:k});
 const lamps=bake(R,lampHead),ao=bakeChunks(R,gao);R.sealPool();STAMP=new Int32Array(0);
 // what casts sun shadows (the ground buckets don't)
 const casters=meshes.filter(m=>!m.back&&!['asphalt','walk','grass','water','plaza','dirt','roof','sign','biz','bizd'].includes(m.key));
 const bulbMesh={};for(let g=0;g<4;g++)for(const d of ['ns','ew'])for(const k of ['r','y','g'])if(bulbs[g][d][k].I.length)bulbMesh[g+d+k]=bake(R,bulbs[g][d][k]);
 const boardList=[...boardMeshes].map(([ad,g])=>({ad,m:bake(R,g),tex:null}));
 const spinM={},movM={};for(const k in spinG)spinM[k]=bake(R,spinG[k]);for(const k in movG)movM[k]=bake(R,movG[k]);
 for(const b of breaks)if(b.y==null)b.y=0;
 return {foot:FOOT.splice(0),breaks,meshes,lamps,lampPos,ao,casters,src:SRC,bulbMesh,boards:boardList,tex:T,atlas:A,atlasTex,FACADE,spin:spins,spinM,movers,movM,poiDoors,shopDoors};}

Object.assign(exports,{NumList,bakeBreakables,TEX,FACADE,buildWorld,geo,quad,tri,walls,boxP,obox,cyl,blob,bake,bakeChunks,boxOf,canvas,SHOPS});
