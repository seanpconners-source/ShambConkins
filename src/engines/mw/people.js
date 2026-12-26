// Open-world city game: people. The player, pedestrians and cops share two bodies (citym / cityf from
// tools/trun/build-chars.py: modern clothes painted on, 6 outfits and 4 hair colours each, swapped per person at draw
// time) and the shared animation clips (walk, run, drive, pistol, punch, hit, die...). Faces: a roster character's photo
// on a patch glued to the head bone (the Boulder Run method: face painted into a 256 texture, model nose/lips tucked in
// so they don't poke through, skin tinted to the photo). Pedestrians walk the sidewalk rings round their block, cross at
// corners, stop to chat, and run screaming from gunfire and from a car on the sidewalk.
const S=require("src/engines/trun/skel.js");
const PR=require("src/engines/trun/props.js");
const {drawFaceById,faceHeight,skinOf,skinReady}=require("src/headFacts.js");
const C=require("src/engines/mw/city.js");

// a head frame for faces made before a body is loaded (both city bodies have about this head)
let DEF_FRAME={rx:.1,ry:.12,Xr:.098,Yt:.103+1.6,Yb:-.125+1.6,cyy:1.6};
const TUCK=.9;
function tuckFace(M,F){const h=F.head,j=F.jointIndex('Head'),f=new Float32Array(M.blob,M.vb,M.verts*7),u8=new Uint8Array(M.blob,M.vb,M.verts*28);
 const rx=h.r[0]*1.07,ry=h.r[1]*1.02,rz=h.r[2]*1.06,cx=h.c[0],cy=h.c[1]-h.r[1]*.08,cz=h.c[2];
 for(let i=0;i<M.verts;i++){const o=i*28;let w=0;for(let k=0;k<4;k++)if(u8[o+20+k]===j)w+=u8[o+24+k];if(w<20)continue;
  const dx=(f[i*7]-cx)/rx,dy=(f[i*7+1]-cy)/ry,dz=(f[i*7+2]-cz)/rz;if(dz<=.02)continue;const e=Math.hypot(dx,dy,dz),th=Math.atan2(dx,dz),ph=Math.asin(Math.max(-1,Math.min(1,dy/e)));
  if(Math.abs(th)>1.25||ph>.8||ph<-1.45||e<=TUCK)continue;const k=1-(1-TUCK/e)*Math.min(1,w/200);f[i*7]=cx+dx*k*rx;f[i*7+1]=cy+dy*k*ry;f[i*7+2]=cz+dz*k*rz;}}
// The face is a MASK: the photo is projected straight on (like the photo itself was taken) onto a patch over the front of
// the head, not wrapped round it by angle (that bent the photo's edges round the sides: owner, Dec 20 "why are the faces
// so spherical"). Only the face oval of the photo is used (headFacts' measured face box: brows to chin, cheek to cheek),
// with a soft edge, so the photo's own hair, ears and background never land on the model's hair.
// FACE_MAP in head units (rx/ry = the head's radii): x = patch half-width, top/bot = patch top/bottom from the head centre,
// fw = face box width as a share of the head's width, fc = where the face box centre sits, mask = the oval's reach round the
// face box (up = toward the hairline, down = past the chin, side), edge = soft part of the oval.
const FACE_MAP={x:.86,top:.8,bot:-1.0,fw:.68,fc:-.22,up:.6,down:.55,side:.52,edge:.22};
function headFrame(F){const h=F.head,rx=h.r[0]*1.03,ry=h.r[1]*1.0,rz=h.r[2]*1.04,cyy=h.c[1]-h.r[1]*.08,M=FACE_MAP,Xr=M.x*rx,Yt=cyy+M.top*ry,Yb=cyy+M.bot*ry;return {h,rx,ry,rz,cyy,Xr,Yt,Yb};}
function facePatch(R,F){const j=F.jointIndex('Head'),{h,rx,ry,rz,cyy,Xr,Yt,Yb}=headFrame(F),P=[],N=[],U=[],J=[],I=[],NX=18,NY=20;
 for(let yi=0;yi<=NY;yi++)for(let xi=0;xi<=NX;xi++){const u=xi/NX,v=yi/NY,x=(u-.5)*2*Xr,y=Yt-v*(Yt-Yb),dx=x/rx,dy=(y-cyy)/ry,s0=1-dx*dx-dy*dy,sz=Math.sqrt(Math.max(.015,s0));
  const bump=1+.07*Math.exp(-((dx/.3)**2)-((dy+.3)/.38)**2);// a little nose
  const n=[dx,dy,sz],nl=Math.hypot(...n);P.push(h.c[0]+x,y,h.c[2]+rz*sz*bump);N.push(n[0]/nl,n[1]/nl,n[2]/nl);U.push(u,v);J.push(j);}
 for(let yi=0;yi<NY;yi++)for(let xi=0;xi<NX;xi++){const a=yi*(NX+1)+xi,b=a+NX+1;I.push(a,b,a+1,a+1,b,b+1);}
 const pr=R.skinnedProp({pos:new Float32Array(P),nrm:new Float32Array(N),uv:new Float32Array(U),joint:new Uint8Array(J),idx:new Uint32Array(I)});pr.frame={rx,ry,Xr,Yt,Yb,cyy};return pr;}
