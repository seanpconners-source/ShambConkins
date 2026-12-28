// The city game's loading screen: full-screen pictures of the owner's people and places that drift slowly and change every few seconds, the way the
// big open-world games do it (data/cityLoading.js). The person moves the other way than the place behind. The game blocks the page for seconds at a
// time while it builds the map, so nothing here may need script to move: every slide is a handful of layers with one long Web Animation each
// (transform + opacity only), which the browser goes on playing by itself. Pictures not in yet = our own drawn Cincinnati skyline.
//   const LS=makeLoadScreen(frame,{title,seed}); LS.set(k 0..1,text); LS.ready (the first slides are up); LS.done(); LS.free()
const {SCENES}=require("src/data/cityLoading.js");
const {USER_PORTRAITS:UP}=require("src/data/userPortraits.js");
const D=6500,FADE=650,MAX=4;// ms a slide stays, cross-fade, slides per visit (each is ~10 MB while it is up)
const has=k=>!!UP['city:'+k],inYet=sc=>has(`load-${sc.id}-fig`)&&(has(`load-${sc.id}-bg`)||has(`load-${sc.id}-tall`));
const el=(css,tag='div')=>{const e=document.createElement(tag);e.style.cssText=css;return e;};
// ---- the drawn skyline (stand-in), three moods; layers from far to near, each W x H css px at k
const MOOD=[{sky:['#b35fb4','#f2839a','#ffc27a','#ffe9a6'],far:'#d98fb6',mid:'#8f6cc0',near:'#4b3a8c',lit:'#ffd98f',sun:'#fff0c0'},
 {sky:['#5fa9c9','#93d0c9','#dff0b8','#ffe3b0'],far:'#a9c7d8',mid:'#8d8fd2',near:'#4d4f9c',lit:'#ffd2b0',sun:'#fffbe0'},
 {sky:['#3e3a86','#7a55a8','#e06f9f','#ffb27a'],far:'#a46bb4',mid:'#5a4a9e',near:'#2c2663',lit:'#ffe08a',sun:'#ffd9c0'}];
