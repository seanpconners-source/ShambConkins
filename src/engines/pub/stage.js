// Paddy's Pub in real 3D for beer pong, flip cup and darts: a WebGL picture (bowl/gl.js) under the act kit's canvas. The back wall is the
// pub itself, put together from the owner's pool-game pictures (paddys/room.js) with a few regulars in it; the table, cups, ball, darts
// and board are real meshes under the lamps. World: metres, x right, y up, the far end of the room is -z.
//   const P=createPub(G,{at:1040}) -> null without WebGL 2 ; P.view(cam) ; P.draw(mesh,model,opts) ... ; P.end() ; P.px(x,y,z) -> screen px
const GLm=require('src/engines/bowl/gl.js');
const R=require('src/engines/paddys/room.js');
const A=require('src/engines/paddys/art.js');
const HF=require('src/headFacts.js');
const PS=require('src/data/poolSprites.js');
const {makeSong}=require('src/engines/act/songs.js');
const {createGL,builder,poseM,perspective,lookAt}=GLm;
const TAU=Math.PI*2,UNIT=81;// pub picture units per metre
const SONGS={party:{id:'pub-party',bpm:126,key:'E',minor:true,prog:'i VII VI VII',style:'rock',seed:29},jig:{id:'pub-jig',bpm:132,key:'D',minor:false,prog:'I IV I V',style:'circus',seed:9},night:{id:'pub-night',bpm:104,key:'A',minor:true,prog:'i VI VII i',style:'lounge',seed:14}};
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l);};
const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const hexv=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),rgb=(c,k=1)=>[...hexv(c).map(v=>Math.max(0,Math.min(255,v*k))),255];