// FACES ON THE REAL HEAD (Dec 26, owner: "they are just floating above the 3d face... look like the person"): no separate
// mask any more. The photo is projected straight on (front view) onto the body's OWN head triangles (the skin of the face,
// brow to chin, cheek to cheek), lifted 1.5 mm off it, so it has the model's nose, cheeks and jaw and sits on the head from
// every side. It is lined up by the model's eyes (the hidden 'eyes' mesh): the photo's eye line on theirs and its eye
// distance on theirs (headFacts: face box = 2.39 x eye distance, its middle .48 eye distances under the eyes). The frame is
// in eye distances, so one painted texture fits both bodies. No eyes mesh = the old patch.
const EYE_FRAME={x:1.75,up:1.45,down:2.05};
function eyesOf(M){const eg=M.groups.find(g=>g.mat==='eyes');if(!eg)return null;const f=new Float32Array(M.blob,M.vb,M.verts*7),ib=new Uint32Array(M.blob,M.ib,M.indices),V=new Set();
 for(let k=eg.first;k<eg.first+eg.count;k++)V.add(ib[k]);const L=[0,0,0,0],Rr=[0,0,0,0];for(const v of V){const q=f[v*7]>0?L:Rr;q[0]+=f[v*7];q[1]+=f[v*7+1];q[2]+=f[v*7+2];q[3]++;}
 if(!L[3]||!Rr[3])return null;const l=L.map(t=>t/L[3]),r=Rr.map(t=>t/Rr[3]);return {x:(l[0]+r[0])/2,y:(l[1]+r[1])/2,z:(l[2]+r[2])/2,ed:Math.hypot(l[0]-r[0],l[1]-r[1])};}
function faceMesh(R,M,F){const e=eyesOf(M),skin=M.groups.find(g=>g.mat==='skin');if(!e||!skin)return null;const j=F.jointIndex('Head'),h=F.head;
 const f=new Float32Array(M.blob,M.vb,M.verts*7),i8=new Int8Array(M.blob,M.vb,M.verts*28),u8=new Uint8Array(M.blob,M.vb,M.verts*28),ib=new Uint32Array(M.blob,M.ib,M.indices);
 const Xr=EYE_FRAME.x*e.ed,Yt=e.y+EYE_FRAME.up*e.ed,Yb=e.y-EYE_FRAME.down*e.ed;
 const hw=v=>{let w=0;for(let k=0;k<4;k++)if(u8[v*28+20+k]===j)w+=u8[v*28+24+k];return w;};
 const map=new Map(),P=[],N=[],U=[],J=[],I=[];
 const add=v=>{let n=map.get(v);if(n!=null)return n;n=map.size;map.set(v,n);const nx=i8[v*28+12]/127,ny=i8[v*28+13]/127,nz=i8[v*28+14]/127,x=f[v*7],y=f[v*7+1],z=f[v*7+2];
  P.push(x+nx*.0015,y+ny*.0015,z+nz*.0015);N.push(nx,ny,nz);U.push(.5+(x-e.x)/(2*Xr),(Yt-y)/(Yt-Yb));J.push(j);return n;};
 for(let k=skin.first;k<skin.first+skin.count;k+=3){const a=ib[k],b=ib[k+1],c=ib[k+2];let ok=true;
  for(const v of [a,b,c]){const x=f[v*7],y=f[v*7+1],z=f[v*7+2];if(hw(v)<170||y>Yt+.004||y<Yb-.004||Math.abs(x-e.x)>Xr||z<h.c[2]-.01){ok=false;break;}}if(!ok)continue;
  const ax=f[a*7],ay=f[a*7+1],az=f[a*7+2],e1=[f[b*7]-ax,f[b*7+1]-ay,f[b*7+2]-az],e2=[f[c*7]-ax,f[c*7+1]-ay,f[c*7+2]-az],nz=e1[0]*e2[1]-e1[1]*e2[0],nl=Math.hypot(e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],nz)||1;
  if(nz/nl<.08)continue;I.push(add(a),add(b),add(c));}
 if(I.length<60)return null;
 const pr=R.skinnedProp({pos:new Float32Array(P),nrm:new Float32Array(N),uv:new Float32Array(U),joint:new Uint8Array(J),idx:new Uint32Array(I)});
 pr.frame={eyes:true,ed:e.ed,eyeY:e.y,Xr,Yt,Yb,rx:h.r[0],ry:h.r[1],cyy:e.y};return pr;}
