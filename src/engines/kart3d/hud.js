// What is written over the 3D picture for one player's view: items, place, laps, map, coins, the starting lights, banners, custard on the
// screen, the steering ring; plus the title card over the course flyover and the result boards.
const {outlined,rr,FONT,PCOL}=require("src/engines/arenaKit.js");
const {drawIcon,NAMES}=require("src/engines/kart3d/icons.js");
const clamp=(v,a,b)=>v<a?a:v>b?b:v,INK='#120a2e',TAU=Math.PI*2;
const ROLL=['banana','green','mushroom','red','star','bomb','coin','blooper','bolt','blue'];
const ord=n=>n+(n===1?'st':n===2?'nd':n===3?'rd':'th'),time=t=>`${Math.floor(t/60)}'${(t%60).toFixed(2).padStart(5,'0')}"`;
const ease=u=>1-Math.pow(1-clamp(u,0,1),3),back=u=>{u=clamp(u,0,1)-1;return 1+u*u*(2.7*u+1.7);};
const glass=(x,a,b,w,h,r,c='rgba(14,9,36,.62)',line='rgba(255,255,255,.2)')=>{x.fillStyle=c;rr(x,a,b,w,h,r);x.fill();if(line){x.strokeStyle=line;x.lineWidth=1.5;x.stroke();}};
const fit=(x,text,size,w,f=FONT)=>{x.font=`900 ${size}px ${f}`;const m=x.measureText(text).width;return m>w?size*w/m:size;};
function speedLines(x,v,t,k){const n=30,cx=v.x+v.w/2,cy=v.y+v.h*.46,R=Math.hypot(v.w,v.h)/2;x.save();x.fillStyle='#fff';
 for(let j=0;j<n;j++){const a=j/n*TAU+Math.sin(j*7.3)*.2,ph=((t*3.4+j*.37)%1),r0=R*(.62+ph*.36),len=R*(.16+.1*Math.sin(j*3)),w=R*.0045*(1+ph);x.globalAlpha=k*(.12+.3*(1-ph));const c=Math.cos(a),s=Math.sin(a);x.beginPath();x.moveTo(cx+c*r0,cy+s*r0);x.lineTo(cx+c*(r0+len)-s*w,cy+s*(r0+len)+c*w);x.lineTo(cx+c*(r0+len)+s*w,cy+s*(r0+len)-c*w);x.fill();}x.restore();}
// a custard pie on the windscreen, sliding down
function pie(x,v,amt,seed){x.save();const m=Math.min(v.w,v.h),fall=(1-clamp(amt/4.6,0,1));x.globalAlpha=clamp(amt/.8,0,1)*.95;for(let j=0;j<6;j++){const px=v.x+v.w*(.12+((seed*.31+j*.37)%1)*.76),py=v.y+v.h*(.12+((seed*.17+j*.53)%1)*.52)+fall*v.h*(.12+j%3*.05),r=m*(.1+((j*.29)%1)*.1);
  for(const [c,q] of [['#e8c878',1.05],['#fff4d0',1]]){x.fillStyle=c;x.beginPath();for(let a=0;a<=20;a++){const an=a/20*TAU,k=r*q*(1+.17*Math.sin(an*5+j)+.1*Math.sin(an*3+j*2));x.lineTo(px+Math.cos(an)*k,py+Math.sin(an)*k*.92+(c==='#e8c878'?r*.07:0));}x.fill();x.beginPath();x.roundRect(px-r*.16*q,py,r*.32*q,r*(1.2+fall*1.6),r*.16);x.fill();x.beginPath();x.roundRect(px+r*.4,py,r*.22*q,r*(.95+fall),r*.11);x.fill();}
  x.fillStyle='rgba(255,255,255,.8)';x.beginPath();x.ellipse(px-r*.35,py-r*.4,r*.2,r*.1,-.6,0,7);x.fill();}x.restore();}
