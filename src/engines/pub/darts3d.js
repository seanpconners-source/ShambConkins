// PADDY'S DARTS in real 3D (makeover, Dec 24): a proper bristle board on the pub wall under its own lamp, darts that fly, stick and stay
// in. Hold a finger to aim: the sight follows, the picture leans in, your hand settles (the ring closes) and then starts to shake, so let
// go at the right moment. 301, 501 double out, Cricket, Round the Clock, High Score; the board can light up what to go for and the
// chalkboard shows the way out. One player can also take the CLOCK RUN (fewest darts). Seams: s.story {mode, cap, wob, sign}.
// Online: {mode} once from player 1's phone, then {d:[x,y]} a dart (board units).
const {createAct,STOP}=require('src/engines/act/kit.js');
const {createPub}=require('src/engines/pub/stage.js');
const {createHud,COLS}=require('src/engines/pub/hud.js');
const D=require('src/engines/pub/dartRules.js');
const PS=require('src/data/poolSprites.js');
const HF=require('src/headFacts.js');
const {soloFinish}=require('src/solo.js');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,U=.17,BY=1.73,BZ=-1.5,WZ=-1.56,FACE=BZ+.035;// metres per board unit; the bull's height; the board; the wall; the front of the board
const CHALK='"Chalkboard SE","Comic Sans MS","SC Nunito",cursive',DCOL=['#ff5a4a','#4aa0ff'];
const MISSED=['OFF THE WALL','INTO THE BAR STOOL','THAT WAS SOMEBODY’S HAT','THE WALL SAYS OW','WILDCARD!'];