// where the face goes in the 256 texture, for a patch frame: centre (px), face width (px), vertical squash
function faceSpot(fr){if(fr&&fr.eyes){const pxh=256/(2*fr.Xr),pxv=256/(fr.Yt-fr.Yb);return {cx:128,cy:(fr.Yt-(fr.eyeY-.48*fr.ed))*pxv,fw:2.39*fr.ed*pxh,k:pxv/pxh};}const M=FACE_MAP,pxh=256/(2*fr.Xr),pxv=256/(fr.Yt-fr.Yb);return {cx:128,cy:(fr.Yt-(fr.cyy+M.fc*fr.ry))*pxv,fw:M.fw*2*fr.rx*pxh,k:pxv/pxh};}
// cut the painted picture to the face oval with a soft edge (headFacts' face box); without facts: a centred oval
function ovalCut(g,fr,id){const M=fr&&fr.eyes?{...FACE_MAP,side:.46,edge:.3}:FACE_MAP,sp=faceSpot(fr);/* painted on the head mesh: no ears (they landed on the temples), a longer fade into the skin */let fw=sp.fw,fh=fw*1.25;try{fh=faceHeight(id,'normal',sp.fw);}catch{}
 const cx=sp.cx,cy=Math.round(sp.cy),rxm=fw*M.side,ryU=fh*M.up*sp.k,ryD=fh*M.down*sp.k;
 const c2=document.createElement('canvas');c2.width=c2.height=256;const m=c2.getContext('2d');
 // two half ellipses (more reach up to the hairline than down past the chin), each a radial fade
 for(const [ry,y0,y1] of [[ryU,0,cy+1],[ryD,cy,256]]){m.save();m.beginPath();m.rect(0,y0,256,y1-y0);m.clip();m.translate(cx,cy);m.scale(1,ry/rxm);
  const gr=m.createRadialGradient(0,0,0,0,0,rxm);gr.addColorStop(0,'#000');gr.addColorStop(1-M.edge,'#000');gr.addColorStop(1,'rgba(0,0,0,0)');m.fillStyle=gr;m.beginPath();m.arc(0,0,rxm,0,7);m.fill();m.restore();}
 g.globalCompositeOperation='destination-in';g.drawImage(c2,0,0);g.globalCompositeOperation='source-over';}
// the photo's hair colour (Dec 26, "look like the person"): the band just above the face box in the painted picture, before
// it is cut to the oval; the median of what's there (hair, or a hat, or the forehead when bald). People wear the nearest of
// their body's four hair colours (hairIndex).
function hairOfPainted(g,sp,id){let fh=sp.fw*1.15;try{fh=faceHeight(id,'normal',sp.fw)*sp.k;}catch{}const y1=Math.max(0,Math.round(sp.cy-fh*.5-sp.fw*.02)),y0=Math.max(0,Math.round(y1-sp.fw*.16)),x0=Math.round(sp.cx-sp.fw*.28),w=Math.round(sp.fw*.56);
 if(y1-y0<3)return null;const d=g.getImageData(x0,y0,w,y1-y0).data,rs=[],gs=[],bs=[];for(let i=0;i<d.length;i+=4)if(d[i+3]>200){rs.push(d[i]);gs.push(d[i+1]);bs.push(d[i+2]);}
 if(rs.length<20)return null;const m=a=>{a.sort((p,q)=>p-q);return a[a.length>>1];};const h=[m(rs),m(gs),m(bs)];
 // short or no hair: that band is mostly forehead, so the colour is the skin's; the stubble/short hair is a darker shade of it
 try{const sk=skinReady(id)&&skinOf(id);if(sk&&Math.abs(h[0]-sk[0])+Math.abs(h[1]-sk[1])+Math.abs(h[2]-sk[2])<90)return h.map(v=>v*.45);}catch{}return h;}