// everybody else in the bar gets something to wear by their name, always the same
const WEAR=[['tee','#2f4a3a','#e8e4d8'],['hoodie2','#3c3f4a','#c8ccd4'],['cardigan','#7a3a34','#e8dcc0'],['peacoat','#26304a','#d8b060'],['knit','#8a5a2a','#f0dcb0'],['vest','#4a3a2a','#c8d0d8'],['stripe','#e8e4da','#8a2a34'],['tee','#5a2a5a','#f0c84a'],['jacket','#3a2a24','#c8b8a0'],['tropical','#b8482a','#f2d060'],['tee','#1f4a6a','#f4f1ea'],['hoodie2','#5a1f24','#e8dcc8'],['raincoat','#a88a4a','#3a2a1a'],['tee','#23262c','#d0382a']],OWN={sean:['hoodie2','#2a4a34','#e8dcc0'],amber:['cardigan','#3a5a7a','#f2e8d4']};
const wear=id=>{try{const c=require('src/data/paddysCast.js').CAST.find(q=>q.id===id);if(c)return null;}catch{}let h=7;for(const c of String(id))h=(h*31+c.charCodeAt(0))>>>0;const w=OWN[id]||WEAR[h%WEAR.length];return {style:w[0],c:w[1],c2:w[2],b:.98+((h>>5)%5)*.025};};
function createPub(G,{at=1040,season=8,crowd=5,wallZ=-4.6,room=true}={}){
 const s=G.s,frame=G.c.parentElement;let gl=null;const glc=document.createElement('canvas');glc.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:0';
 try{gl=createGL(glc);}catch(e){console.warn('pub gl',e);}if(!gl)return null;
 frame.style.position='relative';G.c.style.position='relative';G.c.style.zIndex=1;G.c.style.background='transparent';frame.insertBefore(glc,G.c);
 s.cleanup(()=>{try{gl.destroy();}catch{}glc.remove();});
 if(!s.story)A.setNow(season);// in the story everybody already wears what the season says
 if(room){R.preload(season);PS.preloadPool(['floor-1']);}
 // ---- textures
 const softT=(()=>{const c=cvs(64,64),x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(0,0,0,.75)');g.addColorStop(.55,'rgba(0,0,0,.35)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return gl.texture(c);})();
 const glowT=(()=>{const c=cvs(64,64),x=c.getContext('2d'),g=x.createRadialGradient(32,32,1,32,32,31);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,255,255,.4)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return gl.texture(c);})();
 // the wall: a piece of the pub, 640 picture units wide, with people standing about
 const WU=640,WC=cvs(2048,Math.round(2048*R.SEAM/WU)),X0=Math.max(0,Math.min(R.WORLD-WU,at-WU/2));let folk=null,wallKey='';
 const shim=x=>({face:(id,X,Y,w,{mood='normal',dir=0}={})=>{const sp=HF.faceSprite(id,mood,Math.max(12,Math.round(w)),dir);if(sp)x.drawImage(sp.cv,X+sp.x,Y+sp.y);else HF.drawFaceById(x,id,mood,X,Y,w,dir);}});
 function paintWall(){const x=WC.getContext('2d'),k=2048/WU;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,WC.width,WC.height);x.setTransform(k,0,0,k,-X0*k,0);R.chunk(x,season,(q,id,X,Y,w)=>HF.drawFaceById(q,id,'win',X,Y,w*1.15));R.neons(x,season,.5,()=>true);if(X0<1450&&X0+WU>1340)R.jukebox(x,2);
  if(!folk){folk=[];try{const {CAST}=require('src/data/paddysCast.js'),r=A.rng((Math.floor(G.s.random?G.s.random()*9e4:77)|1)+3);const L=CAST.filter(c=>!G.chars.includes(c.id)&&(!s.story?.cast||s.story.cast.includes(c.id))&&HF.headFacts(c.id,'normal')&&c.id!=='dennis').sort(()=>r()-.5).map(c=>c.id);while(L.length<crowd)L.push(G.randomChar(r()));L.slice(0,crowd).forEach((id,i)=>folk.push([id,X0+WU*(.07+.86*(i+.2+r()*.5)/crowd),r()<.5?-1:1]));}catch(e){console.warn(e);}}
  for(const [id,X,d] of folk)try{A.person(x,{G:shim(x),id,X,Y:334,k:1.42,dir:d,T:X});}catch{}
  // lamplight falls off to the sides; a little haze so the room sits behind the game
  x.setTransform(1,0,0,1,0,0);const g=x.createRadialGradient(1024,WC.height*.55,200,1024,WC.height*.55,1250);g.addColorStop(0,'rgba(20,10,4,.12)');g.addColorStop(1,'rgba(8,4,2,.62)');x.fillStyle=g;x.fillRect(0,0,WC.width,WC.height);}
 const wallT=gl.texture(WC),freshWall=()=>{const k=`${PS.version()}|${HF.facesLoading?.()||0}`;if(k===wallKey)return;wallKey=k;paintWall();gl.retexture(wallT,WC);const f=PS.picture('floor-1');if(f&&!floorOn){floorOn=true;gl.retexture(floorT,f,{repeat:true});}};let floorOn=false;
 const floorT=(()=>{const c=cvs(128,128),x=c.getContext('2d');for(let i=0;i<8;i++){x.fillStyle=['#5a3a20','#4e311b','#64431f','#553619'][i%4];x.fillRect(0,i*16,128,16);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,i*16,128,1);}return gl.texture(c,{repeat:true});})();
 const quadM=(()=>{const b=builder();b.quad([-.5,-.5,0],[.5,-.5,0],[.5,.5,0],[-.5,.5,0],[0,0,1],[0,1,1,0]);return gl.mesh(b.done());})();
 const flatM=(()=>{const b=builder();b.quad([-.5,0,.5],[.5,0,.5],[.5,0,-.5],[-.5,0,-.5],[0,1,0],[0,1,1,0]);return gl.mesh(b.done());})();
 const wh=R.SEAM/UNIT,ww=WU/UNIT;
 const wallM=(()=>{const b=builder();b.quad([-ww/2,0,wallZ],[ww/2,0,wallZ],[ww/2,wh,wallZ],[-ww/2,wh,wallZ],[0,0,1],[0,1,1,0]);for(const q of [-1,1])b.quad([q*ww-ww/2,0,wallZ],[q*ww+ww/2,0,wallZ],[q*ww+ww/2,wh,wallZ],[q*ww-ww/2,wh,wallZ],[0,0,1],[1,1,0,0]);return gl.mesh(b.done());})();
 const floorM=(()=>{const b=builder();b.quad([-9,0,3],[9,0,3],[9,0,wallZ],[-9,0,wallZ],[0,1,0],[0,0,9,4]);return gl.mesh(b.done());})();
 const modelOf=(x,y,z,sx,sy=sx,sz=sx,ry=0,rx=0,rz=0)=>{const cy=Math.cos(ry),sn=Math.sin(ry),cx=Math.cos(rx),sX=Math.sin(rx),cz=Math.cos(rz),sZ=Math.sin(rz);// Ry*Rx*Rz * scale
  const m=[cy*cz+sn*sX*sZ,cx*sZ,-sn*cz+cy*sX*sZ, -cy*sZ+sn*sX*cz,cx*cz,sn*sZ+cy*sX*cz, sn*cx,-sX,cy*cx];return new Float32Array([m[0]*sx,m[1]*sx,m[2]*sx,0,m[3]*sy,m[4]*sy,m[5]*sy,0,m[6]*sz,m[7]*sz,m[8]*sz,0,x,y,z,1]);};
 // ---- a red party cup: ribbed, rolled rim, white inside. r1 = rim, r0 = base, h
 function cupMesh(r1,r0,h,col='#d0202a',inside='#f6f2ea'){const b=builder(),q=k=>r0+(r1-r0)*k,P=[[r0*.86,h*.012],[r0*.95,0],[r0,h*.02],[q(.2),h*.2],[q(.2)-r1*.016,h*.215],[q(.34),h*.34],[q(.34)-r1*.018,h*.355],[q(.52)-r1*.01,h*.5],[q(.6)+r1*.012,h*.56],[q(.75)+r1*.005,h*.74],[q(.76)-r1*.012,h*.755],[r1*.985,h*.955],[r1*1.02,h*.965],[r1*1.045,h*.982],[r1*1.02,h],[r1*.985,h*.99]];
  const c=rgb(col),d=rgb(col,.72),rim=rgb('#fff6ee');b.lathe(P,30,y=>y>h*.96?rim:y<h*.03?d:c);b.lathe([[r1*.985,h*.99],[q(.75)*.97,h*.74],[q(.4)*.95,h*.4],[r0*.92,h*.05],[0,h*.05]],30,()=>rgb(inside));b.lathe([[0,h*.012],[r0*.86,h*.012]],20,()=>rgb('#e8ded4'));return gl.mesh(b.done());}
 // beer in a cup, filled to k of its height
 function beerMesh(r1,r0,h,k=.62){const b=builder(),r=(r0+(r1-r0)*k)*.95;b.lathe([[r,h*k+.0005],[r*.97,h*k+.003],[r*.86,h*k+.0035],[r*.8,h*k+.001],[0,h*k+.001]],26,()=>rgb('#ffffff'));const a=b.done();for(let i=0;i<a.pos.length/3;i++){const q=Math.hypot(a.pos[i*3],a.pos[i*3+2])/r,c=q>.83?[255,246,220]:[226,150,34];a.col.set([...c,255],i*4);a.nrm[i*3]=0;a.nrm[i*3+1]=1;a.nrm[i*3+2]=0;}return gl.mesh(a);}
 // a table: top (own texture), apron, legs
 function tableMesh(w,l,y,{z0=0,thick=.035,legs=true,edge='#2a1a10',leg='#1c1614'}={}){const b=builder(),t=builder();t.quad([-w/2,y,z0],[w/2,y,z0],[w/2,y,z0-l],[-w/2,y,z0-l],[0,1,0],[0,1,1,0]);b.box(-w/2,y-thick,z0-l,w/2,y-.0005,z0,rgb(edge),'xXyzZ');b.box(-w/2+.03,y-thick-.06,z0-l+.03,w/2-.03,y-thick,z0-.03,rgb(edge,.7),'xXzZ');if(legs)for(const qx of [-1,1])for(const qz of [z0-.14,z0-l+.14])b.box(qx*(w/2-.07)-.02,0,qz-.02,qx*(w/2-.07)+.02,y-thick,qz+.02,rgb(leg),'xXzZ');return {top:gl.mesh(t.done()),body:gl.mesh(b.done())};}
 // somebody from the chest up as a standing picture, redrawn when the mood changes
 function personCard(id,{o=wear(id)}={}){const c=cvs(512,768),x=c.getContext('2d'),t=gl.texture(c);let key='',tries=0,last=0;return {id,tex:t,mood(m='normal',talk=false){const now=G.T,k=m;if(k===key&&(tries>5||now-last<.6))return this;if(k!==key)tries=0;else tries++;last=now;key=k;x.clearRect(0,0,512,768);try{A.bust(x,{G:shim(x),id,X:256,Y:205,w:142,mood:m,b:768,o});}catch(e){console.warn(e);}gl.retexture(t,c);return this;}};}
 // ---- a frame
 let F=null,dpr=1,W=0,H=0;const cam={eye:[0,1.7,1.2],tgt:[0,.8,-1.4],fov:45};
 const P={gl,G,quadM,flatM,softT,glowT,cam,modelOf,poseM,cupMesh,beerMesh,tableMesh,personCard,builder,rgb,cvs,shim,SONGS,folk:()=>folk,
  mesh:b=>gl.mesh(b.done()),tex:(c,o)=>gl.texture(c,o),retex:(t,c,o)=>gl.retexture(t,c,o),
  // ease the camera towards {eye,tgt,fov}; k = 1 jumps
  aim(to,k=1){const f=(a,b)=>a+(b-a)*k;for(let i=0;i<3;i++){cam.eye[i]=f(cam.eye[i],to.eye[i]);cam.tgt[i]=f(cam.tgt[i],to.tgt[i]);}cam.fov=f(cam.fov,to.fov);},
  // the angle (degrees, vertical) at which `half` metres each side of the middle fit at distance d
  fit(half,d,lo=26,hi=56){const a=Math.max(.3,s.W/Math.max(1,s.H));return Math.max(lo,Math.min(hi,2*Math.atan(half/d/a)*180/Math.PI));},
  begin({lights=null,amb=1,wall=1,floor=true}={}){W=s.W;H=s.H;dpr=Math.min(2,globalThis.devicePixelRatio||1);if(room)freshWall();const [jx,jy]=G.shakeXY(),e=[cam.eye[0]+jx*.0009,cam.eye[1]+jy*.0009,cam.eye[2]];
   F={w:Math.max(2,Math.round(W*dpr)),h:Math.max(2,Math.round(H*dpr)),view:lookAt(e,cam.tgt),proj:perspective(cam.fov*Math.PI/180,W/H,.03,40),eye:e,lights:lights||[[0,2.25,-.35,4.6,1.35,1.12,.78],[0,2.25,-1.7,4.6,1.35,1.12,.78],[-2.6,2.6,-3.4,5,.6,.42,.24],[2.6,2.6,-3.4,5,.45,.5,.3]],key:[.25,.9,.36],keyCol:[.3,.27,.24],ambTop:[.34*amb,.29*amb,.25*amb],ambBot:[.16*amb,.12*amb,.1*amb],fog:[.05,.03,.02],fogNear:9,fogFar:26,clear:[.04,.025,.018]};
   x2d().clearRect(0,0,W+2,H+2);if(!gl.begin(F))return false;if(room)gl.draw(wallM,null,{tex:wallT,emis:.92,tint:[wall,wall*.96,wall*.92,1]});if(floor)gl.draw(floorM,null,{tex:floorT,spec:[.25,24]});return true;},
  draw:(m,model,o)=>gl.draw(m,model,o),
  shadow(X,Y,Z,rw,rl=rw,a=.5){gl.draw(flatM,modelOf(X,Y+.0012,Z,rw*2,1,rl*2),{tex:softT,blend:true,alpha:a,depthWrite:false,emis:1});},
  glow(X,Y,Z,r,c=[1,.8,.4],a=.6){const [ex,ey,ez]=cam.eye,ry=Math.atan2(ex-X,ez-Z),rx=-Math.atan2(ey-Y,Math.hypot(ex-X,ez-Z));gl.draw(quadM,modelOf(X,Y,Z,r*2,r*2,1,ry,rx),{tex:glowT,add:true,alpha:a,tint:[...c,1],emis:1,up:true});},
  card(p,X,Z,{y0=.52,h=1.33,bob=0,tilt=0}={}){const w=h*512/768;gl.draw(quadM,modelOf(X,y0+h/2+bob,Z,w,h,1,0,0,tilt),{tex:p.tex,emis:.72,blend:true,up:true,cut:.08});},
  px(X,Y,Z){const q=gl.project(X,Y,Z);return q?[q[0]/dpr,q[1]/dpr,q[2]]:[-999,-999,1];},
  // the point `dist` metres in front of the eye that shows at screen (sx,sy)
  ray(sx,sy,dist=1){const f=norm(sub(cam.tgt,cam.eye)),r=norm(cross(f,[0,1,0])),u=cross(r,f),th=Math.tan(cam.fov*Math.PI/360),a=(sx/s.W*2-1)*th*s.W/s.H,b=(1-sy/s.H*2)*th;return [0,1,2].map(i=>cam.eye[i]+dist*(f[i]+r[i]*a+u[i]*b));},
  // where the ray through (sx,sy) meets the wall z = zp
  onZ(sx,sy,zp){const q=P.ray(sx,sy,1),d=(zp-cam.eye[2])/Math.min(-1e-4,q[2]-cam.eye[2]);return [cam.eye[0]+(q[0]-cam.eye[0])*d,cam.eye[1]+(q[1]-cam.eye[1])*d];},
  song(n,l=1){G.music(P.songs[n]||=makeSong(SONGS[n]),l);},songs:{}};
 const x2d=()=>G.x;
 return P;}
Object.assign(exports,{createPub,TAU});
