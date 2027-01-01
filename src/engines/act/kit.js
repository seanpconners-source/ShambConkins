// Shared scaffold for the newer action games (trials bike, arrow arena, dodgeball, fighter, traps, puzzles...): canvas + full screen,
// a scene loop with a fixed step, hit stop / slow motion / shake, particles, text, faces, menus and cards drawn on the canvas,
// a virtual gamepad per player, sounds (sfx.js), songs (songs.js) and drop-in pictures (art.js).
//   const G=createAct(s,{bg,song,prefix});  G.run(async()=>{ ...await G.menu({...}); await G.play({step,draw}); s.finish(...) });
// A scene = {step(dt) at `hz` (120), draw(x,W,H), down/move/up/tap/flick(p), act(id) for G.btn hits, key(k), end}: G.play(scene)
// resolves with whatever scene.end(value) / G.end(value) is called with.
const {store}=require('src/state.js');
const {isCpu,cpuSkill}=require('src/engines/cpuKit.js');
const {fullBleed}=require('src/engines/fullBleed.js');
const {holdMusic,releaseMusic,vibrate}=require('src/audio.js');
const V=require('src/engines/vegasTable.js');
const HF=require('src/headFacts.js');
const {createTune}=require('src/engines/table/tunes.js');
const {createSfx}=require('src/engines/act/sfx.js');
const {FONT,BODY}=V,STOP=Symbol('stop'),PCOL=['#ffd23f','#7ab8ff'],clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k;
const ease=k=>k<=0?0:k>=1?1:k*k*(3-2*k),back=k=>{const c=1.7;return k>=1?1:1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2);};

// ---- particles: burst / spark / smoke / ring / text / custom; drawn in whatever space the game's transform is in
function makeFx(calm=false){const L=[];const add=o=>{if(L.length>900)L.splice(0,L.length-900);L.push(o);return o;};
 return {L,add,clear(){L.length=0;},
  burst(X,Y,{n=12,col='#fff',speed=160,life=.5,size=3,g=0,drag=2,ang=0,spread=Math.PI*2,shape='dot',glow=false,layer=0}={}){if(calm)n=Math.ceil(n*.5);for(let i=0;i<n;i++){const a=ang+(Math.random()-.5)*spread,v=speed*(.25+Math.random()*.9);add({k:shape,X,Y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,life:life*(.5+Math.random()*.8),size:size*(.6+Math.random()*.8),col:Array.isArray(col)?col[Math.floor(Math.random()*col.length)]:col,g,drag,r:Math.random()*7,vr:(Math.random()-.5)*14,glow,layer});}},
  smoke(X,Y,{n=5,col='rgba(200,200,200,.5)',speed=30,life=.8,size=14,g=-20,layer=0}={}){for(let i=0;i<n;i++){const a=Math.random()*7;add({k:'puff',X:X+Math.cos(a)*size*.3,Y:Y+Math.sin(a)*size*.3,vx:Math.cos(a)*speed*Math.random(),vy:Math.sin(a)*speed*Math.random(),t:0,life:life*(.6+Math.random()*.7),size:size*(.6+Math.random()*.7),col,g,drag:1.2,layer});}},
  ring(X,Y,{r=60,col='#fff',life=.35,w=5,layer=0}={}){add({k:'ring',X,Y,vx:0,vy:0,t:0,life,size:r,col,w,g:0,drag:0,layer});},
  text(X,Y,text,{col='#fff',size=22,life=.9,vy=-50,edge='rgba(0,0,0,.75)',layer=1,pop=true}={}){add({k:'text',X,Y,vx:0,vy,t:0,life,size,col,text:String(text),edge,g:0,drag:1.5,pop,layer});},
  draw1(fn,life,{layer=0}={}){add({k:'fn',fn,t:0,life,X:0,Y:0,vx:0,vy:0,g:0,drag:0,layer});},
  step(dt){for(let i=L.length-1;i>=0;i--){const p=L[i];p.t+=dt;if(p.t>=p.life){L.splice(i,1);continue;}p.vy+=p.g*dt;const d=Math.max(0,1-p.drag*dt);p.vx*=d;p.vy=p.g?p.vy*(1-(1-d)*.4):p.vy*d;p.X+=p.vx*dt;p.Y+=p.vy*dt;if(p.vr)p.r+=p.vr*dt;}},
  draw(x,layer=null){for(const p of L){if(layer!==null&&p.layer!==layer)continue;const k=p.t/p.life,a=1-k;x.save();
   if(p.k==='fn'){p.fn(x,k);x.restore();continue;}
   if(p.glow)x.globalCompositeOperation='lighter';
   if(p.k==='dot'){x.globalAlpha*=Math.min(1,a*1.6);x.fillStyle=p.col;x.beginPath();x.arc(p.X,p.Y,Math.max(.2,p.size*(.35+.65*a)),0,7);x.fill();}
   else if(p.k==='shard'){x.globalAlpha*=Math.min(1,a*2);x.translate(p.X,p.Y);x.rotate(p.r);x.fillStyle=p.col;x.fillRect(-p.size,-p.size*.4,p.size*2,p.size*.8);}
   else if(p.k==='spark'){const v=Math.hypot(p.vx,p.vy)||1,l=Math.min(p.size*5,v*.06);x.globalAlpha*=Math.min(1,a*1.6);x.strokeStyle=p.col;x.lineWidth=p.size*.6;x.lineCap='round';x.beginPath();x.moveTo(p.X,p.Y);x.lineTo(p.X-p.vx/v*l,p.Y-p.vy/v*l);x.stroke();}
   else if(p.k==='star'){x.globalAlpha*=Math.min(1,a*2);x.translate(p.X,p.Y);x.rotate(p.r);x.fillStyle=p.col;star(x,0,0,p.size,p.size*.45);x.fill();}
   else if(p.k==='puff'){x.globalAlpha*=a*.8;x.fillStyle=p.col;x.beginPath();x.arc(p.X,p.Y,p.size*(.5+k),0,7);x.fill();}
   else if(p.k==='ring'){x.globalAlpha*=a;x.strokeStyle=p.col;x.lineWidth=Math.max(.5,p.w*a);x.beginPath();x.arc(p.X,p.Y,p.size*(.15+.85*Math.sqrt(k)),0,7);x.stroke();}
   else if(p.k==='text'){const e=p.pop&&k<.16?.5+k/.16*.6:1;x.globalAlpha*=Math.min(1,a*2.4);x.translate(p.X,p.Y);if(this.rot)x.rotate(this.rot);x.scale(e,e);x.font=`400 ${p.size}px ${FONT}`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=p.size*.2;x.strokeStyle=p.edge;x.strokeText(p.text,0,0);x.fillStyle=p.col;x.fillText(p.text,0,0);}
   x.restore();}}};}