// the hair tinted to the photo's own hair colour (Dec 26, owner: "make the skin tone of the 3d model match the skin tone of
// the face. Also the hair color"): the nearest of the body's hair pictures (hairIndex), multiplied toward the photo's colour
function hairTint(kit,faceT){const h=faceT&&faceT.hairRGB,cols=kit.hairCols;if(!h||!cols)return null;faceT.hairT=faceT.hairT||{};if(faceT.hairT[kit.name]!==undefined)return faceT.hairT[kit.name];
 const i=hairIndex(kit,faceT,0),c=cols[i];const t=c?[0,1,2].map(k=>Math.max(.22,Math.min(2.6,(h[k]+6)/(c[k]+6)))).concat(1):null;faceT.hairT[kit.name]=t;return t;}
function hairIndex(kit,faceT,fallback){const h=faceT&&faceT.hairRGB,cols=kit.hairCols;if(!h||!cols)return fallback;const key=kit.name;faceT.hairK=faceT.hairK||{};if(faceT.hairK[key]!=null)return faceT.hairK[key];
 let best=fallback,bd=1e9;cols.forEach((c,i)=>{if(!c)return;const d=Math.abs(c[0]-h[0])*1.1+Math.abs(c[1]-h[1])+Math.abs(c[2]-h[2])*.8;if(d<bd){bd=d;best=i;}});faceT.hairK[key]=best;return best;}
// a face texture for character id (repaints until the portrait has loaded); returns {tex, ready()}
// fr = the face patch's frame (kit.face.frame); the face is painted at the face spot, squashed to the patch's proportions
function faceTexture(R,id,paintOverride,fr=DEF_FRAME){const cv=document.createElement('canvas');cv.width=cv.height=256;const t=R.texture(cv,{mips:true});let done=false,tries=0;
 const paint=()=>{const g=cv.getContext('2d'),sp=faceSpot(fr);g.clearRect(0,0,256,256);g.save();g.translate(sp.cx,sp.cy);g.scale(1,sp.k);let ok=false;
  try{ok=paintOverride?paintOverride(g,sp.fw):drawFaceById(g,id,'normal',0,0,sp.fw,1);}catch{}g.restore();if(ok){try{F.hairRGB=hairOfPainted(g,sp,id);}catch{}try{ovalCut(g,fr,id);}catch{}
   // on the head mesh the rest of the patch is the photo's own skin colour, so the photo fades into skin, not into a cut edge
   // (the body's skin is recoloured to the same colour: skinFor)
   if(fr&&fr.eyes&&!paintOverride&&skinReady(id)){const c=skinOf(id);if(c&&c[0]+c[1]+c[2]>30){F.skinTo=c.map(v=>v/255);g.globalCompositeOperation='destination-over';g.fillStyle=`rgb(${c.map(v=>Math.round(v)).join(',')})`;g.fillRect(0,0,256,256);g.globalCompositeOperation='source-over';}}}
  R.retexture(t,cv);return ok;};
 const F={tex:t,cv,id,hairRGB:null,tick(){if(done||tries>40)return;tries++;done=paint();}};F.tick();return F;}

// ---------------------------------------------------------------- body kit (loaded once per body)
// the body's own skin colour (0..1): its skin picture under the face's vertices (the recolour key for skinTo)
function skinRefOf(M,F,im){try{if(!im||typeof document==='undefined')return null;const j=F.jointIndex('Head'),h=F.head,u8=new Uint8Array(M.blob,M.vb,M.verts*28),u16=new Uint16Array(M.blob,M.vb,M.verts*14),f=new Float32Array(M.blob,M.vb,M.verts*7);
 const c=document.createElement('canvas'),S=256;c.width=c.height=S;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,S,S);const d=g.getImageData(0,0,S,S).data,rs=[],gs=[],bs=[];
 for(let v=0;v<M.verts;v++){let w=0;for(let k=0;k<4;k++)if(u8[v*28+20+k]===j)w+=u8[v*28+24+k];if(w<200||f[v*7+2]<h.c[2]+.02)continue;const x=Math.min(S-1,Math.floor(u16[v*14+8]/65535*S)),y=Math.min(S-1,Math.floor(u16[v*14+9]/65535*S)),o=(y*S+x)*4;if(d[o+3]<200)continue;rs.push(d[o]);gs.push(d[o+1]);bs.push(d[o+2]);}
 if(rs.length<10)return null;const m=a=>{a.sort((p,q)=>p-q);return a[a.length>>1]/255;};return [m(rs),m(gs),m(bs)];}catch{return null;}}