function rnd(seed){let a=seed*7919+13;return()=>{a=(a*16807)%2147483647;return a/2147483647;};}
function skyline(W,H,k,m,seed){const mk=f=>{const c=document.createElement('canvas');c.width=Math.round(W*1.16*k);c.height=Math.round(H*k);const g=c.getContext('2d');g.scale(k,k);f(g,W*1.16,H);return c;},r=rnd(seed),hz=H*.7,u=Math.min(H*.62,W*.8);
 const windows=(g,x,y,w,h,c,n)=>{g.fillStyle=c;const s=Math.max(3,u*.013);for(let j=y+s*1.5;j<y+h-s;j+=s*2.3)for(let i=x+s;i<x+w-s;i+=s*1.9)if(r()<n)g.fillRect(i,j,s*.8,s*1.2);};
 const sky=mk((g,w,h)=>{const q=g.createLinearGradient(0,0,0,hz);m.sky.forEach((c,i)=>q.addColorStop(i/3,c));g.fillStyle=q;g.fillRect(0,0,w,h);g.fillStyle=m.sun;g.globalAlpha=.9;g.beginPath();g.arc(w*.68,hz-u*.22,u*.13,0,7);g.fill();g.globalAlpha=1;
  for(let i=0;i<7;i++){const x=r()*w,y=h*(.06+r()*.34),l=u*(.18+r()*.4);g.fillStyle=m.sky[3];g.globalAlpha=.32;g.beginPath();for(let j=0;j<5;j++)g.ellipse(x+l*(j/4-.5),y+(r()-.5)*u*.02,l*.2,u*(.014+r()*.022),0,0,7);g.fill();}g.globalAlpha=1;});
 const far=mk((g,w)=>{g.fillStyle=m.far;let x=-10;while(x<w){const b=u*(.05+r()*.07),t=u*(.1+r()*.22);g.fillRect(x,hz-t,b+1,t);x+=b;}});
 const mid=mk((g,w)=>{const c=w*.44,B=(x,b,t,top)=>{g.fillStyle=m.mid;g.fillRect(c+x*u,hz-t*u,b*u,t*u);if(top)top(c+x*u,hz-t*u,b*u);g.fillStyle=m.lit;g.globalAlpha=.16;g.fillRect(c+(x+b*.72)*u,hz-t*u,b*u*.28,t*u);g.globalAlpha=.8;windows(g,c+x*u,hz-t*u,b*u,t*u,m.lit,.16);g.globalAlpha=1;};
  for(let i=0;i<16;i++)B(-1.3+i*.17+r()*.03,.1+r()*.07,.14+r()*.26);
  // the tower with the steel tiara, and the stepped 1930 tower
  B(.12,.17,.74,(x,y,b)=>{g.strokeStyle=m.mid;g.lineWidth=u*.008;for(let i=0;i<=6;i++){const q=i/6;g.beginPath();g.moveTo(x+b*q,y);g.quadraticCurveTo(x+b*(.5+(q-.5)*1.25),y-u*.05,x+b*(.5+(q-.5)*.55),y-u*(.1-.03*Math.abs(q-.5)));g.stroke();}g.beginPath();g.moveTo(x-b*.08,y-u*.028);g.quadraticCurveTo(x+b/2,y-u*.06,x+b*1.08,y-u*.028);g.stroke();});
  B(-.32,.2,.42);B(-.29,.14,.58,(x,y,b)=>{g.fillStyle=m.mid;g.fillRect(x+b*.2,y-u*.05,b*.6,u*.05);g.beginPath();g.moveTo(x+b*.2,y-u*.05);g.lineTo(x+b*.5,y-u*.12);g.lineTo(x+b*.8,y-u*.05);g.fill();});
  B(.44,.13,.5,(x,y,b)=>{g.fillStyle=m.mid;g.beginPath();g.moveTo(x,y);g.lineTo(x+b,y-u*.05);g.lineTo(x+b,y);g.fill();});});
 const water=mk((g,w,h)=>{const q=g.createLinearGradient(0,hz,0,h);q.addColorStop(0,m.sky[2]);q.addColorStop(.45,m.mid);q.addColorStop(1,m.near);g.fillStyle=q;g.fillRect(0,hz-1,w,h-hz+1);for(let i=0;i<70;i++){const y=hz+(h-hz)*Math.pow(r(),1.4),k2=(y-hz)/(h-hz),l=u*(.05+.3*k2)*(.4+r());g.fillStyle=r()<.5?m.sky[3]:m.far;g.globalAlpha=.28+.2*r();g.beginPath();g.ellipse(r()*w,y,l,u*(.002+.009*k2),0,0,7);g.fill();}g.globalAlpha=1;});
 // the suspension bridge: two stone gate towers, the cables, the deck
 const near=mk((g,w)=>{const y=hz-u*.02,T=u*.44,tw=u*.1,a=w*.2,b=a+u*1.25,deck=y-u*.07;g.strokeStyle=g.fillStyle=m.near;
  const cable=(x0,y0,x1,y1,sag)=>{g.lineWidth=u*.011;g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo((x0+x1)/2,sag,x1,y1);g.stroke();g.lineWidth=u*.0032;for(let i=1;i<26;i++){const t=i/26,X=x0+(x1-x0)*t,Y=(1-t)*(1-t)*y0+2*t*(1-t)*sag+t*t*y1;if(Y<deck){g.beginPath();g.moveTo(X,Y);g.lineTo(X,deck);g.stroke();}}};
  cable(a,y-T*.93,b,y-T*.93,deck+T*.62);cable(a-u*.9,deck-u*.01,a,y-T*.93,y-T*.42);cable(b,y-T*.93,b+u*.9,deck-u*.01,y-T*.42);
  g.fillRect(0,deck,w,u*.026);g.lineWidth=u*.004;for(let x=0;x<w;x+=u*.045){g.beginPath();g.moveTo(x,deck);g.lineTo(x+u*.022,deck-u*.028);g.lineTo(x+u*.045,deck);g.stroke();}
  for(const x of [a,b]){g.fillRect(x-tw/2,y-T,tw*.3,T+u*.08);g.fillRect(x+tw*.2,y-T,tw*.3,T+u*.08);g.fillRect(x-tw*.58,y-T,tw*1.16,T*.2);g.beginPath();g.moveTo(x-tw*.21,y-T*.8);g.quadraticCurveTo(x,y-T*.62,x+tw*.21,y-T*.8);g.fill();for(const s of [-1,1]){g.beginPath();g.arc(x+s*tw*.36,y-T,tw*.13,0,7);g.fill();g.fillRect(x+s*tw*.36-tw*.012,y-T-tw*.42,tw*.024,tw*.36);}g.fillRect(x-tw*.8,y+u*.03,tw*1.6,u*.07);}});
 return [[sky,.012,1.02],[far,.02,1.02],[mid,.032,1.03],[water,.02,1.02],[near,.055,1.05]];}