function star(x,cx,cy,R,r,n=5,a0=-Math.PI/2){x.beginPath();for(let i=0;i<n*2;i++){const q=i%2?r:R,a=a0+i*Math.PI/n;x.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q);}x.closePath();}

// ---- a virtual gamepad per local player. buttons:[{id,label,col,keys:[p1 key(s), p2 key(s)],k:size}] ; stick:'on'|'x'|null
const SPOTS={1:[[-1.15,-1.15]],2:[[-2.75,-1.05],[-1.05,-2.2]],3:[[-2.85,-1.05],[-1.05,-1.55],[-2.35,-3.05]],4:[[-3.35,-1.75],[-2.1,-.98],[-1,-2.2],[-2.35,-3.15]],5:[[-3.5,-1.4],[-2.1,-.98],[-1,-2.2],[-2.3,-3.15],[-3.75,-3.35]],6:[[-3.5,-1.2],[-2.15,-1],[-1,-1.75],[-3.35,-3.05],[-2.1,-3.05],[-.95,-3.6]]};
function makePad(s,c,G,{np=1,buttons=[],stick='on',owner=null,spots=null,size=null,chord=null}={}){
 const P=Array.from({length:np},()=>({stick:null,held:{},latch:{},keys:{},bot:null})),own=new Map();let W=0,H=0,Z=[],R=44,touched=false;
 const coarse=typeof matchMedia==='function'&&matchMedia('(pointer: coarse)').matches;
 function layout(){if(W===s.W&&H===s.H)return;W=s.W;H=s.H;Z=[];
  for(let i=0;i<np;i++){const x0=np>1?W/2*i:0,x1=np>1?W/2*(i+1):W,zw=x1-x0,mir=np>1&&i===1,n=buttons.length;
   let r=clamp(Math.min(zw*(np>1?.13:.1),H*.075),np>1?17:26,np>1?34:46);if(size&&np===1){const [a,b,lo,hi]=size();r=clamp(Math.min(zw*a,H*b),lo,hi);}const span=n?Math.max(...(spots||SPOTS[n]||SPOTS[4]).map(p=>-p[0]))+1.05:0;
   if(n&&span*r>zw*(stick?.6:.96))r=zw*(stick?.6:.96)/span;R=clamp((size?Math.min(r,44):r)*1.35,26,58);
   const bot=H-6,m=np>1?4:8;
   Z.push({x0,x1,mir,r,btns:buttons.map((b,k)=>{const [dx,dy]=(spots||SPOTS[n]||SPOTS[4])[k];return {...b,x:mir?x0+m-dx*r:x1-m+dx*r,y:bot+dy*r,r:r*(b.k||.94)};}),rest:{x:mir?x1-m-R*1.25:x0+m+R*1.25,y:bot-R*1.35},side:mir?x0+zw*(n?.52:0):x0+zw*(n?.48:1)});}}
 const zoneOf=p=>np>1?(p.x<W/2?0:1):0;
 const nearBtn=(z,p,k=1.5)=>{let best=null,bd=1e9;for(const b of z.btns){const d=Math.hypot(p.x-b.x,p.y-b.y)/b.r;if(d<k&&d<bd){bd=d;best=b;}}return best;};
 const press=(i,id)=>{P[i].held[id]=(P[i].held[id]||0)+1;P[i].latch[id]=true;},rel=(i,id)=>{P[i].held[id]=Math.max(0,(P[i].held[id]||0)-1);};
 // chord: a thumb laid between two of these buttons presses both (fire + jump, dash + jump); it lets go of the second when it rolls off it
 const both=(o,z,p)=>{if(!chord||!chord.includes(o.b))return;let best=null,bd=1.42;for(const b of z.btns){if(b.id===o.b||!chord.includes(b.id))continue;const d=Math.hypot(p.x-b.x,p.y-b.y)/b.r;if(d<bd){bd=d;best=b.id;}}if(o.b2&&o.b2!==best){rel(o.i,o.b2);o.b2=null;}if(best&&!o.b2){press(o.i,best);o.b2=best;vibrate(6);}};
 const H_={on:false,relayout(){W=0;},
  down(p,id){if(!H_.on)return false;layout();touched=true;const i=zoneOf(p),z=Z[i],b=nearBtn(z,p);if(b){press(i,b.id);const o={i,b:b.id};own.set(id,o);both(o,z,p);vibrate(6);return true;}
   if(stick&&(z.mir?p.x>z.side:p.x<z.side)&&!P[i].stick){P[i].stick={id,ox:clamp(p.x,z.x0+R*.5,z.x1-R*.5),oy:clamp(p.y,R*.6,H-R*.6),x:p.x,y:p.y};own.set(id,{i,st:1});return true;}
   if(z.btns.length&&(z.mir?p.x<=z.side:p.x>=z.side)&&p.y>H*.45){const q=nearBtn(z,p,3);if(q){press(i,q.id);own.set(id,{i,b:q.id});return true;}}return false;},
  move(p,id){const o=own.get(id);if(!o)return false;const q=P[o.i];if(o.st&&q.stick){const k=q.stick;k.x=p.x;k.y=p.y;const dx=p.x-k.ox,dy=p.y-k.oy,d=Math.hypot(dx,dy);if(d>R*1.35){const f=(d-R*1.35)/d;k.ox+=dx*f;k.oy+=dy*f;}}
   else if(o.b){const b=nearBtn(Z[o.i],p,1.08);if(b&&b.id!==o.b){if(chord&&chord.includes(o.b)&&o.b2===b.id){o.b2=o.b;o.b=b.id;}else{rel(o.i,o.b);if(o.b2===b.id){o.b=b.id;o.b2=null;}else{press(o.i,b.id);o.b=b.id;}}}if(chord)both(o,Z[o.i],p);}return true;},
  up(id){const o=own.get(id);if(!o)return false;own.delete(id);const q=P[o.i];if(o.st)q.stick=null;else{rel(o.i,o.b);if(o.b2)rel(o.i,o.b2);}return true;}};
 const kmap=new Map();buttons.forEach(b=>(b.keys||[]).forEach((ks,pi)=>[].concat(ks||[]).forEach(k=>kmap.set(k,[pi,b.id]))));
 for(const [k,v] of Object.entries({a:[0,'l'],d:[0,'r'],w:[0,'u'],s:[0,'dn'],arrowleft:[1,'l'],arrowright:[1,'r'],arrowup:[1,'u'],arrowdown:[1,'dn']}))if(!kmap.has(k))kmap.set(k,v);
 const ki=pi=>np>1?pi:0;
 H_.key=(k,down)=>{if(!H_.on)return false;const m=kmap.get(k);if(!m)return false;const i=ki(m[0]);if(down){if(!P[i].keys[k]&&!'l r u dn'.split(' ').includes(m[1]))press(i,m[1]);P[i].keys[k]=m[1];}else{if(P[i].keys[k]&&!'l r u dn'.split(' ').includes(m[1]))rel(i,m[1]);delete P[i].keys[k];}return true;};
 // {x,y in -1..1, held:{id:true}, pressed:{id:true} since the last read}
 function read(i){const q=P[i];if(!q)return {x:0,y:0,held:{},pressed:{}};if(q.bot)return q.bot();
  let x=0,y=0;const kd=Object.values(q.keys);if(kd.length){x=(kd.includes('r')?1:0)-(kd.includes('l')?1:0);y=(kd.includes('dn')?1:0)-(kd.includes('u')?1:0);}
  if(q.stick&&!x&&!y){const dx=(q.stick.x-q.stick.ox)/R,dy=(q.stick.y-q.stick.oy)/R,d=Math.hypot(dx,dy);if(d>.22){const f=Math.min(1,(d-.22)/.6)/d;x=dx*f;y=dy*f;}}
  const held={},pressed=q.latch;q.latch={};for(const b of buttons)if(q.held[b.id]||pressed[b.id])held[b.id]=true;
  /* a real gamepad (act/gamepad.js): b.gp = its button, or a list of them */const g=G.gp?.read(i);if(g){if(Math.hypot(g.x,g.y)>.3){x=g.x;y=g.y;}buttons.forEach((b,m)=>{for(const n of [].concat(b.gp??m)){if(g.b[n]){if(!q['g'+n])pressed[b.id]=true;q['g'+n]=true;held[b.id]=true;}else q['g'+n]=false;}});}
  return {x,y,held,pressed};}
 function draw(x,{alpha=1}={}){if(!H_.on||!(touched||coarse)||G.gp?.on)return;layout();x.save();x.globalAlpha=alpha;
  P.forEach((q,i)=>{const z=Z[i],col=np>1||G.net?(PCOL[G.net?G.net.me:i]):'#ffffff';if(stick){const k=q.stick,cx=k?k.ox:z.rest.x,cy=k?k.oy:z.rest.y;if(!G.skin?.pad?.('stick',cx,cy,R,!!k,alpha)){x.lineWidth=2.5;x.strokeStyle=col;x.globalAlpha=alpha*(k?.6:.32);x.fillStyle='rgba(0,0,0,.3)';x.beginPath();x.arc(cx,cy,R,0,7);x.fill();x.stroke();}
    let kx=cx,ky=cy;if(k){const dx=k.x-k.ox,dy=k.y-k.oy,d=Math.hypot(dx,dy)||1,m=Math.min(d,R);kx+=dx/d*m;ky+=dy/d*m;}if(!G.skin?.pad?.('knob',kx,ky,R*.46,!!k,alpha)){x.fillStyle=col;x.globalAlpha=alpha*(k?.75:.38);x.beginPath();x.arc(kx,ky,R*.42,0,7);x.fill();}}
   for(const b of z.btns){const on=!!q.held[b.id],bc=b.col||'#ffffff';if(G.skin?.pad?.(b.id,b.x,b.y,b.r,on,alpha))continue;x.globalAlpha=alpha*(on?.95:.62);x.fillStyle=on?bc:'rgba(10,10,16,.5)';x.strokeStyle=bc;x.lineWidth=on?4:2.5;x.beginPath();x.arc(b.x,b.y,b.r*(on?.94:1),0,7);x.fill();x.stroke();const lab=b.icon||b.label||'';x.fillStyle=on?'#111':'#fff';x.font=`900 ${b.icon?b.r*.95:Math.min(b.r*.5,b.r*1.75/Math.max(3,lab.length)*1.28)}px ${BODY}`;x.textAlign='center';x.textBaseline='middle';x.fillText(lab,b.x,b.y+1);}});x.restore();}
 const pad={P,H:H_,read,draw,layout,get zones(){layout();return Z;},get touched(){return touched||coarse;},/* are the buttons on the screen? */get shown(){return (touched||coarse)&&!G.gp?.on;},on(v=true){H_.on=v;if(!v)pad.reset();return pad;},bot(i,fn){if(P[i])P[i].bot=fn;},reset(){for(const q of P){q.stick=null;q.held={};q.latch={};q.keys={};}own.clear();},
  // height of the strip the buttons cover at the bottom, so a game can keep the action above it
  get cover(){layout();return (coarse||touched)&&!G.gp?.on?Math.max(...Z.map(z=>Math.max(R*2.7,...z.btns.map(b=>H-b.y+b.r)))):0;},set buttons(v){buttons=v;W=0;}};
 return pad;}