// what to recolour the body's skin to for a face texture (the photo's cheeks, headFacts.skinOf), once it's known
function skinFor(kit,faceT){if(!faceT||!kit.skinRef)return null;if(faceT.skinTo!==undefined)return faceT.skinTo;if(!faceT.id||!skinReady(faceT.id))return null;
 const c=skinOf(faceT.id);faceT.skinTo=c&&c[0]+c[1]+c[2]>30?c.map(v=>v/255):null;return faceT.skinTo;}
function meanCol(im){try{if(!im||typeof document==='undefined')return null;const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,32,32);const d=g.getImageData(0,0,32,32).data,rs=[],gs=[],bs=[];
 for(let i=0;i<d.length;i+=4)if(d[i+3]>128){rs.push(d[i]);gs.push(d[i+1]);bs.push(d[i+2]);}if(!rs.length)return null;const m=a=>{a.sort((p,q)=>p-q);return a[a.length>>1];};return [m(rs),m(gs),m(bs)];}catch{return null;}}
async function loadBody(R,name,skm,pic){const M=await skm(name);const F=PR.bindFacts(M);const fm0=eyesOf(M)?null:(tuckFace(M,F),true);/* the old patch needed the model's nose tucked in; the painted face doesn't */
 const tex={};await Promise.all(M.groups.map(async g=>{tex[g.tex]=await pic(g.tex);}));const ch=R.character(M,n=>tex[n]);ch.hide('eyes');
 const skin=M.groups.find(g=>g.mat==='skin'),hair=M.groups.find(g=>g.mat==='hair');
 const outfits=[skin?ch.groups.find(g=>g.mat==='skin').t:null],hairs=[hair?ch.groups.find(g=>g.mat==='hair').t:null];
 for(let k=1;k<6;k++){const im=await pic(`trun:${name}-skin-${k}`);outfits.push(im?R.texture(im,{mips:true}):outfits[0]);}
 const hairCols=[meanCol(tex[hair&&hair.tex])];for(let k=1;k<4;k++){const im=await pic(`trun:${name}-hair-${k}`);hairs.push(im?R.texture(im,{mips:true}):hairs[0]);hairCols.push(im?meanCol(im):null);}
 // the store outfits (6-11) come in the first time somebody wears one (the player buys it, a club's crowd)
 const want=k=>{if(!(k>5&&k<12)||outfits[k]!==undefined)return;outfits[k]=null;pic(`trun:${name}-skin-${k}`).then(im=>{outfits[k]=im?R.texture(im,{mips:true}):outfits[0];}).catch(()=>{outfits[k]=outfits[0];});};
 const skinRef=skinRefOf(M,F,tex[skin&&skin.tex]);
 return {name,M,F,ch,outfits,hairs,hairCols,skinRef,want,skinTex:skin&&skin.tex,hairTex:hair&&hair.tex,face:(()=>{const fp=faceMesh(R,M,F)||facePatch(R,F);DEF_FRAME=fp.frame;return fp;})(),hand:'hand_r'};}

// ---------------------------------------------------------------- people
let PID=1;
function makePerson(kit,clips,o){const rig=S.makeRig(kit.M,clips);rig.play('idle',{fade:0,at:Math.random()});
 return {id:PID++,kit,rig,x:o.x,z:o.z,y:0,yaw:o.yaw||0,vx:0,vz:0,speed:0,face:o.face||null,outfit:o.outfit|0,hair:o.hair|0,hp:o.hp||40,role:o.role||'ped',
  state:'walk',anim:'',t:0,fear:0,fleeFrom:null,ring:o.ring||null,ringT:o.ringT||0,ringDir:o.ringDir||1,wait:0,dead:false,deadT:0,vy:0,air:false,gun:false,cd:0,talkT:0,hitT:0,ragdoll:0};}
function play(p,name,o){if(p.anim===name&&!(o&&o.restart))return;p.rig.play(name,{fade:.18,...o});p.anim=name;}