function lights(x,cx,cy,u,n,go,t){const w=150*u,h=54*u;x.save();x.translate(cx,cy);x.fillStyle='#2a2d3a';for(const s of [-1,1])x.fillRect(s*w*.36-3*u,-h*2,6*u,h*1.6);glass(x,-w/2,-h/2,w,h,14*u,'#171a24','#4a5066');for(let i=0;i<3;i++){const on=go||n>i+1,c=go?'#3dff6a':'#ff3b3b',px=(i-1)*46*u;if(on){const g=x.createRadialGradient(px,0,2,px,0,34*u);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');x.globalAlpha=.55;x.fillStyle=g;x.fillRect(px-34*u,-34*u,68*u,68*u);x.globalAlpha=1;}x.fillStyle=on?c:'#3a1418';x.beginPath();x.arc(px,0,17*u,0,7);x.fill();x.strokeStyle='#07080c';x.lineWidth=3*u;x.stroke();x.fillStyle=`rgba(255,255,255,${on?.6:.14})`;x.beginPath();x.ellipse(px-5*u,-7*u,6*u,4*u,-.5,0,7);x.fill();}x.restore();void t;}
const placeCol=n=>n===1?['#fff7a8','#ffd21c','#ff9a1c']:n===2?['#ffffff','#d9e2f0','#97a6c0']:n===3?['#ffe0c0','#e09a5a','#a8602a']:['#e0f0ff','#6ab0ff','#3a5cff'];
function big(x,label,px,py,size,cols,align='right'){x.save();x.font=`italic 900 ${size}px ${FONT}`;x.textAlign=align;x.textBaseline='bottom';x.lineJoin='round';x.lineWidth=size*.2;x.strokeStyle=INK;x.strokeText(label,px,py);const g=x.createLinearGradient(0,py-size,0,py);g.addColorStop(0,cols[0]);g.addColorStop(.5,cols[1]);g.addColorStop(1,cols[2]);x.fillStyle=g;x.fillText(label,px,py);x.restore();}
function drawHUD(x,v,st){
 const {k,i,mode,laps,rank,t,phase,lights:lit,clock,course,other,pad,msgs,rad,battleTime,names}=st,H=st.h||(st.h={});void H;
 const u=clamp(Math.min(v.w/420,v.h/300),.62,1.7),m=10*u;
 k.speedK=(k.speedK||0)+((k.boostT>0||k.bullet>0?1:0)-(k.speedK||0))*.12;if(k.speedK>.05)speedLines(x,v,t,k.speedK);
 if(k.ink>0)pie(x,v,k.ink,i*3.7+1);
 // ---- item slots, top left
 const r1=28*u,r2=18*u,cx1=v.x+m+r1,cy1=v.y+m+r1,it0=k.items[0],it1=k.items[1],roll=ROLL[(t*14|0)%ROLL.length];
 const slot=(cx,cy,r,hot)=>{x.save();x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=7*u;const g=x.createRadialGradient(cx-r*.3,cy-r*.4,r*.1,cx,cy,r);g.addColorStop(0,'rgba(74,58,140,.86)');g.addColorStop(1,'rgba(16,10,42,.82)');x.fillStyle=g;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.restore();x.lineWidth=Math.max(2,r*.13);x.strokeStyle=k.frenzy>0?`hsl(${t*500%360},100%,62%)`:hot?'#ffe23a':'rgba(255,255,255,.8)';x.beginPath();x.arc(cx,cy,r,0,7);x.stroke();};
 const cx2=cx1+r1+r2*.62,cy2=cy1-r1*.22;slot(cx2,cy2,r2,false);const ready=!!(it0||k.frenzy>0)&&phase==='play';k.itemPop=ready?Math.min(1,(k.itemPop||0)+.09):0;const pop=ready&&k.itemPop<1?1+Math.sin(k.itemPop*Math.PI)*.18:1;slot(cx1,cy1,r1*pop,ready);
 if(k.frenzy>0)drawIcon(x,k.frenzyItem,cx1,cy1,r1*.92,1,t);else if(it0)drawIcon(x,it0.id,cx1,cy1,r1*.9*pop,it0.n,t);else if(k.rolling){x.save();x.beginPath();x.arc(cx1,cy1,r1*.9,0,7);x.clip();const q=(t*14)%1;drawIcon(x,roll,cx1,cy1+(q-.5)*r1*.7,r1*.8,1,t);x.restore();}
 if(it1)drawIcon(x,it1.id,cx2,cy2,r2*.9,it1.n,t);else if(k.rolling&&it0)drawIcon(x,roll,cx2,cy2,r2*.86,1,t);
 const ring=(p,c)=>{x.strokeStyle=c;x.lineWidth=4*u;x.lineCap='round';x.beginPath();x.arc(cx1,cy1,r1+4.5*u,-Math.PI/2,-Math.PI/2+TAU*clamp(p,0,1));x.stroke();};
 if(it0?.id==='golden'&&k.goldenT>0)ring(k.goldenT/6,'#ffd21c');else if(k.star>0)ring(k.star/7.5,`hsl(${t*400%360},100%,65%)`);else if(k.bullet>0)ring(k.bullet/4.5,'#ff6a4a');else if(k.frenzy>0)ring(k.frenzy/7,'#ff7af2');
 if(it0&&k.itemSay!==it0.id){k.itemSay=it0.id;k.itemSayT=t;}if(!it0)k.itemSay=null;
 if(it0&&t-(k.itemSayT||0)<1.5&&!(k.frenzy>0))outlined(x,NAMES[it0.id],v.x+m,cy1+r1+12*u,{size:11*u,fill:'#ffe23a',stroke:INK,align:'left',alpha:clamp((1.5-t+k.itemSayT)*3,0,1)});
 else if(st.names.length>1&&st.split)outlined(x,names[i].toUpperCase(),v.x+m,cy1+r1+12*u,{size:11*u,fill:PCOL[i],stroke:INK,align:'left'});
 // ---- map, top right
 const lap=Math.min(laps,k.lap+1),X1=v.x+v.w-m,lapY=v.y+m+10*u;
 if(mode!=='battle'){const w=74*u,h=24*u;glass(x,X1-w,v.y+m-2*u,w,h,12*u);outlined(x,lap===laps?'FINAL LAP':`LAP ${lap}/${laps}`,X1-w/2,v.y+m+h/2-1.5*u,{size:(lap===laps?10.5:13)*u,fill:lap===laps?'#ffe23a':'#fff',stroke:INK});}
 if(v.h>230&&course.mini){const mw=clamp(v.w*.25,60*u,104*u),mx=X1-mw,my=v.y+m+(mode==='battle'?44:30)*u,to=([a,b])=>[mx+a*mw,my+b*mw],line=(L,close)=>{x.beginPath();L.forEach((q,j)=>{const [a,b]=to(q);j?x.lineTo(a,b):x.moveTo(a,b);});if(close)x.closePath();};x.save();x.lineJoin=x.lineCap='round';
  for(const [w,c] of [[6.4,'rgba(14,9,36,.72)'],[3.2,'#fff']]){x.lineWidth=w*u;x.strokeStyle=c;if(course.miniF?.length){for(const L of course.miniM||(course.miniM=mainPieces(course))){line(L);x.stroke();}for(const L of course.miniF){line(L);x.stroke();}}else{line(course.mini,true);x.stroke();}}
  {const [a,b]=to(course.mini[0]);x.fillStyle='#ffe23a';x.fillRect(a-3*u,b-3*u,6*u,6*u);}
  for(const q of st.karts||[])if(!q.human){const [a,b]=to(course.miniAt(q));x.fillStyle=q.lead?'#ffd21c':'#c9c2e8';x.beginPath();x.arc(a,b,2.6*u,0,7);x.fill();x.strokeStyle=INK;x.lineWidth=1*u;x.stroke();}
  for(const q of [other,k]){if(!q)continue;const [a,b]=to(course.miniAt(q));x.fillStyle=PCOL[q.player??q.i];x.beginPath();x.arc(a,b,(q===k?5.2:4)*u,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=1.8*u;x.stroke();}x.restore();}
 // ---- bottom corners
 const Y1=v.y+v.h-m,tm=k.finished?k.finishT:clock;
 if(mode==='race'){const w=66*u,h=26*u;glass(x,v.x+m,Y1-h,w,h,13*u);drawIcon(x,'coin',v.x+m+15*u,Y1-h/2,13*u);outlined(x,String(k.coins),v.x+m+w-18*u,Y1-h/2+1*u,{size:16*u,fill:k.coins>=10?'#ffe23a':'#fff',stroke:INK});
  if(v.w>250*u)outlined(x,time(tm),v.x+m,Y1-h-9*u,{size:11*u,fill:'#c9d4ff',stroke:INK,align:'left'});
  const n=k.finished?k.place||rank:rank;if(k.rankWas!==n){k.rankT=t;k.rankUp=n<(k.rankWas||9);k.rankWas=n;}const q=clamp((t-(k.rankT||0))/.35,0,1);big(x,ord(n),X1,Y1+4*u,58*u*(1+(1-q)*.35),placeCol(n));
  if(st.total>2&&phase==='play'&&q<1&&k.rankUp)outlined(x,'▲',X1-88*u,Y1-26*u-(1-q)*10*u,{size:18*u,fill:'#7affb0',stroke:INK});}
 else if(mode==='time'){big(x,time(tm),X1,Y1+2*u,34*u,k.finished?placeCol(1):['#ffffff','#e4ecff','#a8bcf0']);const g=st.ghostBest;if(g!=null&&isFinite(g))outlined(x,`TO BEAT ${time(g)}`,X1,Y1-38*u,{size:12*u,fill:'#c9d4ff',stroke:INK,align:'right',base:'bottom'});
  (k.lapT||[]).forEach((q,j)=>outlined(x,`L${j+1}  ${time(q-(k.lapT[j-1]||0))}`,v.x+m,Y1-((k.lapT.length-1-j)*15+8)*u,{size:12*u,fill:'#fff',stroke:INK,align:'left'}));}
 else{const left=Math.max(0,battleTime-clock),w=72*u,h=26*u;glass(x,X1-w,v.y+m-2*u,w,h,13*u);outlined(x,`${Math.floor(left/60)}:${String(Math.ceil(left)%60).padStart(2,'0')}`,X1-w/2,v.y+m+h/2-1.5*u,{size:16*u,fill:left<15?'#ff8a8a':'#fff',stroke:INK});
  const cols=['#ff4a4a','#ffd23a','#3a9cff'],bal=(bx,by,r,on,c)=>{x.save();x.globalAlpha=on?1:.24;x.strokeStyle='#fff';x.lineWidth=1.4*u;x.beginPath();x.moveTo(bx,by+r*1.2);x.quadraticCurveTo(bx+r*.3,by+r*1.8,bx,by+r*2.3);x.stroke();const g=x.createRadialGradient(bx-r*.35,by-r*.4,1,bx,by,r*1.3);g.addColorStop(0,'#fff');g.addColorStop(.3,c);g.addColorStop(1,c);x.fillStyle=g;x.beginPath();x.ellipse(bx,by,r,r*1.22,0,0,7);x.fill();x.stroke();x.restore();};
  for(let b=0;b<3;b++)bal(X1-13*u-b*28*u,Y1-26*u,11*u,b<k.balloons,cols[b]);
  if(st.foe){const y=v.y+v.h*.0+m+38*u+clamp(v.w*.25,60*u,104*u)+16*u;outlined(x,(st.foeName||names?.[1]||'CPU').toUpperCase(),X1-58*u,y,{size:11*u,fill:'#ffd0dc',stroke:INK,align:'right'});for(let b=0;b<3;b++)bal(X1-8*u-b*18*u,y-4*u,6.5*u,b<st.foe.balloons,cols[b]);}
  if(k.out)outlined(x,'OUT OF BALLOONS',v.x+v.w/2,v.y+v.h*.42,{size:fit(x,'OUT OF BALLOONS',22*u,v.w*.86),fill:'#ff8aa8',stroke:INK});}
 // ---- slipstream meter over the kart
 if(k.draft>.12&&phase==='play'){const w=70*u,q=clamp(k.draft/1.05,0,1),a=v.x+v.w/2-w/2,b=v.y+v.h*.57;glass(x,a,b,w,7*u,3.5*u,'rgba(14,9,36,.55)',null);x.fillStyle=q>.7?'#ffe23a':'#9ae8ff';rr(x,a,b,Math.max(7*u,w*q),7*u,3.5*u);x.fill();}
 // ---- banners
 let my=v.y+v.h*.32;for(const q of msgs){const a=clamp(q.t/.12,0,1)*clamp((q.life-q.t)/.25,0,1),size=fit(x,q.text,(q.size||22)*u,v.w*.92)*(1+(1-back(q.t/.22))*.5);outlined(x,q.text,v.x+v.w/2,my,{size,fill:q.color||'#fff',stroke:INK,alpha:clamp(a,0,1)});my+=(q.size||22)*u*1.15;}
 if(k.lakitu>0||k.falling>.4)outlined(x,'RESCUE DRONE ON THE WAY',v.x+v.w/2,v.y+v.h*.2,{size:fit(x,'RESCUE DRONE ON THE WAY',13*u,v.w*.86),fill:'#fff',stroke:INK});
 if(phase==='count'||phase==='play'&&clock<.8)lights(x,v.x+v.w/2,v.y+Math.max(66*u,v.h*(v.h<330?.27:.2))-(phase==='play'?ease(clock/.8)*v.h*.5:0),u*1.02,phase==='play'?4:lit,phase==='play',t);
 if(phase==='play'&&clock<1)outlined(x,'GO!',v.x+v.w/2,v.y+v.h*.42,{size:64*u*(1+clock*.35),fill:'#3dff6a',stroke:'#0b3a12',alpha:1-clock});
 // ---- the steering ring
 if(pad.f){const R=rad,oy=pad.f.y,q=clamp(pad.f.x,pad.ox-R,pad.ox+R);x.save();x.lineCap='round';x.globalAlpha=.24;x.strokeStyle='#fff';x.lineWidth=12;x.beginPath();x.moveTo(pad.ox-R,oy);x.lineTo(pad.ox+R,oy);x.stroke();x.globalAlpha=.34;x.strokeStyle='#ffd21c';for(const s of [-1,1]){x.beginPath();x.moveTo(pad.ox+s*R*.85,oy);x.lineTo(pad.ox+s*R,oy);x.stroke();}
  x.globalAlpha=pad.latch?.9:.55;x.fillStyle=pad.latch?['#ffd21c','#4ab8ff','#ff9a1c','#e04aff'][k.spark]||'#ffd21c':'#fff';x.beginPath();x.arc(q,oy,15,0,7);x.fill();x.strokeStyle=INK;x.lineWidth=2;x.stroke();x.restore();}
 if(st.hint>0){const L=v.w<v.h||v.w<480?['DRAG ◀ ▶ TO STEER','PUSH ALL THE WAY TO DRIFT','LET GO FOR A TURBO','TAP = ITEM · SWIPE ↑ / ↓ THROW']:['DRAG ◀ ▶ TO STEER · PUSH ALL THE WAY TO DRIFT','LET GO FOR A TURBO · TAP = ITEM · SWIPE ↑ AHEAD ↓ BEHIND'];let fs=Math.max(10,11*u);for(const l of L)fs=Math.min(fs,fit(x,l,fs,v.w*.8));const tall=v.w<v.h||v.w<480,h=fs*1.55*L.length+fs*.9,w=tall?v.w*.8:Math.min(v.w*.6,v.w-270*u),a=v.x+(v.w-w)/2,b=v.y+(tall?v.h*.27:m);if(!tall)for(const l of L)fs=Math.min(fs,fit(x,l,fs,w*.94));x.save();x.globalAlpha=clamp(st.hint,0,1);glass(x,a,b,w,h,12);L.forEach((l,j)=>outlined(x,l,v.x+v.w/2,b+fs*1.25+j*fs*1.55,{size:fs,fill:j%2?'#ffe23a':'#fff',stroke:INK}));x.restore();}
 if(st.wrongWay)outlined(x,'WRONG WAY!',v.x+v.w/2,v.y+v.h*.45,{size:26*u,fill:'#ff5a5a',stroke:INK,alpha:.6+.4*Math.sin(t*10)});
}
// the map's loop without the stretches where the road is two roads
function mainPieces(c){const N=c.N,inF=i=>c.forks.some(f=>{const a=((i-f.i0)%N+N)%N;return a>0&&a<f.i1-f.i0;}),L=[];let cur=null;for(let j=0;j<=c.mini.length;j++){const q=j%c.mini.length,i=q*6;if(inF(i)){if(cur){cur.push(c.mini[q]);cur=null;}continue;}if(!cur){cur=j>0?[c.mini[j-1]]:[];L.push(cur);}cur.push(c.mini[q]);}return L;}
// over the flyover: film-strip bars, the course name, what kind of trip it is
function drawIntro(x,v,{course,t,len,label,mode,top}){const a=ease(t/.5)*ease((len-t)/.4),b=Math.min(v.h*.12,62)*a,u=clamp(Math.min(v.w/420,v.h/300),.62,1.7);x.save();x.fillStyle='#0a0618';x.fillRect(v.x,v.y,v.w,b);x.fillRect(v.x,v.y+v.h-b,v.w,b);
 const y=v.y+v.h-b-Math.max(18*u,v.h*.07),q=back((t-.2)/.5),name=course.name.toUpperCase(),size=fit(x,name,40*u,v.w*.88);x.globalAlpha=a;const X=v.x+v.w*.06-(1-q)*v.w*.4;x.fillStyle='#ffe23a';x.fillRect(X,y-size*.98,7*u,size*1.42);
 outlined(x,name,X+16*u,y-size*.42,{size,fill:'#fff',stroke:INK,align:'left'});outlined(x,(course.vibe||'').toUpperCase(),X+16*u,y+size*.24,{size:fit(x,(course.vibe||'').toUpperCase(),13*u,v.w*.8),fill:'#ffe23a',stroke:INK,align:'left'});
 if(label)outlined(x,label.toUpperCase(),X+16*u,y-size*1.18,{size:12*u,fill:'#9ae8ff',stroke:INK,align:'left'});void mode;void top;x.restore();}
const face=(x,cv,cx,cy,r,col)=>{x.save();x.beginPath();x.arc(cx,cy,r,0,7);x.fillStyle=col||'#fff';x.fill();x.beginPath();x.arc(cx,cy,r*.88,0,7);x.clip();if(cv)x.drawImage(cv,cx-r,cy-r,r*2,r*2);x.restore();};
// a board of racers: rows [{n, name, face, col, right, gain, me}], sliding in one after another
function drawTable(x,W,H,{title,sub,rows,t,foot,top=34,dim=.55}){x.save();x.fillStyle=`rgba(10,6,26,${dim*clamp(t*3,0,1)})`;x.fillRect(0,0,W,H);const n=rows.length,wide=W>H*1.1,w=Math.min(W*.92,wide?Math.min(620,W*.7):560),head=Math.min(56,H*.13),rh=Math.min(wide?44:56,(H-top-head-(foot?34:12)-12)/n),y0=Math.max(top+head,(H-n*rh)/2+head*.4),X=(W-w)/2;
 outlined(x,title,W/2,y0-head*.56,{size:fit(x,title,Math.min(head*.56,30),w),fill:'#ffe23a',stroke:INK});if(sub)outlined(x,sub,W/2,y0-head*.14,{size:fit(x,sub,Math.min(head*.26,14),w),fill:'#fff',stroke:INK});
 rows.forEach((r,j)=>{const q=ease((t-.15-j*.07)/.35),a=X+(1-q)*W*.5,y=y0+j*rh,h=rh-5,s=h*.42;if(q<=0)return;x.globalAlpha=q;const g=x.createLinearGradient(a,0,a+w,0);if(r.me){g.addColorStop(0,r.col);g.addColorStop(1,'rgba(20,12,48,.86)');}else{g.addColorStop(0,'rgba(58,44,112,.9)');g.addColorStop(1,'rgba(20,12,48,.86)');}x.fillStyle=g;rr(x,a,y,w,h,h*.3);x.fill();x.strokeStyle=r.me?'#fff':'rgba(255,255,255,.18)';x.lineWidth=r.me?2.5:1.2;x.stroke();
  big(x,String(r.n),a+h*.86,y+h*.98,h*.9,placeCol(r.n),'right');face(x,r.face,a+h*1.42,y+h/2,h*.44,r.col);const right=r.right||'';x.font=`900 ${s}px ${FONT}`;const rw=x.measureText(right).width+(r.gain?s*2.6:0);outlined(x,r.name,a+h*2.05,y+h*.53,{size:fit(x,r.name,s,w-h*2.4-rw-s),fill:'#fff',stroke:INK,align:'left'});
  outlined(x,right,a+w-s*.7,y+h*.53,{size:s,fill:'#ffe9a0',stroke:INK,align:'right'});if(r.gain)outlined(x,`+${r.gain}`,a+w-s*1.1-x.measureText(right).width-s*.6,y+h*.53,{size:s*.86,fill:'#7affb0',stroke:INK,align:'right',alpha:clamp((t-.8)*3,0,1)});x.globalAlpha=1;});
 if(foot)outlined(x,foot,W/2,Math.min(H-14,y0+n*rh+16),{size:13,fill:'#c9d4ff',stroke:INK,alpha:.6+.4*Math.sin(t*4)});x.restore();}
// the cup itself: gold, silver or bronze, in the cup's own colours
function drawTrophy(x,cx,cy,r,metal,col,t=0){const M={1:['#fff6c0','#ffcf3a','#b8780c'],2:['#ffffff','#cdd8ea','#7c8aa6'],3:['#ffdcb8','#d88a4c','#8a4a1e']}[metal]||['#8a86a8','#5a5678','#3a3654'];x.save();x.translate(cx,cy);x.scale(r/50,r/50);x.lineWidth=4;x.strokeStyle='#2a1804';x.lineJoin='round';const g=x.createLinearGradient(-34,0,34,0);g.addColorStop(0,M[2]);g.addColorStop(.3,M[0]);g.addColorStop(.6,M[1]);g.addColorStop(1,M[2]);
 x.lineWidth=8;for(const [w,c] of [[12,'#2a1804'],[6,M[1]]]){x.lineWidth=w;x.strokeStyle=c;for(const s of [-1,1]){x.beginPath();x.moveTo(s*26,-34);x.bezierCurveTo(s*56,-38,s*50,2,s*18,4);x.stroke();}}x.lineWidth=4;x.strokeStyle='#2a1804';
 x.fillStyle='#2a1a4a';x.beginPath();x.roundRect(-26,34,52,14,4);x.fill();x.stroke();x.fillStyle=g;x.beginPath();x.moveTo(-7,12);x.lineTo(7,12);x.lineTo(11,34);x.lineTo(-11,34);x.closePath();x.fill();x.stroke();x.beginPath();x.moveTo(-31,-44);x.lineTo(31,-44);x.bezierCurveTo(30,-6,18,14,0,14);x.bezierCurveTo(-18,14,-30,-6,-31,-44);x.closePath();x.fill();x.stroke();x.beginPath();x.ellipse(0,-44,31,6,0,0,7);x.fillStyle=M[2];x.fill();x.stroke();
 x.fillStyle=col||'#ff5a6a';x.beginPath();for(let i=0;i<10;i++){const a=i/10*TAU-Math.PI/2,q=i%2?6:14;x.lineTo(Math.cos(a)*q,-17+Math.sin(a)*q);}x.closePath();x.fill();x.stroke();const s=(t*.5)%1.6-.3;if(s<1.1&&metal){x.save();x.globalCompositeOperation='source-atop';x.restore();x.globalAlpha=.6*Math.sin(clamp(s/1.1,0,1)*Math.PI);x.fillStyle='#fff';x.beginPath();x.moveTo(-28+s*44,-40);x.lineTo(-20+s*44,-40);x.lineTo(-26+s*36,2);x.lineTo(-31+s*36,2);x.fill();}x.restore();}
Object.assign(exports,{drawHUD,drawIntro,drawTable,drawTrophy,drawIcon,glass,fit,face,big,placeCol,ease,back,time,ord});