function makeLoadScreen(frame,{title='',seed=Math.random()}={}){let alive=true,anims=[],t0=0;const slides=[];
 const root=el('position:absolute;inset:0;overflow:hidden;background:#14102a;z-index:3;pointer-events:none;');root.className='mw-load';frame.appendChild(root);
 const stage=el('position:absolute;inset:0;z-index:0;isolation:isolate;');root.appendChild(stage);
 // a soft dark foot so the words read on any picture
 root.appendChild(el('position:absolute;left:0;right:0;bottom:0;height:34%;z-index:1;background:linear-gradient(to top,rgba(16,8,34,.62),rgba(16,8,34,0));'));
 const foot=el('z-index:1;position:absolute;right:max(18px,env(safe-area-inset-right));bottom:calc(20px + env(safe-area-inset-bottom));display:flex;align-items:center;gap:12px;color:#fff;font:800 15px/1.2 "SC Nunito",sans-serif;text-shadow:0 1px 5px #000a;text-align:right;');
 const words=el(''),ring=el('width:26px;height:26px;border-radius:50%;border:4px solid #fff4;border-top-color:#fff;box-sizing:border-box;flex:none;');foot.append(words,ring);root.appendChild(foot);
 const bar=el('z-index:1;position:absolute;left:0;bottom:0;height:4px;width:100%;background:#ffd23a;transform-origin:left;transform:scaleX(0);transition:transform .5s;');root.appendChild(bar);
 if(title){const n=el('z-index:1;position:absolute;left:max(20px,env(safe-area-inset-left));bottom:calc(18px + env(safe-area-inset-bottom));color:#ffd23a;font:400 clamp(24px,5.4vmin,46px)/1 "SC Bangers",Impact,sans-serif;letter-spacing:1px;text-shadow:0 2px 0 #000,0 0 14px #0008;');n.textContent=title;root.appendChild(n);}
 const spin=ring.animate?.([{transform:'rotate(0)'},{transform:'rotate(360deg)'}],{duration:900,iterations:Infinity});
 const W=()=>Math.max(1,frame.clientWidth),H=()=>Math.max(1,frame.clientHeight);
 // one layer: covers the stage (place) or stands on its bottom edge (figure), a little bigger than needed so it can drift
 function layer(c,kind,side){const w=W(),h=H(),e=el('position:absolute;will-change:transform;');c.style.cssText='position:absolute;display:block;width:100%;height:100%;';e.appendChild(c);
  if(kind==='fig'){const s=Math.min(h*1.03,w*1.16),x=w>s*1.15?(side==='l'?w*.06:w-s-w*.06):(w-s)/2;e.style.width=e.style.height=s+'px';e.style.left=x+'px';e.style.bottom=-s*.035+'px';}
  else{const r=c.width/c.height,k=Math.max(w*1.1/r,h*1.06);e.style.height=k+'px';e.style.width=k*r+'px';e.style.left=(w-k*r)/2+'px';e.style.top=(h-k)/2+'px';}return e;}
 async function build(sc,i){const w=W(),h=H(),dp=Math.min(1.5,window.devicePixelRatio||1),box=el('position:absolute;inset:0;opacity:0;overflow:hidden;will-change:opacity;');let ls=[];
  if(sc){const {small}=require("src/data/cityTextures.js"),tall=has(`load-${sc.id}-tall`)&&(w/h<.8||!has(`load-${sc.id}-bg`)),bk=`load-${sc.id}-${tall?'tall':'bg'}`,r=tall?1440/2560:2560/1440;
   const [bg,fig]=await Promise.all([small('city:'+bk,Math.ceil(Math.max(w*1.1,h*1.06*r)*dp)),small(`city:load-${sc.id}-fig`,Math.ceil(Math.min(h*1.03,w*1.16)*dp))]);if(!bg||!fig)return null;
   ls=[[layer(bg,'bg'),.02,1.03],[layer(fig,'fig',sc.side),-.028,1.035]];}
  else ls=skyline(w,h,dp*.8,MOOD[i%MOOD.length],Math.floor(seed*1000)+i).map(([c,d,z])=>{const e=el(`position:absolute;will-change:transform;left:-8%;top:0;width:116%;height:100%;`);c.style.cssText='display:block;width:100%;height:100%;';e.appendChild(c);return [e,d,z];});
  if(!alive)return null;for(const [e] of ls)box.appendChild(e);stage.appendChild(box);return {box,ls,dir:i%2?-1:1,sc};}
 // the timetable: N slides one after the other for ever. Every animation has the same length, slide i starts i*D late
 function schedule(){for(const a of anims)a.cancel();anims=[];const N=slides.length,now=performance.now()-t0,P=N*D;
  slides.forEach((q,i)=>{if(N===1){q.box.style.opacity=1;}else{const f=FADE/P,e=D/P;const a=q.box.animate([{opacity:0,offset:0},{opacity:1,offset:f},{opacity:1,offset:e},{opacity:0,offset:Math.min(1,e+f)},{opacity:0,offset:1}],{duration:P,iterations:Infinity,fill:'both'});a.currentTime=i===0?Math.max(now,slides.shown?FADE:0):now-i*D;anims.push(a);
    if(i===0){q.box.style.zIndex=0;}else q.box.style.zIndex=i;}
   const w=W();for(const [e,d,z] of q.ls){const x=q.dir*d*w,T=Math.min(1,(D+FADE)/P),o=N===1?{duration:D*3,direction:'alternate',iterations:Infinity,easing:'linear'}:{duration:P,iterations:Infinity,fill:'both'};
    const a=e.animate(N===1?[{transform:`translateX(${-x}px) scale(1)`},{transform:`translateX(${x}px) scale(${z})`}]:[{transform:`translateX(${-x}px) scale(1)`,offset:0},{transform:`translateX(${x}px) scale(${z})`,offset:T},{transform:`translateX(${x}px) scale(${z})`,offset:1}],o);if(N>1)a.currentTime=now-i*D;anims.push(a);}});}
 const seenKey='sc-mw-load';function order(){let seen=[];try{seen=JSON.parse(localStorage.getItem(seenKey)||'[]');}catch{}const L=SCENES.filter(inYet);if(!L.length)return [null,null,null];
  L.sort((a,b)=>seen.indexOf(a.id)-seen.indexOf(b.id)||Math.random()-.5);const pick=L.slice(0,MAX);try{localStorage.setItem(seenKey,JSON.stringify([...seen.filter(id=>!pick.some(q=>q.id===id)),...pick.map(q=>q.id)]));}catch{}return pick;}
 const ready=(async()=>{const L=order();for(let i=0;i<L.length&&alive;i++){let q=null;try{q=await build(L[i],i);}catch(e){console.warn('loading picture',e);}if(!q)continue;slides.push(q);if(slides.length===1){t0=performance.now();q.box.animate([{opacity:0},{opacity:1}],{duration:FADE,fill:'none'});q.box.style.opacity=1;}}
  if(!alive||!slides.length)return;slides.shown=true;schedule();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));})();
 const free=()=>{if(!alive)return;alive=false;for(const a of anims)a.cancel();spin?.cancel();for(const c of root.querySelectorAll('canvas'))c.width=0;root.remove();};
 return {ready,root,get shown(){return slides.map(q=>q.sc?q.sc.id:'skyline');},set(k,t){bar.style.transform=`scaleX(${Math.max(0,Math.min(1,k))})`;if(t!=null&&words.textContent!==t)words.textContent=t;},
  done(ms=900){if(!alive)return;const a=root.animate([{opacity:1},{opacity:0}],{duration:ms,fill:'forwards'});a.onfinish=free;setTimeout(free,ms+400);},free};}
Object.assign(exports,{makeLoadScreen,skyline,MOOD,inYet});