// sidewalk ring of a block: rectangle in the middle of its sidewalk; position by perimeter distance t
function ringOf(cell){const h=C.ROAD/2+C.WALK*.5;return {x0:cell.x0+h,x1:cell.x1-h,z0:cell.z0+h,z1:cell.z1-h,cell};}
function ringLen(r){return 2*((r.x1-r.x0)+(r.z1-r.z0));}
function ringPos(r,t){const w=r.x1-r.x0,d=r.z1-r.z0,L=2*(w+d);t=((t%L)+L)%L;
 if(t<w)return [r.x0+t,r.z0,1,0];t-=w;if(t<d)return [r.x1,r.z0+t,0,1];t-=d;if(t<w)return [r.x1-t,r.z1,-1,0];t-=w;return [r.x0,r.z1-t,0,-1];}

// step one pedestrian (not the player): dt, the world (city, threats), returns nothing
function stepPed(p,dt,env){p.t+=dt;if(p.dead){p.deadT+=dt;if(p.anim!=='die')play(p,'die',{fade:.08});if(p.ragdoll>0){fly(p,dt,env);}return;}
 if(p.hitT>0){p.hitT-=dt;if(p.ragdoll>0){fly(p,dt,env);return;}}
 // fear: a threat close by (gunshot, car on the sidewalk, a fight) makes them run away from it
 for(const th of env.threats){const d=Math.hypot(th.x-p.x,th.z-p.z);if(d<th.r){p.fear=Math.max(p.fear,6+Math.random()*3);p.fleeFrom=[th.x,th.z];p.cross=null;if(p.scen!=='bus'||!p.board)p.scen=null;if(p.role==='ped'&&Math.random()<.02*th.k)env.scream(p);}}
 if(p.fear>0){p.fear-=dt;const [fx,fz]=p.fleeFrom;let ax=p.x-fx,az=p.z-fz;const l=Math.hypot(ax,az)||1;ax/=l;az/=l;
  const want=Math.atan2(ax,az);turnTo(p,want,dt*6);p.speed=5.6;play(p,'run',{speed:1});move(p,dt,env);if(p.fear<=0&&p.ring){p.ringT=nearestT(p.ring,p.x,p.z);}return;}
 if(p.role==='cop'){return;}// the game drives cops
 if(p.wait>0){p.wait-=dt;p.speed=0;play(p,p.talkT>0?'talk':p.phone?'phone':'idle');return;}
 // a scene (Dec 24): chatting with a friend, on the phone, waiting for the bus, dancing; then back to walking
 if(p.scen){p.scenT-=dt;
  if(p.scen==='bus'&&env.busAt){const b=p.board||env.busAt(p.x,p.z);if(b){p.board=b;const dx=b.x-p.x,dz=b.z-p.z,d=Math.hypot(dx,dz);turnTo(p,Math.atan2(dx,dz),dt*6);p.speed=1.6;play(p,'walk');move(p,dt,env);if(d<2.2||b.gone||!(b.ai&&b.ai.dwell>0))p.gone=true;return;}}
  if(p.scenT>0){p.speed=0;if(p.scenYaw!=null)turnTo(p,p.scenYaw,dt*3);play(p,p.scenAnim||'idle',{speed:p.scenSpeed||1});return;}
  p.scen=null;p.scenAnim=null;if(p.ring)p.ringT=nearestT(p.ring,p.x,p.z);}
 // crossing the street at the crosswalk: wait for WALK at a signal (or for a gap in traffic), then go across
 if(p.cross){const X=p.cross;if(X.state==='wait'){p.speed=0;turnTo(p,Math.atan2(X.tx-p.x,X.tz-p.z),dt*5);play(p,'idle');X.t+=dt;
   const ok=env.walkOk?env.walkOk(X):true;if(ok||X.t>45){X.state='go';}return;}
  const dx=X.tx-p.x,dz=X.tz-p.z,d=Math.hypot(dx,dz);turnTo(p,Math.atan2(dx,dz),dt*8);const hurry=env.walkOk&&X.sig&&!env.walkOk(X,true);p.speed=hurry?2.6:1.45;play(p,hurry?'jog':'walk',{speed:hurry?1:1});
  const vx=Math.sin(p.yaw)*p.speed,vz=Math.cos(p.yaw)*p.speed;p.x+=vx*dt;p.z+=vz*dt;p.vx=vx;p.vz=vz;p.y=C.heightAt(p.x,p.z)+curbAt(env.city,p.x,p.z);
  if(d<.6){p.ring=X.ring;p.ringT=X.ringT;p.cross=null;}return;}
 // walk the ring; at a corner sometimes cross to the next block (straight on, over the crosswalk)
 if(!p.ring){p.speed=0;play(p,'idle');return;}
 const L=ringLen(p.ring),t0=p.ringT,sp=p.jog?3.1:1.35;p.ringT+=p.ringDir*sp*dt;
 if(env.crossAt&&!p.noCross&&Math.random()<.32){const r=p.ring,w=r.x1-r.x0,d=r.z1-r.z0,cs=[0,w,w+d,2*w+d];const a=((t0%L)+L)%L,b=((p.ringT%L)+L)%L;
  for(const k of cs){const hit=p.ringDir>0?(a<=k&&b>k)||(a>b&&(k>=a||k<b)):(a>=k&&b<k)||(b>a&&(k<=a||k>b));if(!hit)continue;const X=env.crossAt(p,k);if(X){p.cross=X;return;}}}
 const [tx,tz]=ringPos(p.ring,p.ringT+p.ringDir*.8);
 const want=Math.atan2(tx-p.x,tz-p.z);turnTo(p,want,dt*5);p.speed=sp;play(p,p.jog?'jog':'walk',{speed:p.jog?1:.95});move(p,dt,env,true);
 if(!p.jog&&Math.random()<dt*.012){p.wait=3+Math.random()*6;p.phone=Math.random()<.4;}}