function createAct(s,{bg='#000',song=null,prefix='',hint='',hd=false}={}){
 const [c,x]=s.canvas(900,600,{fill:true,hd}),fb=fullBleed(s,{bg}),net=s.online||null,cpu=isCpu(s);if(net||cpu)s.hotseat=true;s.shared=true;if(hint)s.hint(hint);
 const calm=!!store.profile?.settings.reducedMotion;holdMusic(6*3600);s.cleanup(()=>releaseMusic());
 const sfx=createSfx(s,{prefix}),names=s.players.map(p=>String(p.name).replace(/\s*\(CPU\)$/,''));
 let tune=null,tuneName='';const st={auto:false,fast:false};
 const G={s,c,x,fb,net,cpu,calm,sfx,st,STOP,FONT,BODY,PCOL,V,T:0,names,NAMES:names.map(n=>n.toUpperCase()),chars:s.players.map(p=>p.character),scene:null,hits:[],fx:makeFx(calm),makeFx:()=>makeFx(calm),
  solo:s.solo||null,alone:s.players.length<2,board:s.origin==='board'||!!s.solo?.board,skill:()=>cpuSkill(s),rand:()=>s.random(),clamp,lerp,ease,back,star:(X,Y,R,q,...a)=>{if(typeof q==='string'){star(x,X,Y,R,R*.45);x.fillStyle=q;x.fill();}else star(x,X,Y,R,q,...a);},
  // how many people play on THIS phone, and which player each of them is
  np:net||cpu||s.players.length<2||s.solo?1:2,me:net?net.me:0,
  get W(){return s.W;},get H(){return s.H;},get top(){return fb.top||44;},get tall(){return s.H>s.W*1.05;}};
 G.exists=id=>{try{return !!require('src/characters.js').character(id);}catch{return false;}};
 // a roster character with an own picture and a known face; r = 0..1 (seeded, so both phones pick the same)
 let cast=null;G.randomChar=(r=G.rand(),ok=()=>true)=>{if(!cast){try{const {ACTIVE_CATALOG}=require('src/contentPolicy.js'),{isRasterArt,USER_PORTRAITS:U}=require('src/data/userPortraits.js');cast=ACTIVE_CATALOG.characters.filter(c=>isRasterArt(U['photo:char:'+c.id])&&HF.headFacts(c.id,'normal'));}catch{cast=[];}}const L=cast.filter(c=>!G.chars.includes(c.id)&&ok(c));return L.length?L[Math.floor(r*L.length)%L.length].id:'dwight';};
 G.nameOf=id=>{try{return require('src/characters.js').character(id)?.name||id;}catch{return id;}};
 // ---- time
 let hitT=0,slowK=1,slowT=0,shakeA=0,flashC='',flashT=0,flashD=1,acc=0;
 G.stop=ms=>{if(!calm)hitT=Math.max(hitT,ms/1000);};G.slow=(k,secs)=>{slowK=k;slowT=secs;};G.shake=(a=6)=>{if(!calm)shakeA=Math.min(26,Math.max(shakeA,a));};G.flash=(col='#fff',secs=.12)=>{if(calm)return;flashC=col;flashT=flashD=secs;};
 G.shakeXY=()=>shakeA>.2?[(Math.random()-.5)*shakeA*2,(Math.random()-.5)*shakeA*2]:[0,0];G.vib=ms=>{vibrate(ms);G.gp?.rumble(ms*2.2,Math.min(1,.25+ms/110));};
 G.wait=async ms=>{if(!await s.wait(st.fast?ms*.12:ms))throw STOP;};
 // ---- drawing
 G.text=(t,X,Y,size,{col='#fff',al='center',f=FONT,w=400,edge=null,lw=.17,max=0,alpha=1,rot=0}={})=>{t=String(t);x.save();x.globalAlpha*=alpha;x.font=`${w} ${size}px ${f}`;if(max){const m=x.measureText(t).width;if(m>max){size*=max/m;x.font=`${w} ${size}px ${f}`;}}x.textAlign=al;x.textBaseline='middle';if(rot){x.translate(X,Y);x.rotate(rot);X=Y=0;}if(edge){x.lineJoin='round';x.lineWidth=size*lw;x.strokeStyle=edge;x.strokeText(t,X,Y);}x.fillStyle=col;x.fillText(t,X,Y);x.restore();return size;};
 G.small=(t,X,Y,size,o={})=>G.text(t,X,Y,size,{f:BODY,w:800,col:'rgba(255,255,255,.85)',...o});
 G.wrap=(t,max,size,f=BODY,w=800)=>{x.font=`${w} ${size}px ${f}`;const out=[];for(const para of String(t).split('\n')){let cur='';for(const q of para.split(' ')){const n=cur?cur+' '+q:q;if(cur&&x.measureText(n).width>max){out.push(cur);cur=q;}else cur=n;}out.push(cur);}return out;};
 G.para=(t,X,Y,size,max,o={})=>{const L=G.wrap(t,max,size,o.f||BODY,o.w||800),lh=size*(o.lh||1.28);L.forEach((l,i)=>G.small(l,X,Y+i*lh,size,o));return L.length*lh;};
 G.rr=(X,Y,w,h,r=8)=>{x.beginPath();x.roundRect(X,Y,Math.max(0,w),Math.max(0,h),Math.min(r,w/2,h/2));};
 G.box=(X,Y,w,h,{r=12,fill='rgba(10,10,16,.82)',line='rgba(255,255,255,.25)',lw=1.5}={})=>{G.rr(X,Y,w,h,r);if(fill){x.fillStyle=fill;x.fill();}if(line){x.strokeStyle=line;x.lineWidth=lw;x.stroke();}};
 G.bar=(X,Y,w,h,k,col,{bg='rgba(0,0,0,.55)',line='rgba(255,255,255,.7)',rtl=false}={})=>{G.rr(X,Y,w,h,h*.35);x.fillStyle=bg;x.fill();k=clamp(k,0,1);if(k>0){const q=Math.max(h*.5,w*k);G.rr(rtl?X+w-q:X,Y,q,h,h*.35);x.fillStyle=col;x.fill();}if(line){G.rr(X,Y,w,h,h*.35);x.strokeStyle=line;x.lineWidth=1.5;x.stroke();}};
 // a face (the photo's face box w wide, middle on X,Y), hair and hats round it; no picture = the outlined head
 // some pictures are a whole body (Towelie) or mostly hood (Kenny): keep the whole head near 2.1 faces tall
 const HK=new Map(),headK=(id,mood)=>{const k=id+'|'+mood;if(!HK.has(k)){let v=1;try{const q=HF.faceGeom(id,mood,100,0,0);if(q){const m=Math.max(q.head.h/205,q.head.w/215);v=m>1?1/m:1;}}catch{}HK.set(k,v);}return HK.get(k);};G.headK=headK;
 G.face=(id,X,Y,w,{mood='normal',dir=0,tilt=0,alpha=1,g=x,res=0}={})=>{/* res = how much bigger than w it ends up on the screen (a scaled canvas): read off the canvas, so a small face in a zoomed-in world is still sharp */if(!res){const m=g.getTransform();res=clamp(Math.hypot(m.a,m.b),1,9);}w*=headK(id,mood);if(w<2)return;const q=Math.max(12,Math.round(12*Math.pow(1.18,Math.ceil(Math.log(w*res/12)/Math.log(1.18))))),sp=HF.faceSprite(id,mood,q,dir);g.save();g.globalAlpha*=alpha;g.translate(X,Y);if(tilt)g.rotate(tilt);
  if(sp){const k=w/q;g.scale(k,k);g.drawImage(sp.cv,sp.x,sp.y);}else{const hc=V.head(id,mood);if(hc){const z=w*1.75;if(dir<0)g.scale(-1,1);g.drawImage(hc,-z/2,-z/2,z,z);}else{g.fillStyle='#e0b08c';g.beginPath();g.ellipse(0,0,w*.5,w*.62,0,0,7);g.fill();}}g.restore();};
 G.neck=(id,X,Y,w,g=x)=>HF.drawNeck(g,id,X,Y,w);
 // G.skin = a game's own look for the shared pieces, each returning false when its picture isn't there: btn(o,hot), panel(X,Y,w,h),
 // pad(id,X,Y,r,on,alpha) for the touch buttons by id and 'stick' / 'knob'
 G.skin=null;G.btn=o=>{const hot=G.pressId===o.id&&G.T-G.pressT<.16;const own=G.skin?.btn?.(o,hot);G.hits.push(V.button(x,{...o,hot,bare:!!own,pad:own>1?own:0,ink:own?G.skin.ink?.(o):null}));};G.hit=(id,X,Y,w,h,on=true)=>{G.hits.push({id,X,Y,w,h,on});};
 G.dim=(a=.6)=>{x.fillStyle=`rgba(5,4,8,${a})`;x.fillRect(0,0,s.W,s.H);};
 // ---- song: a name in table/tunes.js, a song object (songs.js) or null. G.book = a song book (src/songFiles.js): a song object with
 //      folder:'slot' (or a list to try in order) plays the owner's recording from that folder, and itself when there is none
 G.book=null;Object.defineProperty(G,'tune',{get:()=>tune});
 G.music=(t,level=1)=>{G.musicV=level;const n=typeof t==='string'?t:t?.id||'';if(tune&&n===tuneName){tune.level(level);return;}tune?.stop();tune=null;tuneName=n;if(!t)return;tune=t.folder&&G.book?require('src/engines/act/songTune.js').songTune(s,G.book,t.folder,t.voices||require('src/realMusic.js').hasReal(t.tune||n)?()=>createTune(s,t.tune?{...t,id:t.tune}:t):null):createTune(s,t);tune.level(level);tune.start();};
 G.musicLevel=v=>{G.musicV=v;tune?.level(v);};/* musicV = how loud it was asked to be last */G.songPos=()=>tune?.pos?.()??null;if(song)G.music(song);
 // ---- input
 const ptr=new Map();G.ptr=ptr;let pad=null;G.pad=o=>{pad=makePad(s,c,G,{np:G.np,...o});return pad.on(true);};G.padOff=()=>{pad?.on(false);};
 G.gp=require('src/engines/act/gamepad.js').makeGamepad(s,G);const at=ev=>{const p=s.pointer(ev);return {x:p.x,y:p.y,id:ev.pointerId};},when=ev=>{const n=performance.now(),q=ev.timeStamp;return q>0&&Math.abs(n-q)<4000?q:n;};// the finger's own clock: a slow frame must not make a flick slow
 s.on(c,'pointerdown',ev=>{if(s.paused||!s.alive)return;ev.preventDefault();const p=at(ev),sc=G.scene;s.capture?.(ev);
  for(let i=G.hits.length-1;i>=0;i--){const h=G.hits[i];if(h.on!==false&&p.x>=h.X-4&&p.x<=h.X+h.w+4&&p.y>=h.Y-4&&p.y<=h.Y+h.h+4){G.pressId=h.id;G.pressT=G.T;ptr.set(p.id,{ui:h.id});sc?.act?.(h.id,p,h);return;}}
  if(pad?.H.down(p,p.id)){ptr.set(p.id,{pad:1});sc?.any?.(p);return;}
  const o={sx:p.x,sy:p.y,x:p.x,y:p.y,t:performance.now(),path:[[p.x,p.y,when(ev)]],id:p.id,owner:G.np>1?(p.x<s.W/2?0:1):G.me};ptr.set(p.id,o);sc?.down?.(o);});
 s.on(c,'pointermove',ev=>{const o=ptr.get(ev.pointerId);const p=at(ev);if(!o){G.scene?.hover?.(p);return;}ev.preventDefault();if(o.ui!==undefined)return;if(o.pad){pad?.H.move(p,p.id);return;}o.dx=p.x-o.x;o.dy=p.y-o.y;o.x=p.x;o.y=p.y;const now=when(ev);o.path.push([p.x,p.y,now]);while(o.path.length>2&&now-o.path[0][2]>130)o.path.shift();G.scene?.move?.(o);});
 const up=ev=>{const o=ptr.get(ev.pointerId);if(!o)return;ptr.delete(ev.pointerId);s.release?.(ev);if(o.ui!==undefined)return;if(o.pad){pad?.H.up(ev.pointerId);return;}const a=o.path[0],b=o.path[o.path.length-1],dt=Math.max(16,b[2]-a[2])/1000;o.vx=(b[0]-a[0])/dt;o.vy=(b[1]-a[1])/dt;const d=Math.hypot(o.x-o.sx,o.y-o.sy),age=performance.now()-o.t,sc=G.scene;if(ev.type!=='pointercancel'){if(d<12&&age<420)sc?.tap?.(o);else if(Math.hypot(o.vx,o.vy)>320)sc?.flick?.(o);}sc?.up?.(o);};
 s.on(c,'pointerup',up);s.on(c,'pointercancel',up);
 G.keys=new Set();s.on(window,'keydown',ev=>{const k=ev.key.toLowerCase();if(s.paused||!s.alive||/^(input|textarea|select)$/i.test(ev.target?.tagName||''))return;const first=!G.keys.has(k);G.keys.add(k);if(pad?.H.key(k,true)){ev.preventDefault();G.scene?.any?.(null);if(!first)return;}if(first&&G.scene?.key?.(k)!==undefined)ev.preventDefault();else if(first&&(k==='enter'||k===' ')&&G.scene?.enter){ev.preventDefault();G.scene.act?.(G.scene.enter);}else if(/^arrow| $/.test(k)||k===' ')ev.preventDefault();});
 s.on(window,'keyup',ev=>{const k=ev.key.toLowerCase();G.keys.delete(k);pad?.H.key(k,false);});s.on(window,'blur',()=>{G.keys.clear();pad?.reset();});
 // ---- loop
 let waiters=null;G.end=v=>{const w=waiters;waiters=null;w?.res(v);};
 G.play=scene=>new Promise((res,rej)=>{if(!s.alive)return rej(STOP);acc=0;scene.t=0;scene.end=v=>{if(G.scene===scene)G.end(v);};G.scene=scene;waiters={res:v=>res(v),rej};scene.start?.();});
 s.cleanup(()=>{const w=waiters;waiters=null;w?.rej(STOP);});
 s.frame(dt=>{G.T+=dt;G.dt=dt;const sc=G.scene;let d=dt;if(hitT>0){hitT-=dt;d=0;}if(slowT>0){slowT-=dt;d*=slowK;if(slowT<=0)slowK=1;}
  if(st.speed)d*=st.speed;shakeA*=Math.pow(.002,dt);if(shakeA<.2)shakeA=0;if(flashT>0)flashT-=dt;G.real=dt;
  if(sc){sc.t+=d;if(sc.step){const h=1/(sc.hz||120);acc=Math.min(acc+d,h*(st.speed?80:14));while(acc>=h&&G.scene===sc){acc-=h;sc.step(h);}G.alpha=acc/h;}sc.frame?.(d,dt);}
  G.fx.step(d);if(!s.alive)return;G.hits=[];if(hd)x.setTransform(s.c.width/s.W,0,0,s.c.height/s.H,0,0);else x.setTransform(...(G.base||(G.base=[x.getTransform().a,0,0,x.getTransform().d,0,0])));
  const q=G.scene;q?.draw?.(x,s.W,s.H);if(flashT>0){x.save();x.globalAlpha=Math.min(1,flashT/flashD)*.85;x.fillStyle=flashC;x.fillRect(0,0,s.W,s.H);x.restore();}
  if(q&&q.pad!==false)pad?.draw(x);q?.over?.(x,s.W,s.H);
  /* where the gamepad stands on a menu */const f=G.gp.focus,h=f&&q&&(q.pad===false||q.ui?.())&&G.hits.find(h=>h.id===f.id&&h.on!==false);if(h){x.save();x.strokeStyle=Math.sin(G.T*9)>0?'#fff':'#ffd23f';x.lineWidth=3;G.rr(h.X-4,h.Y-4,h.w+8,h.h+8,14);x.stroke();x.restore();}});
 s.on(window,'resize',()=>{G.base=null;});
 G.run=async fn=>{try{try{s.fitCanvas?.();}catch{}await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));try{s.fitCanvas?.();}catch{}G.base=null;await fn();}catch(e){if(e!==STOP&&s.alive)throw e;}};
 // ---- screens
 // a list of big buttons under a title: items [{id,label,sub,tone,on,icon}] -> the chosen id. draw(x,W,H,k) paints the backdrop
 G.menu=({title='',sub='',items,draw=null,foot='',logo=null,cols=0,auto=null,y0=null})=>G.play({pad:false,enter:items.find(i=>i.on!==false)?.id,autoId:auto,
  frame(){if(st.auto&&this.t>(st.fast?.06:.3)){const a=typeof auto==='function'?auto():auto;this.end((a||items.find(i=>i.on!==false)).id??a);}},
  act(id){if(items.some(i=>i.id===id)){sfx.play('select');this.end(id);}},
  draw(x,W,H){draw?draw(x,W,H,this.t):(x.fillStyle='#0d0b12',x.fillRect(0,0,W,H));const tall=H>W,n=items.length,cl=cols||(tall?(n>7?2:1):n>3?Math.min(3,Math.ceil(n/2)):1),rows=Math.ceil(n/cl);
   const ts=Math.min(W*.13,H*.13,86),ty=y0??Math.max(G.top+ts*.75,tall?H*.17:H*.15);if(logo&&logo(x,W/2,ty,Math.min(W*.86,H*1.1),ts)){}else if(title)G.text(title,W/2,ty,ts,{edge:'rgba(0,0,0,.8)',max:W*.92,col:'#fff'});if(sub)G.small(sub,W/2,ty+ts*.82,Math.max(12,ts*.22),{max:W*.9,edge:'rgba(0,0,0,.7)'});
   const y1=ty+ts*(sub?1.2:.85),avail=H-y1-(foot?60:18),gap=10,bh=clamp((avail-gap*(rows-1))/rows,34,tall?72:64),bw=Math.min((W-36-gap*(cl-1))/cl,cl>1?340:420),tot=bh*rows+gap*(rows-1),oy=y1+Math.max(0,(avail-tot)*(tall?.42:.5));
   items.forEach((it,i)=>{const r=Math.floor(i/cl),inRow=Math.min(cl,n-r*cl),X=W/2-(bw*inRow+gap*(inRow-1))/2+(i%cl)*(bw+gap),k=back(clamp((this.t-.05*i)*4,0,1));x.save();x.globalAlpha=Math.min(1,k);x.translate(0,(1-k)*30);const Y=oy+r*(bh+gap);if(it.faces){// a row with faces: heads on the left, name and note beside them
     const on=it.on!==false,hs=Math.min(bh*.5,(bw*.46)/it.faces.length),hot=G.pressId===it.id&&G.T-G.pressT<.16;x.globalAlpha*=on?1:.4;G.box(X,Y,bw,bh,{r:14,fill:it.col?it.col+'cc':'rgba(24,20,30,.92)',line:hot?'#fff':'rgba(255,255,255,.35)',lw:hot?3:1.5});it.faces.forEach((id,j)=>G.face(id,X+12+hs*.62+j*hs*1.12,Y+bh*.55,hs,{}));const tx=X+20+hs*.3+it.faces.length*hs*1.12,tw=bw-(tx-X)-10;G.text(it.label,tx,Y+bh*(it.sub?.36:.5),bh*.34,{al:'left',max:tw});if(it.sub)G.small(it.sub,tx,Y+bh*.7,Math.max(10,bh*.19),{al:'left',max:tw});G.hit(it.id,X,Y,bw,bh,on);}
    else G.btn({id:it.id,X,Y,w:bw,h:bh,label:(it.icon?it.icon+' ':'')+it.label,sub:it.sub,tone:it.tone||'dark',on:it.on!==false});x.restore();});
   if(foot)G.small(foot,W/2,H-44,12,{max:W*.92,col:'rgba(255,255,255,.7)'});}});
 // a card with a title, lines of text and one button (or it goes by itself after `secs`)
 G.card=({title,sub='',lines=[],btn='GO!',secs=0,draw=null,over=null,col='#ffd23f',body=null})=>G.play({pad:false,enter:'ok',act(){sfx.play('select');this.end();},tap(){if(this.t>.5&&!btn)this.end();},
  frame(){if((secs&&this.t>secs)||(st.auto&&this.t>(st.fast?.1:.8)))this.end();},
  draw(x,W,H){draw?draw(x,W,H,this.t):(x.fillStyle='#0d0b12',x.fillRect(0,0,W,H));G.dim(.45);const k=back(clamp(this.t*3,0,1)),w=Math.min(W*.92,560),room=H-G.top-20;let fs=clamp(w*.036,13,18),L,h;/* a lot of words on a short screen: smaller letters, so the button never covers them */for(;;fs-=.5){L=lines.flatMap(l=>G.wrap(l,w-48,fs));h=96+(sub?24:0)+L.length*fs*1.35+(btn?70:16)+(body?body.h:0);if(h<=room||fs<=9)break;}/* over = something bright above the box */h=Math.min(h,room);const X=(W-w)/2,Y=Math.max(G.top,(H-h)/2);over?.(x,W,Y,this.t,{X,Y,w,h,H});x.save();x.translate(W/2,Y+h/2);x.scale(.8+.2*k,.8+.2*k);x.globalAlpha=clamp(this.t*5,0,1);x.translate(-W/2,-Y-h/2);
   if(!G.skin?.panel?.(X,Y,w,h))G.box(X,Y,w,h,{r:20,fill:'rgba(14,12,20,.94)',line:col,lw:2.5});G.text(title,W/2,Y+44,clamp(w*.085,26,46),{col,max:w-40});let y=Y+80;if(sub){G.small(sub,W/2,y,fs,{max:w-40,col:'#fff'});y+=26;}if(body){body.draw(x,X+20,y,w-40);y+=body.h;}for(const l of L){G.small(l,W/2,y+fs*.4,fs);y+=fs*1.35;}if(btn)G.btn({id:'ok',X:W/2-Math.min(120,w*.35),Y:Y+h-62,w:Math.min(240,w*.7),h:46,label:btn,tone:'gold'});x.restore();}});
 // 3-2-1-GO over a running scene's picture
 G.count=async(draw,n=3)=>{if(st.fast)n=0;await G.play({pad:true,frame(){const k=n-Math.floor(this.t/.62);if(k!==this.k){this.k=k;if(k>0)sfx.play('count');else if(k===0)sfx.play('go');}if(this.t>.62*n+.3)this.end();},draw(x,W,H){draw(x,W,H);const k=n-Math.floor(this.t/.62),f=(this.t/.62)%1,sz=Math.min(W,H)*(.42-.12*f);G.text(k>0?k:'GO!',W/2,H*(G.countY||.46),sz,{edge:'#000',col:k>0?'#fff':'#7dff5a',alpha:1-f*.5});}});};
 // One player's run at a time, whoever is playing: run(p) -> {score, cleared, label}. 1P = the run is the game; two on one phone =
 // turns with a hand-off card; online = both at once on their own phones, G.live ({score,...}) shown to the other as G.rival; vs CPU =
 // cpuRun(p) (a number or a promise of one). Ends the game.
 G.live={score:0};G.rival=null;
 G.turns=async(run,{text=null,name='',fmt=v=>Number(v).toLocaleString('en-US'),cpuRun=null,ready='Ready',best='higher',hz=4}={})=>{
  const {soloFinish}=require('src/solo.js'),{netField}=require('src/engines/netField.js');
  const line=(a,b)=>`${name?name+' · ':''}${names[0]} ${fmt(a)}, ${names[1]} ${fmt(b)}`;
  if(net){const nf=netField(s,{pack:()=>({...G.live}),unpack:(i,d)=>{G.rival=d;},hz});s.frame(dt=>nf.tick(dt));await nf.start('turns');const r=await run(net.me),v=Math.round(r.score);nf.finish(v);
   const got=nf.remoteDone();let o;void got.then(q=>{o=q;});await G.play({pad:false,frame(){if(o!==undefined)this.end();},draw(x,W,H){x.fillStyle='#0d0b12';x.fillRect(0,0,W,H);G.text(fmt(v),W/2,H*.4,Math.min(W*.16,80),{col:PCOL[net.me]});G.small(`${names[1-net.me]} is still playing${G.rival?': '+fmt(G.rival.score||0):''}`,W/2,H*.55,16,{max:W*.9});}});
   if(o===null)o=G.rival?.score||0;const sc=net.me===0?[v,o]:[o,v];G.finish(sc,line(...sc));return;}
  if(s.solo&&!cpu||s.players.length<2){const r=await run(0);if(!s.alive)throw STOP;G.music(null);if(s.solo)soloFinish(s,Math.round(r.score),r.cleared??1,r.label||'');else s.finish([Math.round(r.score)],r.label||'');return;}
  if(cpu){const r=await run(0);const v=Math.round(r.score),o=Math.round(await (cpuRun?cpuRun(1,v):0));G.finish([v,o],line(v,o));return;}
  const sc=[0,0];for(const p of [0,1]){G.live={score:0};await G.pass(p,text?text(p,sc[0]):p?`${names[0]} scored ${fmt(sc[0])}. Your turn, ${names[1]}!`:`${names[0]} goes first.`,ready);G.turn=p;const r=await run(p);sc[p]=Math.round(r.score);s.setScores(sc);}
  G.finish(sc,line(...sc));};
 G.finish=(scores,text)=>{tune?.stop();s.finish(scores,text);};
 // the hand-over card names the player who should take the phone (both = a card for the two of them)
 G.pass=async(p,text,btn='Ready',both=false)=>{if(G.np>1&&!both){let n=0;await G.play({pad:false,frame(){if(n++>1)this.end();},draw(x,W,H){const g=x.createRadialGradient(W/2,H*.45,20,W/2,H*.45,Math.max(W,H)*.7);g.addColorStop(0,'#2a2036');g.addColorStop(1,'#0a0810');x.fillStyle=g;x.fillRect(0,0,W,H);}});}/* nothing secret may show behind the hand-over card */const q=s.shared;s.shared=both&&q;let ok;try{const r=s.pass(p,text,btn);s.shared=q;ok=await r;}finally{s.shared=q;}if(!ok)throw STOP;};
 // debug.bot() = tests/online-native.mjs and the fuzzer: this phone plays itself from here on
 s.debug={G,st,bot:()=>{if(st.auto)return 0;st.auto=true;if(G.scene?.enter)G.scene.act?.(typeof G.scene.autoId==='string'?G.scene.autoId:G.scene.enter);return 'auto';},get net(){return G.driver?.net?{tick:G.driver.tick,rolls:G.driver.rolls,resyncs:G.driver.resyncs,stalls:G.driver.stalls}:undefined;},get scene(){return G.scene;},hits:()=>G.hits,get pad(){return pad;}};
 return G;}
Object.assign(exports,{createAct,makeFx,makePad,STOP,PCOL,star,clamp,lerp,ease,back});