async function darts(s){
 const G=createAct(s,{bg:'#150c07',hint:'Hold a finger to aim: the sight floats above it. The ring closes as your hand settles, then it starts to shake, so let go in time. Treble ring x3, double ring x2, outer bull 25, bullseye 50.'}),P=createPub(G,{room:false}),sfx=G.sfx,net=G.net,cpu=G.cpu,story=s.story||null;
 if(!P)return G.run(async()=>{await G.card({title:'DARTS',lines:['This phone could not open the 3D picture, so the bar calls it a draw.'],btn:'OK'});s.finish([0,0],'No 3D picture on this phone');});
 const H=createHud(G);PS.preloadPool(['wall-1','decor-neon-paddys','decor-pepe-board','decor-dennis-portrait','decor-neon-fight-milk','decor-neon-wolf']);
 // ---- the board
 const boardT=(()=>{const n=1536,k=n/2/1.36,c=P.cvs(n,n),g=c.getContext('2d');g.fillStyle='#0c0c0d';g.fillRect(0,0,n,n);g.translate(n/2,n/2);const col={k:'#1b1a19',w:'#e6d8b2',r:'#b81e28',g:'#167a34'};
  for(let i=0;i<20;i++){const a0=(-99+i*18)*Math.PI/180,a1=a0+18*Math.PI/180,dk=i%2===0,ring=(r0,r1,q)=>{g.fillStyle=q;g.beginPath();g.arc(0,0,r1*k,a0,a1);g.arc(0,0,r0*k,a1,a0,true);g.closePath();g.fill();},R=D.R;ring(R.outer,R.trebIn,dk?col.k:col.w);ring(R.trebIn,R.trebOut,dk?col.r:col.g);ring(R.trebOut,R.dblIn,dk?col.k:col.w);ring(R.dblIn,R.dbl,dk?col.r:col.g);}
  g.fillStyle=col.g;g.beginPath();g.arc(0,0,D.R.outer*k,0,7);g.fill();g.fillStyle=col.r;g.beginPath();g.arc(0,0,D.R.bull*k,0,7);g.fill();
  for(let i=0;i<42000;i++){const a=Math.random()*6.28,q=Math.sqrt(Math.random())*k;g.fillStyle=Math.random()<.5?'rgba(255,255,255,.05)':'rgba(0,0,0,.1)';g.fillRect(Math.cos(a)*q,Math.sin(a)*q,2,2);}
  for(let i=0;i<150;i++){const [x,y]=i<90?D.spot(20,1).map(v=>v+(Math.random()-.5)*.34):[(Math.random()-.5)*1.5,(Math.random()-.5)*1.5];if(Math.hypot(x,y)>.95)continue;g.fillStyle='rgba(0,0,0,.5)';g.beginPath();g.arc(x*k,y*k,1.7,0,7);g.fill();}
  const wire=(w,q)=>{g.lineWidth=w;g.strokeStyle=q;for(const r of [D.R.bull,D.R.outer,D.R.trebIn,D.R.trebOut,D.R.dblIn,D.R.dbl]){g.beginPath();g.arc(0,0,r*k,0,7);g.stroke();}for(let i=0;i<20;i++){const a=(-99+i*18)*Math.PI/180;g.beginPath();g.moveTo(Math.cos(a)*D.R.outer*k,Math.sin(a)*D.R.outer*k);g.lineTo(Math.cos(a)*k*1.02,Math.sin(a)*k*1.02);g.stroke();}};wire(6,'rgba(0,0,0,.55)');wire(2.8,'#dfe2e6');
  g.fillStyle='#f4f2ea';g.font=`900 ${k*.145}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';for(let i=0;i<20;i++){const a=(-90+i*18)*Math.PI/180;g.save();g.translate(Math.cos(a)*k*1.165,Math.sin(a)*k*1.165);g.rotate(a+Math.PI/2+(i>5&&i<15?Math.PI:0));g.fillText(String(D.ORDER[i]),0,k*.008);g.restore();}
  g.lineWidth=5;g.strokeStyle='#8a8d92';g.beginPath();g.arc(0,0,k*1.27,0,7);g.stroke();return P.tex(c);})();
 const disc=(r,z)=>{const b=P.builder(),n=56,m=b.v(0,0,z,0,0,1,.5,.5);let last=null,first=null;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,x=Math.cos(a),y=Math.sin(a),v=b.v(x*r,y*r,z,0,0,1,.5+x*.5,.5-y*.5);if(last!==null)b.tri(m,last,v);else first=v;last=v;}return b;};
 const boardM=(()=>{const b=disc(1.34*U,FACE),n=56,k=P.rgb('#141414'),q=P.rgb('#2a2a2c');for(let i=0;i<n;i++){const a=i/n*Math.PI*2,c=(i+1)/n*Math.PI*2,r=1.34*U,p=(t,z)=>[Math.cos(t)*r,Math.sin(t)*r,z],m=(a+c)/2;b.quad([p(a,FACE)[0],p(a,FACE)[1],WZ],[p(c,0)[0],p(c,0)[1],WZ],[p(c,0)[0],p(c,0)[1],FACE],[p(a,0)[0],p(a,0)[1],FACE],[Math.cos(m),Math.sin(m),0],[.5,.02,.5,.02],i%2?k:q);}return P.mesh(b);})();
 const glowC=P.cvs(512,512),glowT=P.tex(glowC),glowM=P.mesh(disc(1.34*U,FACE+.0008));let glowKey='';
 function light(t,pulse){if(!t)return;const key=t.join();if(key!==glowKey){glowKey=key;const g=glowC.getContext('2d'),k=256/1.34;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,512,512);g.translate(256,256);g.fillStyle='#fff';const [n,m]=t;g.beginPath();if(n===25)g.arc(0,0,(m===2?D.R.bull*1.25:D.R.outer)*k,0,7);else{const i=D.ORDER.indexOf(n),a0=(-99+i*18)*Math.PI/180,a1=a0+18*Math.PI/180,[r0,r1]=m===3?[D.R.trebIn,D.R.trebOut]:m===2?[D.R.dblIn,D.R.dbl]:[D.R.outer,D.R.dbl];g.arc(0,0,r1*k,a0,a1);g.arc(0,0,r0*k,a1,a0,true);}g.closePath();g.fill();P.retex(glowT,glowC);}
  P.draw(glowM,P.modelOf(0,BY,0,1),{tex:glowT,add:true,emis:1,alpha:pulse,tint:[1,.85,.3,1],depthWrite:false});}
 // ---- a dart: steel point at the origin, the rest of it back along +z
 const dartM=DCOL.map((col,p)=>{const b=P.builder(),st=P.rgb('#d8dce2'),tu=P.rgb('#8f949c'),tk=P.rgb('#5c6068'),sh=P.rgb(p?'#1a2a44':'#3a1414'),fl=P.rgb(col),fd=P.rgb(col,.62);const L=[[.0002,0],[.0011,.004],[.0012,.03]],tube=(prof,colAt)=>{const n=12;for(let k=0;k+1<prof.length;k++)for(let i=0;i<n;i++){const a=i/n*6.2832,c=(i+1)/n*6.2832,m=(a+c)/2,[r0,z0]=prof[k],[r1,z1]=prof[k+1];b.quad([Math.cos(a)*r0,Math.sin(a)*r0,z0],[Math.cos(c)*r0,Math.sin(c)*r0,z0],[Math.cos(c)*r1,Math.sin(c)*r1,z1],[Math.cos(a)*r1,Math.sin(a)*r1,z1],[Math.cos(m),Math.sin(m),0],[0,0,1,1],colAt(k));}};
  tube(L,()=>st);const bar=[[.0012,.03],[.0036,.034]];for(let i=0;i<9;i++)bar.push([i%2?.0034:.0041,.037+i*.0052]);bar.push([.0036,.082],[.0022,.086]);tube(bar,k=>k%2?tu:tk);tube([[.0022,.086],[.002,.118],[.0014,.121]],()=>sh);
  for(let i=0;i<4;i++){const a=i*Math.PI/2+.785,c=Math.cos(a),n=Math.sin(a),q=(r,z)=>[c*r,n*r,z],N=[-n,c,0];b.quad(q(.001,.108),q(.0165,.122),q(.0165,.147),q(.001,.152),N,[0,0,1,1],i%2?fl:fd);}return P.mesh(b);});
 // ---- the wall: the pub's own boards, its neon, Pepe Silvia and the portrait
 const WW=2.6,WH=2.05,wallC=P.cvs(2048,Math.round(2048*WH/WW)),wallT=P.tex(wallC),wallM=(()=>{const b=P.builder(),y0=BY-WH*.5;b.quad([-WW/2,y0,WZ],[WW/2,y0,WZ],[WW/2,y0+WH,WZ],[-WW/2,y0+WH,WZ],[0,0,1],[0,1,1,0]);for(const q of [-1,1])b.quad([q*WW-WW/2,y0,WZ],[q*WW+WW/2,y0,WZ],[q*WW+WW/2,y0+WH,WZ],[q*WW-WW/2,y0+WH,WZ],[0,0,1],[1,1,0,0]);return P.mesh(b);})();let wallV=-1;
 const neon=[];
 function paintWall(){const v=PS.version()*10+(HF.facesLoading?.()||0);if(v===wallV)return;wallV=v;const x=wallC.getContext('2d'),w=wallC.width,h=wallC.height,m=w/WW;x.setTransform(1,0,0,1,0,0);const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#4a2c16');g.addColorStop(1,'#2a160a');x.fillStyle=g;x.fillRect(0,0,w,h);const wp=PS.picture('wall-1');if(wp)for(const [sx,dx] of [[200,0],[1300,w/2]])x.drawImage(wp,sx,wp.height*.35,1100,wp.height*.5,dx,0,w/2+1,h);
  let v7=5;const r=()=>(v7=(v7*16807)%2147483647)/2147483647,pw=w/13;for(let i=0;i<=13;i++){x.fillStyle='rgba(0,0,0,.45)';x.fillRect(i*pw-2,0,4,h);x.fillStyle='rgba(255,210,150,.06)';x.fillRect(i*pw+2,0,3,h);}
  for(let i=0;i<70;i++){const a=r()*6.28,q=(.24+r()*.17)*m;x.fillStyle='rgba(0,0,0,.6)';x.beginPath();x.arc(w/2+Math.cos(a)*q,h/2+Math.sin(a)*q,2.2,0,7);x.fill();}
  const put=(n,cx,cy,wd,rot=0)=>{const p=PS.picture(n);if(!p)return null;const W=wd*m,q=W*p.height/p.width,X=w/2+cx*m,Y=h/2-cy*m;x.save();x.translate(X,Y);x.rotate(rot);x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=22;x.shadowOffsetY=8;x.drawImage(p,-W/2,-q/2,W,q);x.restore();return [X,Y,W,q];};
  if(story?.sign&&!/PADDY/i.test(story.sign)){x.save();x.translate(w/2,h/2-.42*m);x.font=`400 ${.13*m}px "SC Bangers",sans-serif`;x.textAlign='center';x.shadowColor='#3dff74';x.shadowBlur=30;x.fillStyle='#c8ffd4';x.fillText(story.sign,0,0);x.restore();}else put('decor-neon-paddys',0,.445,.52);
  put('decor-pepe-board',-.62,.1,.52,-.03);const d=put('decor-dennis-portrait',.56,.12,.34,.02);if(d){x.save();x.beginPath();x.ellipse(d[0],d[1]-d[3]*.13,d[2]*.17,d[3]*.19,0,0,7);x.clip();HF.drawFaceById(x,'dennis','normal',d[0],d[1]-d[3]*.12,d[2]*.27,1);x.restore();}
  put('decor-neon-fight-milk',.62,-.42,.46);put('decor-neon-wolf',-.62,-.46,.44);
  const l=x.createRadialGradient(w/2,h*.42,.1*m,w/2,h*.45,1.1*m);l.addColorStop(0,'rgba(255,214,150,.16)');l.addColorStop(.45,'rgba(20,10,4,.05)');l.addColorStop(1,'rgba(6,3,1,.72)');x.fillStyle=l;x.fillRect(0,0,w,h);P.retex(wallT,wallC);}
 // ---- state
 const S={phase:'menu',mode:null,g:null,turn:0,visit:0,n:0,stuck:[],fly:null,aim:null,vis:[],hist:[[],[]],mood:['normal','normal'],hint:(()=>{try{return localStorage.getItem('sc-dart-hint')!=='off';}catch{return true;}})(),look:[0,0,1],focus:0,solo:false,cpuAt:null};
 const CAP=()=>story?.cap||D.MODES[S.mode].cap,me=()=>net?net.me:0,local=i=>net?i===net.me:!(cpu&&i===1);let throwNow=null,want=null;
 const tall=()=>s.H>s.W*1.02;
 function area(){const W=s.W,h=s.H;if(tall()){const ph=clamp(h*.25,128,220);return {ph,cx:W/2,cy:(H.bottom+8+h-ph-46)/2,half:Math.min(W/2-6,(h-ph-46-H.bottom-8)/2)};}const pw=clamp(W*.34,230,380);return {pw,cx:(W-pw)/2-4,cy:h/2+2,half:Math.min((W-pw)/2-14,h/2-8)};}
 // the camera: the board in the middle of the free part of the screen; k = leaning in on (u,v)
 function cam(){const a=area(),W=s.W,h=s.H,[u,v,z]=S.look,dist=1.05,want=1.36*U,fov=2*Math.atan(want/dist*(h/2)/a.half)*180/Math.PI/z,ppm=h/2/Math.tan(fov*Math.PI/360)/dist,ex=u*U*(1-1/z)*1.05,ey=-v*U*(1-1/z)*1.05,ox=(a.cx-W/2)/ppm,oy=(a.cy-h/2)/ppm;return {eye:[ex-ox*1+.0,BY+ey+oy+.03,BZ+dist],tgt:[ex-ox,BY+ey+oy,BZ],fov};}
 const at=(u,v,z=FACE)=>P.px(u*U,BY-v*U,z);
 const drawDart=(p,u,v,o={})=>{const {z=0,rx=0,ry=0,dx=0,dy=0,spin=0,k=1.12}=o;P.draw(dartM[p],P.modelOf(u*U+dx,BY-v*U+dy,FACE-.004+z,k,k,k,ry,rx,spin),{spec:[1,50],emis:.05});};
 function world(dt){paintWall();const L=S.look,to=S.aim?[clamp(S.aim.u,-.9,.9),clamp(S.aim.v,-.9,.9),1+.42*G.ease(clamp(S.aim.t/.7,0,1))]:S.close?[...S.close,1.75]:[0,0,1];const q=1-Math.pow(S.aim?.03:.006,dt);for(let i=0;i<3;i++)L[i]+=(to[i]-L[i])*q;P.aim(debug.cam||cam(),1);
  if(!P.begin({wall:0,floor:false,amb:1.25,lights:[[0,BY+.62,BZ+.55,1.9,1.7,1.45,1.05],[-.5,BY+.3,BZ+.8,1.8,.5,.42,.3],[.5,BY-.2,BZ+.9,1.8,.42,.36,.28],[0,BY+.45,WZ+.12,.7,.05,.5,.16]]}))return;
  P.draw(wallM,null,{tex:wallT,emis:.42,spec:[.25,18]});P.draw(P.flatM,P.modelOf(.012,BY-.03,WZ+.004,1.36*U*2.25,1,1.36*U*2.25,0,Math.PI/2),{tex:P.softT,blend:true,alpha:.85,emis:1,depthWrite:false});
  P.draw(boardM,P.modelOf(0,BY,0,1),{tex:boardT,spec:[.18,22],emis:.1});if(S.hint&&S.phase==='aim'&&local(S.turn)&&S.goal)light(S.goal,.5+.28*Math.sin(G.T*5));else if(S.lit&&S.lit.t>0){S.lit.t-=dt;light(S.lit.q,.75*clamp(S.lit.t*2,0,1));}
  for(const d of S.stuck){const w=d.t<.5?Math.sin(d.t*60)*.09*(1-d.t*2):0;d.t+=dt;const fall=d.v0>1.34?Math.min(1.2,(d.t-.1)*(d.t-.1)*5):0;if(d.wall){if(fall>=1.2)continue;drawDart(d.p,d.u,d.v,{z:.02+fall*.1,rx:d.rx+fall*2,ry:d.ry,dy:-fall});continue;}P.draw(P.flatM,P.modelOf(d.u*U+.012,BY-d.v*U-.007,FACE+.0012,.05,1,.022,0,Math.PI/2),{tex:P.softT,blend:true,alpha:.45,emis:1,depthWrite:false});drawDart(d.p,d.u,d.v,{rx:d.rx+w,ry:d.ry,spin:d.spin});}
  const f=S.fly;if(f){f.t+=dt/(f.slow?.62:.3);const k=clamp(f.t,0,1),e=k;drawDart(f.p,f.u,f.v,{z:(1-e)*.86,dx:(1-e)*.14*(f.p&&!local(1)?-1:1),dy:-(1-e)*.24+Math.sin(e*Math.PI)*.05,rx:lerp(-.16,f.rx,e),ry:lerp(.1,f.ry,e),spin:f.t*9});}
  if(S.aim&&!f){const a=S.aim;drawDart(S.turn,a.u,a.v,{z:.62,dx:.045,dy:-.1,rx:-.12+Math.sin(G.T*9)*.01,ry:.05,spin:.4});}}
 // the sight: where it is and how wide the ring round it is
 const steady=()=>{const t=S.aim?.t||0,w=story?.wob||1;return (t<.95?lerp(.21,.042,G.ease(t/.95)):.042+Math.min(.17,(t-1.7>0?(t-1.7)*.075:0)))*lerp(1,w,.8);};
 const sway=()=>{const a=(.03+.006*Math.min(5,S.visit)+(S.aim&&S.aim.t>1.7?(S.aim.t-1.7)*.03:0))*(story?.wob||1);return [(Math.sin(G.T*2.3)+Math.sin(G.T*3.7+1.1)*.6)*a,(Math.cos(G.T*1.9+.4)+Math.sin(G.T*4.3)*.5)*a];};
 const lines=()=>{const g=S.g,M=D.MODES[S.mode],p=S.turn;return M.start?`${g.remain[p]} to go`:S.mode==='clock'?`next: ${g.next[p]>20?'the bull':g.next[p]}`:S.mode==='high'?`visit ${S.visit+1} of ${CAP()}`:`visit ${S.visit+1}`;};
 const avg=p=>S.g.darts[p]?(S.g.total[p]/S.g.darts[p]*3).toFixed(1):'0';
 function panel(){const x=G.x,W=s.W,h=s.H,a=area(),g=S.g;if(!g)return;const X=tall()?8:W-a.pw-6,Y=tall()?h-a.ph-42:Math.max(H.bottom+8,G.top+6),w=tall()?W-16:a.pw,q=tall()?a.ph:h-Y-50;x.save();x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=16;G.rr(X,Y,w,q,10);x.fillStyle='#5a3a1c';x.fill();x.restore();G.rr(X+5,Y+5,w-10,q-10,6);x.fillStyle='#18231d';x.fill();x.fillStyle='rgba(255,255,255,.025)';for(let i=0;i<7;i++)x.fillRect(X+12+i*31%(w-60),Y+10+i*23%(q-24),44,2);
  const ch=(t,px,py,sz,col='#f0f0e8',al='left',max=0)=>G.text(t,px,py,sz,{f:CHALK,w:800,col,al,max});const sz=clamp(Math.min(q/8.6,w/17),11,19),ix=X+14,iw=w-28,one=S.solo;
  if(S.mode==='cricket'){const rh=(q-sz*2.2)/7;[0,1].forEach(i=>ch(`${G.names[i]} ${g.pts[i]}`,i?X+w-14:ix,Y+sz*1.15,sz,S.turn===i?'#ffd23f':'#f0f0e8',i?'right':'left',iw*.46));D.CRICKET.forEach((n,k)=>{const y=Y+sz*2+rh*(k+.45),both=(g.marks[0][n]||0)>=3&&(g.marks[1][n]||0)>=3;ch(n===25?'BULL':n,X+w/2,y,Math.min(sz,rh*.92),both?'rgba(255,255,255,.3)':'#7dff9a','center');[0,1].forEach(i=>{const m=g.marks[i][n]||0,mx=X+w*(i?.76:.24),r=Math.min(rh*.36,sz*.52);x.strokeStyle=m>=3?'#ffd23f':'#f0f0e8';x.lineWidth=2.2;x.lineCap='round';x.beginPath();if(m>=1){x.moveTo(mx-r,y+r);x.lineTo(mx+r,y-r);}if(m>=2){x.moveTo(mx-r,y-r);x.lineTo(mx+r,y+r);}if(m>=3){x.moveTo(mx+r*1.15,y);x.arc(mx,y,r*1.15,0,7);}x.stroke();});});return;}
  const p=S.turn,M=D.MODES[S.mode],big=i=>M.start?g.remain[i]:S.mode==='clock'?(g.next[i]>21?'✓':g.next[i]>20?'BULL':g.next[i]):g.pts[i];
  if(one){ch('NEXT',X+w*.27,Y+q*.18,sz*.9,'rgba(255,255,255,.6)','center');ch(big(0),X+w*.27,Y+q*.47,sz*3,'#7dff9a','center',w*.4);ch('DARTS',X+w*.73,Y+q*.18,sz*.9,'rgba(255,255,255,.6)','center');ch(g.darts[0],X+w*.73,Y+q*.47,sz*3,'#f0f0e8','center');}
  else [0,1].forEach(i=>{const cx=X+w*(i?.74:.26),on=p===i;ch(G.names[i],cx,Y+sz*1.3,sz,on?'#ffd23f':'#f0f0e8','center',w*.44);ch(big(i),cx,Y+q*.4,Math.min(sz*2.9,q*.3),on?'#7dff9a':'#f0f0e8','center',w*.42);if(S.mode!=='clock')ch(`3-dart avg ${avg(i)}`,cx,Y+q*.62,sz*.72,'rgba(255,255,255,.55)','center',w*.42);else ch(`${g.darts[i]} darts`,cx,Y+q*.62,sz*.72,'rgba(255,255,255,.55)','center');});
  const y=Y+q*.82,bw=Math.min(46,w*.11);for(let i=0;i<3;i++){const v=S.vis[i];G.rr(ix+i*(bw+5),y-sz*.85,bw,sz*1.7,5);x.strokeStyle=v?'rgba(255,255,255,.6)':'rgba(255,255,255,.22)';x.lineWidth=1.5;x.stroke();if(v)ch(v,ix+i*(bw+5)+bw/2,y,sz*.85,'#fff','center',bw-6);}
  const out=M.start&&S.goal&&D.finish(g.remain[p],3-S.vis.length,!!M.out);if(out&&S.phase!=='over')ch('OUT: '+out.map(D.say).join(' · '),X+w-14,y,sz,'#ffd23f','right',iw-3*(bw+5)-8);else ch(M.start||S.mode==='clock'?`visit ${S.visit+1}`:`visit ${S.visit+1} of ${CAP()}`,X+w-14,y,sz*.9,'rgba(255,255,255,.7)','right');}
 function hud(){const x=G.x,W=s.W,h=s.H,a=area();
  if(S.solo){G.oneplate=true;H.plates(()=>({big:S.g.darts[0],sub:'fewest darts wins'+(S.bestRun?` · best ${S.bestRun}`:''),on:true,mood:S.mood[0]}),tall()?{}:{x0:W-a.pw-14,w0:a.pw+16});}
  else H.plates(i=>({big:S.g?(D.MODES[S.mode].start?S.g.remain[i]:S.g.pts[i]):0,sub:S.phase==='menu'?'':S.turn===i&&S.phase!=='over'?'➶'.repeat(Math.max(0,3-S.vis.length))||'—':S.hist[i].length?`last ${S.hist[i][S.hist[i].length-1]}`:'',subCol:S.turn===i?'#ffd23f':undefined,on:S.turn===i&&S.phase!=='over',mood:S.mood[i]}),tall()?{}:{x0:W-a.pw-14,w0:a.pw+16});
  if(S.phase!=='menu')panel();
  const A=S.aim;if(A&&!S.fly){const [wx,wy]=A.cpu?[0,0]:sway(),u=A.u+wx,v=A.v+wy,q=at(u,v),r=at(u+steady(),v),R=Math.max(7,r[0]-q[0]),tight=!A.cpu&&steady()<.06,col=tight?'#7dff8a':'#fff';x.lineWidth=2.6;x.strokeStyle='rgba(0,0,0,.6)';x.beginPath();x.arc(q[0],q[1],R+1.5,0,7);x.stroke();x.lineWidth=2;x.strokeStyle=col;x.beginPath();x.arc(q[0],q[1],R,0,7);for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){x.moveTo(q[0]+i*(R+3),q[1]+j*(R+3));x.lineTo(q[0]+i*(R+11),q[1]+j*(R+11));}x.stroke();x.fillStyle='#ff3a2a';x.beginPath();x.arc(q[0],q[1],2.6,0,7);x.fill();const t=D.hitAt(u,v).label;G.box(q[0]-48,q[1]-R-38,96,22,{r:11,fill:'rgba(12,8,8,.85)',line:col});G.small(t,q[0],q[1]-R-26.5,12,{col:'#fff',max:90});A.shown=[u,v];}
  if(S.phase==='aim'&&local(S.turn)){H.chips([{id:'hint',label:S.hint?'TARGET ON':'TARGET',on:S.hint}]);if(!A&&S.idle>.9){G.small('HOLD TO AIM, LET GO TO THROW',a.cx,tall()?a.cy+a.half+2:h-22,Math.min(15,W*.036),{edge:'#000',max:a.half*2});}}
  G.fx.draw(x);H.draw(i=>{const n=s.players.length<2;return [i&&!n?W-30:30,H.bottom-14,20];});}
 const draw=()=>{world(G.dt||.016);hud();};
 const hold=(ms,o={})=>G.play({pad:false,draw,frame(){if(this.t>ms/1000*(G.st.fast||debug.fast?.05:1))this.end();},...o});
 const debug=s.debug={st:G.st,S,G,P,D,get mode(){return S.mode;},get turn(){return S.turn;},get visit(){return S.visit;},get remain(){return S.g?.remain;},get pts(){return S.g?.pts;},get marks(){return S.g?.marks;},hitAt:D.hitAt,spot:D.spot,get ready(){return !!throwNow;},throwAt(u,v){throwNow?.([u,v]);},cam:null,bot:null};
 // ---- one dart
 async function nextDart(p){const g=S.g;S.phase='aim';S.idle=0;S.goal=S.goalOnly||D.target(g,p,3-S.vis.length);const aimed=k=>S.goalOnly?D.cpuAt(S.goalOnly,k):D.cpuDart(g,p,3-S.vis.length,k);
  if(net&&!local(p)){let m,got=false;void net.next().then(v=>{m=v;got=true;});await G.play({pad:false,draw,frame(){if(got)this.end();}});return m&&Array.isArray(m.d)?[+m.d[0]||0,+m.d[1]||0]:aimed(.4);}
  if(cpu&&p===1){const d=aimed(G.skill()),t=D.spot(...S.goal);S.aim={u:t[0]+.35,v:t[1]+.5,t:0,cpu:true};await hold(620+Math.random()*420,{step(dt){const a=S.aim;if(a){a.t+=dt;a.u+=(d[0]-a.u)*dt*6;a.v+=(d[1]-a.v)*dt*6;}}});S.aim=null;return d;}
  return G.play({pad:false,draw,start(){throwNow=q=>{throwNow=null;S.aim=null;this.end(q);};},
   frame(d,r){S.idle+=r;if(S.aim){S.aim.t+=r;if(S.aim.t>2.2&&Math.floor(S.aim.t*5)!==this.k){this.k=Math.floor(S.aim.t*5);sfx.play('heart',{v:.5});}}const b=debug.bot;if((G.st.auto||b)&&this.t>(G.st.fast||debug.fast?.04:.6)&&throwNow)throwNow(aimed(typeof b==='number'?b:.7));},
   act(id){if(id==='hint'){S.hint=!S.hint;try{localStorage.setItem('sc-dart-hint',S.hint?'on':'off');}catch{}sfx.play('tap');}},
   down(o){if(S.aim)return;const [X,Y]=P.onZ(o.x,o.y-64,FACE);S.aim={u:clamp(X/U,-1.5,1.5),v:clamp((BY-Y)/U,-1.5,1.5),t:0,id:o.id};sfx.play('tock',{v:.5});},
   move(o){const a=S.aim;if(!a||a.id!==o.id)return;const q=at(0,0),r=at(1,0),k=.86/Math.max(20,r[0]-q[0]);a.u=clamp(a.u+(o.dx||0)*k,-1.5,1.5);a.v=clamp(a.v+(o.dy||0)*k,-1.5,1.5);},
   up(o){const a=S.aim;if(!a||a.id!==o.id)return;const [wx,wy]=sway(),R=steady(),t=Math.random()*6.283,q=Math.sqrt(Math.random())*R;throwNow?.([+(a.u+wx+Math.cos(t)*q).toFixed(4),+(a.v+wy+Math.sin(t)*q).toFixed(4)]);},
   key(k){if(k===' '||k==='enter'){throwNow?.(aimed(.55));return 1;}}}).then(q=>{if(net)net.send({d:q});return q;});}
 async function throwDart(p){const land=await nextDart(p);throwNow=null;S.phase='fly';S.aim=null;const h=D.hitAt(...land),r=Math.hypot(...land),treat=h.v>=50||h.m===3&&h.n>=17||D.MODES[S.mode].start&&h.v===S.g.remain[p]&&h.v>0,near=!treat&&S.goal&&S.goal[1]>1&&h.n===S.goal[0];
  const f=S.fly={p,u:land[0],v:land[1],t:0,rx:-.05-Math.random()*.1,ry:(Math.random()-.5)*.16,slow:treat&&!G.calm&&!debug.fast};if(f.slow)S.close=[clamp(land[0],-.8,.8),clamp(land[1],-.8,.8)];sfx.play('whoosh',{v:.6});await G.play({pad:false,draw,frame(){if(f.t>=1)this.end();}});S.fly=null;
  const wall=r>1.34;S.stuck.push({p,u:land[0],v:land[1],v0:r,t:0,rx:f.rx,ry:f.ry,spin:Math.random()*6,wall:wall&&Math.random()<.6});const res=D.score(S.g,p,h);S.g.total[p]+=res==='bust'?0:h.v;S.vis.push(h.v?D.say([h.n,h.m]):'0');S.visPts+=h.v;
  if(h.n)S.lit={q:h.n===25?[25,h.m]:[h.n,h.m],t:.7};sfx.play(h.v?'stick':wall?'wood':'thud',{v:1.3});G.shake(h.v?3:5);G.vib(12);const q=at(...land);
  G.fx.burst(q[0],q[1],{n:h.v?7:12,col:h.v?['#e6d8b2','#fff']:['#8a5a30','#5a3418'],speed:90,g:260,size:2.4,life:.4});
  G.fx.text(clamp(q[0],h.v?70:Math.min(s.W/2,130),s.W-(h.v?70:Math.min(s.W/2,130))),q[1]-26,res==='bust'?'BUST!':h.v===0?MISSED[Math.floor(Math.random()*MISSED.length)]:h.label,{col:res==='bust'||!h.v?'#ff6a5a':h.m===3||h.v>=50?'#ffd23f':'#fff',size:h.m===3||h.v>=50?32:23,life:1.05});
  if(treat){sfx.play('crowd',{v:.7});sfx.play('ding',{p:1.2});H.bump(p);}else if(near)sfx.play('gasp',{v:1.2});if(!h.v)S.mood[p]='sad';s.setScores(scoresNow());
  await hold(res==='bust'?900:treat?850:430);S.close=null;return res;}
 const scoresNow=()=>[0,1].map(i=>S.g.pts[i]);
 async function visit(p){const g=S.g;S.turn=p;S.vis=[];S.visPts=0;S.stuck=[];S.close=null;g.start=g.remain[p];S.mood=['normal','normal'];S.mood[p]='think';if(!S.solo){H.say(`${G.NAMES[p]}${net&&p===net.me?'':''}`,{col:COLS[p],size:.62,secs:.85,sub:lines()});sfx.play('swish',{v:.4});await hold(700);}
  let res=null;for(let i=0;i<3&&!res;i++)res=await throwDart(p);const pts=res==='bust'?0:S.visPts;S.hist[p].push(res==='bust'?'bust':pts);g.best[p]=Math.max(g.best[p],pts);
  if(res==='won'){S.mood[p]='win';return res;}if(res==='bust'){H.say('BUST!',{col:'#ff6a5a',sub:`Back to ${g.remain[p]}`,secs:1.2});sfx.play('buzz');S.mood[p]='sad';H.quote(1-p,.3);await hold(1100);}
  else if(S.mode!=='cricket'&&S.mode!=='clock'){if(pts>=100){H.say(pts===180?'ONE HUNDRED AND EIGHTY!':pts>=140?`${pts}!`:`TON${pts>100?' '+(pts-100):''}!`,{secs:1.6,size:pts===180?.9:1.1,col:'#ffd23f'});sfx.play('crowd',{v:1.4});S.mood[p]='win';await hold(1450);}else{H.say(String(pts),{size:.8,secs:.7,col:'#f0f0e8'});await hold(560);if(pts<12)H.quote(1-p,.25);}}
  else{if(S.mode==='cricket'&&S.visPts>=120){H.say('WHITE HORSE!',{secs:1.2,size:.8});sfx.play('crowd');}await hold(420);}
  return res;}
 async function match(){const g=S.g=D.newGame(S.mode);S.visit=0;S.phase='aim';let w=-1;outer:for(S.visit=0;S.visit<CAP();S.visit++)for(const p of [0,1])if(await visit(p)==='won'){w=p;break outer;}
  if(w<0)w=D.winner(g);
  // dead even: one dart each at the bull, nearest wins
  if(w<0){H.say('NEAREST THE BULL',{col:'#7dff8a',sub:'Dead even. One dart each.',secs:1.5});await hold(1400);for(let k=0;k<4&&w<0;k++){const d=[];for(const p of [0,1]){S.turn=p;S.vis=[];S.stuck=p?S.stuck:[];const m=S.mode;const keep=S.g;S.g={...D.newGame('high'),pts:[...g.pts]};S.mode='high';S.goalOnly=[25,2];const land=await nextDart(p);S.phase='fly';const f=S.fly={p,u:land[0],v:land[1],t:0,rx:-.08,ry:0};await G.play({pad:false,draw,frame(){if(f.t>=1)this.end();}});S.fly=null;S.stuck.push({p,u:land[0],v:land[1],v0:0,t:0,rx:-.08,ry:0,spin:1});sfx.play('stick');S.goalOnly=null;S.g=keep;S.mode=m;d.push(Math.hypot(...land));await hold(700);}if(Math.abs(d[0]-d[1])>1e-6)w=d[0]<d[1]?0:1;}if(w<0)w=0;}
  S.phase='over';S.turn=w;S.mood[w]='win';S.mood[1-w]='sad';G.music(null);sfx.play(local(w)?'win':'lose');sfx.play('crowd',{v:1.4});s.react?.(w,'win',2);for(let i=0;i<5;i++)G.fx.burst(s.W*(.1+.2*i),s.H*.22,{n:16,col:['#ffd23f','#ff5a4a','#4aa0ff','#7dff8a'],speed:230,g:320,size:5,life:1.7});
  const M=D.MODES[S.mode],txt=M.start?`${g.remain[0]} left · ${g.remain[1]} left`:S.mode==='clock'?`${g.pts[0]} – ${g.pts[1]} numbers`:`${g.pts[0]} – ${g.pts[1]}`;H.say(`${G.NAMES[w]} WINS!`,{col:COLS[w],secs:3,sub:`${txt} · best visit ${g.best[0]} / ${g.best[1]}`});H.quote(w,.6);await hold(2700);
  const fin=scoresNow();if(fin[w]<=fin[1-w])fin[w]=fin[1-w]+1;s.finish(fin,`${M.name}: ${G.names[0]} ${fin[0]}, ${G.names[1]} ${fin[1]}`);}
 // 1P: round the clock in as few darts as you can
 async function clockRun(){S.solo=true;S.mode='clock';const g=S.g=D.newGame('clock');try{S.bestRun=+localStorage.getItem('sc-dart-clock')||0;}catch{}H.say('ROUND THE CLOCK',{sub:'1 to 20, then the bull. Fewest darts.',secs:1.5,size:.8});await hold(1300);
  for(S.visit=0;S.visit<34;S.visit++){s.soloProgress={score:Math.max(0,g.pts[0]*20),level:g.pts[0],label:`${g.pts[0]} of 21`};if(await visit(0)==='won')break;}
  const done=g.next[0]>21,n=g.darts[0],sc=done?Math.max(100,2100-n*20):g.pts[0]*20,nb=done&&(!S.bestRun||n<S.bestRun);S.phase='over';if(nb)try{localStorage.setItem('sc-dart-clock',n);}catch{}H.say(done?`${n} DARTS!`:'CLOSING TIME',{secs:2.4,sub:done?(nb&&S.bestRun?'Your best yet':n<=45?'That is proper darts':'All the way round'):`${g.pts[0]} of 21`});sfx.play(done?'win':'lose');sfx.play('crowd');await hold(2200);soloFinish(s,sc,g.pts[0],done?`Round the Clock in ${n} darts${nb&&S.bestRun?', your best yet':''}`:`Round the Clock: ${g.pts[0]} of 21`,done);}
 return G.run(async()=>{P.song('night');let m=story?.mode||globalThis.__dartMode||'';
  if(!m){if(net&&net.me!==0){let got;void net.next().then(v=>{got=v||{mode:'high'};});await G.play({pad:false,draw(x,W,h){world(G.dt||.016);G.dim(.45);G.text('PADDY’S DARTS',W/2,h*.3,Math.min(W*.13,64),{edge:'#000'});G.small(`${G.names[0]} is picking the game…`,W/2,h*.45,16);},frame(){if(got)this.end();}});m=D.MODES[got.mode]?got.mode:'high';}
   else{const L=Object.entries(D.MODES).filter(([k])=>!(s.origin==='board'&&(k==='x501'||k==='clock'))).map(([id,q])=>({id,label:q.name,sub:q.sub}));if(s.solo&&s.origin!=='board'&&!net)L.push({id:'run',label:'CLOCK RUN',sub:'On your own: 1 to 20 and the bull in as few darts as you can',tone:'gold'});
    m=await G.menu({title:'PADDY’S DARTS',items:L,auto:()=>({id:'high'}),draw(){world(G.dt||.016);G.dim(.5);}});if(net)net.send({mode:m});}}
  if(m==='run'){s.solo.kind='levels';return clockRun();}
  S.mode=D.MODES[m]?m:'high';await match();});}
Object.assign(exports,{darts});