function nearestT(r,x,z){let best=0,bd=1e9;const L=ringLen(r);for(let t=0;t<L;t+=1){const [px,pz]=ringPos(r,t),d=(px-x)**2+(pz-z)**2;if(d<bd){bd=d;best=t;}}return best;}
function turnTo(p,want,k){let d=want-p.yaw;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;p.yaw+=Math.max(-k,Math.min(k,d));}
// move along the facing at p.speed, sliding along buildings
function move(p,dt,env,soft){const vx=Math.sin(p.yaw)*p.speed,vz=Math.cos(p.yaw)*p.speed;let nx=p.x+vx*dt,nz=p.z+vz*dt;[nx,nz]=pushOut(env.city,nx,nz,.35);p.x=nx;p.z=nz;p.vx=vx;p.vz=vz;p.y=C.heightAt(p.x,p.z)+curbAt(env.city,p.x,p.z);void soft;}
function curbAt(city,x,z){const s=C.surfaceAt(city,x,z);return s==='road'||s==='water'?0:.15;}
function pushOut(city,x,z,r){const yb=C.heightAt(x,z);for(const b of city.index.near(x,z,r+1)){if(b.top<-.5&&yb>.5)continue;// river walls stop you except up on the bridge
 if(x>b.x0-r&&x<b.x1+r&&z>b.z0-r&&z<b.z1+r){const dl=x-(b.x0-r),dr=(b.x1+r)-x,dt=z-(b.z0-r),db=(b.z1+r)-z,m=Math.min(dl,dr,dt,db);
  if(m===dl)x=b.x0-r;else if(m===dr)x=b.x1+r;else if(m===dt)z=b.z0-r;else z=b.z1+r;}}
 for(const c of city.solid.circ){const dx=x-c.x,dz=z-c.z,d=Math.hypot(dx,dz);if(d<c.r+r&&d>1e-4){x=c.x+dx/d*(c.r+r);z=c.z+dz/d*(c.r+r);}}return [x,z];}
// knocked flying by a car
function fly(p,dt,env){p.ragdoll-=dt;p.vy-=22*dt;p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.vy*dt;const g=C.heightAt(p.x,p.z)+curbAt(env.city,p.x,p.z);
 if(p.y<g){p.y=g;if(p.vy<-3){p.vy*=-.25;p.vx*=.5;p.vz*=.5;}else{p.vy=0;p.vx*=.8;p.vz*=.8;}}[p.x,p.z]=pushOut(env.city,p.x,p.z,.3);}
function knock(p,vx,vz,up){p.ragdoll=1.2;p.vx=vx;p.vz=vz;p.vy=up;p.hitT=1.2;play(p,'hit',{fade:.05,restart:true});}

Object.assign(exports,{loadBody,faceTexture,hairIndex,hairTint,skinFor,makePerson,play,stepPed,ringOf,ringLen,ringPos,turnTo,move,pushOut,curbAt,knock,nearestT,FACE_MAP,faceSpot});
